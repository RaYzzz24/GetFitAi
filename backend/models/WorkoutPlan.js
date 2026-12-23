import mongoose from 'mongoose'

const workoutPlanSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    name: {
      type: String,
      required: true,
      trim: true
    },
    description: String,
    duration: {
      type: Number,
      required: true // in minutes
    },
    difficulty: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced'],
      default: 'beginner'
    },
    exercises: [
      {
        name: String,
        sets: Number,
        reps: Number,
        duration: Number, // in seconds
        restPeriod: Number, // in seconds
        equipment: [String],
        videoUrl: String,
        notes: String
      }
    ],
    caloriesBurned: Number,
    targetMuscleGroups: [String],
    isActive: {
      type: Boolean,
      default: true
    },
    frequency: {
      type: String,
      enum: ['daily', 'weekly', 'custom'],
      default: 'weekly'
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

export default mongoose.model('WorkoutPlan', workoutPlanSchema)
