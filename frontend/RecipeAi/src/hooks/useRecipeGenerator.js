import { useState } from 'react';
import toast from 'react-hot-toast';
import { streamRecipe } from '../services/aiService';
import { API_PATHS } from '../services/apiPath';
import { saveRecipe as apiSaveRecipe } from '../services/apiService';

export function useRecipeGenerator() {
  const [recipe, setRecipe] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isTweaking, setIsTweaking] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [chatHistory, setChatHistory] = useState([]);

  const generate = async (formData) => {
    setIsGenerating(true);
    setRecipe(null);
    setChatHistory([]);
    setIsSaved(false);

    await streamRecipe(
      API_PATHS.RECIPES.GENERATE,
      formData,
      (partialString) => {
        // Optional: Can be used to show typing indicator later
      },
      (finalRecipe) => {
        setRecipe(finalRecipe);
        setIsGenerating(false);
        toast.success('Recipe generated!');
      },
      (error) => {
        setIsGenerating(false);
        toast.error(error.message || 'Failed to generate recipe');
      }
    );
  };

  const tweak = async (instruction) => {
    if (!recipe) return;
    setIsTweaking(true);

    const updatedHistory = [...chatHistory, { role: 'user', content: instruction }];
    setChatHistory(updatedHistory);

    await streamRecipe(
      API_PATHS.RECIPES.TWEAK,
      { recipe, chatHistory: updatedHistory },
      (partialString) => {},
      (updatedRecipe) => {
        setRecipe(updatedRecipe);
        setChatHistory([...updatedHistory, { role: 'assistant', content: updatedRecipe.tweakSummary }]);
        setIsTweaking(false);
        setIsSaved(false); // Reset saved state because the recipe changed
      },
      (error) => {
        setIsTweaking(false);
        toast.error(error.message || 'Failed to tweak recipe');
      }
    );
  };

  const save = async () => {
    if (!recipe) return;
    try {
      await apiSaveRecipe(recipe);
      setIsSaved(true);
      toast.success('Saved to Cookbook!');
    } catch (error) {
      toast.error('Failed to save recipe');
    }
  };

  const reset = () => {
    setRecipe(null);
    setChatHistory([]);
    setIsGenerating(false);
    setIsTweaking(false);
    setIsSaved(false);
  };

  return { recipe, isGenerating, isTweaking, isSaved, chatHistory, generate, tweak, save, reset };
}