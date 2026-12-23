import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import connectDB from './db.js'

// Load environment variables
dotenv.config()

const app = express()
const PORT = process.env.PORT || 5000

// Connect to MongoDB
await connectDB()

// Middleware
app.use(express.json())
app.use(cors({
  origin: (origin, callback) => {
    const allowedOrigins = [
      'http://localhost:5173',
      'http://localhost:5174',
      'http://localhost:5175',
      process.env.FRONTEND_URL
    ]
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true)
    } else {
      callback(new Error('Not allowed by CORS'))
    }
  },
  credentials: true
}))

// Import routes
import authRoutes from './routes/auth.js'
import userProfileRoutes from './routes/userProfile.js'
import workoutRoutes from './routes/workout.js'
import bodyAnalysisRoutes from './routes/bodyAnalysis.js'
import aiChatRoutes from './routes/aiChat.js'
import { authMiddleware } from './middleware/auth.js'

console.log('✅ Backend initialized with MongoDB')

// Public routes
app.use('/api/auth', authRoutes)

// Protected routes (require authentication)
app.use('/api/profile', authMiddleware, userProfileRoutes)
app.use('/api/workout', authMiddleware, workoutRoutes)
app.use('/api/body-analysis', authMiddleware, bodyAnalysisRoutes)
app.use('/api/ai-chat', authMiddleware, aiChatRoutes)

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({ message: 'Server is running' })
})

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack)
  res.status(500).json({ message: 'Something went wrong', error: err.message })
})

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' })
})

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
  console.log(`Health check: http://localhost:${PORT}/health`)
})

export default app
