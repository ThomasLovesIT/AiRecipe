import express from 'express'
import {
    generateRecipe,
    tweakRecipe,
    saveRecipe,
    getRecipes,
    getRecipeById,
    deleteRecipe,
    toggleFavorite
}from '../controllers/recipeController.js'


const router = express.Router()

//Public Routes
router.post('/generate', generateRecipe )
router.post('/tweak', tweakRecipe )

router.post('/', saveRecipe )
router.get('/', getRecipes )
router.get('/:id', getRecipeById )
router.delete('/:id', deleteRecipe )
router.patch('/:id/favorite', toggleFavorite )

export default router