import { useState, useEffect } from 'react'
import { ArrowLeft, Save, TrendingDown, AlertCircle, CheckCircle2, Edit2 } from 'lucide-react'
import { Card, Btn } from '../components/UI'
import FitnessJourneyChart from '../components/FitnessJourneyChart'
import { bodyAnalysisAPI } from '../api/backend'
import { useAuth } from '../context/AuthContext'

export default function Settings({ onBack }) {
  const { profile, saveProfile } = useAuth()
  const [weight, setWeight] = useState(profile?.weight || '')
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [success, setSuccess] = useState('')
  const [weightHistory, setWeightHistory] = useState([])
  const [lastAnalysisDate, setLastAnalysisDate] = useState(null)
  const [canAnalyzeNow, setCanAnalyzeNow] = useState(false)
  
  // Additional profile fields
  const [height, setHeight] = useState(profile?.height || '')
  const [age, setAge] = useState(profile?.age || '')
  const [goal, setGoal] = useState(profile?.goal || 'lose_weight')
  const [activity, setActivity] = useState(profile?.activity || 'moderate')
  const [diet, setDiet] = useState(profile?.diet || 'any')

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const data = await bodyAnalysisAPI.getWeightHistory()
        setWeightHistory(data.weightHistory || [])
        setLastAnalysisDate(data.lastAnalysisDate)

        const analyzeStatus = await bodyAnalysisAPI.canAnalyze()
        setCanAnalyzeNow(analyzeStatus.canAnalyze)
      } catch (e) {
        console.error('Failed to load weight history:', e)
      }
    }
    fetchHistory()
  }, [])

  const handleUpdateWeight = async (e) => {
    e.preventDefault()
    if (!weight || weight <= 0) {
      setErr('Please enter a valid weight')
      return
    }

    setBusy(true)
    setErr('')
    setSuccess('')

    try {
      const response = await bodyAnalysisAPI.updateWeight(parseFloat(weight), note)
      setWeightHistory(response.weightHistory)
      setSuccess('Weight updated successfully!')
      setWeight('')
      setNote('')

      if (saveProfile) {
        await saveProfile({ ...profile, weight: parseFloat(weight) })
      }

      if (response.canAnalyzeNow) {
        setCanAnalyzeNow(true)
      }

      setTimeout(() => setSuccess(''), 3000)
    } catch (e) {
      setErr(e.message || 'Failed to update weight')
    } finally {
      setBusy(false)
    }
  }

  const handleUpdateProfile = async (e) => {
    e.preventDefault()
    setBusy(true)
    setErr('')
    setSuccess('')

    try {
      const updatedProfile = {
        ...profile,
        weight: parseFloat(weight) || profile.weight,
        height: parseFloat(height) || profile.height,
        age: parseInt(age) || profile.age,
        goal,
        activity,
        diet
      }

      await saveProfile(updatedProfile)
      setSuccess('Profile updated successfully!')
      setTimeout(() => setSuccess(''), 3000)
    } catch (e) {
      setErr(e.message || 'Failed to update profile')
    } finally {
      setBusy(false)
    }
  }

  const weightChangePercentage = weightHistory.length > 1
    ? ((weightHistory[weightHistory.length - 1].weight - weightHistory[0].weight) / weightHistory[0].weight * 100).toFixed(1)
    : 0

  return (
    <div className="min-h-screen p-4 pb-20 md:pb-0">
      <div className="max-w-3xl mx-auto mb-8 flex items-center gap-3">
        <button
          onClick={onBack}
          className="p-2 hover:bg-slate-800/50 rounded-lg transition-colors"
        >
          <ArrowLeft size={20} className="text-emerald-400" />
        </button>
        <div>
          <h1 className="text-3xl font-extrabold text-white">Settings</h1>
          <p className="text-slate-400 text-sm mt-1">Manage your profile and track your progress</p>
        </div>
      </div>

      <div className="max-w-3xl mx-auto space-y-6 anim-fade-up">
        {/* Analysis Status */}
        {lastAnalysisDate && (
          <Card className={canAnalyzeNow ? 'border-emerald-500/30 bg-emerald-500/5' : 'border-orange-500/30 bg-orange-500/5'}>
            <div className="flex items-start gap-3">
              {canAnalyzeNow ? (
                <CheckCircle2 size={20} className="text-emerald-400 mt-0.5" />
              ) : (
                <AlertCircle size={20} className="text-orange-400 mt-0.5" />
              )}
              <div className="flex-1">
                <h3 className={`font-bold ${canAnalyzeNow ? 'text-emerald-300' : 'text-orange-300'}`}>
                  {canAnalyzeNow ? 'Ready for New Analysis' : 'Analysis on Cooldown'}
                </h3>
                {canAnalyzeNow ? (
                  <p className="text-sm text-emerald-200 mt-1">
                    You're ready to generate a new fitness plan!
                  </p>
                ) : (
                  <p className="text-sm text-orange-200 mt-1">
                    Last analysis: {new Date(lastAnalysisDate).toLocaleDateString()}
                  </p>
                )}
              </div>
            </div>
          </Card>
        )}

        {/* Profile Settings */}
        <Card hover>
          <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <Edit2 size={20} className="text-blue-400" />
            Profile Information
          </h2>

          <form onSubmit={handleUpdateProfile} className="space-y-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">
                  Age
                </label>
                <input
                  type="number"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  className="w-full bg-slate-900/80 border border-slate-700/60 rounded-xl p-3 text-white focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">
                  Height (cm)
                </label>
                <input
                  type="number"
                  value={height}
                  onChange={(e) => setHeight(e.target.value)}
                  className="w-full bg-slate-900/80 border border-slate-700/60 rounded-xl p-3 text-white focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">
                  Weight (kg)
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  className="w-full bg-slate-900/80 border border-slate-700/60 rounded-xl p-3 text-white focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">
                  Goal
                </label>
                <select
                  value={goal}
                  onChange={(e) => setGoal(e.target.value)}
                  className="w-full bg-slate-900/80 border border-slate-700/60 rounded-xl p-3 text-white focus:border-blue-500"
                >
                  <option value="lose_weight">Lose Weight</option>
                  <option value="gain_muscle">Gain Muscle</option>
                  <option value="maintain">Stay Fit</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">
                  Activity Level
                </label>
                <select
                  value={activity}
                  onChange={(e) => setActivity(e.target.value)}
                  className="w-full bg-slate-900/80 border border-slate-700/60 rounded-xl p-3 text-white focus:border-blue-500"
                >
                  <option value="sedentary">Sedentary</option>
                  <option value="light">Light</option>
                  <option value="moderate">Moderate</option>
                  <option value="active">Active</option>
                  <option value="very_active">Very Active</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">
                  Diet
                </label>
                <select
                  value={diet}
                  onChange={(e) => setDiet(e.target.value)}
                  className="w-full bg-slate-900/80 border border-slate-700/60 rounded-xl p-3 text-white focus:border-blue-500"
                >
                  <option value="any">Any</option>
                  <option value="vegetarian">Vegetarian</option>
                  <option value="vegan">Vegan</option>
                  <option value="keto">Keto</option>
                  <option value="paleo">Paleo</option>
                  <option value="halal">Halal</option>
                </select>
              </div>
            </div>

            {err && (
              <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-3 rounded-xl text-sm flex items-center gap-2">
                <AlertCircle size={16} />
                {err}
              </div>
            )}

            {success && (
              <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 p-3 rounded-xl text-sm flex items-center gap-2">
                <CheckCircle2 size={16} />
                {success}
              </div>
            )}

            <Btn onClick={handleUpdateProfile} disabled={busy} cls={`w-full ${busy ? 'opacity-70 cursor-not-allowed' : ''}`}>
              <Save size={16} />
              {busy ? 'Saving...' : 'Save Profile'}
            </Btn>
          </form>
        </Card>

        {/* Weight Tracking */}
        <Card hover>
          <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <TrendingDown size={20} className="text-emerald-400" />
            Log Weight
          </h2>

          <form onSubmit={handleUpdateWeight} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">
                  Weight (kg)
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  placeholder={profile?.weight || 'Enter weight'}
                  className="w-full bg-slate-900/80 border border-slate-700/60 rounded-xl p-3.5 text-white focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">
                  Note (Optional)
                </label>
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="e.g., After workout"
                  className="w-full bg-slate-900/80 border border-slate-700/60 rounded-xl p-3.5 text-white focus:border-emerald-500"
                />
              </div>
            </div>

            <Btn
              onClick={handleUpdateWeight}
              disabled={busy || !weight}
              cls={`w-full ${busy ? 'opacity-70 cursor-not-allowed' : ''}`}
            >
              <Save size={16} />
              {busy ? 'Saving...' : 'Log Weight'}
            </Btn>
          </form>
        </Card>

        {/* Fitness Journey Chart */}
        <Card hover>
          <h2 className="text-xl font-bold text-white mb-4">Your Progress</h2>
          <FitnessJourneyChart
            weightHistory={weightHistory}
            currentWeight={profile?.weight}
            goal={profile?.goal}
            lastAnalysisDate={lastAnalysisDate}
          />
        </Card>

        {/* Summary Stats */}
        {weightHistory.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card hover>
              <div className="text-center">
                <div className="text-sm text-slate-400 mb-2">Total Entries</div>
                <div className="text-3xl font-bold text-emerald-400">{weightHistory.length}</div>
              </div>
            </Card>
            <Card hover>
              <div className="text-center">
                <div className="text-sm text-slate-400 mb-2">Avg. Weight</div>
                <div className="text-3xl font-bold text-blue-400">
                  {(weightHistory.reduce((sum, w) => sum + w.weight, 0) / weightHistory.length).toFixed(1)} kg
                </div>
              </div>
            </Card>
            <Card hover>
              <div className="text-center">
                <div className="text-sm text-slate-400 mb-2">Total Change</div>
                <div className={`text-3xl font-bold ${weightChangePercentage < 0 ? 'text-emerald-400' : 'text-orange-400'}`}>
                  {weightChangePercentage < 0 ? '−' : '+'}{Math.abs(weightChangePercentage)}%
                </div>
              </div>
            </Card>
          </div>
        )}
      </div>
    </div>
  )
}
