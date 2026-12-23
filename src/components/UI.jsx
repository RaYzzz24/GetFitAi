/* Shared UI primitives used across the app */

export const Card = ({ children, className = "", hover = false }) => (
  <div className={`glass p-5 ${hover ? "glass-hover cursor-pointer" : ""} ${className}`}>{children}</div>
)

export const Btn = ({ children, onClick, v = "primary", disabled, cls = "", type = "button" }) => {
  const base = "px-5 py-2.5 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 select-none"
  const variants = {
    primary: "bg-emerald-500 hover:bg-emerald-400 text-white shadow-lg shadow-emerald-500/20",
    secondary: "bg-slate-700/80 hover:bg-slate-600 text-white",
    outline: "border border-slate-600 hover:border-emerald-500 text-slate-300 hover:text-emerald-400",
    ghost: "text-slate-400 hover:text-white hover:bg-white/5",
    danger: "bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20",
    google: "bg-white hover:bg-gray-100 text-gray-800 shadow-lg",
  }
  return <button type={type} disabled={disabled} onClick={onClick} className={`${base} ${variants[v]} ${disabled ? "opacity-40 cursor-not-allowed" : ""} ${cls}`}>{children}</button>
}

export const Bar = ({ pct, color = "bg-emerald-500", h = "h-2" }) => (
  <div className={`w-full bg-slate-800/80 rounded-full overflow-hidden ${h}`}>
    <div className={`${h} ${color} progress-bar rounded-full`} style={{ width: `${Math.min(pct, 100)}%` }} />
  </div>
)

export const Stat = ({ label, value, unit, color = "text-emerald-400", icon: Icon }) => (
  <Card hover>
    <div className="text-slate-500 text-[10px] font-bold uppercase tracking-widest mb-2 flex items-center justify-center gap-1">
      {Icon && <Icon size={11} />} {label}
    </div>
    <div className={`text-2xl md:text-3xl font-extrabold ${color} leading-none mb-1`}>{value}</div>
    <div className="text-[10px] text-slate-500 uppercase tracking-wider">{unit}</div>
  </Card>
)
