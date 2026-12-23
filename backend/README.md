# GetFit AI Backend Setup Guide

## Overview
This MongoDB backend provides multi-account data storage and management for the GetFit AI fitness application.

## Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or MongoDB Atlas account)
- npm or yarn

## Installation

### 1. Install Dependencies
```bash
cd backend
npm install
```

### 2. Set Up Environment Variables
Create a `.env` file in the backend directory:

```bash
# MongoDB Connection
MONGODB_URI=mongodb://localhost:27017/getfit-ai
# Or use MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/getfit-ai

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_change_this
JWT_EXPIRE=7d

# Server Configuration
PORT=5000
NODE_ENV=development

# Frontend URL (for CORS)
FRONTEND_URL=http://localhost:5173

# OpenAI API
OPENAI_API_KEY=sk-proj-your-openai-api-key-here
```

### 3. MongoDB Setup

**Option A: Local MongoDB**
```bash
# Make sure MongoDB is installed and running
mongod
```

**Option B: MongoDB Atlas (Cloud)**
1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free account
3. Create a new cluster
4. Get connection string
5. Update `MONGODB_URI` in `.env`

## Running the Backend

### Development Mode (with hot reload)
```bash
npm run dev
```

### Production Mode
```bash
npm start
```

The server will be running at `http://localhost:5000`

## API Documentation

### Base URL
```
http://localhost:5000/api
```

### Authentication Endpoints
- `POST /auth/register` - Register new user
- `POST /auth/login` - Login user
- `GET /auth/me` - Get current user (requires token)
- `PUT /auth/profile` - Update user profile (requires token)

### User Profile Endpoints (Protected)
- `GET /profile` - Get user profile
- `POST /profile` - Create/update profile
- `PUT /profile/measurements` - Update body measurements
- `PUT /profile/progress` - Update progress

### Workout Plan Endpoints (Protected)
- `GET /workout` - Get all workout plans
- `GET /workout/:id` - Get specific workout plan
- `POST /workout` - Create new workout plan
- `PUT /workout/:id` - Update workout plan
- `DELETE /workout/:id` - Delete workout plan

### Body Analysis Endpoints (Protected)
- `GET /body-analysis` - Get all body analysis records
- `GET /body-analysis/:id` - Get specific record
- `POST /body-analysis` - Create new analysis record
- `PUT /body-analysis/:id` - Update analysis record
- `DELETE /body-analysis/:id` - Delete analysis record

### AI Chat Endpoints (Protected)
- `GET /ai-chat` - Get all conversations
- `POST /ai-chat/generate-plan` - Generate AI workout + diet plan using OpenAI
- `GET /ai-chat/:conversationId` - Get specific conversation
- `POST /ai-chat` - Create new conversation
- `POST /ai-chat/:conversationId/message` - Add message to conversation
- `DELETE /ai-chat/:conversationId` - Delete conversation

## Example API Calls

### Register
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123",
    "firstName": "John",
    "lastName": "Doe"
  }'
```

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123"
  }'
```

### Get User Profile (with token)
```bash
curl -X GET http://localhost:5000/api/profile \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Create Workout Plan
```bash
curl -X POST http://localhost:5000/api/workout \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "name": "Morning Run",
    "description": "5km run",
    "duration": 30,
    "difficulty": "intermediate",
    "exercises": [
      {
        "name": "Warm up jog",
        "duration": 300,
        "intensity": "low"
      }
    ],
    "caloriesBurned": 250,
    "frequency": "daily"
  }'
```

## Database Collections

### Users
Stores user account information with email, hashed password, and profile data.

### UserProfiles
Extended profile data including height, weight, measurements, and progress tracking.

### WorkoutPlans
Fitness workout plans with exercises, duration, and difficulty levels.

### BodyAnalysis
Body composition tracking with measurements and progress photos.

### AIChat
Conversation history with AI assistant for fitness and nutrition advice.

## Security Notes

1. **Change JWT_SECRET** - Generate a strong random string
2. **Use HTTPS in production** - Enable SSL/TLS for API
3. **Validate all inputs** - The backend has basic validation
4. **Rate limiting** - Consider adding rate limiting middleware
5. **CORS configuration** - Update FRONTEND_URL for production

## Connecting Frontend to Backend

Update your React frontend to use the API:

```javascript
// Example API call
const loginUser = async (email, password) => {
  const response = await fetch('http://localhost:5000/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  })
  const data = await response.json()
  localStorage.setItem('token', data.token)
  return data
}
```

## Troubleshooting

### MongoDB Connection Error
- Ensure MongoDB is running locally or connection string is correct
- Check firewall settings for MongoDB port (27017)

### Token Expired Error
- Regenerate token by logging in again
- Check JWT_SECRET is consistent

### CORS Error
- Update `FRONTEND_URL` in `.env` with correct frontend URL
- Make sure CORS middleware is configured

## Next Steps

1. Update frontend components to call backend APIs
2. Replace Firebase authentication with JWT tokens
3. Store JWT tokens in localStorage for client-side authentication
4. Implement refresh token mechanism
5. Add file upload for profile images and body photos
6. Add email verification
7. Implement password reset functionality

---

For more help, refer to the API documentation above or check specific route files in `/routes`.
