import { useLocation, useNavigate, Link } from 'react-router-dom'
import ResultCard from '../components/ResultCard'
import RecommendationCard from '../components/RecommendationCard'

const FIELD_LABELS = {
  pregnancies:               { label: 'Pregnancies',    icon: '🤰' },
  glucose:                   { label: 'Glucose',        icon: '🩸' },
  bloodPressure:             { label: 'Blood Pressure', icon: '💓' },
  skinThickness:             { label: 'Skin Thickness', icon: '📏' },
  insulin:                   { label: 'Insulin',        icon: '💉' },
  bmi:                       { label: 'BMI',            icon: '⚖️' },
  diabetesPedigreeFunction:  { label: 'Pedigree Fn.',   icon: '🧬' },
  age:                       { label: 'Age',            icon: '🎂' },
}

export default function ResultsPage() {
  const { state } = useLocation()
  const navigate  = useNavigate()

  if (!state?.result) {
    return (
      <div className="text-center py-24 space-y-5">
        <div className="text-6xl">&#128269;</div>
        <p className="text-slate-700 text-xl font-bold">No results to display</p>
        <p className="text-slate-400 text-sm">Run a health assessment first to see your results here.</p>
        <Link
          to="/predict"
          className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-600 to-blue-500
            text-white px-6 py-3 rounded-2xl text-sm font-bold shadow-lg shadow-blue-200
            hover:-translate-y-0.5 transition-all duration-200"
        >
          Start Assessment →
        </Link>
      </div>
    )
  }

  const { result, formData } = state

  return (
    <div className="max-w-3xl mx-auto space-y-6">

      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-slate-800">Assessment Results</h1>
          <p className="text-sm text-slate-400 mt-0.5">Based on your submitted health parameters</p>
        </div>
        <button
          onClick={() => navigate('/predict')}
          className="flex items-center gap-1.5 text-sm text-blue-600 font-semibold
            bg-blue-50 hover:bg-blue-100 px-4 py-2.5 rounded-xl transition-colors"
        >
          ← New Assessment
        </button>
      </div>

      {/* Risk result card */}
      <ResultCard risk={result.risk} confidence={result.confidence} />

      {/* Recommendations */}
      <RecommendationCard
        recommendations={result.recommendations}
        risk={result.risk}
      />

      {/* Patient data summary */}
      {formData && (
        <div className="bg-white rounded-3xl shadow-md border border-slate-100 p-6">
          <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest mb-4
            flex items-center gap-2">
            <span className="text-base">📊</span> Submitted Parameters
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {Object.entries(FIELD_LABELS).map(([key, { label, icon }]) => (
              <div
                key={key}
                className="bg-slate-50 hover:bg-blue-50 rounded-2xl p-3.5 border
                  border-slate-100 hover:border-blue-100 transition-all duration-200 group"
              >
                <div className="flex items-center gap-1.5 mb-1.5">
                  <span className="text-sm">{icon}</span>
                  <p className="text-[11px] text-slate-400 font-semibold leading-tight">{label}</p>
                </div>
                <p className="text-sm font-black text-slate-700 group-hover:text-blue-700 transition-colors">
                  {formData[key] !== '' ? formData[key] : '—'}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-3 pb-6">
        <button
          onClick={() => navigate('/predict')}
          className="flex-1 bg-gradient-to-r from-blue-600 to-blue-500
            hover:from-blue-700 hover:to-blue-600 text-white font-bold
            py-4 rounded-2xl shadow-lg shadow-blue-200 text-sm
            transition-all duration-200 hover:-translate-y-0.5"
        >
          Run Another Assessment
        </button>
        <Link
          to="/"
          className="flex-1 text-center border-2 border-slate-200 text-slate-600
            hover:bg-slate-50 hover:border-slate-300 font-semibold py-4 rounded-2xl
            text-sm transition-all duration-200"
        >
          ← Back to Home
        </Link>
      </div>
    </div>
  )
}


