import { useState, useEffect } from 'react'
import { useAuth } from './context/AuthContext'
import Landing from './pages/Landing'
import Onboarding from './pages/Onboarding'
import Dashboard from './pages/Dashboard'
import BodyAnalysis from './pages/BodyAnalysis'
import WorkoutPlan from './pages/WorkoutPlan'
import AIChat from './pages/AIChat'
import Settings from './pages/Settings'
import Nutrition from './pages/Nutrition'
import Layout from './components/Layout'

export default function App() {
  const { user, profile, loading, logout } = useAuth()
  const [view, setView] = useState('landing')
  const [localProfile, setLocalProfile] = useState(null)
  const [tab, setTab] = useState('dashboard')
  const [progress, setProgress] = useState({ water:0, sleep:0, steps:0, calories:0, completedSets:{} })

  // Sync profile to local state after initial auth
  useEffect(() => {
    if (user && profile) {
      setLocalProfile(profile)
      setView('app')
    } else if (user && !profile) {
      setView('onboarding')
    } else if (!user) {
      setView('landing')
    }
  }, [user, profile])

  if (loading) {
    return (
      <div className="min-h-screen bg-[#04060e] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="relative w-12 h-12">
            <div className="absolute inset-0 rounded-full border-[3px] border-slate-800" />
            <div className="absolute inset-0 rounded-full border-[3px] border-emerald-500 border-t-transparent anim-spin" />
          </div>
          <p className="text-slate-400 text-sm">Loading...</p>
        </div>
      </div>
    )
  }

  // Landing page - show when user is not logged in
  if (!user || view === 'landing') {
    return <Landing onStart={() => setView('app')} />
  }

  // Onboarding
  if (view === 'onboarding' || (!localProfile && view === 'app')) {
    return <Onboarding onComplete={(data) => {
      setLocalProfile(data)
      setView('app')
      setTab('dashboard')
    }} />
  }

  // Main app
  const p = localProfile
  return (
    <Layout activeTab={tab} setActiveTab={setTab}>
      {tab === 'dashboard' && <Dashboard profile={p} progress={progress} setProgress={setProgress} setTab={setTab} />}
      {tab === 'analysis' && <BodyAnalysis profile={p} onOpenSettings={() => setTab('settings')} />}
      {tab === 'nutrition' && <Nutrition profile={p} onBack={() => setTab('dashboard')} />}
      {tab === 'workout' && <WorkoutPlan profile={p} progress={progress} setProgress={setProgress} />}
      {tab === 'chat' && <AIChat profile={p} />}
      {tab === 'settings' && <Settings onBack={() => setTab('dashboard')} />}
    </Layout>
  )
}
