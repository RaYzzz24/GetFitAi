import express from 'express'
import UserProfile from '../models/UserProfile.js'

const router = express.Router()

// Get user profile
router.get('/', async (req, res) => {
  try {
    const profile = await UserProfile.findOne({ userId: req.userId })
    if (!profile) {
      return res.status(404).json({ message: 'Profile not found' })
    }
    res.json(profile)
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

// Create or update profile - uses upsert so it works on first save and updates
router.post('/', async (req, res) => {
  try {
    const { name, age, gender, height, weight, activity, goal, diet, metrics, aiData, progress } = req.body

    const profile = await UserProfile.findOneAndUpdate(
      { userId: req.userId },
      {
        userId: req.userId,
        name,
        age,
        gender,
        height,
        weight,
        activity,
        goal,
        diet,
        metrics,
        aiData,
        progress: progress || { water: 0, sleep: 0, steps: 0, calories: 0, completedSets: {} },
        updatedAt: new Date()
      },
      { new: true, upsert: true }
    )

    res.status(201).json(profile)
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

// Update measurements
router.put('/measurements', async (req, res) => {
  try {
    const { height, weight } = req.body
    const profile = await UserProfile.findOneAndUpdate(
      { userId: req.userId },
      { height, weight, updatedAt: new Date() },
      { new: true }
    )
    res.json(profile)
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

// Update progress
router.put('/progress', async (req, res) => {
  try {
    const profile = await UserProfile.findOneAndUpdate(
      { userId: req.userId },
      { progress: req.body, updatedAt: new Date() },
      { new: true }
    )
    res.json(profile)
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

export default router
