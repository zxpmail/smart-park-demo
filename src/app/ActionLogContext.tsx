import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import { appendActionLog, type ActionLogItem } from '../mock/actionLog'

type Ctx = {
  logs: ActionLogItem[]
  push: (item: Omit<ActionLogItem, 'id'>) => void
}

const ActionLogContext = createContext<Ctx | null>(null)

export function ActionLogProvider({ children }: { children: ReactNode }) {
  const [logs, setLogs] = useState<ActionLogItem[]>([])
  const push = useCallback((item: Omit<ActionLogItem, 'id'>) => {
    setLogs((prev) => appendActionLog(prev, item))
  }, [])
  const value = useMemo(() => ({ logs, push }), [logs, push])
  return <ActionLogContext.Provider value={value}>{children}</ActionLogContext.Provider>
}

export function useActionLog() {
  const ctx = useContext(ActionLogContext)
  if (!ctx) throw new Error('useActionLog outside provider')
  return ctx
}
