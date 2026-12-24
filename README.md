# Steal the Final Year Project 2

## GetFit AI

A fitness web app that builds a workout and meal plan from your age, height, weight, activity level and goal, then helps you track your progress.

Take it, change it, submit it, build on it. It is MIT licensed.

## Add your own API keys and backend services

My keys and database are not in this repo. You need your own:

- **Firebase project** for Google sign-in
- **MongoDB database** for user data
- **`JWT_SECRET`**, a long random string that signs logins

The backend code is in the `backend` folder, and you run it yourself with your own values. The steps are in [Run it](#run-it).

## What it does

- **Google sign-in** and a short onboarding form
- **Dashboard** for water, sleep, steps and calories
- **Workout plan** and **nutrition plan** made for your goal
- **Body analysis** with BMI, BMR and daily calories
- **Coach chat** for fitness questions

The plans and the coach run on built-in rules in `src/api/demoPlan.js`, not on a paid AI model, so you don't need an AI key.

## Run it

You need [Node.js](https://nodejs.org) 20 or newer, [MongoDB](https://www.mongodb.com) (local or Atlas) and a free [Firebase](https://console.firebase.google.com) project.

### 1. Get the code

```bash
git clone https://github.com/RaYzzz24/GetFitAi.git
cd GetFitAi
npm install
```

### 2. Set up Firebase

In your Firebase project, add a web app and turn on Google under **Authentication > Sign-in method**. Copy `.env.example` to `.env` and paste in your web app's values. The app won't load without them.

### 3. Start the backend

```bash
cd backend
npm install
```

Copy `backend/.env.example` to `backend/.env`, then set `MONGODB_URI` and a long random `JWT_SECRET`. Then run:

```bash
npm run dev
```

### 4. Start the app

In a second terminal, from the main folder:

```bash
npm run dev
```

Open http://localhost:5173. The API routes are listed in [backend/README.md](backend/README.md).

## Before you put it online

`POST /api/auth/google-login` trusts the email the browser sends, so anyone could sign in as someone else. This is fine on your own computer. Before you deploy, check the Firebase ID token on the server.

This is a student project, not medical advice.

## Built with

React 19, Vite, Tailwind CSS, Firebase Auth, Express and MongoDB.

## Licence

[MIT](LICENSE)
