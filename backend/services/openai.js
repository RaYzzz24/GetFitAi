import { createDemoCoachReply, createDemoPlan } from '../../src/api/demoPlan.js'

export async function generatePlan(userData) {
  const demoPlan = createDemoPlan(userData)

  return {
    output: demoPlan.rawOutput,
    raw: demoPlan,
  }
}

export async function chatWithCoach(userMessage, profile) {
  const output = createDemoCoachReply(userMessage, profile)

  return {
    output,
    raw: { demo: true },
  }
}
