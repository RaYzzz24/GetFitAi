import mongoose from 'mongoose'

const bodyAnalysisSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    date: {
      type: Date,
      default: Date.now
    },
    weight: Number,
    bodyFatPercentage: Number,
    muscleMass: Number,
    bmi: Number,
    measurements: {
      chest: Number,
      waist: Number,
      hips: Number,
      biceps: Number,
      thighs: Number,
      calves: Number
    },
    photos: [
      {
        type: String, // URL to stored photo
        date: Date,
        angle: String // front, side, back
      }
    ],
    notes: String,
    progressNotes: String,
    createdAt: {
      type: Date,
      default: Date.now
    }
  },
  { timestamps: true }
)

export default mongoose.model('BodyAnalysis', bodyAnalysisSchema)
