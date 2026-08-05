import { Link } from 'react-router-dom'

type Props = {
  title: string
  hint?: string
}

export default function PlaceholderPage({ title, hint }: Props) {
  return (
    <div className="placeholder-page">
      <h1 className="placeholder-page__title">{title}</h1>
      {hint ? <p className="placeholder-page__hint">{hint}</p> : null}
      <p className="placeholder-page__hint">该模块建设中，可先返回园区总览查看运营态势。</p>
      <Link to="/overview" className="placeholder-page__cta">
        返回园区总览
      </Link>
    </div>
  )
}
