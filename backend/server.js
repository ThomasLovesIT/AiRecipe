import dotenv from 'dotenv'
dotenv.config()
import express from 'express'
import cors from 'cors'
import errorHandler from './middleware/errorHandler.js'
import connectDB from './config/db.js'
import authRoutes from './routes/authRoutes.js'
import errorhandler from './middleware/errorHandler.js'
import recipeRoutes from './routes/recipeRoutes.js'

const app = express()

connectDB()

app.use(
    cors({
        origin: '*',
        methods: ['GET', 'POST', 'PUT','DELETE'],
        allowedHeaders: ['Content-Type', 'Authorization']
    })
);
app.use(express.json())

//start server
app.use('/api/auth', authRoutes)
app.use('/api/recipe', recipeRoutes)
app.use(errorhandler)
const PORT = process.env.PORT || 5000
app.listen(PORT, () => {
    console.log(`server running successfully`)
});

process.on('unhandledRejection', (err) => {
    console.error(`error: ${err.message}`)
    process.exit(1)

})