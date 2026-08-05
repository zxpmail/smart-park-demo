import { describe, it, expect } from 'vitest'
import { lookupAiReply } from '../src/mock/aiReplies'

describe('lookupAiReply', () => {
  it('matches preset question substring', () => {
    const r = lookupAiReply('为什么2号仓库用能突增？')
    expect(r.title).toContain('仓库')
    expect(r.bullets.length).toBeGreaterThan(0)
  })

  it('returns fallback for unknown question', () => {
    const r = lookupAiReply('随便问问无关内容')
    expect(r.title).toBe('暂无精确匹配')
  })
})
