import { describe, it, expect } from 'vitest'
import { appendActionLog } from '../src/mock/actionLog'

describe('appendActionLog', () => {
  it('prepends new item', () => {
    const list = appendActionLog([], {
      time: '16:00:00',
      page: 'overview',
      title: '优化空调运行',
      operator: '演示员',
    })
    expect(list).toHaveLength(1)
    expect(list[0].title).toBe('优化空调运行')
  })

  it('caps at max 50', () => {
    let list: ReturnType<typeof appendActionLog> = []
    for (let i = 0; i < 60; i++) {
      list = appendActionLog(list, {
        time: '16:00:00',
        page: 'overview',
        title: `m${i}`,
        operator: '演示员',
      })
    }
    expect(list).toHaveLength(50)
    expect(list[0].title).toBe('m59')
  })
})
