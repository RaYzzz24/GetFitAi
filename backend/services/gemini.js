import fetch from 'node-fetch'

const GEMINI_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent'

const buildPrompt = (userData) => {
  return `You are a professional fitness coach and nutritionist.

User details:
- Age: ${userData.age}
- Height: ${userData.height} cm
- Weight: ${userData.weight} kg
- Activity level: ${userData.activity}
- Goal: ${userData.goal}

Create a DETAILED personalized 7-day fitness plan with:

**WORKOUT PLAN (7 days):**
For each day provide:
- Day name (e.g., Monday - Push Day)
- Brief description (1-2 sentences about the workout focus)
- Type (Strength/Hypertrophy/Cardio/Rest)
- Duration (estimate)
- 4-6 exercises with:
  - Exercise name
  - Sets x Reps (e.g., "4 x 8-10")
  - Rest time (e.g., "90 seconds")
  - How to do it (form tips, 1-2 sentences)

**DIET PLAN:**
- 5 meal ideas with Indian preference
- Daily calorie target
- Macro breakdown (protein/carbs/fats)

**BODY ANALYSIS:**
- Estimated body fat percentage
- Muscle mass estimate
- Body type (ectomorph/mesomorph/endomorph)
- Fitness age estimate
- Lean mass estimate

Keep format clean, structured, and detailed. Be specific about exercises and form.`
}

export async function generatePlan(userData) {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured on the backend')
  }

  const prompt = buildPrompt(userData)

  const response = await fetch(`${GEMINI_URL}?key=${apiKey}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      contents: [
        {
          parts: [
            {
              text: prompt
            }
          ]
        }
      ],
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 1500
      }
    })
  })

  const data = await response.json()

  if (!response.ok) {
    const errorMessage = data?.error?.message || `Gemini request failed with status ${response.status}`
    throw new Error(errorMessage)
  }

  const generatedText = data?.candidates?.[0]?.content?.parts?.[0]?.text || 'No response'

  return {
    output: generatedText,
    raw: data
  }
}
