import express from 'express'
import WorkoutPlan from '../models/WorkoutPlan.js'

const router = express.Router()

// Get all workouts
router.get('/', async (req, res) => {
  try {
    const workouts = await WorkoutPlan.find({ userId: req.userId })
    res.json(workouts)
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

// Get single workout
router.get('/:id', async (req, res) => {
  try {
    const workout = await WorkoutPlan.findOne({ _id: req.params.id, userId: req.userId })
    if (!workout) {
      return res.status(404).json({ message: 'Workout not found' })
    }
    res.json(workout)
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

// Create workout
router.post('/', async (req, res) => {
  try {
    const workout = new WorkoutPlan({
      userId: req.userId,
      ...req.body
    })
    await workout.save()
    res.status(201).json(workout)
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

// Update workout
router.put('/:id', async (req, res) => {
  try {
    const workout = await WorkoutPlan.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      req.body,
      { new: true }
    )
    if (!workout) {
      return res.status(404).json({ message: 'Workout not found' })
    }
    res.json(workout)
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

// Delete workout
router.delete('/:id', async (req, res) => {
  try {
    const workout = await WorkoutPlan.findOneAndDelete({ _id: req.params.id, userId: req.userId })
    if (!workout) {
      return res.status(404).json({ message: 'Workout not found' })
    }
    res.json({ message: 'Workout deleted' })
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

export default router
