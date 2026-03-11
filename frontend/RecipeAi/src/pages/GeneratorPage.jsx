import React from 'react';
import { Sparkles, ChefHat } from 'lucide-react';
import PageWrapper from '../components/layout/PageWrapper';
import GeneratorForm from '../components/generator/GeneratorForm';
import RecipeCard from '../components/recipe/RecipeCard';
import TweakChat from '../components/recipe/TweakChat';
import { useRecipeGenerator } from '../hooks/useRecipeGenerator';

export default function GeneratorPage() {
  const { recipe, isGenerating } = useRecipeGenerator();

  return (
    <PageWrapper>
      {/* Header */}
      <div className="pt-6 pb-4 px-4 sm:px-6 lg:px-8 max-w-3xl mx-auto">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 bg-amber-500/10 rounded-xl flex items-center justify-center">
            <ChefHat className="w-6 h-6 text-amber-500" />
          </div>
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-white">
            Create Recipe
          </h1>
        </div>
        <p className="text-zinc-600 dark:text-zinc-400 text-sm">
          Tell me what you have, and I'll craft the perfect dish.
        </p>
      </div>

      {/* Main Content Area */}
      <div className="px-4 sm:px-6 lg:px-8 max-w-3xl mx-auto pb-6">
        {/* State 1: Generating Loading State */}
        {isGenerating && !recipe && (
          <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
            <div className="relative w-16 h-16 mb-6">
              <div className="absolute inset-0 border-4 border-amber-500/20 rounded-full"></div>
              <div className="absolute inset-0 border-4 border-amber-500 rounded-full border-t-transparent animate-spin"></div>
              <Sparkles className="absolute inset-0 m-auto w-6 h-6 text-amber-500 animate-pulse" />
            </div>
            <h3 className="text-lg font-semibold text-zinc-900 dark:text-white mb-2">
              Crafting your recipe...
            </h3>
            <p className="text-zinc-500 dark:text-zinc-400 text-sm max-w-[250px]">
              Analyzing ingredients and determining the optimal cooking method.
            </p>
          </div>
        )}

        {/* State 2: Show Form when no recipe exists and not generating */}
        {!isGenerating && !recipe && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <GeneratorForm />
          </div>
        )}

        {/* State 3: Show Generated Recipe and Tweak Chat */}
        {recipe && (
          <div className="animate-in fade-in zoom-in-95 duration-500 space-y-6">
            <RecipeCard recipe={recipe} isGenerating={isGenerating} />
            <TweakChat />
          </div>
        )}
      </div>
    </PageWrapper>
  );
}