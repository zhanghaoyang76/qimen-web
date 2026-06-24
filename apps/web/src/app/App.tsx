import { Navigate, Route, Routes } from 'react-router-dom'
import { SessionProvider } from './session'
import HomePage from '../pages/HomePage'
import CastingPage from '../pages/CastingPage'
import CastingStagePage from '../pages/CastingStagePage'
import ResultPage from '../pages/ResultPage'

export default function App() {
  return (
    <SessionProvider>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/casting" element={<CastingPage />} />
        <Route path="/casting/:step" element={<CastingStagePage />} />
        <Route path="/result" element={<ResultPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </SessionProvider>
  )
}
