import mongoose from 'mongoose'

const userProfileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true
    },
    // Onboarding collected data
    name: String,
    age: Number,
    gender: { type: String, enum: ['male', 'female', 'other'], default: 'male' },
    height: Number, // in cm
    weight: Number, // in kg
    goal: { type: String, enum: ['lose_weight', 'gain_muscle', 'stay_fit'], default: 'lose_weight' },
    diet: String, // any, vegetarian, vegan, keto, paleo, halal
    activity: { type: String, enum: ['sedentary', 'light', 'moderate', 'active', 'very_active'], default: 'moderate' },
    
    // Calculated metrics
    metrics: {
      bmi: Number,
      bmr: Number,
      tdee: Number
    },
    
    // AI-generated plan
    aiData: mongoose.Schema.Types.Mixed,
    
    // Analysis tracking - prevents user from re-analyzing too frequently
    lastAnalysisDate: {
      type: Date,
      default: null
    },
    
    // Weight history for journey tracking
    weightHistory: [
      {
        weight: Number,
        date: {
          type: Date,
          default: Date.now
        },
        note: String
      }
    ],
    
    // Legacy fields (keeping for compatibility)
    targetWeight: Number,
    activityLevel: {
      type: String,
      enum: ['sedentary', 'light', 'moderate', 'active', 'veryActive']
    },
    dietaryPreferences: [String],
    allergies: [String],
    injuries: [String],
    bodyMeasurements: {
      chest: Number,
      waist: Number,
      hips: Number,
      biceps: Number,
      thighs: Number
    },
    progress: {
      totalWorkoutsDone: {
        type: Number,
        default: 0
      },
      totalCaloriesBurned: {
        type: Number,
        default: 0
      },
      streakDays: {
        type: Number,
        default: 0
      },
      lastWorkoutDate: Date
    },
    createdAt: {
      type: Date,
      default: Date.now
    },
    updatedAt: {
      type: Date,
      default: Date.now
    }
  },
  { timestamps: true }
)

export default mongoose.model('UserProfile', userProfileSchema)
