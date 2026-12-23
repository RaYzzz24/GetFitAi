import { Scale, Percent, User, Dumbbell, PieChart, Activity, UtensilsCrossed, ChefHat, AlertCircle, Calendar, Settings, Sparkles } from 'lucide-react'
import { Card, Bar, Stat, Btn } from '../components/UI'
import FitnessJourneyChart from '../components/FitnessJourneyChart'
import { useEffect, useState } from 'react'
import { bodyAnalysisAPI } from '../api/backend'
import { createDemoPlan } from '../api/demoPlan'
import { useAuth } from '../context/AuthContext'

export default function BodyAnalysis({ profile, onOpenSettings }) {
  const { metrics: m, aiData: ai } = profile
  const { getOrGenerateToken, saveProfile } = useAuth()
  const [canAnalyze, setCanAnalyze] = useState(null)
  const [weightHistory, setWeightHistory] = useState([])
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

  useEffect(() => {
    const checkAnalysisStatus = async () => {
      try {
        const status = await bodyAnalysisAPI.canAnalyze()
        setCanAnalyze(status)

        const historyData = await bodyAnalysisAPI.getWeightHistory()
        setWeightHistory(historyData.weightHistory || [])
      } catch (e) {
        console.error('Failed to check analysis status:', e)
      }
    }
    checkAnalysisStatus()
  }, [])
  
  // Show message if no AI data yet
  if (!ai || !ai.bodyAnalysis) {
    return (
      <div className="space-y-6 anim-fade-up">
        <div><h1 className="text-2xl md:text-3xl font-extrabold text-white">Body Analysis</h1><p className="text-slate-400 text-sm mt-1">Demo estimates from your profile calculations.</p></div>
        <div className="bg-slate-900/40 border border-slate-700/50 rounded-xl p-8 text-center">
          <p className="text-slate-300 mb-4">Body analysis is running in demo mode. Complete your profile to see detailed metrics.</p>
          <p className="text-slate-400 text-sm">Your BMI will be calculated based on your height and weight.</p>
          {err && <p className="text-red-400 text-sm mt-3">{err}</p>}
          <button onClick={generatePlan} disabled={busy} className="mt-6 px-6 py-2.5 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 select-none bg-emerald-500 hover:bg-emerald-400 text-white shadow-lg shadow-emerald-500/20 disabled:opacity-50 disabled:cursor-not-allowed mx-auto">
            <Sparkles size={16} /> {busy ? 'Generating...' : 'Generate Demo Plan'}
          </button>
        </div>
      </div>
    )
  }

  // Show cooldown message if user cannot analyze
  if (canAnalyze && !canAnalyze.canAnalyze) {
    return (
      <div className="space-y-6 anim-fade-up">
        <div><h1 className="text-2xl md:text-3xl font-extrabold text-white">Body Analysis</h1><p className="text-slate-400 text-sm mt-1">AI-powered estimates from your profile.</p></div>
        
        {/* Cooldown Warning */}
        <div className="bg-orange-500/10 border border-orange-500/30 rounded-xl p-6">
          <div className="flex items-start gap-4">
            <AlertCircle size={24} className="text-orange-400 mt-1" />
            <div className="flex-1">
              <h3 className="font-bold text-white text-lg mb-2">Analysis Cooldown Active</h3>
              <p className="text-slate-300 mb-3">
                You can only generate a new analysis once per month to ensure accurate progress tracking. 
              </p>
              <div className="bg-orange-500/20 rounded-lg p-3 mb-4">
                <p className="text-sm text-orange-200 mb-1">
                  <strong>Next analysis available:</strong> {new Date(canAnalyze.nextAnalysisDate).toLocaleDateString('en-US', {
                    month: 'long',
                    day: 'numeric',
                    year: 'numeric'
                  })}
                </p>
                <p className="text-xs text-orange-200/70">
                  {canAnalyze.daysRemaining} days remaining
                </p>
              </div>
              <p className="text-sm text-slate-400 mb-4">
                In the meantime, you can update your weight in Settings. If your weight changes significantly, 
                you may be able to generate a new plan sooner.
              </p>
              <Btn onClick={onOpenSettings} cls="gap-2">
                <Settings size={16} />
                Go to Settings
              </Btn>
            </div>
          </div>
        </div>

        {/* Current Analysis */}
        <div>
          <h2 className="text-lg font-bold text-white mb-4">Current Analysis</h2>
          <AnalysisContent analysis={ai} profile={profile} metrics={m} />
        </div>

        {/* Progress Chart */}
        {weightHistory.length > 0 && (
          <div>
            <h2 className="text-lg font-bold text-white mb-4">Your Progress</h2>
            <FitnessJourneyChart
              weightHistory={weightHistory}
              currentWeight={profile?.weight}
              goal={profile?.goal}
              lastAnalysisDate={canAnalyze?.nextAnalysisDate}
            />
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="space-y-6 anim-fade-up">
      <div><h1 className="text-2xl md:text-3xl font-extrabold text-white">Body Analysis</h1><p className="text-slate-400 text-sm mt-1">Demo estimates from your profile calculations.</p></div>
      <AnalysisContent analysis={ai} profile={profile} metrics={m} />
      
      {/* Progress Chart */}
      {weightHistory.length > 0 && (
        <div>
          <h2 className="text-lg font-bold text-white mb-4">Your Progress</h2>
          <FitnessJourneyChart
            weightHistory={weightHistory}
            currentWeight={profile?.weight}
            goal={profile?.goal}
          />
        </div>
      )}
    </div>
  )
}

function AnalysisContent({ analysis, profile, metrics }) {
  const a = analysis.bodyAnalysis || {}
  const bars = [
    { l:'Body Fat', v:a.fatPercentage||0, c:'bg-orange-500', tc:'text-orange-400' },
    { l:'Lean Mass', v:a.leanMass?(a.leanMass/profile.weight*100).toFixed(0):0, c:'bg-blue-500', tc:'text-blue-400' },
    { l:'Muscle', v:a.muscleMass?(a.muscleMass/profile.weight*100).toFixed(0):0, c:'bg-emerald-500', tc:'text-emerald-400' },
  ]
  
  return (
    <>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Stat label="BMI" value={metrics.bmi} unit={metrics.bmi>25?'Over':metrics.bmi<18.5?'Under':'Normal'} color="text-emerald-400" icon={Scale}/>
        <Stat label="Body Fat" value={`${a.fatPercentage||'—'}%`} unit="AI est." color="text-orange-400" icon={Percent}/>
        <Stat label="Lean Mass" value={a.leanMass?.toFixed(1)||'—'} unit="kg" color="text-blue-400" icon={User}/>
        <Stat label="Muscle" value={a.muscleMass?.toFixed(1)||'—'} unit="SMM kg" color="text-emerald-400" icon={Dumbbell}/>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <Card hover><h3 className="text-white font-bold mb-4 flex items-center gap-2"><PieChart size={16} className="text-emerald-400"/>Composition</h3>
          {bars.map(b=>(<div key={b.l} className="mb-4"><div className="flex justify-between items-center mb-1.5"><span className={`text-sm font-semibold ${b.tc}`}>{b.l}</span><span className="text-white text-sm font-bold">{b.v}%</span></div><Bar pct={b.v} color={b.c} h="h-3"/></div>))}
        </Card>
        <Card hover><h3 className="text-white font-bold mb-4 flex items-center gap-2"><Activity size={16} className="text-blue-400"/>Metabolic Profile</h3>
          {[{l:'Body Type',v:a.bodyType||'—',c:'text-emerald-400'},{l:'Fitness Age',v:a.fitnessAge?`${a.fitnessAge} yrs`:'—',c:'text-blue-400'},{l:'BMR',v:`${metrics.bmr} kcal`,c:'text-white'},{l:'TDEE',v:`${metrics.tdee} kcal`,c:'text-white'}].map(r=>(<div key={r.l} className="flex justify-between items-center p-3 mb-2 bg-slate-900/40 rounded-xl border border-slate-800/50"><span className="text-slate-400 text-sm">{r.l}</span><span className={`font-bold text-sm ${r.c}`}>{r.v}</span></div>))}
        </Card>
      </div>
      {analysis.dietPlan?.meals?.length>0&&<Card hover><h3 className="text-white font-bold mb-3 flex items-center gap-2"><UtensilsCrossed size={16} className="text-yellow-400"/>AI Meal Ideas</h3><div className="grid grid-cols-1 sm:grid-cols-2 gap-2">{analysis.dietPlan.meals.map((ml,i)=>(<div key={i} className="flex items-start gap-2 bg-slate-900/40 border border-slate-800/50 rounded-lg p-3"><ChefHat size={13} className="text-yellow-400 mt-0.5 shrink-0"/><span className="text-slate-300 text-sm">{ml}</span></div>))}</div></Card>}
    </>
  )
}
