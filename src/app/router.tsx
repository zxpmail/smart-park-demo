import { Navigate, Route, Routes } from 'react-router-dom'
import Layout from './Layout'
import CarbonPage from '../pages/CarbonPage'
import EnergyPage from '../pages/EnergyPage'
import LoadPage from '../pages/LoadPage'
import OverviewPage from '../pages/OverviewPage'
import PlaceholderPage from '../pages/PlaceholderPage'

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Navigate to="/overview" replace />} />
        <Route path="overview" element={<OverviewPage />} />
        <Route path="energy" element={<EnergyPage />} />
        <Route path="load" element={<LoadPage />} />
        <Route path="carbon" element={<CarbonPage />} />
        <Route path="equipment" element={<PlaceholderPage title="设备运维" hint="建设中" />} />
        <Route path="ai" element={<PlaceholderPage title="AI助手" hint="请使用各业务页右下角助手" />} />
        <Route path="*" element={<Navigate to="/overview" replace />} />
      </Route>
    </Routes>
  )
}
