import { Award, Calendar, Play, MessageCircle, Utensils, Droplet, Moon, Footprints, Flame, Dumbbell, CheckSquare, Sparkles, Scale, Heart, Target, AlertCircle } from 'lucide-react'
import { Card, Btn, Bar, Stat } from '../components/UI'
import { useState } from 'react'
import { createDemoPlan } from '../api/demoPlan'
import { useAuth } from '../context/AuthContext'

export default function Dashboard({ profile, progress, setProgress, setTab }) {
  const { name, aiData: ai, metrics: m } = profile
  const { saveProfile } = useAuth()
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')

  const generatePlan = async () => {
    setBusy(true)
    setErr('')
    try {
      const result = createDemoPlan(profile)
      const updatedProfile = { ...profile, aiData: result }
      await saveProfile(updatedProfile)
      window.location.reload()
    } catch (e) {
      setErr('Failed to generate demo plan: ' + e.message)
      setBusy(false)
    }
  }

  // Show overview if plan hasn't been generated
  if (!ai) {
    return (
      <div className="space-y-6 anim-fade-up">
        <header><h1 className="text-2xl md:text-3xl font-extrabold text-white">Welcome, <span className="grad-text">{name}</span></h1><p className="text-slate-400 text-sm mt-1">Let's create your personalized fitness plan</p></header>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <Card className="border-emerald-500/30 relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-[0.04] group-hover:opacity-[0.08] transition-opacity pointer-events-none"><Sparkles size={120}/></div>
            <div className="text-emerald-400 text-[10px] font-bold uppercase tracking-widest mb-3">Your Profile</div>
            <h2 className="text-2xl font-extrabold text-white mb-4">Profile Overview</h2>
            <div className="space-y-3 mb-6">
              <div className="flex justify-between items-center"><span className="text-slate-400">Age</span><span className="text-white font-bold">{profile.age} years</span></div>
              <div className="flex justify-between items-center"><span className="text-slate-400">Height</span><span className="text-white font-bold">{profile.height} cm</span></div>
              <div className="flex justify-between items-center"><span className="text-slate-400">Weight</span><span className="text-white font-bold">{profile.weight} kg</span></div>
              <div className="flex justify-between items-center"><span className="text-slate-400">Goal</span><span className="text-emerald-400 font-bold capitalize">{profile.goal.replace('_', ' ')}</span></div>
              <div className="flex justify-between items-center"><span className="text-slate-400">Activity</span><span className="text-white font-bold capitalize">{profile.activity}</span></div>
            </div>
          </Card>
          <Card className="border-blue-500/30 flex flex-col">
            <div className="text-blue-400 text-[10px] font-bold uppercase tracking-widest mb-3">Metrics</div>
            <h3 className="text-xl font-bold text-white mb-6">Your Stats</h3>
            <div className="space-y-4 flex-1">
              <Stat label="BMI" value={m.bmi} unit={m.bmi>25?'Over':m.bmi<18.5?'Under':'Healthy'} color={m.bmi>25||m.bmi<18.5?'text-yellow-400':'text-emerald-400'} icon={Scale}/>
              <Stat label="TDEE" value={m.tdee} unit="kcal/day" color="text-blue-400" icon={Flame}/>
              <Stat label="BMR" value={m.bmr} unit="base kcal" color="text-purple-400" icon={Heart}/>
            </div>
          </Card>
        </div>
        <Card className="border-amber-500/30 text-center">
          <div className="mb-4 flex items-center justify-center gap-3"><Sparkles className="text-amber-400" size={24}/><h3 className="text-xl font-bold text-white">Generate Your Demo Plan</h3></div>
          <p className="text-slate-400 mb-6">Get a personalized 7-day workout plan, meal suggestions, and fitness coaching based on your goals.</p>
          {err && <div className="mb-4 bg-red-500/10 border border-red-500/20 text-red-400 p-3 rounded-xl text-sm flex items-center gap-2"><AlertCircle size={16}/>{err}</div>}
          <Btn onClick={generatePlan} disabled={busy} cls="w-full">{busy ? 'Generating...' : 'Create Demo Plan'}<Sparkles size={18}/></Btn>
        </Card>
        <Card>
          <div className="text-slate-400 text-[10px] font-bold uppercase tracking-widest mb-3">Next Steps</div>
          <div className="space-y-3">
            <div className="flex items-start gap-3"><CheckSquare className="text-emerald-400 flex-shrink-0 mt-1" size={20}/><div><p className="font-semibold text-white">Generate Demo Plan</p><p className="text-slate-500 text-sm">Create your personalized workout and meal plan</p></div></div>
            <div className="flex items-start gap-3"><CheckSquare className="text-slate-600 flex-shrink-0 mt-1" size={20}/><div><p className="font-semibold text-white">Take Body Snapshots</p><p className="text-slate-500 text-sm">Add your starting photos for progress tracking</p></div></div>
            <div className="flex items-start gap-3"><CheckSquare className="text-slate-600 flex-shrink-0 mt-1" size={20}/><div><p className="font-semibold text-white">Track Your Progress</p><p className="text-slate-500 text-sm">Log workouts, meals, and daily habits</p></div></div>
          </div>
        </Card>
      </div>
    )
  }

  // Show full dashboard if plan exists
  const dp = ai.dietPlan || { calories: 2200, protein: 180, carbs: 200, fats: 70 }
  const plan = ai.workoutPlan || []
  const today = plan[new Date().getDay() % plan.length]
  const isRest = today?.type?.toLowerCase() === 'rest'

  const habits = [
    { id:'water', icon:Droplet, label:'Water', total:3, step:0.5, unit:'L', color:'text-blue-400', bar:'bg-blue-500' },
    { id:'sleep', icon:Moon, label:'Sleep', total:8, step:0.5, unit:'h', color:'text-indigo-400', bar:'bg-indigo-500' },
    { id:'steps', icon:Footprints, label:'Steps', total:10000, step:1000, unit:'', color:'text-emerald-400', bar:'bg-emerald-500' },
    { id:'calories', icon:Flame, label:'Calories', total:dp.calories||2200, step:100, unit:'kcal', color:'text-orange-400', bar:'bg-orange-500' },
  ]
  const bump = (id, amt) => setProgress(p => ({ ...p, [id]: Math.max(0, +(p[id]+amt).toFixed(1)) }))
  const totalMacro = (dp.protein||0) + (dp.carbs||0) + (dp.fats||0) || 1

  return (
    <div className="space-y-6 anim-fade-up">
      <header className="flex flex-wrap justify-between items-start gap-4">
        <div><h1 className="text-2xl md:text-3xl font-extrabold text-white">Welcome, <span className="grad-text">{name}</span></h1><p className="text-slate-400 text-sm mt-1">Your demo-generated plan for today</p></div>
        <div className="flex items-center gap-2 bg-yellow-500/10 border border-yellow-500/20 px-4 py-2 rounded-full anim-glow cursor-pointer" onClick={()=>setTab('chat')}><Award size={16} className="text-yellow-400"/><span className="font-bold text-yellow-300 text-sm">Active</span></div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <Card className="md:col-span-2 relative overflow-hidden group border-emerald-500/20 glass-hover">
          <div className="absolute top-0 right-0 p-4 opacity-[0.04] group-hover:opacity-[0.08] transition-opacity pointer-events-none"><Dumbbell size={140}/></div>
          <div className="text-emerald-400 text-[10px] font-bold uppercase tracking-widest mb-3 flex items-center gap-1"><Calendar size={11}/>Today's Workout</div>
          <h2 className="text-xl md:text-2xl font-extrabold text-white mb-1">{today?.title||'Rest Day'}</h2>
          <p className="text-slate-400 text-sm mb-5">{isRest?'Recovery day — stretch, hydrate, rest.':`${today?.exercises?.length||0} exercises · ${today?.duration}`}</p>
          <div className="flex gap-3 flex-wrap">
            <Btn onClick={()=>setTab('workout')}><Play size={16}/>{isRest?'View Plan':'Start Workout'}</Btn>
            <Btn v="outline" onClick={()=>setTab('chat')}><MessageCircle size={16}/>Ask Coach</Btn>
          </div>
        </Card>
        <Card hover>
          <div className="text-slate-400 text-[10px] font-bold uppercase tracking-widest mb-3 flex items-center gap-1"><Utensils size={11}/>Nutrition</div>
          <div className="text-3xl font-extrabold grad-text-static mb-1">{dp.calories||'—'}</div>
          <div className="text-[10px] text-slate-500 uppercase mb-4">kcal target</div>
          {[{l:'Protein',v:dp.protein,c:'bg-emerald-500'},{l:'Carbs',v:dp.carbs,c:'bg-blue-500'},{l:'Fats',v:dp.fats,c:'bg-amber-500'}].map(x=>(<div key={x.l} className="mb-3"><div className="flex justify-between text-xs mb-1"><span className="text-slate-400">{x.l}</span><span className="text-white font-bold">{x.v||0}g</span></div><Bar pct={(x.v||0)/totalMacro*100} color={x.c}/></div>))}
        </Card>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Stat label="BMI" value={m.bmi} unit={m.bmi>25?'Over':m.bmi<18.5?'Under':'Healthy'} color={m.bmi>25||m.bmi<18.5?'text-yellow-400':'text-emerald-400'} icon={Scale}/>
        <Stat label="TDEE" value={m.tdee} unit="kcal/day" color="text-blue-400" icon={Flame}/>
        <Stat label="BMR" value={m.bmr} unit="base kcal" color="text-purple-400" icon={Heart}/>
        <Stat label="Goal" value={profile.goal.replace('_',' ')} unit={profile.activity} color="text-orange-400" icon={Target}/>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <Card>
          <h3 className="text-white font-bold mb-4 flex items-center gap-2"><CheckSquare size={16} className="text-emerald-400"/>Daily Habits<span className="ml-auto text-[10px] text-slate-500 font-normal">real-time</span></h3>
          <div className="space-y-3">
            {habits.map(h=>(<div key={h.id} className="bg-slate-900/40 border border-slate-800/60 rounded-xl p-3">
              <div className="flex items-center gap-3 mb-2"><div className={`p-1.5 rounded-lg bg-slate-800/80 ${h.color}`}><h.icon size={14}/></div><div className="flex-1 flex justify-between text-sm"><span className="text-slate-200 font-medium">{h.label}</span><span className="text-slate-400 font-mono text-xs">{progress[h.id]||0}{h.unit?' '+h.unit:''} / {h.total}{h.unit?' '+h.unit:''}</span></div></div>
              <Bar pct={((progress[h.id]||0)/h.total)*100} color={h.bar} h="h-1.5"/>
              <div className="flex justify-end gap-2 mt-2"><button onClick={()=>bump(h.id,-h.step)} className="w-7 h-7 rounded-full bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-300 text-sm font-bold">−</button><button onClick={()=>bump(h.id,h.step)} className={`w-7 h-7 rounded-full ${h.bar} flex items-center justify-center text-white text-sm font-bold`}>+</button></div>
            </div>))}
          </div>
        </Card>
        <Card className="bg-gradient-to-br from-[#0a0f1e]/80 to-indigo-950/20 border-indigo-500/15">
          <h3 className="text-white font-bold mb-4 flex items-center gap-2"><Sparkles size={16} className="text-indigo-400"/>AI Insights</h3>
          <ul className="space-y-3">{(ai.insights||[]).map((t,i)=>(<li key={i} className="flex gap-3 bg-slate-900/30 rounded-xl p-3"><div className="w-6 h-6 rounded-full bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center shrink-0"><span className="text-indigo-400 text-[10px] font-bold">{i+1}</span></div><p className="text-slate-300 text-sm leading-relaxed">{t}</p></li>))}</ul>
          {ai.weeklyGoals?.length>0&&<div className="mt-4 pt-4 border-t border-slate-800/50"><p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">Weekly Goals</p><div className="flex flex-wrap gap-2">{ai.weeklyGoals.map((g,i)=>(<span key={i} className="text-xs bg-emerald-500/10 border border-emerald-500/15 text-emerald-400 px-3 py-1 rounded-full">{g}</span>))}</div></div>}
        </Card>
      </div>
    </div>
  )
}
