import { Routes, Route } from 'react-router-dom'
import AuthGuard from './components/AuthGuard'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import Equipment from './pages/Equipment'
import EquipmentTracking from './pages/EquipmentTracking'
import CreateRequest from './pages/CreateRequest'
import Kanban from './pages/Kanban'
import Calendar from './pages/Calendar'
import Reports from './pages/Reports'

function App() {
  return (
    <AuthGuard>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/equipment" element={<Equipment />} />
          <Route path="/equipment-tracking" element={<EquipmentTracking />} />
          <Route path="/create-request" element={<CreateRequest />} />
          <Route path="/kanban" element={<Kanban />} />
          <Route path="/calendar" element={<Calendar />} />
          <Route path="/reports" element={<Reports />} />
        </Routes>
      </Layout>
    </AuthGuard>
  )
}

export default App