import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import Header from '../components/Header'
import { useActionLog } from './ActionLogContext'
import './Layout.css'

export default function Layout() {
  const [logOpen, setLogOpen] = useState(false)
  const { logs } = useActionLog()

  return (
    <div className="app-layout">
      <Header onOpenActionLog={() => setLogOpen(true)} />
      <main className="app-layout__main">
        <Outlet />
      </main>

      {logOpen ? (
        <aside className="action-log-panel" aria-label="操作日志">
          <div className="action-log-panel__head">
            <h2>操作日志</h2>
            <button type="button" onClick={() => setLogOpen(false)}>
              关闭
            </button>
          </div>
          {logs.length === 0 ? (
            <p className="action-log-panel__empty">暂无操作记录</p>
          ) : (
            <ul className="action-log-panel__list">
              {logs.map((item) => (
                <li key={item.id}>
                  <strong>{item.title}</strong>
                  <span>
                    {item.page} · {item.operator}
                  </span>
                  <time>{item.time}</time>
                </li>
              ))}
            </ul>
          )}
        </aside>
      ) : null}
    </div>
  )
}
