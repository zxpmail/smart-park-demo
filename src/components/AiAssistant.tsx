import { useMemo, useState, type FormEvent } from 'react'
import { listPresetQuestions, lookupAiReply } from '../mock/aiReplies'
import type { AiReply } from '../mock/shared'
import './AiAssistant.css'

type Props = {
  presets?: string[]
  className?: string
}

export function AiAssistant({ presets, className = '' }: Props) {
  const questions = useMemo(() => presets ?? listPresetQuestions(), [presets])
  const [input, setInput] = useState('')
  const [reply, setReply] = useState<AiReply | null>(null)

  const ask = (question: string) => {
    const q = question.trim()
    if (!q) return
    setReply(lookupAiReply(q))
    setInput(q)
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    ask(input)
  }

  return (
    <aside className={`ai-assistant ${className}`.trim()} aria-label="AI 助手">
      <header className="ai-assistant__head">
        <h3 className="ai-assistant__title">AI 助手</h3>
        <span className="ai-assistant__badge">演示</span>
      </header>

      <div className="ai-assistant__presets">
        {questions.map((q) => (
          <button
            key={q}
            type="button"
            className="ai-assistant__preset"
            onClick={() => ask(q)}
          >
            {q}
          </button>
        ))}
      </div>

      <form className="ai-assistant__form" onSubmit={onSubmit}>
        <input
          className="ai-assistant__input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="输入问题…"
          aria-label="AI 问题输入"
        />
        <button type="submit" className="ai-assistant__submit">
          提问
        </button>
      </form>

      {reply ? (
        <div className="ai-assistant__reply">
          <h4 className="ai-assistant__reply-title">{reply.title}</h4>
          <p className="ai-assistant__reply-summary">{reply.summary}</p>
          <ul className="ai-assistant__bullets">
            {reply.bullets.map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="ai-assistant__hint">点击预设问题或输入后查看答复</p>
      )}
    </aside>
  )
}
