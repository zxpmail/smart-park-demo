import { ActionLogProvider } from './ActionLogContext'
import { ToastProvider } from '../components/Toast'
import AppRoutes from './router'

export default function App() {
  return (
    <ActionLogProvider>
      <ToastProvider>
        <AppRoutes />
      </ToastProvider>
    </ActionLogProvider>
  )
}
