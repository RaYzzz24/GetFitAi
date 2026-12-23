import express from 'express'
import AIChat from '../models/AIChat.js'
import { generatePlan, chatWithCoach } from '../services/openai.js'

const router = express.Router()

// Generate fitness plan with Gemini API
router.post('/generate-plan', async (req, res) => {
  try {
    const { age, height, weight, activity, goal, diet } = req.body

    if (!age || !height || !weight || !activity || !goal) {
      return res.status(400).json({
        message: 'Missing required fields: age, height, weight, activity, goal'
      })
    }

    const result = await generatePlan({ age, height, weight, activity, goal, diet: diet || 'any' })

    res.json({
      output: result.output,
      raw: result.raw
    })
  } catch (error) {
    const message = error.message || 'Something went wrong'
    const isLoading = message.toLowerCase().includes('loading')

    if (isLoading) {
      return res.status(503).json({
        message: 'Model is loading. Please retry in a few seconds.',
        retryable: true
      })
    }

    res.status(500).json({ message })
  }
})

// AI Coach Chat - Send message and get response
router.post('/message', async (req, res) => {
  try {
    const { message, profile, conversationId } = req.body

    if (!message || !profile) {
      return res.status(400).json({
        message: 'Missing required fields: message, profile'
      })
    }

    const result = await chatWithCoach(message, profile)

    // Save to database with proper schema
    const chatId = conversationId || `conv_${req.userId}_${Date.now()}`
    
    // Find or create conversation
    let chat = await AIChat.findOne({ userId: req.userId, conversationId: chatId })
    if (!chat) {
      chat = new AIChat({
        userId: req.userId,
        conversationId: chatId,
        messages: [],
        topic: 'fitness'
      })
    }
    
    // Add user message and assistant response
    chat.messages.push({ role: 'user', content: message })
    chat.messages.push({ role: 'assistant', content: result.output })
    await chat.save()

    res.json({
      output: result.output,
      raw: result.raw,
      conversationId: chatId
    })
  } catch (error) {
    const message = error.message || 'Something went wrong'
    res.status(500).json({ message })
  }
})

// Get chat history
router.get('/', async (req, res) => {
  try {
    const chats = await AIChat.find({ userId: req.userId }).sort({ createdAt: -1 })
    res.json(chats)
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

// Get single chat
router.get('/:id', async (req, res) => {
  try {
    const chat = await AIChat.findOne({ _id: req.params.id, userId: req.userId })
    if (!chat) {
      return res.status(404).json({ message: 'Chat not found' })
    }
    res.json(chat)
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

// Create chat message
router.post('/', async (req, res) => {
  try {
    const { message, response } = req.body
    
    const chat = new AIChat({
      userId: req.userId,
      message,
      response,
      timestamp: new Date()
    })

    await chat.save()
    res.status(201).json(chat)
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

// Delete chat
router.delete('/:id', async (req, res) => {
  try {
    const chat = await AIChat.findOneAndDelete({ _id: req.params.id, userId: req.userId })
    if (!chat) {
      return res.status(404).json({ message: 'Chat not found' })
    }
    res.json({ message: 'Chat deleted' })
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

export default router
