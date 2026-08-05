import { Navigate, Route, Routes } from 'react-router-dom'
import Layout from './Layout'
import EnergyPage from '../pages/EnergyPage'
import OverviewPage from '../pages/OverviewPage'
import PlaceholderPage from '../pages/PlaceholderPage'

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Navigate to="/overview" replace />} />
        <Route path="overview" element={<OverviewPage />} />
        <Route path="energy" element={<EnergyPage />} />
        <Route path="load" element={<PlaceholderPage title="负荷管理" />} />
        <Route path="carbon" element={<PlaceholderPage title="碳排管理" />} />
        <Route path="equipment" element={<PlaceholderPage title="设备运维" hint="建设中" />} />
        <Route path="ai" element={<PlaceholderPage title="AI助手" hint="请使用各业务页右下角助手" />} />
        <Route path="*" element={<Navigate to="/overview" replace />} />
      </Route>
    </Routes>
  )
}
