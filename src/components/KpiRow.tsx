import type { ReactNode } from 'react'
import './Kpi.css'

type Props = {
  children: ReactNode
  className?: string
}

export function KpiRow({ children, className = '' }: Props) {
  return <div className={`kpi-row ${className}`.trim()}>{children}</div>
}
