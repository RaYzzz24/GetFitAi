// API Configuration
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

// Helper function to get token from localStorage
const getToken = () => localStorage.getItem('token')

// Helper function to make API requests
const apiCall = async (endpoint, options = {}) => {
  const url = `${API_BASE_URL}${endpoint}`
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers
  }

  const token = getToken()
  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  const response = await fetch(url, {
    ...options,
    headers
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.message || 'API request failed')
  }

  return response.json()
}

// Auth API
export const authAPI = {
  register: async (email, password, firstName, lastName) => {
    return apiCall('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password, firstName, lastName })
    })
  },

  login: async (email, password) => {
    return apiCall('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    })
  },

  getCurrentUser: async () => {
    return apiCall('/auth/me')
  },

  updateProfile: async (profileData) => {
    return apiCall('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(profileData)
    })
  }
}

// User Profile API
export const profileAPI = {
  getProfile: async () => {
    return apiCall('/profile')
  },

  createProfile: async (profileData) => {
    return apiCall('/profile', {
      method: 'POST',
      body: JSON.stringify(profileData)
    })
  },

  updateMeasurements: async (measurements) => {
    return apiCall('/profile/measurements', {
      method: 'PUT',
      body: JSON.stringify(measurements)
    })
  },

  updateProgress: async (progressData) => {
    return apiCall('/profile/progress', {
      method: 'PUT',
      body: JSON.stringify(progressData)
    })
  }
}

// Workout API
export const workoutAPI = {
  getAllWorkouts: async () => {
    return apiCall('/workout')
  },

  getWorkout: async (id) => {
    return apiCall(`/workout/${id}`)
  },

  createWorkout: async (workoutData) => {
    return apiCall('/workout', {
      method: 'POST',
      body: JSON.stringify(workoutData)
    })
  },

  updateWorkout: async (id, workoutData) => {
    return apiCall(`/workout/${id}`, {
      method: 'PUT',
      body: JSON.stringify(workoutData)
    })
  },

  deleteWorkout: async (id) => {
    return apiCall(`/workout/${id}`, {
      method: 'DELETE'
    })
  }
}

// Body Analysis API
export const bodyAnalysisAPI = {
  getAllAnalysis: async () => {
    return apiCall('/body-analysis')
  },

  getAnalysis: async (id) => {
    return apiCall(`/body-analysis/${id}`)
  },

  canAnalyze: async () => {
    return apiCall('/body-analysis/can-analyze')
  },

  createAnalysis: async (analysisData) => {
    return apiCall('/body-analysis', {
      method: 'POST',
      body: JSON.stringify(analysisData)
    })
  },

  performAnalysis: async (analysisData) => {
    return apiCall('/body-analysis/analyze', {
      method: 'POST',
      body: JSON.stringify(analysisData)
    })
  },

  updateAnalysis: async (id, analysisData) => {
    return apiCall(`/body-analysis/${id}`, {
      method: 'PUT',
      body: JSON.stringify(analysisData)
    })
  },

  deleteAnalysis: async (id) => {
    return apiCall(`/body-analysis/${id}`, {
      method: 'DELETE'
    })
  },

  updateWeight: async (weight, note) => {
    return apiCall('/body-analysis/weight', {
      method: 'POST',
      body: JSON.stringify({ weight, note })
    })
  },

  getWeightHistory: async () => {
    return apiCall('/body-analysis/weight-history')
  }
}

import { createDemoCoachReply, createDemoPlan } from './demoPlan'

// AI Chat API is now demo-only and does not call a paid model.
export const aiChatAPI = {
  getAllConversations: async () => {
    return apiCall('/ai-chat')
  },

  generatePlan: async (userData) => {
    return createDemoPlan(userData)
  },

  getConversation: async (conversationId) => {
    return apiCall(`/ai-chat/${conversationId}`)
  },

  createConversation: async (conversationData) => {
    return apiCall('/ai-chat', {
      method: 'POST',
      body: JSON.stringify(conversationData)
    })
  },

  addMessage: async (conversationId, role, content) => {
    return {
      conversationId,
      output: createDemoCoachReply(content, {}),
      raw: { demo: true, role },
    }
  },

  deleteConversation: async (conversationId) => {
    return apiCall(`/ai-chat/${conversationId}`, {
      method: 'DELETE'
    })
  }
}

export default {
  authAPI,
  profileAPI,
  workoutAPI,
  bodyAnalysisAPI,
  aiChatAPI
}
