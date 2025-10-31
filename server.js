import dotenv from 'dotenv'
dotenv.config()
import express from 'express'
import cors from 'cors'
import feedbackRouter from './routes/feedbackRoutes.js'
import connectDB from './config/db.js'

const app = express()

app.use(cors())
app.use(express.json())

app.use('/api/feedback', feedbackRouter)

// connect DB and then start server
connectDB().finally(() => {
  const PORT = process.env.PORT || 5000
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`)
  })
})
