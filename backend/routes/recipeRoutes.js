import express from 'express'



const router = express.Router()

//Public Routes
router.post('/recipes/genereate', generateRecipe )
router.post('/recipes/tweak', tweakRecipe )

router.post('/recipes', saveRecipe )
router.get('/recipes', getAllRecipe )
router.get('/recipes/:id', getRecipe )
router.delete('/recipes/:id', deleteRecipe )
router.patch('/recipes/:id/favorite', favoriteRecipe )

export default router