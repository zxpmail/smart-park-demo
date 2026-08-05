import { NavLink } from 'react-router-dom'
import { useClock } from '../hooks/useClock'
import './Header.css'

export const NAV = [
  { to: '/overview', label: '园区总览' },
  { to: '/energy', label: '能源监测' },
  { to: '/load', label: '负荷管理' },
  { to: '/carbon', label: '碳排管理' },
  { to: '/equipment', label: '设备运维' },
  { to: '/ai', label: 'AI助手' },
] as const

type Props = {
  onOpenActionLog?: () => void
}

export default function Header({ onOpenActionLog }: Props) {
  const { date, time } = useClock()

  return (
    <header className="app-header">
      <nav className="app-header__nav" aria-label="主导航">
        {NAV.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `app-header__link${isActive ? ' app-header__link--active' : ''}`
            }
          >
            {item.label}
          </NavLink>
        ))}
      </nav>

      <h1 className="app-header__title">智慧零碳园区管理平台</h1>

      <div className="app-header__meta">
        <div className="app-header__clock">
          <span>{date}</span>
          <span className="app-header__time">{time}</span>
        </div>
        <span className="app-header__weather">18-24°C</span>
        <span className="app-header__weather">晴转多云</span>
        <button
          type="button"
          className="app-header__log-btn"
          onClick={onOpenActionLog}
        >
          操作日志
        </button>
      </div>
    </header>
  )
}
