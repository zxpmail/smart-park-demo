import './Kpi.css'

type Props = {
  label: string
  value: string | number
  unit?: string
  delta?: string
  className?: string
}

function deltaTone(delta?: string): 'up' | 'down' | 'neutral' {
  if (!delta) return 'neutral'
  if (delta.includes('↓') || delta.trim().startsWith('-')) return 'down'
  if (delta.includes('↑') || delta.trim().startsWith('+')) return 'up'
  return 'neutral'
}

export function KpiCard({ label, value, unit, delta, className = '' }: Props) {
  const tone = deltaTone(delta)
  return (
    <article className={`kpi-card ${className}`.trim()}>
      <span className="kpi-card__label">{label}</span>
      <div className="kpi-card__value-row">
        <strong className="kpi-card__value">{value}</strong>
        {unit ? <span className="kpi-card__unit">{unit}</span> : null}
      </div>
      {delta ? (
        <span className={`kpi-card__delta kpi-card__delta--${tone}`}>{delta}</span>
      ) : null}
    </article>
  )
}
