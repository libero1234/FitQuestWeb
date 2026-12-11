import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { FitQuestProvider } from './context/FitQuestContext'
import { DashboardPage } from './pages/DashboardPage'
import { HistoryPage } from './pages/HistoryPage'
import { SessionDetailsPage } from './pages/SessionDetailsPage'
import { SystemStatusPage } from './pages/SystemStatusPage'

export function App() {
  return (
    <BrowserRouter>
      <FitQuestProvider>
        <Layout>
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/history" element={<HistoryPage />} />
            <Route path="/sessions/:sessionId" element={<SessionDetailsPage />} />
            <Route path="/status" element={<SystemStatusPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      </FitQuestProvider>
    </BrowserRouter>
  )
}

export default App
