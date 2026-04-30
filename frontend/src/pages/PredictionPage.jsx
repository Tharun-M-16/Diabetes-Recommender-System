import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import PredictionForm from '../components/PredictionForm'
import { predict } from '../services/api'

export default function PredictionPage() {
  const navigate = useNavigate()
  const [loading, setLoading]   = useState(false)
  const [apiError, setApiError] = useState(null)

  async function handleSubmit(formData) {
    setLoading(true)
    setApiError(null)
    try {
      const result = await predict(formData)
      navigate('/results', { state: { result, formData } })
    } catch (err) {
      setApiError(
        err.response?.data?.error ||
        err.response?.data?.details?.join(', ') ||
        'Unable to connect to the server. Ensure the backend is running and the API URL is configured correctly.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">

      {/* Page header */}
      <div className="relative overflow-hidden bg-gradient-to-br from-blue-600 to-blue-500
        rounded-3xl p-6 text-white shadow-xl shadow-blue-200">
        <div className="absolute right-0 top-0 w-48 h-48 bg-white/5 rounded-full
          translate-x-12 -translate-y-12" />
        <div className="absolute right-16 bottom-0 w-24 h-24 bg-white/5 rounded-full translate-y-8" />
        <div className="relative flex items-center gap-4">
          <div className="h-12 w-12 bg-white/20 rounded-2xl flex items-center justify-center
            text-2xl backdrop-blur-sm shadow-inner flex-shrink-0">
            📋
          </div>
          <div>
            <h1 className="text-xl font-black">Patient Assessment</h1>
            <p className="text-blue-100 text-sm mt-0.5">
              Fill in all 8 clinical fields accurately for the best prediction results.
            </p>
          </div>
        </div>
      </div>

      {/* Error banner */}
      {apiError && (
        <div className="bg-red-50 border-2 border-red-200 rounded-2xl px-5 py-4
          text-sm text-red-600 flex items-start gap-3 shadow-sm">
          <span className="text-xl flex-shrink-0 mt-0.5">🚨</span>
          <div>
            <p className="font-bold mb-0.5">Prediction Error</p>
            <p className="text-red-500">{apiError}</p>
          </div>
        </div>
      )}

      {/* Form card */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-md border border-slate-100">
        <PredictionForm onSubmit={handleSubmit} loading={loading} />
      </div>

      {/* Privacy note */}
      <p className="text-center text-xs text-slate-400 pb-2 flex items-center justify-center gap-1.5">
        <svg className="w-3.5 h-3.5 text-green-400" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
        </svg>
        Your data is processed locally and never stored or shared.
      </p>
    </div>
  )
}
