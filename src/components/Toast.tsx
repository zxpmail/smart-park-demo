import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import './Toast.css'

type ToastCtx = {
  show: (message: string) => void
}

const ToastContext = createContext<ToastCtx | null>(null)

const DISMISS_MS = 2500

export function ToastProvider({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState<string | null>(null)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current)
      timerRef.current = null
    }
  }, [])

  const show = useCallback(
    (next: string) => {
      clearTimer()
      setMessage(next)
      timerRef.current = setTimeout(() => {
        setMessage(null)
        timerRef.current = null
      }, DISMISS_MS)
    },
    [clearTimer],
  )

  useEffect(() => () => clearTimer(), [clearTimer])

  const value = useMemo(() => ({ show }), [show])

  return (
    <ToastContext.Provider value={value}>
      {children}
      {message ? (
        <div className="toast-host" role="status" aria-live="polite">
          <div className="toast">{message}</div>
        </div>
      ) : null}
    </ToastContext.Provider>
  )
}

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast outside provider')
  return ctx
}
