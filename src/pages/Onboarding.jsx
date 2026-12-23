import { useState } from 'react'
import { Zap, ChevronLeft, ChevronRight, Flame, Dumbbell, Heart, AlertCircle, Sparkles, CheckCircle2 } from 'lucide-react'
import { Card, Btn } from '../components/UI'
import { calcMetrics } from '../api/openai'
import { createDemoPlan } from '../api/demoPlan'
import { useAuth } from '../context/AuthContext'

export default function Onboarding({ onComplete }) {
  const { saveProfile, user, getOrGenerateToken } = useAuth()
  const [step, setStep] = useState(1)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [form, setForm] = useState({ name: user?.displayName || '', age:'', gender:'male', height:'', weight:'', activity:'moderate', goal:'lose_weight', diet:'any' })
  const s = (k, v) => setForm(p => ({ ...p, [k]: v }))
  const canNext = step === 1 ? (form.name && form.age) : step === 2 ? (form.height && form.weight) : true

  const generate = async () => {
    setBusy(true); setErr('')
    try {
      // Ensure token is available before making API calls
      await getOrGenerateToken()
      
      const met = calcMetrics(form)
      const parsedPlan = createDemoPlan({
        ...form,
        age: parseInt(form.age),
        height: parseInt(form.height),
        weight: parseInt(form.weight),
      })
      
      const profileData = { 
        ...form, 
        metrics: met, 
        aiData: parsedPlan
      }
      
      await saveProfile(profileData)
      onComplete(profileData)
    } catch (e) {
      console.error(e)
      setErr('Demo plan generation failed, but you can still complete onboarding: ' + e.message)
      setBusy(false)
    }
  }

  const completeOnboarding = async () => {
    const met = calcMetrics(form)
    const profileData = { ...form, metrics: met, aiData: null }
    try {
      await saveProfile(profileData)
      onComplete(profileData)
    } catch (e) {
      setErr('Failed to save profile: ' + e.message)
    }
  }

  const goals = [
    { id:'lose_weight', label:'Lose Weight', desc:'Burn fat & get lean', icon: Flame },
    { id:'gain_muscle', label:'Gain Muscle', desc:'Build strength & mass', icon: Dumbbell },
    { id:'maintain', label:'Stay Fit', desc:'Maintain & improve health', icon: Heart },
  ]

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none">
        <div className="orb-a absolute -top-40 -right-20 w-[500px] h-[500px] bg-emerald-500/[0.07] rounded-full blur-[120px]" />
        <div className="orb-b absolute -bottom-40 -left-20 w-[500px] h-[500px] bg-blue-600/[0.06] rounded-full blur-[120px]" />
      </div>
      <div className="w-full max-w-lg relative z-10 anim-fade-up">
        <div className="flex items-center justify-center gap-2.5 mb-8">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center anim-glow"><Zap size={22} className="text-white" /></div>
          <span className="text-2xl font-extrabold grad-text">GetFit AI</span>
        </div>
        <Card className="shadow-2xl shadow-black/40">
          <div className="flex gap-1.5 mb-8">
            {[1,2,3,4].map(i => <div key={i} className={`flex-1 h-1 rounded-full transition-all duration-700 ${i<=step?'bg-gradient-to-r from-emerald-500 to-blue-500':'bg-slate-800'}`}/>)}
            <span className="text-[10px] text-slate-500 font-mono ml-2">{step}/4</span>
          </div>

          {step===1&&(<div className="anim-fade-up space-y-5">
            <div><h2 className="text-2xl font-extrabold text-white">About You</h2><p className="text-slate-400 text-sm mt-1">Let's personalize your experience.</p></div>
            <div><label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Name</label><input value={form.name} onChange={e=>s('name',e.target.value)} className="w-full bg-slate-900/80 border border-slate-700/60 rounded-xl p-3.5 text-white focus:border-emerald-500" placeholder="e.g. Alex"/></div>
            <div className="grid grid-cols-2 gap-4">
              <div><label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Age</label><input type="number" value={form.age} onChange={e=>s('age',e.target.value)} className="w-full bg-slate-900/80 border border-slate-700/60 rounded-xl p-3.5 text-white focus:border-emerald-500" placeholder="25"/></div>
              <div><label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Gender</label><select value={form.gender} onChange={e=>s('gender',e.target.value)} className="w-full bg-slate-900/80 border border-slate-700/60 rounded-xl p-3.5 text-white focus:border-emerald-500 appearance-none"><option value="male">Male</option><option value="female">Female</option><option value="other">Other</option></select></div>
            </div>
          </div>)}

          {step===2&&(<div className="anim-fade-up space-y-5">
            <div><h2 className="text-2xl font-extrabold text-white">Body Metrics</h2><p className="text-slate-400 text-sm mt-1">For accurate BMI & caloric needs.</p></div>
            <div className="grid grid-cols-2 gap-5">
              {[['height','Height (cm)'],['weight','Weight (kg)']].map(([k,l])=>(<div key={k}><label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">{l}</label><input type="number" value={form[k]} onChange={e=>s(k,e.target.value)} className="w-full bg-slate-900/80 border border-slate-700/60 rounded-xl p-4 text-3xl font-extrabold text-center text-white focus:border-emerald-500"/></div>))}
            </div>
            {form.height>0&&form.weight>0&&<div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-3 text-center anim-scale-in"><span className="text-emerald-400 font-bold">BMI: {(form.weight/((form.height/100)**2)).toFixed(1)}</span></div>}
          </div>)}

          {step===3&&(<div className="anim-fade-up space-y-5">
            <div><h2 className="text-2xl font-extrabold text-white">Your Goal</h2><p className="text-slate-400 text-sm mt-1">We'll optimize everything for this.</p></div>
            <div className="space-y-3">
              {goals.map(g=>(<button key={g.id} onClick={()=>s('goal',g.id)} className={`w-full p-4 rounded-xl border-2 text-left flex items-center gap-4 transition-all ${form.goal===g.id?'border-emerald-500 bg-emerald-500/10 shadow-lg shadow-emerald-500/10':'border-slate-700/50 hover:border-slate-600 bg-slate-900/40'}`}><div className={`p-2.5 rounded-lg ${form.goal===g.id?'bg-emerald-500':'bg-slate-800'}`}><g.icon size={20} className="text-white"/></div><div className="flex-1"><div className="font-bold text-white">{g.label}</div><div className="text-sm text-slate-400">{g.desc}</div></div>{form.goal===g.id&&<CheckCircle2 size={20} className="text-emerald-400"/>}</button>))}
            </div>
          </div>)}

          {step===4&&(<div className="anim-fade-up space-y-6">
            <div><h2 className="text-2xl font-extrabold text-white">Lifestyle</h2><p className="text-slate-400 text-sm mt-1">Final details for your demo plan.</p></div>
            <div><label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Activity Level</label><div className="grid grid-cols-3 gap-2">{['sedentary','light','moderate','active','very_active'].map(l=>(<button key={l} onClick={()=>s('activity',l)} className={`py-2.5 px-2 rounded-xl text-xs font-bold capitalize ${form.activity===l?'bg-emerald-500 text-white':'bg-slate-800/80 text-slate-400 hover:bg-slate-700'}`}>{l.replace('_',' ')}</button>))}</div></div>
            <div><label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Diet</label><div className="grid grid-cols-3 gap-2">{['any','vegetarian','vegan','keto','paleo','halal'].map(d=>(<button key={d} onClick={()=>s('diet',d)} className={`py-2.5 px-2 rounded-xl text-xs font-bold capitalize ${form.diet===d?'bg-blue-500 text-white':'bg-slate-800/80 text-slate-400 hover:bg-slate-700'}`}>{d}</button>))}</div></div>
          </div>)}

          {busy&&(<div className="flex flex-col items-center gap-4 py-8 anim-fade-in"><div className="relative w-16 h-16"><div className="absolute inset-0 rounded-full border-[3px] border-slate-800"/><div className="absolute inset-0 rounded-full border-[3px] border-emerald-500 border-t-transparent anim-spin"/><div className="absolute inset-0 flex items-center justify-center"><Sparkles size={22} className="text-emerald-400"/></div></div><p className="text-white font-semibold">Building your personalized demo plan...</p><p className="text-slate-500 text-xs">All calculations run locally now.</p></div>)}
          {err&&<div className="mt-4 bg-red-500/10 border border-red-500/20 text-red-400 p-3 rounded-xl text-sm flex items-center gap-2"><AlertCircle size={16}/>{err}</div>}
          {!busy&&<div className="flex items-center justify-between mt-8 pt-5 border-t border-slate-800/60">{step>1?<Btn v="ghost" onClick={()=>setStep(p=>p-1)}><ChevronLeft size={16}/>Back</Btn>:<div/>}{step<4?<Btn onClick={()=>setStep(p=>p+1)} disabled={!canNext}>Continue<ChevronRight size={16}/></Btn>:<Btn onClick={generate} cls="px-8">Generate Plan<Sparkles size={16}/></Btn>}</div>}
        </Card>
      </div>
    </div>
  )
}
