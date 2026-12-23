import { createContext, useContext, useState, useEffect } from 'react'
import { auth, googleProvider, db } from '../firebase'
import { signInWithPopup, signOut, onAuthStateChanged } from 'firebase/auth'
import { doc, getDoc, setDoc } from 'firebase/firestore'

const AuthContext = createContext()

export const useAuth = () => useContext(AuthContext)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    // Listen for Firebase Auth state changes and fetch profile from backend
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser)
      if (currentUser) {
        try {
          // Get JWT token from backend login
          let token = localStorage.getItem('token')
          
          // If no token exists but user is Firebase authenticated, generate JWT from backend
          if (!token) {
            console.log('No JWT token found, requesting from backend for Firebase user:', currentUser.email)
            try {
              const res = await fetch(import.meta.env.VITE_API_URL + '/auth/google-login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  email: currentUser.email,
                  displayName: currentUser.displayName,
                  uid: currentUser.uid
                })
              })
              
              if (res.ok) {
                const data = await res.json()
                token = data.token
                localStorage.setItem('token', token)
                console.log('✅ JWT token generated from Firebase user')
              } else {
                console.error('Failed to get token from backend:', await res.text())
              }
            } catch (err) {
              console.error("Error getting JWT token from backend:", err)
            }
          }
          
          // Now fetch profile with token if available
          if (token) {
            const res = await fetch(import.meta.env.VITE_API_URL + '/profile', {
              headers: { 'Authorization': `Bearer ${token}` }
            })
            if (res.ok) {
              const profileData = await res.json()
              setProfile(profileData)
            } else {
              setProfile(null)
            }
          } else {
            setProfile(null)
          }
        } catch (err) {
          console.error("Error fetching profile:", err)
          setProfile(null)
        }
      } else {
        setProfile(null)
      }
      setLoading(false)
    })

    return unsubscribe
  }, [])

  const loginWithGoogle = async () => {
    try {
      setError(null)
      setLoading(true)
      // Open Firebase Google Auth Popup
      const result = await signInWithPopup(auth, googleProvider)
      const firebaseUser = result.user

      // Exchange Firebase credentials for JWT token from backend
      const res = await fetch(import.meta.env.VITE_API_URL + '/auth/google-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: firebaseUser.email,
          displayName: firebaseUser.displayName,
          uid: firebaseUser.uid
        })
      })

      if (!res.ok) {
        const errData = await res.json()
        throw new Error(errData.message || 'Failed to authenticate with backend')
      }

      const data = await res.json()
      // Store JWT token
      localStorage.setItem('token', data.token)

      // Fetch user profile from backend after storing token
      try {
        const profileRes = await fetch(import.meta.env.VITE_API_URL + '/profile', {
          headers: { 'Authorization': `Bearer ${data.token}` }
        })
        if (profileRes.ok) {
          const profileData = await profileRes.json()
          setProfile(profileData)
        } else {
          setProfile(null) // No profile yet, user needs to complete onboarding
        }
      } catch (err) {
        console.error("Error fetching profile after login:", err)
        setProfile(null)
      } finally {
        setLoading(false)
      }

      return firebaseUser
    } catch (e) {
      console.error("Firebase Login Error:", e)
      setError(e.message)
      setLoading(false)
      throw e
    }
  }

  const logout = async () => {
    try {
      await signOut(auth)
      localStorage.removeItem('token')
      setUser(null)
      setProfile(null)
    } catch (e) {
      console.error("Logout Error:", e)
      setError(e.message)
    }
  }

  // Save the full profile to MongoDB backend
  const saveProfile = async (profileData) => {
    if (!user) throw new Error("Must be logged in to save profile")
    try {
      setError(null)
      const token = localStorage.getItem('token')
      if (!token) {
        throw new Error("No authentication token found. Please log in again.")
      }

      const res = await fetch(import.meta.env.VITE_API_URL + '/profile', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(profileData)
      })
      
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}))
        throw new Error(errorData.message || `Profile save failed: ${res.status}`)
      }
      
      const saved = await res.json()
      setProfile(saved)
      return saved
    } catch (e) {
      console.error("Save Profile Error:", e)
      setError(e.message)
      throw e
    }
  }

  // Ensure JWT token is available (generate if missing)
  const getOrGenerateToken = async () => {
    let token = localStorage.getItem('token')
    if (token) return token

    if (!user) {
      throw new Error('No user logged in')
    }

    try {
      console.log('Generating JWT token for Firebase user:', user.email)
      const res = await fetch(import.meta.env.VITE_API_URL + '/auth/google-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: user.email,
          displayName: user.displayName,
          uid: user.uid
        })
      })

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}))
        throw new Error(errData.message || `Failed to generate token: ${res.status}`)
      }

      const data = await res.json()
      token = data.token
      localStorage.setItem('token', token)
      console.log('✅ JWT token generated and stored')
      return token
    } catch (err) {
      console.error('Failed to generate JWT token:', err)
      throw err
    }
  }

  const value = {
    user,
    profile,
    loading,
    error,
    loginWithGoogle,
    logout,
    saveProfile,
    getOrGenerateToken,
    isAuthenticated: !!user
  }

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  )
}
