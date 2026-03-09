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
import protect from '../middleware/auth.js';
import { uploadResultPhoto as resultPhotoUpload } from '../middleware/upload.js';


const router = express.Router()
router.use(protect)
//Public Routes
router.post('/generate', generateRecipe )
router.post('/tweak', tweakRecipe )

router.post('/', saveRecipe )
router.get('/', getRecipes )
router.get('/:id', getRecipeById )
router.delete('/:id', deleteRecipe )
router.patch('/:id/favorite', toggleFavorite )
router.patch('/:id/result-photo', resultPhotoUpload, uploadResultPhoto);

export default router