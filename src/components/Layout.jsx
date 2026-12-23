import { LayoutDashboard, TrendingUp, Utensils, Dumbbell, MessageCircle, LogOut, Zap, Settings as SettingsIcon } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const tabs = [
  { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { id: 'analysis', icon: TrendingUp, label: 'Analysis' },
  { id: 'nutrition', icon: Utensils, label: 'Nutrition' },
  { id: 'workout', icon: Dumbbell, label: 'Workout' },
  { id: 'chat', icon: MessageCircle, label: 'Coach' },
  { id: 'settings', icon: SettingsIcon, label: 'Settings' },
]

export default function Layout({ activeTab, setActiveTab, children }) {
  const { user, profile, logout } = useAuth()
  const displayName = profile?.name || user?.displayName || 'User'

  return (
    <div className="min-h-screen bg-[#04060e] flex flex-col md:flex-row text-slate-200" style={{ fontFamily: "'Inter',system-ui,sans-serif" }}>
      {/* Desktop sidebar */}
      <aside className="w-60 bg-[#080c18]/90 border-r border-slate-800/40 hidden md:flex flex-col shrink-0 sticky top-0 h-screen backdrop-blur-xl">
        <div className="h-16 flex items-center px-5 border-b border-slate-800/40">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center">
              <Zap size={16} className="text-white" />
            </div>
            <span className="font-extrabold grad-text-static text-lg">GetFit Demo</span>
          </div>
        </div>

        <nav className="flex-1 py-4 px-3 space-y-1">
          {tabs.map(t => (
            <button key={t.id} onClick={() => setActiveTab(t.id)}
              className={`relative w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                activeTab === t.id ? 'bg-emerald-500/10 text-emerald-400 nav-active' : 'text-slate-400 hover:bg-white/[0.03] hover:text-white'
              }`}>
              <t.icon size={17} /> {t.label}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-800/40">
          <div className="flex items-center gap-3 px-2 mb-3">
            {user?.photoURL ? (
              <img src={user.photoURL} alt="" className="w-9 h-9 rounded-full" />
            ) : (
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-emerald-500 to-blue-500 flex items-center justify-center text-white font-bold text-sm">
                {displayName[0]?.toUpperCase()}
              </div>
            )}
            <div className="min-w-0">
              <div className="text-white text-sm font-semibold truncate">{displayName}</div>
              <div className="text-slate-500 text-[10px] capitalize truncate">{profile?.goal?.replace('_', ' ') || ''}</div>
            </div>
          </div>
          <button onClick={logout}
            className="w-full text-[11px] text-slate-500 hover:text-red-400 py-2 rounded-lg hover:bg-red-500/5 transition-all flex items-center justify-center gap-1">
            <LogOut size={11} /> Log Out
          </button>
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="md:hidden fixed top-0 left-0 right-0 bg-[#080c18]/95 backdrop-blur-xl border-b border-slate-800/40 z-40 pt-safe">
        <div className="flex items-center justify-between h-14 px-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center">
              <Zap size={14} className="text-white" />
            </div>
            <span className="font-extrabold grad-text-static text-base">GetFit Demo</span>
          </div>
          <div className="flex items-center gap-3">
            {user?.photoURL ? (
              <img src={user.photoURL} alt="" className="w-8 h-8 rounded-full border border-emerald-500/30" />
            ) : (
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-500 to-blue-500 flex items-center justify-center text-white font-bold text-xs border border-emerald-500/30">
                {displayName[0]?.toUpperCase()}
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 h-screen overflow-y-auto pb-20 md:pb-0 pt-14 md:pt-0">
        <div className="max-w-5xl mx-auto p-4 md:p-8">{children}</div>
      </main>

      {/* Mobile bottom nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-[#080c18]/95 backdrop-blur-xl border-t border-slate-800/40 z-50 pb-safe">
        <div className="grid grid-cols-6 gap-0.5 p-1.5">
          {tabs.map(t => (
            <button key={t.id} onClick={() => setActiveTab(t.id)}
              className={`flex flex-col items-center justify-center gap-0.5 px-1 py-2 rounded-lg transition-all ${
                activeTab === t.id 
                  ? 'bg-emerald-500/10 text-emerald-400' 
                  : 'text-slate-500 active:bg-white/5'
              }`}
              title={t.label}>
              <t.icon size={18} />
              <span className="text-[8px] font-medium leading-none text-center">{t.label}</span>
            </button>
          ))}
        </div>
      </nav>
    </div>
  )
}
