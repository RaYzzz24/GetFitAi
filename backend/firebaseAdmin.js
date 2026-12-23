import admin from 'firebase-admin'
import dotenv from 'dotenv'

dotenv.config()

// Initialize Firebase Admin SDK
// Option 1: Using service account JSON file
const initializeFirebase = () => {
  try {
    // Check if FIREBASE_SERVICE_ACCOUNT_KEY is provided
    if (process.env.FIREBASE_SERVICE_ACCOUNT_KEY) {
      const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY)
      admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
      })
    } else if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
      // Use default credentials from environment variable
      admin.initializeApp({
        credential: admin.credential.applicationDefault(),
      })
    } else {
      // Development fallback - requires credentials setup
      console.warn('⚠️  Firebase Admin SDK not fully initialized. Please set FIREBASE_SERVICE_ACCOUNT_KEY or GOOGLE_APPLICATION_CREDENTIALS')
      admin.initializeApp({
        projectId: process.env.FIREBASE_PROJECT_ID,
      })
    }

    console.log('✅ Firebase Admin SDK initialized')
  } catch (error) {
    console.error('❌ Error initializing Firebase Admin SDK:', error.message)
    throw error
  }
}

// Initialize on import
initializeFirebase()

// Export Firestore instance
export const db = admin.firestore()
export const auth = admin.auth()

export default admin
