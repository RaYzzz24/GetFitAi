// Pure calculation utilities - NO API calls
// All AI plan generation happens via backend API only

export const calcMetrics = (d) => {
  const hM = d.height / 100
  const bmi = +(d.weight / (hM * hM)).toFixed(1)
  let bmr = 10 * d.weight + 6.25 * d.height - 5 * d.age + (d.gender === "male" ? 5 : -161)
  const mult = { sedentary: 1.2, light: 1.375, moderate: 1.55, active: 1.725, very_active: 1.9 }
  return { bmi, bmr: Math.round(bmr), tdee: Math.round(bmr * (mult[d.activity] || 1.55)) }
}
