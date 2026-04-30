import { useState } from 'react'

const GROUPS = [
  {
    label: 'Blood & Metabolic',
    icon: '🩸',
    accent: 'text-red-500',
    fields: [
      { name: 'glucose',       label: 'Glucose (mg/dL)',        min: 0, max: 300, step: 1,     placeholder: '120',   hint: 'Plasma glucose concentration (0–300)' },
      { name: 'insulin',       label: 'Insulin (μU/mL)',        min: 0, max: 900, step: 1,     placeholder: '80',    hint: '2-hour serum insulin (0–900)' },
      { name: 'bloodPressure', label: 'Blood Pressure (mm Hg)', min: 0, max: 200, step: 1,     placeholder: '70',    hint: 'Diastolic blood pressure (0–200)' },
      { name: 'skinThickness', label: 'Skin Thickness (mm)',    min: 0, max: 100, step: 1,     placeholder: '20',    hint: 'Triceps skin fold thickness (0–100)' },
    ],
  },
  {
    label: 'Body & Physical',
    icon: '⚖️',
    accent: 'text-amber-500',
    fields: [
      { name: 'bmi',                       label: 'BMI (kg/m²)',                   min: 0, max: 70, step: 0.1,   placeholder: '28.5',  hint: 'Body mass index (0–70)' },
      { name: 'diabetesPedigreeFunction',  label: 'Diabetes Pedigree Function',   min: 0, max: 3,  step: 0.001, placeholder: '0.350', hint: 'Genetic risk score (0–3)' },
    ],
  },
  {
    label: 'Personal Info',
    icon: '👤',
    accent: 'text-violet-500',
    fields: [
      { name: 'pregnancies', label: 'Pregnancies', min: 0, max: 20,  step: 1, placeholder: '2',  hint: 'Number of times pregnant (0–20)' },
      { name: 'age',         label: 'Age (years)', min: 1, max: 120, step: 1, placeholder: '33', hint: 'Patient age in years (1–120)' },
    ],
  },
]

const ALL_FIELDS = GROUPS.flatMap(g => g.fields)
const initialValues = Object.fromEntries(ALL_FIELDS.map(f => [f.name, '']))

export default function PredictionForm({ onSubmit, loading }) {
  const [values, setValues] = useState(initialValues)
  const [errors, setErrors] = useState({})

  function validate() {
    const newErrors = {}
    ALL_FIELDS.forEach(({ name, label, min, max }) => {
      const val = values[name]
      if (val === '' || val === null || val === undefined) {
        newErrors[name] = `${label} is required.`
      } else {
        const num = Number(val)
        if (isNaN(num)) newErrors[name] = `${label} must be a number.`
        else if (num < min || num > max) newErrors[name] = `${label} must be between ${min} and ${max}.`
      }
    })
    return newErrors
  }

  function handleChange(e) {
    const { name, value } = e.target
    setValues(prev => ({ ...prev, [name]: value }))
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }))
  }

  function handleSubmit(e) {
    e.preventDefault()
    const validationErrors = validate()
    if (Object.keys(validationErrors).length > 0) { setErrors(validationErrors); return }
    onSubmit(values)
  }

  function handleReset() {
    setValues(initialValues)
    setErrors({})
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-8">
      {GROUPS.map(({ label, icon, accent, fields }) => (
        <div key={label}>
          {/* Group header */}
          <div className="flex items-center gap-2.5 mb-4">
            <span className={`text-lg ${accent}`}>{icon}</span>
            <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest">{label}</h3>
            <div className="flex-1 h-px bg-gradient-to-r from-slate-200 to-transparent" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {fields.map(({ name, label: fieldLabel, min, max, step, placeholder, hint }) => (
              <div key={name}>
                <label htmlFor={name} className="block text-sm font-semibold text-slate-700 mb-1.5">
                  {fieldLabel}
                </label>
                <input
                  id={name}
                  name={name}
                  type="number"
                  min={min} max={max} step={step}
                  placeholder={placeholder}
                  value={values[name]}
                  onChange={handleChange}
                  className={`w-full px-4 py-3 rounded-xl border-2 text-slate-800 bg-white
                    placeholder-slate-300 text-sm transition-all duration-200 focus:outline-none
                    ${
                      errors[name]
                        ? 'border-red-300 bg-red-50/30 focus:border-red-400 focus:ring-2 focus:ring-red-100'
                        : 'border-slate-200 hover:border-slate-300 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 focus:bg-blue-50/20'
                    }`}
                />
                <p className={`mt-1.5 text-xs leading-snug ${
                  errors[name] ? 'text-red-500 font-semibold' : 'text-slate-400'
                }`}>
                  {errors[name] || hint}
                </p>
              </div>
            ))}
          </div>
        </div>
      ))}

      {/* Actions */}
      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          disabled={loading}
          className="flex-1 flex items-center justify-center gap-2.5 bg-gradient-to-r
            from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600
            disabled:opacity-60 disabled:cursor-not-allowed
            text-white font-bold py-4 rounded-2xl shadow-lg shadow-blue-200
            text-sm transition-all duration-200 hover:-translate-y-0.5"
        >
          {loading ? (
            <>
              <span className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" />
              Analysing…
            </>
          ) : (
            <>
              <span>🔍</span>
              Run Prediction
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </>
          )}
        </button>
        <button
          type="button"
          onClick={handleReset}
          className="px-6 py-4 rounded-2xl border-2 border-slate-200 text-slate-500
            hover:bg-slate-50 hover:border-slate-300 font-semibold text-sm
            transition-all duration-200"
        >
          Reset
        </button>
      </div>
    </form>
  )
}
