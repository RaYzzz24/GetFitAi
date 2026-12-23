import { useState, useEffect, useRef } from 'react'
import { Zap, User, Send } from 'lucide-react'
import { Card } from '../components/UI'
import { createDemoCoachReply } from '../api/demoPlan'

export default function AIChat({ profile }) {
  const [msgs, setMsgs] = useState([{ role:'assistant', text:`Hey ${profile.name}! 👋 The paid AI coach is off for now, but the demo coach can still help with your ${profile.goal.replace('_',' ')} plan.` }])
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const endRef = useRef(null)
  useEffect(()=>{ endRef.current?.scrollIntoView({ behavior:'smooth' }) }, [msgs, typing])

  const renderText = t => t.split('\n').map((line,i) => {
    const tr = line.trim()
    if(tr.startsWith('### ')) return <h3 key={i} className="font-bold text-white mt-2 mb-1">{tr.slice(4)}</h3>
    if(tr.startsWith('**')&&tr.endsWith('**')) return <p key={i} className="font-semibold text-emerald-400 mt-1">{tr.slice(2,-2)}</p>
    if(tr.startsWith('- ')||tr.startsWith('* ')) return <li key={i} className="ml-4 list-disc marker:text-emerald-500 text-slate-300 text-sm">{tr.slice(2)}</li>
    if(!tr) return <div key={i} className="h-2"/>
    return <p key={i} className="text-slate-300 text-sm leading-relaxed">{line}</p>
  })

  const send = async e => {
    e?.preventDefault()
    if(!input.trim()||typing) return
    const txt = input.trim()
    setMsgs(p=>[...p,{role:'user',text:txt}]); setInput(''); setTyping(true)
    try {
      const demoReply = createDemoCoachReply(txt, profile)
      setMsgs(p=>[...p,{role:'assistant',text:demoReply}])
    } catch(err) {
      setMsgs(p=>[...p,{role:'assistant',text:`⚠️ Error: ${err.message}`}])
    } finally { setTyping(false) }
  }

  const quickQ = ['What should I eat pre-workout?','How to improve pushup form?','Give me motivation!','Quick stretching routine']

  return (
    <div className="flex flex-col h-[calc(100vh-7rem)] anim-fade-up">
      <div className="mb-4 flex items-center gap-3">
        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-emerald-500 to-blue-500 flex items-center justify-center anim-glow"><Zap size={18} className="text-white"/></div>
        <div><h1 className="text-xl font-extrabold text-white">Coach Demo</h1><p className="text-slate-500 text-xs">Working on the live AI version</p></div>
      </div>
      <Card className="flex-1 flex flex-col p-0 overflow-hidden">
        <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-slate-900/10">
          {msgs.map((m,i)=>(
            <div key={i} className={`flex gap-3 anim-fade-in ${m.role==='user'?'flex-row-reverse':''}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${m.role==='user'?'bg-slate-700':'bg-gradient-to-br from-emerald-500 to-blue-500'}`}>{m.role==='user'?<User size={14} className="text-white"/>:<Zap size={14} className="text-white"/>}</div>
              <div className={`max-w-[80%] p-4 rounded-2xl ${m.role==='user'?'bg-slate-700/80 text-white chat-user':'bg-slate-800/60 border border-slate-700/40 chat-ai'}`}>
                {m.role==='user'?<p className="text-sm">{m.text}</p>:<div className="space-y-0.5">{renderText(m.text)}</div>}
              </div>
            </div>
          ))}
          {typing&&<div className="flex gap-3"><div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-500 to-blue-500 flex items-center justify-center"><Zap size={14} className="text-white"/></div><div className="bg-slate-800/60 border border-slate-700/40 p-4 rounded-2xl chat-ai flex items-center gap-2"><div className="w-2 h-2 bg-emerald-400 rounded-full dot-1"/><div className="w-2 h-2 bg-emerald-400 rounded-full dot-2"/><div className="w-2 h-2 bg-emerald-400 rounded-full dot-3"/></div></div>}
          <div ref={endRef}/>
        </div>
        {msgs.length<3&&<div className="px-4 py-3 border-t border-slate-800/40 flex flex-wrap gap-2">{quickQ.map((q,i)=><button key={i} onClick={()=>setInput(q)} className="text-[11px] bg-slate-800/60 hover:bg-slate-700 border border-slate-700/50 hover:border-emerald-500/40 text-slate-400 hover:text-emerald-400 px-3 py-1.5 rounded-full transition-all">{q}</button>)}</div>}
        <div className="p-4 border-t border-slate-800/40 bg-[#060a14]/80">
          <form onSubmit={send} className="flex gap-3">
            <input value={input} onChange={e=>setInput(e.target.value)} placeholder="Ask the demo coach..." className="flex-1 bg-slate-800/60 border border-slate-700/50 rounded-xl py-3 px-4 text-white text-sm focus:border-emerald-500 placeholder-slate-500"/>
            <button type="submit" disabled={!input.trim()||typing} className="w-11 h-11 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-30 flex items-center justify-center transition-colors"><Send size={16} className="text-white"/></button>
          </form>
        </div>
      </Card>
    </div>
  )
}
