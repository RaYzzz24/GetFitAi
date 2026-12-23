import express from 'express'
import bcryptjs from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { body, validationResult } from 'express-validator'
import User from '../models/User.js'

const router = express.Router()
const JWT_SECRET = process.env.JWT_SECRET

// Register
router.post('/register', [
  body('email').isEmail(),
  body('password').isLength({ min: 6 }),
  body('firstName').notEmpty(),
  body('lastName').notEmpty()
], async (req, res) => {
  try {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() })
    }

    const { email, password, firstName, lastName } = req.body
    
    // Check if user exists
    let user = await User.findOne({ email })
    if (user) {
      return res.status(400).json({ message: 'User already exists' })
    }

    // Hash password
    const salt = await bcryptjs.genSalt(10)
    const hashedPassword = await bcryptjs.hash(password, salt)

    // Create user
    user = new User({
      email,
      password: hashedPassword,
      firstName,
      lastName
    })

    await user.save()

    // Create JWT
    const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: '7d' })

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: { id: user._id, email: user.email, firstName, lastName }
    })
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

// Login
router.post('/login', [
  body('email').isEmail(),
  body('password').notEmpty()
], async (req, res) => {
  try {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() })
    }

    const { email, password } = req.body

    // Check user
    const user = await User.findOne({ email })
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' })
    }

    // Check password
    const isPasswordValid = await bcryptjs.compare(password, user.password)
    if (!isPasswordValid) {
      return res.status(400).json({ message: 'Invalid credentials' })
    }

    // Create JWT
    const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: '7d' })

    res.json({
      message: 'Login successful',
      token,
      user: { id: user._id, email: user.email, firstName: user.firstName, lastName: user.lastName }
    })
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

// Get current user
router.get('/me', async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1]
    if (!token) {
      return res.status(401).json({ message: 'No token provided' })
    }

    const decoded = jwt.verify(token, JWT_SECRET)
    const user = await User.findById(decoded.userId)

    if (!user) {
      return res.status(404).json({ message: 'User not found' })
    }

    res.json({ user: { id: user._id, email: user.email, firstName: user.firstName, lastName: user.lastName } })
  } catch (error) {
    res.status(401).json({ message: 'Invalid token' })
  }
})

// Google Firebase Login - Creates user if not exists, returns JWT
router.post('/google-login', async (req, res) => {
  try {
    const { email, displayName, uid } = req.body

    if (!email || !uid) {
      return res.status(400).json({ message: 'Email and UID required' })
    }

    // Check if user exists
    let user = await User.findOne({ email })

    if (!user) {
      // Create new user from Google Auth
      const [firstName = 'User', lastName = ''] = (displayName || '').split(' ')
      user = new User({
        email,
        firstName: firstName,
        lastName: lastName,
        password: uid // Store Firebase UID as password (won't be used)
      })
      await user.save()
      console.log('✅ New user created from Google Auth:', email)
    }

    // Create JWT token for this user
    const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: '7d' })

    res.json({
      message: 'Google login successful',
      token,
      user: { 
        id: user._id, 
        email: user.email, 
        firstName: user.firstName, 
        lastName: user.lastName,
        displayName: `${user.firstName} ${user.lastName}`.trim()
      }
    })
  } catch (error) {
    console.error('Google login error:', error)
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

export default router
