import { UtensilsCrossed, Flame, Apple, Leaf, Droplet, ArrowLeft, ChefHat, Sparkles } from 'lucide-react'
import { Card, Bar, Stat, Btn } from '../components/UI'
import { useState } from 'react'
import { createDemoPlan } from '../api/demoPlan'
import { useAuth } from '../context/AuthContext'

export default function Nutrition({ profile, onBack }) {
  const { getOrGenerateToken, saveProfile } = useAuth()
  const ai = profile?.aiData
  const dp = ai?.dietPlan || { meals: [], calories: 2200, protein: 180, carbs: 200, fats: 70 }
  const metrics = profile?.metrics || { bmr: 1700, tdee: 2400 }
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')

  const generatePlan = async () => {
    setBusy(true)
    setErr('')
    try {
      await getOrGenerateToken()
      const parsedPlan = createDemoPlan(profile)
      const updatedProfile = { ...profile, aiData: parsedPlan }
      await saveProfile(updatedProfile)
      window.location.reload()
    } catch (e) {
      setErr('Failed to generate demo plan: ' + e.message)
      setBusy(false)
    }
  }

  if (!ai || !dp.meals || dp.meals.length === 0) {
    return (
      <div className="space-y-6 anim-fade-up">
        <div className="flex items-center gap-3 mb-6">
          <button onClick={onBack} className="p-2 hover:bg-slate-800/50 rounded-lg transition-colors">
            <ArrowLeft size={20} className="text-emerald-400" />
          </button>
          <div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-white">Nutrition Plan</h1>
            <p className="text-slate-400 text-sm mt-1">Your personalized meal guide & macronutrients</p>
          </div>
        </div>
        <div className="bg-slate-900/40 border border-slate-700/50 rounded-xl p-8 text-center">
          <p className="text-slate-300 mb-4">No nutrition plan generated yet.</p>
          <p className="text-slate-400 text-sm">Complete your profile and generate a demo plan to see personalized meal recommendations.</p>
          {err && <p className="text-red-400 text-sm mt-3">{err}</p>}
          <button onClick={generatePlan} disabled={busy} className="mt-6 px-6 py-2.5 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 select-none bg-emerald-500 hover:bg-emerald-400 text-white shadow-lg shadow-emerald-500/20 disabled:opacity-50 disabled:cursor-not-allowed mx-auto">
            <Sparkles size={16} /> {busy ? 'Generating...' : 'Generate Demo Plan'}
          </button>
        </div>
      </div>
    )
  }

  const macros = [
    { label: 'Protein', value: dp.protein || 180, unit: 'g', icon: Apple, color: 'text-emerald-400', bar: 'bg-emerald-500' },
    { label: 'Carbs', value: dp.carbs || 200, unit: 'g', icon: Leaf, color: 'text-blue-400', bar: 'bg-blue-500' },
    { label: 'Fats', value: dp.fats || 70, unit: 'g', icon: Droplet, color: 'text-yellow-400', bar: 'bg-yellow-500' },
  ]

  const totalCalories = dp.calories || 2200

  return (
    <div className="space-y-6 anim-fade-up">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <button onClick={onBack} className="p-2 hover:bg-slate-800/50 rounded-lg transition-colors">
          <ArrowLeft size={20} className="text-emerald-400" />
        </button>
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-white">Nutrition Plan</h1>
          <p className="text-slate-400 text-sm mt-1">Your personalized meal guide & macronutrients</p>
        </div>
      </div>

      {/* Daily Calorie Target */}
      <Card hover>
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-slate-400 text-sm mb-1">Daily Calorie Target</p>
            <div className="text-4xl font-extrabold text-emerald-400">{totalCalories}</div>
            <p className="text-slate-500 text-xs mt-1">kcal/day</p>
          </div>
          <div className="text-right">
            <div className="text-sm text-slate-400 mb-2">Your Metrics</div>
            <div className="space-y-1">
              <div className="text-sm"><span className="text-slate-500">BMR:</span> <span className="text-white font-bold">{metrics.bmr} kcal</span></div>
              <div className="text-sm"><span className="text-slate-500">TDEE:</span> <span className="text-white font-bold">{metrics.tdee} kcal</span></div>
            </div>
          </div>
        </div>
      </Card>

      {/* Macronutrients */}
      <Card hover>
        <h3 className="text-white font-bold mb-6 flex items-center gap-2">
          <Flame size={18} className="text-orange-400" />
          Daily Macro Split
        </h3>
        <div className="space-y-4">
          {macros.map(macro => {
            const Icon = macro.icon
            const percentage = ((macro.value / totalCalories) * 100).toFixed(1)
            return (
              <div key={macro.label}>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg bg-slate-800 ${macro.color}`}>
                      <Icon size={16} />
                    </div>
                    <div>
                      <div className="font-semibold text-white">{macro.label}</div>
                      <div className="text-xs text-slate-500">{percentage}% of calories</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-white">{macro.value}</div>
                    <div className="text-xs text-slate-500">{macro.unit}</div>
                  </div>
                </div>
                <div className="h-2 bg-slate-800/80 rounded-full overflow-hidden">
                  <div 
                    className={`h-full ${macro.bar} transition-all duration-500`}
                    style={{ width: `${Math.min(percentage, 100)}%` }}
                  />
                </div>
              </div>
            )
          })}
        </div>
      </Card>

      {/* Meal Ideas */}
      {dp.meals && dp.meals.length > 0 && (
        <Card hover>
          <h3 className="text-white font-bold mb-4 flex items-center gap-2">
            <UtensilsCrossed size={18} className="text-yellow-400" />
            Recommended Meals
          </h3>
          <div className="space-y-2">
            {dp.meals.map((meal, idx) => (
              <div 
                key={idx}
                className="flex items-start gap-3 p-4 bg-slate-900/40 border border-slate-800/50 rounded-lg hover:border-emerald-500/30 transition-colors"
              >
                <ChefHat size={16} className="text-emerald-400 mt-1 shrink-0" />
                <div className="flex-1">
                  <p className="text-slate-200 text-sm leading-relaxed">{meal}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Nutrition Tips */}
      <Card hover>
        <h3 className="text-white font-bold mb-4">💡 Nutrition Tips</h3>
        <div className="space-y-3">
          <div className="flex gap-3 text-sm">
            <div className="text-emerald-400 font-bold shrink-0">1.</div>
            <p className="text-slate-300">Eat protein with every meal to support muscle recovery and satiety</p>
          </div>
          <div className="flex gap-3 text-sm">
            <div className="text-emerald-400 font-bold shrink-0">2.</div>
            <p className="text-slate-300">Time your carbs around your workouts for maximum energy</p>
          </div>
          <div className="flex gap-3 text-sm">
            <div className="text-emerald-400 font-bold shrink-0">3.</div>
            <p className="text-slate-300">Stay hydrated - drink at least 3-4 liters of water daily</p>
          </div>
          <div className="flex gap-3 text-sm">
            <div className="text-emerald-400 font-bold shrink-0">4.</div>
            <p className="text-slate-300">Track your meals to ensure you're hitting macro targets</p>
          </div>
          <div className="flex gap-3 text-sm">
            <div className="text-emerald-400 font-bold shrink-0">5.</div>
            <p className="text-slate-300">Eat whole foods 80% of the time for best results</p>
          </div>
        </div>
      </Card>
    </div>
  )
}
