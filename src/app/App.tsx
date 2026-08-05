import { ActionLogProvider } from './ActionLogContext'
import AppRoutes from './router'

export default function App() {
  return (
    <ActionLogProvider>
      <AppRoutes />
    </ActionLogProvider>
  )
}
