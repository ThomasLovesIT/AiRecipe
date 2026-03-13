import { BASE_URL } from './apiPath';

export const streamRecipe = async (endpoint, payload, onChunk, onDone, onError) => {
  const token = localStorage.getItem('token');
  
  try {
    const response = await fetch(`${BASE_URL}${endpoint}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || 'Failed to connect to AI service');
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder('utf-8');
    let accumulatedString = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value, { stream: true });
      const lines = chunk.split('\n');

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const dataStr = line.replace('data: ', '').trim();
          if (!dataStr) continue;

          try {
            const parsedData = JSON.parse(dataStr);
            
            if (parsedData.done) {
              try {
                // 1. Clean the accumulated string (remove Markdown ```json wrappers)
                let cleanJson = accumulatedString.trim();
                if (cleanJson.startsWith('```')) {
                  // Strip the starting ```json or ```
                  cleanJson = cleanJson.replace(/^```(?:json)?\n?/i, '');
                  // Strip the ending ```
                  cleanJson = cleanJson.replace(/\n?```$/i, '');
                }

                // 2. Parse the clean string
                const finalRecipe = JSON.parse(cleanJson.trim());
                onDone(finalRecipe);
                return; // Exit successfully
              } catch (parseError) {
                console.error("Failed to parse final AI string:", accumulatedString);
                // 3. IMPORTANT: Tell the UI to stop spinning!
                onError(new Error("AI returned invalid formatting. Please try again."));
                return; 
              }
            } else if (parsedData.chunk) {
              accumulatedString += parsedData.chunk;
              onChunk(accumulatedString);
            }
          } catch (e) {
            console.error('Error parsing individual SSE chunk:', e);
          }
        }
      }
    }
  } catch (error) {
    onError(error);
  }
};