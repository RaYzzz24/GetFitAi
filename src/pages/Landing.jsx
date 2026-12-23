import { useState, useEffect } from 'react'
import { Zap, Dumbbell, Brain, Activity, MessageCircle, Focus, ArrowRight, Sparkles, LineChart, Star, Users, TrendingUp, Shield } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { Btn } from '../components/UI'

export default function Landing({ onStart }) {
  const { loginWithGoogle, user } = useAuth()
  const [scrolled, setScrolled] = useState(false)
  const [count, setCount] = useState({ users: 0, workouts: 0, plans: 0 })

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    const targets = { users: 50000, workouts: 1200000, plans: 98 }
    const duration = 2000
    const steps = 60
    const interval = duration / steps
    let step = 0
    const timer = setInterval(() => {
      step++
      const progress = step / steps
      const ease = 1 - Math.pow(1 - progress, 3)
      setCount({
        users: Math.floor(targets.users * ease),
        workouts: Math.floor(targets.workouts * ease),
        plans: Math.floor(targets.plans * ease),
      })
      if (step >= steps) clearInterval(timer)
    }, interval)
    return () => clearInterval(timer)
  }, [])

  const [isLoggingIn, setIsLoggingIn] = useState(false)

  const handleGoogleLogin = async () => {
    try {
      setIsLoggingIn(true)
      await loginWithGoogle()
      onStart()
    } catch (e) {
      console.error('Firebase Auth Failed:', e)
      setIsLoggingIn(false)
    }
  }

  const Droplet = ({ size, className }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z"></path>
    </svg>
  )

  const features = [
    { icon: Brain, title: 'Demo Calculations', desc: 'Custom workout and nutrition plans generated locally from your body stats.', color: 'from-blue-500 to-indigo-600', glow: 'rgba(99,102,241,0.4)' },
    { icon: Activity, title: 'Real-Time Tracking', desc: 'Track every set, repetition, and rest period with built-in timers. Never miss a beat.', color: 'from-emerald-400 to-teal-500', glow: 'rgba(16,185,129,0.4)' },
    { icon: LineChart, title: 'Advanced Body Metrics', desc: 'Accurate BMI, BMR, and TDEE calculations mapping out your caloric needs perfectly.', color: 'from-orange-400 to-rose-500', glow: 'rgba(249,115,22,0.4)' },
    { icon: Droplet, title: 'Habit Logging', desc: 'Log water intake, sleep cycles, and daily steps instantly to hit your weekly goals.', color: 'from-cyan-400 to-blue-500', glow: 'rgba(34,211,238,0.4)' },
    { icon: MessageCircle, title: 'Coach Chat Demo', desc: 'Working-on-it coach responses for form tips, motivation, and diet tracking.', color: 'from-violet-500 to-fuchsia-500', glow: 'rgba(167,139,250,0.4)' },
    { icon: Focus, title: 'Dynamic Insights', desc: 'Receive real-time psychological insights and performance suggestions as you grow.', color: 'from-yellow-400 to-orange-500', glow: 'rgba(251,191,36,0.4)' }
  ]

  const stats = [
    { icon: Users, value: `${(count.users / 1000).toFixed(0)}K+`, label: 'Active Athletes' },
    { icon: TrendingUp, value: `${(count.workouts / 1000000).toFixed(1)}M+`, label: 'Workouts Logged' },
    { icon: Star, value: `${count.plans}%`, label: 'Success Rate' },
  ]

  return (
    <div className="landing-root min-h-screen text-white relative overflow-x-hidden">

      {/* ── Background ── */}
      <div className="fixed inset-0 z-0 pointer-events-none landing-bg">
        <div className="landing-mesh" />
        <div className="landing-orb landing-orb-1" />
        <div className="landing-orb landing-orb-2" />
        <div className="landing-orb landing-orb-3" />
        <div className="landing-grid" />
      </div>

      {/* ── Navbar ── */}
      <nav className={`landing-nav relative z-50 flex items-center justify-between px-4 md:px-14 py-3 md:py-4 transition-all duration-500 ${scrolled ? 'landing-nav-scrolled' : ''}`}>
        <div className="flex items-center gap-2 md:gap-3">
          <div className="landing-logo-icon w-8 md:w-10 h-8 md:h-10 rounded-2xl flex items-center justify-center shrink-0">
            <Zap size={18} className="text-white md:w-[22px]" />
          </div>
          <span className="text-lg md:text-xl font-black tracking-tight hidden xs:inline">
            GetFit<span className="landing-brand-dot">.AI</span>
          </span>
        </div>
        <div className="hidden md:flex items-center gap-8 text-sm font-semibold text-slate-400">
          <a href="#features" className="hover:text-white transition-colors">Features</a>
          <a href="#stats" className="hover:text-white transition-colors">Results</a>
          <a href="#cta" className="hover:text-white transition-colors">Get Started</a>
        </div>
        <button
          onClick={user ? onStart : handleGoogleLogin}
          className="landing-signin-btn disabled:opacity-50 text-sm md:text-base py-2 md:py-2.5 px-3 md:px-4"
          disabled={isLoggingIn}
        >
          {isLoggingIn ? '...' : user ? '→' : 'Sign In'}
        </button>
      </nav>

      {/* ── Hero ── */}
      <main className="relative z-10 pt-16 pb-8 md:pt-32 md:pb-16 px-4 md:px-6 max-w-7xl mx-auto flex flex-col items-center text-center">

        {/* Badge */}
        <div className="landing-badge anim-fade-up mb-6 md:mb-8 text-xs md:text-sm">
          <Sparkles size={12} className="text-emerald-300" />
          <span>Powered by local demo logic</span>
        </div>

        {/* Headline */}
        <h1 className="landing-h1 anim-fade-up text-4xl md:text-6xl leading-tight md:leading-tight mb-4 md:mb-6">
          Train Smarter.<br />
          <span className="landing-h1-gradient">Transform Forever.</span>
        </h1>

        <p className="landing-subtitle anim-fade-up text-sm md:text-base max-w-2xl">
          Stop guessing. Get a <strong>mathematically optimized</strong> split, macro-nutrient breakdown, 
          and real-time habit pipeline — built specifically for your body by AI.
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row items-center gap-3 mt-8 md:mt-10 anim-fade-up w-full sm:w-auto justify-center">
          <button
            onClick={user ? onStart : handleGoogleLogin}
            className="landing-hero-btn-primary group disabled:opacity-80 w-full sm:w-auto text-sm md:text-base"
            disabled={isLoggingIn}
          >
            {isLoggingIn ? (
              <>Loading... <div className="w-4 h-4 ml-2 border-2 border-white rounded-full border-t-transparent anim-spin inline-block" /></>
            ) : (
              <>{user ? 'Launch Dashboard' : 'Generate Demo Plan'}
              <ArrowRight size={16} className="ml-2 inline-block group-hover:translate-x-1 transition-transform duration-200 md:w-5" /></>
            )}
          </button>
          <button className="landing-hero-btn-secondary w-full sm:w-auto text-sm md:text-base">
            Watch Demo <span className="ml-2">▶</span>
          </button>
        </div>

        {/* Trust */}
        <div className="flex items-center justify-center gap-1 md:gap-2 mt-5 md:mt-6 text-slate-500 text-xs md:text-sm anim-fade-up flex-wrap">
          <Shield size={12} className="text-emerald-500 md:w-4" />
          <span>No credit card · Free forever</span>
        </div>

        {/* App UI Preview */}
        <div className="w-full mt-20 relative max-w-5xl mx-auto anim-fade-up">
          <div className="landing-preview-card">
            {/* Preview Header */}
            <div className="flex flex-col md:flex-row gap-6 items-start md:items-center justify-between mb-8">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/30">
                  <LineChart size={28} className="text-white" />
                </div>
                <div className="text-left">
                  <div className="text-indigo-400 text-xs font-bold uppercase tracking-widest mb-1">Demo-Generated Analytics</div>
                  <div className="text-white font-black text-xl md:text-2xl">Your TDEE & Macro Breakdown</div>
                </div>
              </div>
              <div className="flex gap-3">
                {[{ val: '180g', label: 'Protein', color: 'text-emerald-400' }, { val: '2,400', label: 'Calories', color: 'text-cyan-400' }, { val: '68g', label: 'Fats', color: 'text-amber-400' }].map((s, i) => (
                  <div key={i} className="landing-stat-chip">
                    <div className={`font-black text-xl ${s.color}`}>{s.val}</div>
                    <div className="text-slate-500 text-xs font-semibold uppercase mt-0.5">{s.label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Workout Rows */}
            <div className="space-y-3">
              {[
                { name: 'Push Day', tag: 'Hypertrophy', dur: '45 Min', color: 'from-emerald-500 to-teal-500' },
                { name: 'Pull Day', tag: 'Back Width', dur: '55 Min', color: 'from-blue-500 to-indigo-500' },
                { name: 'Leg Day', tag: 'Explosive', dur: '60 Min', color: 'from-orange-500 to-rose-500' },
              ].map((w, i) => (
                <div key={i} className="landing-workout-row group">
                  <div className="flex items-center gap-4">
                    <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${w.color} flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform duration-200 shadow-lg`}>
                      <Dumbbell size={15} className="text-white" />
                    </div>
                    <div>
                      <div className="text-white font-bold text-sm">{w.name}</div>
                      <div className="text-slate-500 text-xs">{w.tag}</div>
                    </div>
                  </div>
                  <div className="landing-tag">{w.dur}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Floating glow accents */}
          <div className="absolute -top-10 -right-10 w-48 h-48 bg-teal-500/25 rounded-full blur-[70px] pointer-events-none" />
          <div className="absolute -bottom-10 -left-10 w-64 h-64 bg-indigo-500/20 rounded-full blur-[80px] pointer-events-none" />
        </div>
      </main>

      {/* ── Stats Bar ── */}
      <section id="stats" className="relative z-10 py-16 border-y border-white/5 landing-stats-bg">
        <div className="max-w-4xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
          {stats.map((s, i) => (
            <div key={i} className="landing-stat-block">
              <s.icon size={22} className="text-emerald-400 mx-auto mb-3" />
              <div className="text-4xl font-black landing-stat-number">{s.value}</div>
              <div className="text-slate-400 text-sm font-semibold mt-1">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Features Grid ── */}
      <section id="features" className="relative z-10 py-28 px-6 md:px-12">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-20">
            <div className="landing-section-tag mb-4">Everything You Need</div>
            <h2 className="text-4xl md:text-5xl font-black text-white mb-5 leading-tight">
              A Complete Fitness <br /><span className="landing-h2-gradient">Ecosystem</span>
            </h2>
            <p className="text-slate-400 text-lg max-w-2xl mx-auto leading-relaxed">
              Every tool to transform your body is already built-in, seamlessly integrated into one ultra-fast AI architecture.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <div key={i} className="landing-feature-card group" style={{ '--glow': f.glow }}>
                <div className={`landing-feature-icon bg-gradient-to-br ${f.color}`}>
                  <f.icon size={24} className="text-white" />
                </div>
                <h3 className="text-white font-black text-xl mb-3 leading-snug">{f.title}</h3>
                <p className="text-slate-400 leading-relaxed text-sm">{f.desc}</p>
                <div className="landing-feature-arrow mt-5 text-xs font-bold text-slate-600 group-hover:text-emerald-400 transition-colors flex items-center gap-1">
                  Learn more <ArrowRight size={12} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA Section ── */}
      <section id="cta" className="relative z-10 py-32 px-6 text-center overflow-hidden">
        {/* CTA glow background */}
        <div className="landing-cta-bg" />
        <div className="landing-cta-ring landing-cta-ring-1" />
        <div className="landing-cta-ring landing-cta-ring-2" />

        <div className="relative z-10 max-w-4xl mx-auto">
          <div className="landing-badge mb-8 mx-auto w-fit">
            <Zap size={13} className="text-emerald-300" />
            <span>Start in under 60 seconds</span>
          </div>

          <h2 className="landing-cta-heading">
            Ascend Beyond<br />
            <span className="landing-cta-heading-gradient">Your Limits</span>
          </h2>

          <p className="landing-cta-sub">
            Join thousands of athletes already using GetFit.AI to<br className="hidden md:block" /> unlock their peak physical potential.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-10">
            <button
              onClick={user ? onStart : handleGoogleLogin}
              className="landing-cta-primary group disabled:opacity-80"
              disabled={isLoggingIn}
            >
              <Zap size={20} className="mr-2 inline-block text-emerald-900" />
              {isLoggingIn ? 'Connecting...' : user ? 'Enter The Hub' : 'Initiate Your Sequence'}
              {!isLoggingIn && <ArrowRight size={20} className="ml-2 inline-block group-hover:translate-x-1 transition-transform" />}
            </button>
            <div className="text-slate-500 text-sm">
              ✓ Free &nbsp; ✓ AI-Powered &nbsp; ✓ No Equipment Needed
            </div>
          </div>

          {/* Social proof */}
          <div className="flex items-center justify-center gap-3 mt-10">
            <div className="flex -space-x-2">
              {['bg-emerald-500', 'bg-blue-500', 'bg-purple-500', 'bg-orange-500', 'bg-rose-500'].map((c, i) => (
                <div key={i} className={`w-8 h-8 rounded-full ${c} border-2 border-[#04060e] flex items-center justify-center text-white text-xs font-bold`}>
                  {['A', 'J', 'M', 'R', 'S'][i]}
                </div>
              ))}
            </div>
            <div className="text-slate-400 text-sm">
              <span className="text-white font-semibold">4.9 ★</span> · Loved by 50K+ athletes
            </div>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="relative z-10 py-8 px-6 border-t border-white/5 text-center text-slate-600 text-xs">
        © 2025 GetFit.AI · Built for peak performance
      </footer>
    </div>
  )
}
