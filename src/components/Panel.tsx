import type { ReactNode } from 'react'

export function Panel({
  title,
  children,
  className = '',
}: {
  title?: string
  children: ReactNode
  className?: string
}) {
  return (
    <section className={`panel ${className}`.trim()}>
      {title ? <h3 className="panel__title">{title}</h3> : null}
      {children}
    </section>
  )
}
