import type { ReactNode } from 'react'
import './ConfirmModal.css'

type Props = {
  open: boolean
  title: string
  body: ReactNode
  onConfirm: () => void
  onCancel: () => void
  confirmLabel?: string
  cancelLabel?: string
}

export function ConfirmModal({
  open,
  title,
  body,
  onConfirm,
  onCancel,
  confirmLabel = '确认执行',
  cancelLabel = '取消',
}: Props) {
  if (!open) return null

  return (
    <div className="confirm-modal" role="presentation">
      <button
        type="button"
        className="confirm-modal__backdrop"
        aria-label="关闭确认框"
        onClick={onCancel}
      />
      <div
        className="confirm-modal__dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-modal-title"
      >
        <h3 id="confirm-modal-title" className="confirm-modal__title">
          {title}
        </h3>
        <div className="confirm-modal__body">{body}</div>
        <div className="confirm-modal__actions">
          <button type="button" className="confirm-modal__btn" onClick={onCancel}>
            {cancelLabel}
          </button>
          <button
            type="button"
            className="confirm-modal__btn confirm-modal__btn--primary"
            onClick={onConfirm}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
