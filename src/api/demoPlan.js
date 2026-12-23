import { calcMetrics } from './openai.js'

const workoutLibrary = {
  lose_weight: [
    {
      day: 'Monday',
      title: 'Full Body Circuit',
      description: 'Short rests and higher movement density to keep the heart rate up.',
      duration: '45-55 min',
      type: 'workout',
      exercises: [
        { name: 'Goblet Squats', sets: 4, reps: '12-15', rest: '45', form: 'Keep the chest tall and move with control.' },
        { name: 'Incline Push-Ups', sets: 4, reps: '10-12', rest: '45', form: 'Brace the core and lower slowly.' },
        { name: 'Dumbbell Rows', sets: 3, reps: '12-15', rest: '45', form: 'Pull elbow toward the hip and squeeze the back.' },
        { name: 'Mountain Climbers', sets: 3, reps: '30 sec', rest: '30', form: 'Stay light on the feet and keep hips level.' },
      ],
    },
    {
      day: 'Tuesday',
      title: 'Upper Body Conditioning',
      description: 'Push and pull work paired with core finishers.',
      duration: '40-50 min',
      type: 'workout',
      exercises: [
        { name: 'Dumbbell Bench Press', sets: 4, reps: '10-12', rest: '60', form: 'Control the descent and drive evenly through both arms.' },
        { name: 'Lat Pulldown', sets: 4, reps: '10-12', rest: '60', form: 'Pull to the upper chest without swinging.' },
        { name: 'Plank Hold', sets: 3, reps: '30-45 sec', rest: '30', form: 'Keep ribs down and glutes tight.' },
        { name: 'Battle Rope Waves', sets: 3, reps: '30 sec', rest: '30', form: 'Move fast while maintaining a strong stance.' },
      ],
    },
    {
      day: 'Wednesday',
      title: 'Cardio Intervals',
      description: 'A simple conditioning day to help improve calorie burn and recovery.',
      duration: '35-45 min',
      type: 'workout',
      exercises: [
        { name: 'Bike Sprints', sets: 8, reps: '20 sec', rest: '40', form: 'Push hard but keep cadence smooth.' },
        { name: 'Kettlebell Swings', sets: 4, reps: '15', rest: '45', form: 'Hinge at the hips and snap through the glutes.' },
        { name: 'Walking Lunges', sets: 3, reps: '12 each leg', rest: '45', form: 'Keep the torso upright and step with control.' },
        { name: 'Dead Bug', sets: 3, reps: '10 each side', rest: '30', form: 'Keep the lower back glued to the floor.' },
      ],
    },
    {
      day: 'Thursday',
      title: 'Lower Body Strength',
      description: 'Focused leg work to support metabolism and athletic output.',
      duration: '50-60 min',
      type: 'workout',
      exercises: [
        { name: 'Back Squats', sets: 4, reps: '8-10', rest: '90', form: 'Brace hard and keep knees tracking toes.' },
        { name: 'Romanian Deadlifts', sets: 4, reps: '10-12', rest: '75', form: 'Hinge at the hips and feel the hamstrings stretch.' },
        { name: 'Reverse Lunges', sets: 3, reps: '10 each leg', rest: '60', form: 'Step back softly and drive through the front heel.' },
        { name: 'Standing Calf Raises', sets: 3, reps: '15-20', rest: '30', form: 'Pause at the top for a full calf contraction.' },
      ],
    },
    {
      day: 'Friday',
      title: 'Metabolic Upper Body',
      description: 'Supersets to keep training efficient and challenging.',
      duration: '45-55 min',
      type: 'workout',
      exercises: [
        { name: 'Seated Shoulder Press', sets: 4, reps: '10', rest: '60', form: 'Keep the core braced and avoid arching.' },
        { name: 'Cable Rows', sets: 4, reps: '12', rest: '60', form: 'Squeeze shoulder blades together at the end range.' },
        { name: 'Tricep Rope Pushdowns', sets: 3, reps: '12-15', rest: '45', form: 'Lock the elbows and extend fully.' },
        { name: 'Bicycle Crunches', sets: 3, reps: '20 total', rest: '30', form: 'Move slowly and twist from the torso.' },
      ],
    },
    {
      day: 'Saturday',
      title: 'Mobility + Steps',
      description: 'Active recovery, walking, and mobility work to keep momentum going.',
      duration: '30-40 min',
      type: 'workout',
      exercises: [
        { name: 'Incline Walk', sets: 1, reps: '20 min', rest: '0', form: 'Maintain a sustainable pace and focus on breathing.' },
        { name: 'Hip Openers', sets: 3, reps: '45 sec', rest: '15', form: 'Move gently through the full range.' },
        { name: 'Thoracic Rotations', sets: 3, reps: '10 each side', rest: '15', form: 'Rotate from the upper back, not the lower spine.' },
        { name: 'Foam Rolling', sets: 1, reps: '10 min', rest: '0', form: 'Slow passes on the tightest areas.' },
      ],
    },
    {
      day: 'Sunday',
      title: 'Rest & Recovery',
      description: 'Recovery day with a low-stress routine and solid hydration.',
      duration: 'Recovery',
      type: 'rest',
      exercises: [],
    },
  ],
  gain_muscle: [
    {
      day: 'Monday',
      title: 'Push Strength',
      description: 'Heavy pressing to start the week with progressive overload.',
      duration: '60 min',
      type: 'workout',
      exercises: [
        { name: 'Barbell Bench Press', sets: 5, reps: '5-8', rest: '120', form: 'Tight upper back and controlled bar path.' },
        { name: 'Incline Dumbbell Press', sets: 4, reps: '8-10', rest: '90', form: 'Keep the shoulder blades set and press smoothly.' },
        { name: 'Cable Flyes', sets: 3, reps: '12-15', rest: '45', form: 'Squeeze the chest at the peak contraction.' },
        { name: 'Overhead Tricep Extensions', sets: 3, reps: '10-12', rest: '60', form: 'Keep elbows close and avoid swinging.' },
      ],
    },
    {
      day: 'Tuesday',
      title: 'Pull Hypertrophy',
      description: 'Back width and thickness work with plenty of quality volume.',
      duration: '60 min',
      type: 'workout',
      exercises: [
        { name: 'Deadlifts', sets: 4, reps: '4-6', rest: '150', form: 'Brace hard, keep the bar close, and drive the floor away.' },
        { name: 'Bent Over Rows', sets: 4, reps: '8-10', rest: '90', form: 'Hinge at the hips and row to the lower chest.' },
        { name: 'Lat Pulldowns', sets: 4, reps: '10-12', rest: '75', form: 'Pull elbows down and avoid shrugging.' },
        { name: 'Face Pulls', sets: 3, reps: '15', rest: '45', form: 'Lead with the elbows and finish with a strong squeeze.' },
      ],
    },
    {
      day: 'Wednesday',
      title: 'Leg Day',
      description: 'Lower body volume for strength, size, and balance.',
      duration: '60-70 min',
      type: 'workout',
      exercises: [
        { name: 'Back Squats', sets: 5, reps: '6-8', rest: '120', form: 'Sit between the hips and maintain bracing.' },
        { name: 'Romanian Deadlifts', sets: 4, reps: '8-10', rest: '90', form: 'Keep the hamstrings loaded through the hinge.' },
        { name: 'Leg Press', sets: 4, reps: '10-12', rest: '75', form: 'Full depth and controlled lockout.' },
        { name: 'Seated Calf Raises', sets: 4, reps: '12-15', rest: '45', form: 'Pause briefly at the top and bottom.' },
      ],
    },
    {
      day: 'Thursday',
      title: 'Upper Hypertrophy',
      description: 'Moderate loads, strict form, and more total repetitions.',
      duration: '55-65 min',
      type: 'workout',
      exercises: [
        { name: 'Incline Machine Press', sets: 4, reps: '10-12', rest: '75', form: 'Smooth reps and a full chest squeeze.' },
        { name: 'Chest Supported Row', sets: 4, reps: '10-12', rest: '75', form: 'Pull without momentum and keep the torso stable.' },
        { name: 'Lateral Raises', sets: 4, reps: '15', rest: '45', form: 'Lead with the elbows and lift to shoulder height.' },
        { name: 'Hammer Curls', sets: 3, reps: '12', rest: '45', form: 'Control the lowering phase to keep tension high.' },
      ],
    },
    {
      day: 'Friday',
      title: 'Lower Accessories',
      description: 'Accessory work to fill in gaps and build durable legs.',
      duration: '50-60 min',
      type: 'workout',
      exercises: [
        { name: 'Front Squats', sets: 4, reps: '8', rest: '90', form: 'Stay upright and keep elbows high.' },
        { name: 'Split Squats', sets: 3, reps: '10 each leg', rest: '60', form: 'Own the bottom position and stay balanced.' },
        { name: 'Leg Curls', sets: 3, reps: '12-15', rest: '45', form: 'Squeeze hard at peak contraction.' },
        { name: 'Hanging Knee Raises', sets: 3, reps: '12-15', rest: '30', form: 'Avoid swinging and lift the pelvis up.' },
      ],
    },
    {
      day: 'Saturday',
      title: 'Arms + Core',
      description: 'Small-muscle volume and stability work to finish the week.',
      duration: '45-55 min',
      type: 'workout',
      exercises: [
        { name: 'Barbell Curls', sets: 4, reps: '8-10', rest: '60', form: 'Keep the upper arms still and move through the full range.' },
        { name: 'Skull Crushers', sets: 4, reps: '10-12', rest: '60', form: 'Lower slowly and keep elbows pointed up.' },
        { name: 'Cable Crunches', sets: 3, reps: '15', rest: '30', form: 'Curl the spine and squeeze the abs hard.' },
        { name: 'Pallof Press', sets: 3, reps: '12 each side', rest: '30', form: 'Resist rotation and stay tall.' },
      ],
    },
    {
      day: 'Sunday',
      title: 'Rest & Recovery',
      description: 'Recover, sleep well, and prepare for another hard training week.',
      duration: 'Recovery',
      type: 'rest',
      exercises: [],
    },
  ],
  maintain: [
    {
      day: 'Monday',
      title: 'Full Body Strength',
      description: 'Balanced compound lifting to start the week.' ,
      duration: '55 min',
      type: 'workout',
      exercises: [
        { name: 'Squats', sets: 4, reps: '8-10', rest: '90', form: 'Brace and keep the movement smooth.' },
        { name: 'Bench Press', sets: 4, reps: '8-10', rest: '90', form: 'Lower with control and press with intent.' },
        { name: 'Rows', sets: 4, reps: '10', rest: '75', form: 'Squeeze the back and avoid jerking.' },
        { name: 'Plank', sets: 3, reps: '45 sec', rest: '30', form: 'Stay rigid from shoulders to heels.' },
      ],
    },
    {
      day: 'Tuesday',
      title: 'Cardio + Core',
      description: 'Light conditioning and core work for general fitness.',
      duration: '40 min',
      type: 'workout',
      exercises: [
        { name: 'Rowing Intervals', sets: 6, reps: '1 min', rest: '1 min', form: 'Keep power steady and breathe rhythmically.' },
        { name: 'Dead Bugs', sets: 3, reps: '10 each side', rest: '30', form: 'Lower back stays flat on the floor.' },
        { name: 'Side Planks', sets: 3, reps: '30 sec each side', rest: '30', form: 'Stack the body and keep the hips lifted.' },
        { name: 'Air Squats', sets: 3, reps: '20', rest: '30', form: 'Move smoothly and stay upright.' },
      ],
    },
    {
      day: 'Wednesday',
      title: 'Upper Body',
      description: 'Balanced push and pull volume for posture and strength.',
      duration: '50 min',
      type: 'workout',
      exercises: [
        { name: 'Dumbbell Press', sets: 4, reps: '10', rest: '75', form: 'Keep the shoulder blades set on the bench.' },
        { name: 'Lat Pulldowns', sets: 4, reps: '10', rest: '75', form: 'Pull elbows down and back.' },
        { name: 'Lateral Raises', sets: 3, reps: '15', rest: '45', form: 'Raise with control and avoid swinging.' },
        { name: 'Cable Curls', sets: 3, reps: '12', rest: '45', form: 'Keep the elbows fixed.' },
      ],
    },
    {
      day: 'Thursday',
      title: 'Active Recovery',
      description: 'Mobility and light movement for recovery and consistency.',
      duration: '30-40 min',
      type: 'workout',
      exercises: [
        { name: 'Brisk Walk', sets: 1, reps: '20 min', rest: '0', form: 'Keep the pace easy enough to talk.' },
        { name: 'Hip Mobility Flow', sets: 3, reps: '8 each side', rest: '15', form: 'Move gently through the range.' },
        { name: 'Thoracic Rotations', sets: 3, reps: '10 each side', rest: '15', form: 'Rotate through the upper back.' },
        { name: 'Breathing Reset', sets: 3, reps: '1 min', rest: '0', form: 'Inhale through the nose and slow the exhale.' },
      ],
    },
    {
      day: 'Friday',
      title: 'Lower Body',
      description: 'Posterior chain and single-leg work for balance.',
      duration: '55 min',
      type: 'workout',
      exercises: [
        { name: 'Deadlifts', sets: 4, reps: '6', rest: '120', form: 'Keep the bar close and brace before every rep.' },
        { name: 'Split Squats', sets: 3, reps: '10 each leg', rest: '60', form: 'Stay tall and control the descent.' },
        { name: 'Hamstring Curls', sets: 3, reps: '12', rest: '45', form: 'Squeeze and slow the lowering phase.' },
        { name: 'Calf Raises', sets: 3, reps: '15-20', rest: '30', form: 'Pause at the top for a full contraction.' },
      ],
    },
    {
      day: 'Saturday',
      title: 'Conditioning',
      description: 'Light athletic work to keep the engine running.',
      duration: '35-45 min',
      type: 'workout',
      exercises: [
        { name: 'Bike Intervals', sets: 6, reps: '30 sec', rest: '60', form: 'Push the pace but keep technique clean.' },
        { name: 'Kettlebell Deadlifts', sets: 3, reps: '15', rest: '45', form: 'Hinge at the hips and stand tall.' },
        { name: 'Farmer Carries', sets: 4, reps: '30 sec', rest: '30', form: 'Keep the torso tall and shoulders packed.' },
        { name: 'Russian Twists', sets: 3, reps: '20 total', rest: '30', form: 'Rotate from the torso and move with control.' },
      ],
    },
    {
      day: 'Sunday',
      title: 'Rest & Recovery',
      description: 'A recovery day to reset and keep the next week productive.',
      duration: 'Recovery',
      type: 'rest',
      exercises: [],
    },
  ],
}

const clamp = (value, min, max) => Math.min(max, Math.max(min, value))

const getGoalConfig = (goal) => {
  if (goal === 'gain_muscle') {
    return {
      caloriesOffset: 250,
      proteinMultiplier: 2.1,
      workoutKey: 'gain_muscle',
      weeklyGoalPrefix: 'Build',
      insightPrefix: 'Muscle gain mode: ',
    }
  }

  if (goal === 'maintain') {
    return {
      caloriesOffset: 0,
      proteinMultiplier: 1.8,
      workoutKey: 'maintain',
      weeklyGoalPrefix: 'Maintain',
      insightPrefix: 'Maintenance mode: ',
    }
  }

  return {
    caloriesOffset: -350,
    proteinMultiplier: 2.0,
    workoutKey: 'lose_weight',
    weeklyGoalPrefix: 'Reduce',
    insightPrefix: 'Fat-loss mode: ',
  }
}

const buildDietPlan = (profile, metrics) => {
  const config = getGoalConfig(profile.goal)
  const calories = Math.max(1400, Math.round(metrics.tdee + config.caloriesOffset))
  const protein = Math.max(100, Math.round(profile.weight * config.proteinMultiplier))
  const fats = Math.max(45, Math.round(profile.weight * 0.7))
  const carbs = Math.max(120, Math.round((calories - protein * 4 - fats * 9) / 4))

  const meals = profile.goal === 'gain_muscle'
    ? [
        'Breakfast: Oats, eggs, berries, and Greek yogurt.',
        'Lunch: Chicken rice bowl with vegetables and olive oil.',
        'Pre-workout: Banana with peanut butter and a protein shake.',
        'Dinner: Salmon, potatoes, and mixed greens.',
      ]
    : profile.goal === 'maintain'
      ? [
          'Breakfast: Eggs, toast, fruit, and cottage cheese.',
          'Lunch: Turkey wrap with salad and avocado.',
          'Snack: Greek yogurt with berries and nuts.',
          'Dinner: Lean protein, rice, and roasted vegetables.',
        ]
      : [
          'Breakfast: Veggie omelet with oatmeal or whole grain toast.',
          'Lunch: Grilled chicken salad with beans and light dressing.',
          'Snack: Protein yogurt or fruit with a handful of nuts.',
          'Dinner: Lean protein with vegetables and a moderate carb portion.',
        ]

  return { meals, calories, protein, carbs, fats }
}

const buildBodyAnalysis = (profile, metrics) => {
  const goalShift = profile.goal === 'gain_muscle' ? 1.5 : profile.goal === 'maintain' ? 0 : -1.5
  const bmi = metrics.bmi || 0
  const fatPercentage = clamp(Math.round(24 + (bmi - 24) * 1.2 + goalShift), 9, 34)
  const leanMass = +(profile.weight * (1 - fatPercentage / 100)).toFixed(1)
  const muscleMass = +(profile.weight * (0.34 + (profile.goal === 'gain_muscle' ? 0.05 : 0.02))).toFixed(1)
  const fitnessAge = clamp(Math.round((profile.age || 30) + (profile.activity === 'active' || profile.activity === 'very_active' ? -2 : 2)), 18, 60)

  return {
    fatPercentage,
    leanMass,
    muscleMass,
    bodyType: bmi < 20 ? 'Ectomorph' : bmi < 27 ? 'Mesomorph' : 'Endomorph',
    fitnessAge,
  }
}

const buildInsights = (profile, metrics, dietPlan) => {
  const config = getGoalConfig(profile.goal)
  return [
    `${config.insightPrefix}aim for around ${dietPlan.calories} kcal and keep protein near ${dietPlan.protein}g.`,
    `Your estimated BMI is ${metrics.bmi}, so consistency with ${profile.activity} training will matter more than perfection.`,
    `One extra win this week: hit ${clamp(Math.round(profile.weight * 0.04), 2, 6)} daily water checks and one recovery session.`,
    `Track progress every 7 days so the plan can stay aligned with your ${profile.goal.replace('_', ' ')} goal.`,
  ]
}

export function createDemoPlan(profile) {
  const metrics = calcMetrics({
    age: Number(profile.age) || 0,
    height: Number(profile.height) || 0,
    weight: Number(profile.weight) || 0,
    gender: profile.gender || 'male',
    activity: profile.activity || 'moderate',
  })

  const config = getGoalConfig(profile.goal)
  const workoutPlan = workoutLibrary[config.workoutKey] || workoutLibrary.maintain
  const dietPlan = buildDietPlan(profile, metrics)
  const bodyAnalysis = buildBodyAnalysis(profile, metrics)
  const insights = buildInsights(profile, metrics, dietPlan)

  return {
    rawOutput: 'Demo plan generated locally from calculations instead of a paid AI API.',
    workoutPlan,
    dietPlan,
    bodyAnalysis,
    insights,
    weeklyGoals: [
      `${config.weeklyGoalPrefix} 3 training sessions`,
      'Keep sleep above 7 hours on at least 4 nights',
      'Hit your protein target every day',
      'Log body weight once this week',
    ],
    motivationLines: [
      'Great work. You are building consistency with a local demo plan.',
      'Progress is coming from the numbers you track every day.',
      'Stay on the plan and let the calculations do the heavy lifting.',
      'One more session is a win. Keep going.',
    ],
    metrics,
  }
}

export function createDemoCoachReply(message, profile) {
  const text = (message || '').toLowerCase()
  const plan = createDemoPlan(profile)
  const goal = profile?.goal?.replace('_', ' ') || 'fitness'

  if (text.includes('pre-workout') || text.includes('before workout') || text.includes('pre workout')) {
    return `### Working on it\nThe live AI coach is disabled while the paid API is removed, but the demo is still useful.\n\n- For your ${goal} goal, keep pre-workout food light and carb-focused.\n- Try banana, oats, toast, or yogurt 45-90 minutes before training.\n- Add a little protein if you have time, and keep water close.`
  }

  if (text.includes('pushup') || text.includes('form')) {
    return `### Working on it\nThe paid AI coach is offline, so here is the demo tip set for your ${goal} plan.\n\n- Keep the body in a straight line from head to heels.\n- Lower under control and press the floor away.\n- If form breaks, raise your hands on a bench or wall and keep the reps clean.`
  }

  if (text.includes('motivation') || text.includes('stuck')) {
    return `### Working on it\nThis coach is running in demo mode, but the habit advice still applies.\n\n- Show up for the next session, even if it is shorter than planned.\n- Your current target is about ${plan.dietPlan.calories} kcal and ${plan.dietPlan.protein}g protein.\n- Small wins stacked over a week beat one perfect workout.`
  }

  return `### Working on it\nThe live AI chatbot is being replaced with local demo logic.\n\n- Your current ${goal} target is around ${plan.dietPlan.calories} kcal.\n- Focus on ${plan.weeklyGoals[0].toLowerCase()}.\n- Ask about form, food, recovery, or motivation and the demo coach will answer with calculations instead of a paid API.`
}
