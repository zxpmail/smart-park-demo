type Props = {
  title: string
  hint?: string
}

export default function PlaceholderPage({ title, hint }: Props) {
  return (
    <div className="placeholder-page">
      <h1 className="placeholder-page__title">{title}</h1>
      {hint ? <p className="placeholder-page__hint">{hint}</p> : null}
    </div>
  )
}
