import { useState } from 'react'
import { useActionLog } from '../app/ActionLogContext'
import type { ActionMeasure } from '../mock/shared'
import { ConfirmModal } from './ConfirmModal'
import { useToast } from './Toast'
import './ExecuteButton.css'

type Props = {
  measure: ActionMeasure
  page: string
  className?: string
}

function nowHms(): string {
  const now = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`
}

export function ExecuteButton({ measure, page, className = '' }: Props) {
  const [open, setOpen] = useState(false)
  const { push } = useActionLog()
  const { show } = useToast()

  const handleConfirm = () => {
    push({
      time: nowHms(),
      page,
      title: measure.title,
      operator: '演示员',
    })
    show('已提交执行（演示）')
    setOpen(false)
  }

  return (
    <>
      <button
        type="button"
        className={`execute-btn ${className}`.trim()}
        onClick={() => setOpen(true)}
      >
        执行
      </button>
      <ConfirmModal
        open={open}
        title="确认执行措施"
        body={
          <div className="execute-confirm-body">
            <p>
              <strong>{measure.title}</strong>
            </p>
            <p>预估节电：{measure.saveKwh} kWh</p>
            <p>预估减排：{measure.saveTco2e} tCO₂e</p>
            {measure.extra ? <p>{measure.extra}</p> : null}
          </div>
        }
        onConfirm={handleConfirm}
        onCancel={() => setOpen(false)}
      />
    </>
  )
}
