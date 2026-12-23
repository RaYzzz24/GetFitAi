import { TrendingDown, TrendingUp, Calendar } from 'lucide-react'

export default function FitnessJourneyChart({ weightHistory = [], currentWeight, goal, lastAnalysisDate }) {
  if (!weightHistory || weightHistory.length === 0) {
    return (
      <div className="bg-slate-900/40 border border-slate-700/50 rounded-xl p-6 text-center">
        <p className="text-slate-400 text-sm">No weight history recorded yet.</p>
        <p className="text-slate-500 text-xs mt-1">Start logging your weight to see your fitness journey!</p>
      </div>
    )
  }

  // Sort by date
  const sorted = [...weightHistory].sort((a, b) => new Date(a.date) - new Date(b.date))
  const minWeight = Math.min(...sorted.map(w => w.weight)) - 1
  const maxWeight = Math.max(...sorted.map(w => w.weight)) + 1
  const range = maxWeight - minWeight

  // Calculate progress
  const firstWeight = sorted[0].weight
  const lastWeight = sorted[sorted.length - 1].weight
  const weightChange = lastWeight - firstWeight
  const isProgressing = goal === 'lose_weight' ? weightChange < 0 : weightChange > 0

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-slate-900/60 border border-slate-700/50 rounded-lg p-3">
          <div className="text-xs text-slate-400 mb-1">Starting Weight</div>
          <div className="text-lg font-bold text-white">{firstWeight.toFixed(1)} kg</div>
        </div>
        <div className="bg-slate-900/60 border border-slate-700/50 rounded-lg p-3">
          <div className="text-xs text-slate-400 mb-1">Current Weight</div>
          <div className="text-lg font-bold text-white">{lastWeight.toFixed(1)} kg</div>
        </div>
        <div className={`bg-slate-900/60 border rounded-lg p-3 ${isProgressing ? 'border-emerald-500/50' : 'border-orange-500/50'}`}>
          <div className="text-xs text-slate-400 mb-1">Progress</div>
          <div className="flex items-center gap-1">
            {isProgressing ? (
              <TrendingDown size={16} className="text-emerald-400" />
            ) : (
              <TrendingUp size={16} className="text-orange-400" />
            )}
            <span className={`text-lg font-bold ${isProgressing ? 'text-emerald-400' : 'text-orange-400'}`}>
              {Math.abs(weightChange).toFixed(1)} kg
            </span>
          </div>
        </div>
      </div>

      {/* Chart */}
      <div className="bg-slate-900/40 border border-slate-700/50 rounded-xl p-6">
        <h3 className="text-white font-bold mb-4">Weight Progress</h3>
        <div className="space-y-4">
          {/* Y-axis labels */}
          <div className="flex gap-2">
            <div className="w-12 flex flex-col justify-between text-xs text-slate-500 text-right pr-2">
              <span>{maxWeight.toFixed(0)}</span>
              <span>{((minWeight + maxWeight) / 2).toFixed(0)}</span>
              <span>{minWeight.toFixed(0)}</span>
            </div>

            {/* Chart bars and dots */}
            <div className="flex-1 flex flex-col gap-3">
              {/* Grid lines and bars */}
              <div className="relative h-40 border-l border-slate-700/50 flex items-end gap-1 px-1">
                {sorted.map((w, idx) => {
                  const percentage = (w.weight - minWeight) / range
                  const isLatest = idx === sorted.length - 1

                  return (
                    <div key={idx} className="flex-1 flex flex-col items-center gap-1 group">
                      {/* Bar */}
                      <div
                        className={`w-full rounded-t-md transition-all duration-300 group-hover:brightness-125 cursor-pointer ${
                          isLatest ? 'bg-emerald-500' : 'bg-blue-500'
                        }`}
                        style={{ height: `${percentage * 100}%` }}
                        title={`${w.weight} kg - ${new Date(w.date).toLocaleDateString()}`}
                      />
                      {/* Tooltip on hover */}
                      <div className="hidden group-hover:block absolute bottom-full mb-2 bg-slate-800 text-white text-xs px-2 py-1 rounded whitespace-nowrap z-10">
                        {w.weight.toFixed(1)} kg
                      </div>
                    </div>
                  )
                })}
              </div>

              {/* X-axis labels (dates) */}
              <div className="flex gap-1 px-1 text-xs text-slate-500">
                {sorted.map((w, idx) => {
                  const date = new Date(w.date)
                  const isFirst = idx === 0
                  const isLast = idx === sorted.length - 1
                  const shouldShow = isFirst || isLast || idx % Math.ceil(sorted.length / 5) === 0

                  return (
                    <div key={idx} className="flex-1">
                      {shouldShow && (
                        <div className="text-center truncate">
                          {date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Legend */}
        <div className="flex gap-4 mt-6 text-xs">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-blue-500 rounded-sm" />
            <span className="text-slate-400">Previous records</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-emerald-500 rounded-sm" />
            <span className="text-slate-400">Latest weight</span>
          </div>
        </div>
      </div>

      {/* Weight History List */}
      {sorted.length > 1 && (
        <div className="bg-slate-900/40 border border-slate-700/50 rounded-xl p-4">
          <h3 className="text-white font-bold mb-3 text-sm">Recent Entries</h3>
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {[...sorted].reverse().map((w, idx) => (
              <div key={idx} className="flex items-center justify-between p-2 bg-slate-800/30 rounded-lg text-sm">
                <div className="flex items-center gap-2">
                  <Calendar size={14} className="text-slate-500" />
                  <div>
                    <div className="text-white font-medium">{w.weight.toFixed(1)} kg</div>
                    {w.note && <div className="text-xs text-slate-500">{w.note}</div>}
                  </div>
                </div>
                <div className="text-xs text-slate-500">
                  {new Date(w.date).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric'
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Last Analysis Info */}
      {lastAnalysisDate && (
        <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-lg p-3 text-sm">
          <div className="flex items-center gap-2">
            <Calendar size={14} className="text-emerald-400" />
            <div>
              <div className="text-emerald-300 font-medium">Last Analysis</div>
              <div className="text-emerald-400/80 text-xs">
                {new Date(lastAnalysisDate).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric'
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
