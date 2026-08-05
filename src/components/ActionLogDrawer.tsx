import { useActionLog } from '../app/ActionLogContext'
import './ActionLogDrawer.css'

type Props = {
  open: boolean
  onClose: () => void
}

export function ActionLogDrawer({ open, onClose }: Props) {
  const { logs } = useActionLog()
  const items = logs.slice(0, 50)

  if (!open) return null

  return (
    <aside className="action-log-drawer" aria-label="操作日志">
      <div className="action-log-drawer__head">
        <h2>操作日志</h2>
        <button type="button" onClick={onClose}>
          关闭
        </button>
      </div>
      {items.length === 0 ? (
        <p className="action-log-drawer__empty">暂无操作记录</p>
      ) : (
        <ul className="action-log-drawer__list">
          {items.map((item) => (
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
  )
}
