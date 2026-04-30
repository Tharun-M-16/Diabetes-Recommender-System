/**
 * ResultCard — displays the risk level, confidence ring, and model badge.
 */
export default function ResultCard({ risk, confidence }) {
  const isHigh = risk === 'High'

  // SVG ring
  const r = 52
  const circumference = 2 * Math.PI * r
  const offset = circumference - (confidence / 100) * circumference

  return (
    <div className={`rounded-3xl overflow-hidden shadow-xl ${
      isHigh
        ? 'bg-gradient-to-br from-red-50 via-orange-50 to-amber-50'
        : 'bg-gradient-to-br from-emerald-50 via-green-50 to-teal-50'
    }`}>
      {/* Top accent bar */}
      <div className={`h-1.5 w-full ${
        isHigh ? 'bg-gradient-to-r from-red-400 to-orange-400' : 'bg-gradient-to-r from-emerald-400 to-teal-400'
      }`} />

      <div className="p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row items-center gap-6 sm:gap-8">

          {/* Confidence ring */}
          <div className="relative flex-shrink-0">
            <svg width="140" height="140" viewBox="0 0 140 140" className="-rotate-90">
              {/* Track */}
              <circle cx="70" cy="70" r={r} fill="none"
                stroke={isHigh ? '#fecaca' : '#bbf7d0'} strokeWidth="10" />
              {/* Fill */}
              <circle cx="70" cy="70" r={r} fill="none"
                stroke={isHigh ? '#ef4444' : '#22c55e'} strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={offset}
                style={{ transition: 'stroke-dashoffset 1s ease-out' }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-0.5">
              <span className="text-3xl">{isHigh ? '⚠️' : '✅'}</span>
              <span className={`text-2xl font-black leading-none ${
                isHigh ? 'text-red-500' : 'text-emerald-500'
              }`}>{confidence}%</span>
              <span className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">
                confidence
              </span>
            </div>
          </div>

          {/* Text content */}
          <div className="flex-1 text-center sm:text-left">
            <p className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-2">
              Prediction Result
            </p>
            <h2 className={`text-3xl sm:text-4xl font-black mb-3 ${
              isHigh ? 'text-red-500' : 'text-emerald-500'
            }`}>
              {isHigh ? 'High Risk' : 'Low Risk'}
            </h2>
            <p className="text-sm text-slate-500 leading-relaxed max-w-sm">
              {isHigh
                ? 'The model indicates an elevated diabetes risk based on your parameters. Review the recommendations below and consult a healthcare professional.'
                : 'The model indicates a low diabetes risk. Keep up your healthy habits and schedule regular check-ups.'}
            </p>

            {/* Model badge */}
            <div className="mt-4 inline-flex items-center gap-1.5 bg-white/70 backdrop-blur-sm
              border border-white/80 text-slate-500 text-xs px-3.5 py-2 rounded-full
              font-medium shadow-sm">
              🤖 RF + HistGradientBoosting · 76% acc · AUC 0.845
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
