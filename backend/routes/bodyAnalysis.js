import express from 'express'
import BodyAnalysis from '../models/BodyAnalysis.js'
import UserProfile from '../models/UserProfile.js'

const router = express.Router()

// Constants for analysis cooldown
const ANALYSIS_COOLDOWN_DAYS = 30

// Check if user can perform body analysis (prevent spam)
router.get('/can-analyze', async (req, res) => {
  try {
    const profile = await UserProfile.findOne({ userId: req.userId })
    
    if (!profile) {
      return res.json({ canAnalyze: true, reason: 'first-time' })
    }

    // First time analyzing
    if (!profile.lastAnalysisDate) {
      return res.json({ canAnalyze: true, reason: 'first-time' })
    }

    // Check if cooldown period has passed
    const lastAnalysis = new Date(profile.lastAnalysisDate)
    const now = new Date()
    const daysSinceAnalysis = (now - lastAnalysis) / (1000 * 60 * 60 * 24)

    if (daysSinceAnalysis >= ANALYSIS_COOLDOWN_DAYS) {
      return res.json({ canAnalyze: true, reason: 'cooldown-expired' })
    }

    const daysRemaining = Math.ceil(ANALYSIS_COOLDOWN_DAYS - daysSinceAnalysis)
    res.json({ 
      canAnalyze: false, 
      reason: 'in-cooldown',
      daysRemaining,
      nextAnalysisDate: new Date(lastAnalysis.getTime() + ANALYSIS_COOLDOWN_DAYS * 24 * 60 * 60 * 1000)
    })
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

// Get body analysis
router.get('/', async (req, res) => {
  try {
    const analysis = await BodyAnalysis.findOne({ userId: req.userId })
    if (!analysis) {
      return res.status(404).json({ message: 'Analysis not found' })
    }
    res.json(analysis)
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

// Create/update body analysis with cooldown check
router.post('/analyze', async (req, res) => {
  try {
    const profile = await UserProfile.findOne({ userId: req.userId })
    
    // First time analyzing
    if (!profile) {
      return res.status(400).json({ message: 'User profile not found' })
    }

    // Check if user can analyze
    if (profile.lastAnalysisDate) {
      const lastAnalysis = new Date(profile.lastAnalysisDate)
      const now = new Date()
      const daysSinceAnalysis = (now - lastAnalysis) / (1000 * 60 * 60 * 24)

      if (daysSinceAnalysis < ANALYSIS_COOLDOWN_DAYS) {
        const daysRemaining = Math.ceil(ANALYSIS_COOLDOWN_DAYS - daysSinceAnalysis)
        return res.status(403).json({ 
          message: `You can analyze again in ${daysRemaining} days`,
          canAnalyze: false,
          daysRemaining,
          nextAnalysisDate: new Date(lastAnalysis.getTime() + ANALYSIS_COOLDOWN_DAYS * 24 * 60 * 60 * 1000)
        })
      }
    }

    // Perform analysis
    let analysis = await BodyAnalysis.findOne({ userId: req.userId })
    
    if (analysis) {
      Object.assign(analysis, req.body)
      await analysis.save()
    } else {
      analysis = new BodyAnalysis({
        userId: req.userId,
        ...req.body
      })
      await analysis.save()
    }

    // Update last analysis date in profile
    profile.lastAnalysisDate = new Date()
    await profile.save()

    res.status(201).json({ 
      message: 'Analysis created successfully',
      analysis,
      nextAnalysisAvailable: new Date(Date.now() + ANALYSIS_COOLDOWN_DAYS * 24 * 60 * 60 * 1000)
    })
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

// Create body analysis (legacy endpoint)
router.post('/', async (req, res) => {
  try {
    let analysis = await BodyAnalysis.findOne({ userId: req.userId })
    
    if (analysis) {
      Object.assign(analysis, req.body)
      await analysis.save()
      return res.json(analysis)
    }

    analysis = new BodyAnalysis({
      userId: req.userId,
      ...req.body
    })
    await analysis.save()
    res.status(201).json(analysis)
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

// Update body analysis
router.put('/', async (req, res) => {
  try {
    const analysis = await BodyAnalysis.findOneAndUpdate(
      { userId: req.userId },
      req.body,
      { new: true, upsert: true }
    )
    res.json(analysis)
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

// Update weight and track history
router.post('/weight', async (req, res) => {
  try {
    const { weight, note } = req.body
    
    if (!weight || weight <= 0) {
      return res.status(400).json({ message: 'Invalid weight' })
    }

    const profile = await UserProfile.findOne({ userId: req.userId })
    
    if (!profile) {
      return res.status(400).json({ message: 'User profile not found' })
    }

    // Add weight to history
    profile.weightHistory.push({
      weight,
      date: new Date(),
      note: note || null
    })

    // Update current weight
    profile.weight = weight
    await profile.save()

    res.json({ 
      message: 'Weight updated successfully',
      weight: profile.weight,
      weightHistory: profile.weightHistory,
      canAnalyzeNow: !profile.lastAnalysisDate || 
        (new Date() - new Date(profile.lastAnalysisDate)) / (1000 * 60 * 60 * 24) >= 30
    })
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

// Get weight history for charting
router.get('/weight-history', async (req, res) => {
  try {
    const profile = await UserProfile.findOne({ userId: req.userId })
    
    if (!profile || !profile.weightHistory) {
      return res.json({ weightHistory: [], lastAnalysisDate: null })
    }

    res.json({ 
      weightHistory: profile.weightHistory,
      lastAnalysisDate: profile.lastAnalysisDate
    })
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

export default router
