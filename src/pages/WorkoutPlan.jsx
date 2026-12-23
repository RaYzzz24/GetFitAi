import { useState, useEffect, useRef } from 'react'
import { Dumbbell, Moon, Check, ChevronDown, CheckCircle2, RotateCcw, Timer, X, Sparkles, Lock, TrendingUp, Award } from 'lucide-react'
import { Card, Bar, Btn } from '../components/UI'
import { createDemoPlan } from '../api/demoPlan'
import { useAuth } from '../context/AuthContext'

export default function WorkoutPlan({ profile, progress, setProgress }) {
  const { getOrGenerateToken, saveProfile } = useAuth()
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [showMotivation, setShowMotivation] = useState(null)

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

  // Show message if no AI data yet
  if (!profile.aiData || !profile.aiData.workoutPlan) {
    return (
      <div className="space-y-5 anim-fade-up pb-10">
        <div><h1 className="text-2xl md:text-3xl font-extrabold text-white">Training Plan</h1><p className="text-slate-400 text-sm mt-1">Track every set in real-time.</p></div>
        <div className="bg-slate-900/40 border border-slate-700/50 rounded-xl p-8 text-center">
          <p className="text-slate-300 mb-4">Your demo workout plan is not ready yet.</p>
          <p className="text-slate-400 text-sm">Complete your profile with body metrics to generate a personalized 7-day training plan.</p>
          {err && <p className="text-red-400 text-sm mt-3">{err}</p>}
          <button onClick={generatePlan} disabled={busy} className="mt-6 px-6 py-2.5 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 select-none bg-emerald-500 hover:bg-emerald-400 text-white shadow-lg shadow-emerald-500/20 disabled:opacity-50 disabled:cursor-not-allowed mx-auto">
            <Sparkles size={16} /> {busy ? 'Generating...' : 'Generate Demo Plan'}
          </button>
        </div>
      </div>
    )
  }

  const plan = profile.aiData.workoutPlan || []
  const motivationLines = profile.aiData.motivationLines || [
    "Great work! You're building the habit. Keep crushing it!",
    "Another day down! Your future self will thank you."
  ]
  
  const [openDay, setOpenDay] = useState(new Date().getDay() % plan.length)
  const [timer, setTimer] = useState(null)
  const timerRef = useRef(null)
  
  const today = new Date()
  const todayIndex = today.getDay()
  const currentDayIndex = todayIndex % plan.length

  const startTimer = (sec, label) => {
    if (timerRef.current) clearInterval(timerRef.current)
    setTimer({ rem: sec, label })
    timerRef.current = setInterval(() => {
      setTimer(t => { if (!t || t.rem <= 1) { clearInterval(timerRef.current); return null } return { ...t, rem: t.rem - 1 } })
    }, 1000)
  }
  
  useEffect(() => () => timerRef.current && clearInterval(timerRef.current), [])

  const toggle = (di, ei, si) => {
    const k = `${di}-${ei}-${si}`
    const newCompletedSets = { ...progress.completedSets, [k]: !progress.completedSets[k] }
    setProgress(p => ({ ...p, completedSets: newCompletedSets }))
    
    // Check if day is completed
    const exercises = plan[di]?.exercises || []
    let totalSets = 0, completedSetsCount = 0
    exercises.forEach((e, ei) => {
      const s = e.sets || 0
      totalSets += s
      for(let i = 0; i < s; i++) if (newCompletedSets[`${di}-${ei}-${i}`]) completedSetsCount++
    })
    
    if (totalSets > 0 && completedSetsCount === totalSets && plan[di]?.type?.toLowerCase() !== 'rest') {
      setShowMotivation({ day: di, message: motivationLines[Math.floor(Math.random() * motivationLines.length)] })
      setTimeout(() => setShowMotivation(null), 5000)
    }
  }

  const dayPct = (di, exs) => {
    if (!exs?.length) return 0
    let t = 0, d = 0
    exs.forEach((e, ei) => { const s = e.sets || 0; t += s; for(let i = 0; i < s; i++) if(progress.completedSets[`${di}-${ei}-${i}`]) d++ })
    return t ? Math.round(d/t*100) : 0
  }

  const weekPct = () => {
    let totalAllSets = 0, completedAllSets = 0
    plan.forEach((day, di) => {
      if (day.type?.toLowerCase() === 'rest') return
      day.exercises?.forEach((e, ei) => {
        const s = e.sets || 0
        totalAllSets += s
        for(let i = 0; i < s; i++) if (progress.completedSets[`${di}-${ei}-${i}`]) completedAllSets++
      })
    })
    return totalAllSets > 0 ? Math.round(completedAllSets / totalAllSets * 100) : 0
  }

  const fmt = s => `${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`
  const isLocked = (dayIndex) => dayIndex !== currentDayIndex
  const weekComplete = weekPct() === 100

  return (
    <div className="space-y-5 anim-fade-up pb-10">
      {/* Header with weekly progress */}
      <div className="flex flex-wrap justify-between items-start gap-3">
        <div className="flex-1">
          <h1 className="text-2xl md:text-3xl font-extrabold text-white">Training Plan</h1>
          <p className="text-slate-400 text-sm mt-1">Track every set in real-time.</p>
        </div>
        {timer && (
          <div className={`flex items-center gap-3 px-4 py-2 rounded-xl border anim-scale-in ${timer.rem<=10?'bg-red-500/10 border-red-500/30 text-red-400':'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'}`}>
            <Timer size={16}/><span className="font-mono font-extrabold text-lg">{fmt(timer.rem)}</span><span className="text-xs opacity-60">{timer.label}</span>
            <button onClick={()=>{clearInterval(timerRef.current);setTimer(null)}} className="opacity-40 hover:opacity-100"><X size={14}/></button>
          </div>
        )}
      </div>

      {/* Weekly progress bar */}
      <Card className="bg-gradient-to-r from-emerald-500/5 to-blue-500/5 border-emerald-500/20">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <TrendingUp size={18} className="text-emerald-400"/>
            <span className="font-bold text-white">Weekly Progress</span>
          </div>
          <span className="text-emerald-400 font-extrabold">{weekPct()}%</span>
        </div>
        <div className="w-full bg-slate-800/50 rounded-full h-3 overflow-hidden">
          <div className="bg-gradient-to-r from-emerald-500 to-blue-500 h-full transition-all duration-500" style={{width: `${weekPct()}%`}}/>
        </div>
        {weekComplete && <p className="text-emerald-400 text-sm mt-2 flex items-center gap-2"><Award size={14}/> Week completed! Ready for new workouts next Monday.</p>}
      </Card>

      {/* Motivation message */}
      {showMotivation && (
        <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-4 anim-scale-in flex items-center gap-3">
          <Sparkles size={20} className="text-amber-400 flex-shrink-0"/>
          <div>
            <p className="font-bold text-amber-300">Day Complete!</p>
            <p className="text-amber-200 text-sm">{showMotivation.message}</p>
          </div>
        </div>
      )}

      {/* Workout days */}
      {plan.map((day, di) => {
        const pct = dayPct(di, day.exercises)
        const rest = day.type?.toLowerCase() === 'rest'
        const open = openDay === di
        const locked = isLocked(di)

        return (
          <Card key={di} className={`p-0 overflow-hidden transition-all ${open?'border-emerald-500/30':''} ${pct===100&&!rest?'bg-emerald-900/[0.04]':''} ${locked?'opacity-60':''}`}>
            <div onClick={() => !locked && setOpenDay(open ? -1 : di)} className={`p-4 md:p-5 flex items-center gap-4 ${locked ? 'cursor-not-allowed' : 'cursor-pointer hover:bg-white/[0.02]'} transition-colors`}>
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${pct===100&&!rest?'bg-emerald-500':locked?'bg-slate-700':'bg-slate-800/80'}`}>
                {locked ? <Lock size={18} className="text-slate-500"/> : pct===100&&!rest ? <Check size={18} className="text-white"/> : <>{rest?<Moon size={18} className="text-slate-400"/>:<Dumbbell size={18} className="text-slate-400"/>}</>}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-emerald-400 text-[10px] font-bold uppercase tracking-widest">{day.day} {locked && '(Locked)'}</div>
                <h3 className={`font-bold truncate ${pct===100&&!rest?'text-emerald-300':'text-white'}`}>{day.title}</h3>
                <p className="text-slate-500 text-xs">{day.description || day.type} · {day.duration}</p>
              </div>
              {!rest&&<div className="hidden sm:block text-right mr-2"><span className="text-[10px] text-slate-500">{pct}%</span><Bar pct={pct} h="h-1"/></div>}
              {!locked && <ChevronDown size={16} className={`text-slate-500 transition-transform duration-300 ${open?'rotate-180':''}`}/>}
            </div>

            {open && !locked && (
              <div className="border-t border-slate-800/50 bg-slate-900/20 p-4 md:p-5 space-y-4 anim-fade-in">
                {rest ? (
                  <div className="text-center py-8 text-slate-400"><Moon size={36} className="mx-auto mb-3 text-indigo-400 opacity-40"/><p className="font-medium">Rest & Recovery</p><p className="text-xs mt-2">{day.description || 'Focus on stretching and mobility'}</p></div>
                ) : day.exercises?.map((ex, ei) => {
                  let done=0; for(let i=0;i<(ex.sets||0);i++) if(progress.completedSets[`${di}-${ei}-${i}`]) done++
                  const allDone = done===ex.sets&&ex.sets>0
                  return (
                    <div key={ei} className={`rounded-xl border p-4 ${allDone?'bg-emerald-900/10 border-emerald-500/20':'bg-slate-800/30 border-slate-700/40'}`}>
                      <div className="flex justify-between items-start mb-3">
                        <div className="flex-1">
                          <h4 className="text-white font-bold flex items-center gap-2">{allDone&&<CheckCircle2 size={15} className="text-emerald-400"/>}{ex.name}</h4>
                          <div className="flex items-center gap-3 mt-1 text-xs text-slate-400 flex-wrap">
                            <span><RotateCcw size={11} className="inline mr-1"/>{ex.reps} reps</span>
                            <button onClick={()=>startTimer(parseInt(ex.rest||60),ex.name)} className="text-blue-400 hover:text-blue-300 flex items-center gap-1"><Timer size={11}/>{ex.rest}s ▶</button>
                          </div>
                          {ex.form && <p className="text-slate-300 text-xs mt-2 italic">💡 {ex.form}</p>}
                        </div>
                        <span className="text-[10px] font-bold px-2.5 py-1 bg-slate-900/80 text-slate-300 rounded-full border border-slate-700/50">{done}/{ex.sets}</span>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
                        {Array.from({length:ex.sets||0}).map((_,si)=>{
                          const d=progress.completedSets[`${di}-${ei}-${si}`]
                          return <button key={si} onClick={()=>toggle(di,ei,si)} className={`flex items-center justify-between p-2.5 rounded-lg border text-xs font-medium transition-all ${d?'bg-emerald-500/20 border-emerald-500/40 text-emerald-300':'bg-slate-900/40 border-slate-700/50 hover:border-emerald-500/40 text-slate-400'}`}><span>Set {si+1}</span><div className={`w-4 h-4 rounded border flex items-center justify-center ${d?'bg-emerald-500 border-emerald-500':'border-slate-600'}`}>{d&&<Check size={10} className="text-white"/>}</div></button>
                        })}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </Card>
        )
      })}

      {weekComplete && (
        <Card className="bg-gradient-to-r from-emerald-500/10 to-blue-500/10 border-emerald-500/30 text-center p-6">
          <Award size={40} className="mx-auto text-emerald-400 mb-3"/>
          <h3 className="text-lg font-bold text-emerald-300 mb-2">Week Complete! 🎉</h3>
          <p className="text-slate-300 mb-4">Incredible effort this week! You're building a champion physique.</p>
          <button onClick={generatePlan} disabled={busy} className="px-6 py-2.5 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 select-none bg-emerald-500 hover:bg-emerald-400 text-white shadow-lg shadow-emerald-500/20 disabled:opacity-50 disabled:cursor-not-allowed mx-auto">
            <Sparkles size={16} /> {busy ? 'Generating...' : 'Generate New Week'}
          </button>
        </Card>
      )}
    </div>
  )
}
