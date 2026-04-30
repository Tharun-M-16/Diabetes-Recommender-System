/**
 * RecommendationCard — renders treatment/lifestyle recommendations in a timeline style.
 */
export default function RecommendationCard({ recommendations, risk }) {
  const isHigh = risk === 'High'

  return (
    <div className="bg-white rounded-3xl shadow-md border border-slate-100 overflow-hidden">
      {/* Header */}
      <div className={`px-6 py-4 flex items-center gap-3 border-b ${
        isHigh
          ? 'bg-gradient-to-r from-red-50 to-orange-50 border-red-100'
          : 'bg-gradient-to-r from-emerald-50 to-teal-50 border-emerald-100'
      }`}>
        <div className={`h-11 w-11 rounded-2xl flex items-center justify-center text-xl shadow-sm flex-shrink-0 ${
          isHigh ? 'bg-red-100' : 'bg-emerald-100'
        }`}>
          {isHigh ? '💊' : '🌿'}
        </div>
        <div>
          <h3 className="font-bold text-slate-800">
            {isHigh ? 'Treatment Recommendations' : 'Health Tips'}
          </h3>
          <p className="text-xs text-slate-400">
            {recommendations.length} personalised steps for you
          </p>
        </div>
      </div>

      <div className="p-6">
        <ul className="space-y-4">
          {recommendations.map((rec, idx) => (
            <li key={idx} className="flex items-start gap-4 group">
              <div className={`flex-shrink-0 h-7 w-7 rounded-xl flex items-center
                justify-center text-xs font-black text-white shadow-sm
                transition-transform duration-200 group-hover:scale-110 ${
                  isHigh
                    ? 'bg-gradient-to-br from-red-500 to-orange-400'
                    : 'bg-gradient-to-br from-emerald-500 to-teal-400'
                }`}>
                {idx + 1}
              </div>
              <p className="text-sm text-slate-600 leading-relaxed pt-0.5">{rec}</p>
            </li>
          ))}
        </ul>

        {isHigh && (
          <div className="mt-6 p-4 bg-amber-50 border border-amber-200 rounded-2xl
            flex gap-3 items-start">
            <span className="text-xl flex-shrink-0 mt-0.5">⚠️</span>
            <p className="text-xs text-amber-700 leading-relaxed">
              <strong className="font-semibold">Medical Disclaimer:</strong> This tool
              is for informational purposes only and does not replace professional
              medical advice. Always consult a qualified healthcare provider for
              diagnosis and treatment.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
