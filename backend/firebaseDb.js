import admin from 'firebase-admin'
import dotenv from 'dotenv'

dotenv.config()

// Initialize Firebase Admin SDK
let db = null
let auth = null
let isFirebaseAvailable = false

try {
  // First, check if we have credentials
  if (process.env.FIREBASE_SERVICE_ACCOUNT_KEY) {
    try {
      const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY)
      admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
        projectId: serviceAccount.project_id || process.env.FIREBASE_PROJECT_ID,
      })
      console.log('✅ Firebase initialized with service account')
      isFirebaseAvailable = true
    } catch (e) {
      console.warn('⚠️  Failed to parse service account key')
    }
  } else if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    try {
      admin.initializeApp({
        credential: admin.credential.applicationDefault(),
        projectId: process.env.FIREBASE_PROJECT_ID,
      })
      console.log('✅ Firebase initialized with application default credentials')
      isFirebaseAvailable = true
    } catch (e) {
      console.warn('⚠️  Could not use application default credentials')
    }
  }

  // If initialized, get db and auth
  if (admin.apps.length > 0) {
    try {
      db = admin.firestore()
      auth = admin.auth()
      isFirebaseAvailable = true
    } catch (error) {
      console.warn('⚠️  Error accessing Firestore/Auth:', error.message)
    }
  }
} catch (error) {
  console.warn('⚠️  Firebase initialization error:', error.message)
}

if (!isFirebaseAvailable) {
  console.log(`
╔════════════════════════════════════════════════════════════╗
║  ⚠️  Firebase Firestore NOT configured                      ║
╠════════════════════════════════════════════════════════════╣
║  To use Firebase, add credentials to .env:                ║
║                                                            ║
║  Option 1: Service Account (Recommended)                   ║
║  1. Go to Firebase Console > Project Settings              ║
║  2. Service Accounts > Generate New Private Key            ║
║  3. Copy the entire JSON                                   ║
║  4. Add to .env:                                           ║
║     FIREBASE_SERVICE_ACCOUNT_KEY='[paste json here]'       ║
║                                                            ║
║  Option 2: Use Firebase Emulator                           ║
║  1. Install Firebase CLI: npm install -g firebase-tools   ║
║  2. Run: firebase emulators:start                          ║
║  3. Set: FIREBASE_EMULATOR_HOST=localhost:9099             ║
║                                                            ║
║  Using in-memory mock for now (data not persisted)        ║
╚════════════════════════════════════════════════════════════╝
  `)
  
  // Create a simple in-memory mock for development
  const mockData = {}
  
  db = {
    collection: (name) => ({
      doc: (id) => ({
        get: async () => ({
          exists: mockData[name]?.[id] ? true : false,
          data: () => mockData[name]?.[id] || {},
          id
        }),
        set: async (data, opts) => {
          if (!mockData[name]) mockData[name] = {}
          if (opts?.merge) {
            mockData[name][id] = { ...mockData[name][id], ...data }
          } else {
            mockData[name][id] = data
          }
          console.log(`📝 Mock DB: Set ${name}/${id}`)
        },
        delete: async () => {
          if (mockData[name]) delete mockData[name][id]
          console.log(`🗑️  Mock DB: Delete ${name}/${id}`)
        }
      }),
      where: () => ({
        orderBy: () => ({
          get: async () => ({
            docs: Object.entries(mockData[name] || {}).map(([id, data]) => ({
              id,
              data: () => data,
              exists: true
            }))
          })
        })
      }),
      add: async (data) => {
        const id = Date.now().toString()
        if (!mockData[name]) mockData[name] = {}
        mockData[name][id] = data
        console.log(`📝 Mock DB: Add ${name}/${id}`)
        return { id }
      }
    })
  }

  auth = {
    createUser: async (userData) => {
      const uid = 'mock_' + Date.now()
      console.log(`👤 Mock Auth: Create user ${uid}`)
      return { uid, email: userData.email, displayName: userData.displayName }
    },
    getUserByEmail: async (email) => {
      throw { code: 'auth/user-not-found', message: 'Mock: User not found' }
    },
    getUser: async (uid) => {
      console.log(`👤 Mock Auth: Get user ${uid}`)
      return { uid, email: 'mock@example.com' }
    },
    verifyIdToken: async (token) => {
      console.log(`🔐 Mock Auth: Verify token`)
      return { uid: 'mock_user', email: 'mock@example.com' }
    }
  }
}

export { db, auth  }
export const getFirestoreRef = (collection) => db.collection(collection)
export const saveUserProfile = async (userId, profileData) => {
  await db.collection('users').doc(userId).set(profileData, { merge: true })
  return userId
}
export const getUserProfile = async (userId) => {
  const doc = await db.collection('users').doc(userId).get()
  return doc.exists ? doc.data() : null
}

export default admin
