// ─────────────────────────────────────────────────────────────────────────────
// streamHandler.js
// ─────────────────────────────────────────────────────────────────────────────
// This file handles the "piping" of Gemini's streaming response to the browser.
//
// Why stream at all?
//   Gemini generates the recipe word by word. Without streaming, the user
//   would stare at a blank screen for 3-5 seconds waiting for the full response.
//   With streaming, we send each piece as it arrives — the frontend can show
//   a "Chef AI is cooking..." animation and the recipe appears progressively.
//
// How does streaming work here?
//   We use SSE (Server-Sent Events) — a simple HTTP protocol where the server
//   keeps the connection open and pushes data to the browser as it becomes ready.
//   Each event looks like:  data: {"chunk": "...some text..."}\n\n
//   The browser reads these events one by one using the Fetch API.
// ─────────────────────────────────────────────────────────────────────────────


// ─────────────────────────────────────────────────────────────────────────────
// streamToClient()
// ─────────────────────────────────────────────────────────────────────────────
// Takes the Gemini stream object and the Express response object,
// then pipes all the chunks to the browser as SSE events.
//
// @param {AsyncIterable} stream  - The stream returned by generateContentStream()
// @param {Object}        res     - The Express res object (the HTTP response)
// @returns {Promise<Object>}     - The final parsed recipe JSON (after stream ends)
// ─────────────────────────────────────────────────────────────────────────────
export const streamToClient = async (stream, res) => {

    // --- Step 1: Set SSE headers ---
    // These headers tell the browser: "this is a streaming connection, keep it open"
    // Content-Type: text/event-stream  → activates SSE mode in the browser
    // Cache-Control: no-cache          → don't cache streaming data
    // Connection: keep-alive           → keep the HTTP connection open
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
  
    // flushHeaders() sends the headers immediately without waiting for body data.
    // Without this, some Node.js versions buffer the headers until the first write.
    res.flushHeaders();
  
    // --- Step 2: Accumulate the full response while streaming ---
    // We need the full text at the end to parse the complete JSON.
    // accumulated builds up as each chunk arrives.
    let accumulated = '';
  
    // --- Step 3: Loop through each chunk from Gemini ---
    // generateContentStream() returns an async iterable.
    // "for await" waits for each chunk, processes it, then moves to the next.
    for await (const chunk of stream) {
  
  
     // Safely extract text whether chunk.text is a function (old SDK) or a string (new SDK)
    let delta = '';
    if (typeof chunk.text === 'function') {
      delta = chunk.text() || '';
    } else if (typeof chunk.text === 'string') {
      delta = chunk.text;
    }

    // New SDK sometimes puts the string directly inside chunk.candidates
    if (!delta && chunk.candidates?.[0]?.content?.parts?.[0]?.text) {
      delta = chunk.candidates[0].content.parts[0].text;
    }
  
      if (delta) {
        // Add this chunk to our running total
        accumulated += delta;
  
        // Send this chunk to the browser as an SSE event.
        // Format is strictly:  data: <json string>\n\n
        // The double newline \n\n is required by the SSE spec to end an event.
        // The frontend reads this and calls onChunk() to update the UI.
        res.write(`data: ${JSON.stringify({ chunk: delta })}\n\n`);
      }
    }
  
    // --- Step 4: Signal that the stream is finished ---
    // Send a final SSE event with done: true.
    // The frontend listens for this to know the full recipe is ready.
    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
  
    // Close the HTTP connection
    res.end();
  
    // --- Step 5: Parse and return the complete recipe ---
    // Now that we have the full accumulated text, we parse it into a JS object.
    // This return value isn't used by the controller directly (since we already
    // streamed to the client), but it's useful for any future server-side processing.
    return parseRecipeJSON(accumulated);
  };
  
  
  // ─────────────────────────────────────────────────────────────────────────────
  // parseRecipeJSON()
  // ─────────────────────────────────────────────────────────────────────────────
  // Cleans and parses the raw accumulated text from Gemini into a JS object.
  //
  // Why do we need to "clean" it?
  //   Even though we told Gemini to return raw JSON, it sometimes wraps the
  //   response in markdown code fences like:
  //     ```json
  //     { "title": "Chicken Rice" ... }
  //     ```
  //   JSON.parse() will fail on those backticks, so we strip them first.
  //
  // @param {string} raw  - The full accumulated text from Gemini
  // @returns {Object}    - The parsed recipe as a JS object
  // ─────────────────────────────────────────────────────────────────────────────
  export const parseRecipeJSON = (raw) => {
  
    // Remove markdown code fences if Gemini included them.
    // ```json\s* matches the opening fence with optional whitespace after it.
    // ```\s*     matches the closing fence with optional whitespace after it.
    // gi flag = case-insensitive, global (replace all occurrences)
    const cleaned = raw
      .replace(/```json\s*/gi, '')
      .replace(/```\s*/gi, '')
      .trim(); // remove leading/trailing whitespace
  
    // --- Primary parse attempt ---
    try {
      return JSON.parse(cleaned);
    } catch {
      // --- Fallback: extract JSON substring ---
      // If the primary parse fails, try to find the first { and last }
      // and parse just that portion. This handles cases where Gemini
      // added some stray text before or after the JSON object.
      const start = cleaned.indexOf('{');
      const end = cleaned.lastIndexOf('}');
  
      if (start !== -1 && end !== -1) {
        return JSON.parse(cleaned.slice(start, end + 1));
      }
  
      // If we still can't parse it, throw a clear error.
      // This will be caught by the controller's try/catch and passed to errorHandler.
      throw new Error('AI returned malformed JSON — could not parse recipe.');
    }
  };