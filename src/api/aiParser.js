// Parse raw AI response into structured data
export function parseAIPlan(rawText) {
  if (!rawText) return null

  try {
    const lines = rawText.split('\n').filter(l => l.trim())
    
    const plan = {
      workoutPlan: [],
      dietPlan: { meals: [], calories: 2200, protein: 180, carbs: 200, fats: 70 },
      bodyAnalysis: { 
        fatPercentage: 20, 
        muscleMass: 35,
        bodyType: 'Ectomorph',
        fitnessAge: 25,
        leanMass: 60
      },
      insights: [],
      weeklyGoals: [],
      motivationLines: [
        "Great work! You're building the habit. Keep crushing it!",
        "Another day down! Your future self will thank you.",
        "You're stronger than you think. Keep going!",
        "Consistency is the key. Amazing effort today!",
        "That's the way! One day closer to your goal.",
        "You're a warrior! Never give up on yourself.",
        "Rest well, you earned it! See you tomorrow.",
        "You're unstoppable! That was incredible.",
        "Progress over perfection. You're doing great!",
        "One step at a time. You've got this!"
      ]
    }

    let currentSection = null
    let currentDay = null
    let currentExercise = null
    let mealCount = 0

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim()
      
      // Detect section headers
      if (line.toLowerCase().includes('workout') || line.toLowerCase().includes('training') || line.toLowerCase().includes('day ')) {
        currentSection = 'workout'
      } else if (line.toLowerCase().includes('diet') || line.toLowerCase().includes('meal') || line.toLowerCase().includes('nutrition')) {
        currentSection = 'diet'
      } else if (line.toLowerCase().includes('body') || line.toLowerCase().includes('analysis') || line.toLowerCase().includes('composition')) {
        currentSection = 'body'
      } else if (line.toLowerCase().includes('insight') || line.toLowerCase().includes('recommendation') || line.toLowerCase().includes('advice')) {
        currentSection = 'insights'
      }

      // Parse workouts more carefully
      if (currentSection === 'workout') {
        // Clean line for pattern matching (remove markdown, numbering)
        const cleanLine = line.replace(/^[\*#\d.)\-]*/g, '').trim()
        
        // Detect day header (Monday - Push, Day 1 - Push, etc.)
        if (/^(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday|Day \d+)/.test(cleanLine)) {
          if (currentDay) plan.workoutPlan.push(currentDay)
          
          // Match day name and title separately
          const dayMatch = cleanLine.match(/(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday|Day \d+)\s*[-–:]*\s*(.+)/i)
          let title = 'Workout'
          let description = ''
          
          if (dayMatch && dayMatch[2]) {
            // Extract title before parentheses or newline
            const titlePart = dayMatch[2].split('(')[0].trim()
            if (titlePart && !titlePart.match(/\d+\s*[xX×]/)) {
              // If it doesn't look like an exercise (no "x reps" pattern), it's the title
              title = titlePart
            } else {
              // Looks like an exercise on the same line, use default title
              title = `${dayMatch[1]} Workout`
            }
          }
          
          currentDay = {
            day: dayMatch ? dayMatch[1] : `Day ${plan.workoutPlan.length + 1}`,
            title: title,
            description: description,
            type: 'workout',
            duration: '45-60 min',
            exercises: []
          }
          
          // Extract duration if present
          const durationMatch = line.match(/(\d+)\s*(?:min|minutes)/i)
          if (durationMatch) currentDay.duration = `${durationMatch[1]} min`
        } 
        // Detect rest day
        else if (line.toLowerCase().includes('rest') && currentDay) {
          if (currentDay) plan.workoutPlan.push(currentDay)
          currentDay = {
            day: `Day ${plan.workoutPlan.length + 1}`,
            title: 'Rest & Recovery',
            description: 'Recovery day - Focus on stretching and mobility',
            type: 'rest',
            duration: 'Recovery',
            exercises: []
          }
          plan.workoutPlan.push(currentDay)
          currentDay = null
        }
        // Detect exercise (starts with number, dash, bullet, or contains "x reps" pattern)
        else if (currentDay && !line.toLowerCase().includes('rest')) {
          // Check if line contains exercise pattern: name, sets x reps, rest time
          const hasSetsReps = /(\d+)\s*[xX×]\s*(\d+(?:\s*[-–]\s*\d+)?)/.test(line)
          const startsWithMarker = /^[\d\-•]/.test(line)
          
          if ((hasSetsReps || startsWithMarker) && line.length > 5) {
            const exerciseName = line.replace(/^[\d\-•]\s*/, '').trim()
            
            if (exerciseName && exerciseName.length > 2) {
              currentExercise = {
                name: exerciseName.split(/\(|\[|×|x/i)[0].trim(),
                sets: 3,
                reps: '8-10',
                rest: '60',
                form: ''
              }
              
              // Extract sets x reps
              const setsRepsMatch = line.match(/(\d+)\s*[xX×]\s*(\d+(?:\s*[-–]\s*\d+)?)/)
              if (setsRepsMatch) {
                currentExercise.sets = parseInt(setsRepsMatch[1]) || 3
                currentExercise.reps = setsRepsMatch[2] || '8-10'
              }
              
              // Extract rest time (various formats)
              const restMatch = line.match(/(?:rest|recovery)[\s:]*(\d+)\s*(?:sec|second|seconds|s|min|minute|minutes)[\s,.\)]?/i)
              if (restMatch) {
                const restVal = restMatch[1]
                // If it looks like minutes, convert to seconds
                if (line.match(/rest[\s:]*\d+\s*(?:min|minute)/i)) {
                  currentExercise.rest = String(parseInt(restVal) * 60)
                } else {
                  currentExercise.rest = restVal
                }
              }
              
              if (currentDay && currentDay.exercises.length < 10) {
                currentDay.exercises.push(currentExercise)
              }
            }
          }
        }
        // Capture form tips/descriptions for exercises
        else if (currentExercise && (line.includes('How') || line.includes('Form') || line.includes('how') || line.includes('form') || line.includes('•') || line.startsWith('-') || line.startsWith('*'))) {
          const tipMatch = line.replace(/^[-•*]\s*/, '').trim()
          // Only add if it's a reasonable length and not a repeated pattern
          if (tipMatch && tipMatch.length > 5 && !tipMatch.match(/^\d+\s*[xX×]/)) {
            currentExercise.form = (currentExercise.form ? currentExercise.form + ' ' : '') + tipMatch.replace(/^(how|form|tip):?\s*/i, '').trim()
          }
        }
      }

      // Parse body analysis
      if (currentSection === 'body') {
        if (line.includes('fat') && line.match(/\d+/)) {
          const match = line.match(/(\d+)/)
          if (match) plan.bodyAnalysis.fatPercentage = parseInt(match[1])
        }
        if (line.includes('muscle') && line.match(/\d+/)) {
          const match = line.match(/(\d+)/)
          if (match) plan.bodyAnalysis.muscleMass = parseInt(match[1])
        }
        if (line.includes('lean') && line.match(/\d+/)) {
          const match = line.match(/(\d+)/)
          if (match) plan.bodyAnalysis.leanMass = parseInt(match[1])
        }
        if (line.includes('fitness age') && line.match(/\d+/)) {
          const match = line.match(/(\d+)/)
          if (match) plan.bodyAnalysis.fitnessAge = parseInt(match[1])
        }
        if ((line.includes('ectomorph') || line.includes('mesomorph') || line.includes('endomorph'))) {
          if (line.includes('ecto')) plan.bodyAnalysis.bodyType = 'Ectomorph'
          else if (line.includes('meso')) plan.bodyAnalysis.bodyType = 'Mesomorph'
          else plan.bodyAnalysis.bodyType = 'Endomorph'
        }
      }

      // Parse diet
      if (currentSection === 'diet' && (line.includes('-') || line.includes('•'))) {
        const meal = line.replace(/^[-•]\s*/, '').trim()
        if (meal && mealCount < 10) {
          plan.dietPlan.meals.push(meal)
          mealCount++
        }
      }
      
      if (currentSection === 'diet' && (line.includes('calorie') || line.includes('kcal'))) {
        const match = line.match(/(\d+)/)
        if (match) plan.dietPlan.calories = parseInt(match[1])
      }
      if (currentSection === 'diet' && line.includes('protein')) {
        const match = line.match(/(\d+)/)
        if (match) plan.dietPlan.protein = parseInt(match[1])
      }
      if (currentSection === 'diet' && line.includes('carb')) {
        const match = line.match(/(\d+)/)
        if (match) plan.dietPlan.carbs = parseInt(match[1])
      }
      if (currentSection === 'diet' && line.includes('fat') && !line.includes('fatigue')) {
        const match = line.match(/(\d+)/)
        if (match) plan.dietPlan.fats = parseInt(match[1])
      }

      // Parse insights
      if (currentSection === 'insights' && (line.includes('-') || line.includes('•'))) {
        const insight = line.replace(/^[-•]\s*/, '').trim()
        if (insight && plan.insights.length < 5) {
          plan.insights.push(insight)
        }
      }
    }

    // Push last day
    if (currentDay) plan.workoutPlan.push(currentDay)

    // Generate default exercises for days that are missing them
    const exerciseSets = [
      [ // Day 1 - Push
        { name: 'Bench Press', sets: 4, reps: '8-10', rest: '90', form: 'Keep shoulders back, control the descent, full range of motion' },
        { name: 'Incline Dumbbell Press', sets: 3, reps: '10-12', rest: '60', form: 'Maintain 45-degree angle, squeeze at top' },
        { name: 'Cable Flyes', sets: 3, reps: '12-15', rest: '45', form: 'Slight bend in elbows, feel the stretch' },
        { name: 'Tricep Dips', sets: 3, reps: '8-12', rest: '60', form: 'Lean forward slightly, control the lowering' }
      ],
      [ // Day 2 - Pull
        { name: 'Deadlifts', sets: 4, reps: '5-6', rest: '120', form: 'Keep back straight, drive through heels, squeeze glutes at top' },
        { name: 'Bent Over Rows', sets: 4, reps: '8-10', rest: '90', form: 'Hinge at hips, pull to lower chest, squeeze shoulder blades' },
        { name: 'Pull-Ups', sets: 3, reps: '8-12', rest: '60', form: 'Full range of motion, chest to bar if possible' },
        { name: 'Face Pulls', sets: 3, reps: '12-15', rest: '45', form: 'Pull to face level, externally rotate shoulders' }
      ],
      [ // Day 3 - Legs
        { name: 'Squats', sets: 4, reps: '8-10', rest: '120', form: 'Chest up, knees tracking toes, full depth' },
        { name: 'Romanian Deadlifts', sets: 3, reps: '8-10', rest: '90', form: 'Hinge at hips, feel hamstring stretch' },
        { name: 'Leg Press', sets: 3, reps: '10-12', rest: '60', form: 'Full range, lock out at top' },
        { name: 'Leg Curls', sets: 3, reps: '12-15', rest: '45', form: 'Control the negative, squeeze at top' }
      ],
      [ // Day 4 - Shoulders
        { name: 'Overhead Press', sets: 4, reps: '8-10', rest: '90', form: 'Strict form, core engaged, press straight up' },
        { name: 'Lateral Raises', sets: 3, reps: '12-15', rest: '45', form: 'Slight bend in elbows, raise to shoulder height' },
        { name: 'Reverse Pec Deck', sets: 3, reps: '12-15', rest: '45', form: 'Control the movement, squeeze rear delts' },
        { name: 'Shrugs', sets: 3, reps: '12-15', rest: '45', form: 'Full range, hold at top' }
      ],
      [ // Day 5 - Arms
        { name: 'Barbell Curls', sets: 4, reps: '8-10', rest: '60', form: 'No swinging, full range of motion' },
        { name: 'Tricep Pushdowns', sets: 4, reps: '10-12', rest: '60', form: 'Full extension, squeeze at bottom' },
        { name: 'Dumbbell Curls', sets: 3, reps: '10-12', rest: '45', form: 'Control both up and down' },
        { name: 'Overhead Extensions', sets: 3, reps: '10-12', rest: '45', form: 'Full range, feel the stretch' }
      ],
      [ // Day 6 - Full Body
        { name: 'Compound Movement (Your Choice)', sets: 4, reps: '6-8', rest: '120', form: 'Pick your heaviest lift, perfect form over weight' },
        { name: 'Vertical Pull', sets: 3, reps: '8-10', rest: '60', form: 'Full range, engage lats' },
        { name: 'Horizontal Push', sets: 3, reps: '8-10', rest: '60', form: 'Control and stability' },
        { name: 'Core Work', sets: 3, reps: '12-15', rest: '45', form: 'Planks or ab wheel rollouts' }
      ],
      [ // Day 7 - Rest
      ]
    ]

    // Fill in exercises for days that need them
    const formTipsMap = {}
    const genericFormTips = {
      'press': 'Control the movement, squeeze at the peak',
      'curl': 'Keep elbows stable, control both up and down',
      'row': 'Pull to lower chest, squeeze shoulder blades',
      'pull': 'Full range of motion, control the negative',
      'push': 'Full range, control the lowering',
      'squat': 'Chest up, knees tracking toes, full depth',
      'deadlift': 'Keep back straight, drive through heels',
      'fly': 'Slight bend in elbows, feel the stretch',
      'raise': 'Controlled movement, squeeze at the top',
      'dip': 'Full range of motion, controlled descent',
      'extension': 'Full range, feel the stretch at bottom',
      'walk': 'Keep a comfortable pace, stay consistent',
      'jog': 'Maintain steady pace, breathe evenly',
      'plank': 'Keep core tight, neutral spine, don\'t sag',
      'crunch': 'Control the contraction, slow and steady'
    }
    
    exerciseSets.forEach((dayExercises) => {
      dayExercises.forEach((ex) => {
        formTipsMap[ex.name.toLowerCase()] = ex.form
      })
    })
    
    plan.workoutPlan.forEach((day, index) => {
      if (day.type?.toLowerCase() === 'rest') {
        day.exercises = []
      } else if ((!day.exercises || day.exercises.length === 0) && index < exerciseSets.length) {
        day.exercises = JSON.parse(JSON.stringify(exerciseSets[index])) // Deep copy
      } else if (day.exercises && day.exercises.length > 0) {
        // Add missing form tips to existing exercises
        day.exercises.forEach((ex) => {
          if (!ex.form || ex.form === '') {
            // Try exact match first
            const matchingTip = formTipsMap[ex.name.toLowerCase()]
            if (matchingTip) {
              ex.form = matchingTip
            } else {
              // Try keyword match
              const nameLower = ex.name.toLowerCase()
              for (const [keyword, tip] of Object.entries(genericFormTips)) {
                if (nameLower.includes(keyword)) {
                  ex.form = tip
                  break
                }
              }
              // If still no form tip, add a generic one
              if (!ex.form || ex.form === '') {
                ex.form = 'Control the movement, maintain proper form and tempo'
              }
            }
          }
        })
      }
    })

    // Ensure 7 days
    while (plan.workoutPlan.length < 7) {
      plan.workoutPlan.push({
        day: `Day ${plan.workoutPlan.length + 1}`,
        title: plan.workoutPlan.length % 3 === 0 ? 'Rest & Recovery' : 'Cardio & Conditioning',
        description: plan.workoutPlan.length % 3 === 0 ? 'Focus on recovery and mobility' : 'Light cardio and stretching',
        type: plan.workoutPlan.length % 3 === 0 ? 'rest' : 'cardio',
        duration: '30-45 min',
        exercises: plan.workoutPlan.length % 3 === 0 ? [] : [
          { name: 'Light Jog or Walk', sets: 1, reps: '30 min', rest: '0', form: 'Keep a comfortable pace' }
        ]
      })
    }

    // Default meals if not found
    if (plan.dietPlan.meals.length === 0) {
      plan.dietPlan.meals = [
        'Grilled chicken breast with brown rice and broccoli',
        'Lentil curry with whole wheat roti',
        'Salmon with sweet potato and asparagus',
        'Chickpea salad with quinoa',
        'Paneer tikka with mint chutney'
      ]
    }

    // Default insights if not found
    if (plan.insights.length === 0) {
      plan.insights = [
        'Stay hydrated - drink at least 3 liters of water daily',
        'Get 7-8 hours of quality sleep for muscle recovery',
        'Track your progress weekly and adjust intensity as needed',
        'Consistency beats perfection - stick with the plan',
        'Focus on form over weight to avoid injuries'
      ]
    }

    return plan
  } catch (error) {
    console.error('Error parsing AI plan:', error)
    return null
  }
}
