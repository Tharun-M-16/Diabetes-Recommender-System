import axios from 'axios'

// Base URL priority:
// 1) VITE_API_BASE_URL (preferred)
// 2) VITE_API_URL (backward compatibility)
// 3) '/api' (works with Vite proxy in dev and nginx proxy in Docker/prod)
const BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  import.meta.env.VITE_API_URL ||
  '/api'

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
})

/**
 * Submit patient health data for diabetes risk prediction.
 * @param {Object} formData - Patient input from the prediction form
 * @returns {Promise<{ risk: string, confidence: number, recommendations: string[] }>}
 */
export async function predict(formData) {
  const payload = {
    pregnancies:               Number(formData.pregnancies),
    glucose:                   Number(formData.glucose),
    blood_pressure:            Number(formData.bloodPressure),
    skin_thickness:            Number(formData.skinThickness),
    insulin:                   Number(formData.insulin),
    bmi:                       Number(formData.bmi),
    diabetes_pedigree_function: Number(formData.diabetesPedigreeFunction),
    age:                       Number(formData.age),
  }
  const response = await api.post('/predict', payload)
  return response.data
}

/**
 * Health-check the Flask API.
 * @returns {Promise<{ status: string, model_loaded: boolean }>}
 */
export async function healthCheck() {
  const response = await api.get('/health')
  return response.data
}
