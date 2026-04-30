import { Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import HomePage from './pages/HomePage'
import PredictionPage from './pages/PredictionPage'
import ResultsPage from './pages/ResultsPage'

export default function App() {
  return (
    <div className="min-h-screen bg-[#f5f6f8] dots-bg">
      <Navbar />
      <main className="max-w-6xl mx-auto px-8 py-8">
        <Routes>
          <Route path="/"        element={<HomePage />} />
          <Route path="/predict" element={<PredictionPage />} />
          <Route path="/results" element={<ResultsPage />} />
        </Routes>
      </main>
    </div>
  )
}
