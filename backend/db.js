import mongoose from 'mongoose'
import dotenv from 'dotenv'

dotenv.config()

const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/getfit-ai'
    
    console.log('🔗 Attempting to connect to MongoDB...')
    
    await mongoose.connect(mongoURI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    })
    
    console.log('✅ MongoDB Connected Successfully')
    return mongoose.connection
  } catch (error) {
    console.error('❌ Failed to connect to MongoDB:', error.message)
    console.log('\n📋 Troubleshooting Tips:')
    console.log('   1. Make sure MongoDB is running locally')
    console.log('   2. Start MongoDB with: mongod')
    console.log('   3. Verify it\'s running on localhost:27017')
    console.log('   4. Check MONGODB_URI in .env file')
    process.exit(1)
  }
}

export default connectDB
