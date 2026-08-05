import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { ActionLogDrawer } from '../components/ActionLogDrawer'
import Header from '../components/Header'
import './Layout.css'

export default function Layout() {
  const [logOpen, setLogOpen] = useState(false)

  return (
    <div className="app-layout">
      <Header onOpenActionLog={() => setLogOpen(true)} />
      <main className="app-layout__main">
        <Outlet />
      </main>
      <ActionLogDrawer open={logOpen} onClose={() => setLogOpen(false)} />
    </div>
  )
}
