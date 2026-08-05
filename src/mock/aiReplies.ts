import type { AiReply } from './shared'

const PRESETS: { keys: string[]; reply: AiReply }[] = [
  {
    keys: ['2号仓库', '仓库用能', '用能突增'],
    reply: {
      title: '2号仓库用能突增归因',
      summary: '近 2 小时负荷较基线上升约 24%，主因设备异常与空调负荷叠加。',
      bullets: [
        'AHU-3 运行异常，贡献约 42%',
        '空调负荷抬升约 31%',
        '生产计划调整约 19%',
        '建议优先检修 AHU-3 并执行空调优化策略',
      ],
    },
  },
  {
    keys: ['峰值负荷', '高峰持续', '削峰'],
    reply: {
      title: '峰值负荷研判',
      summary: '今日晚高峰窗口预计 18:00–20:00，可调负荷潜力约 5.62 MW。',
      bullets: ['建议空调负荷下调 15%', '充电桩错峰 10%', '储能放电覆盖高峰 1.5h'],
    },
  },
  {
    keys: ['碳排', '仓库最高', '减排'],
    reply: {
      title: '高碳排区域说明',
      summary: '2号仓库今日占比约 22.1%，外购电力为主要 Scope2 来源。',
      bullets: ['外购电力约 75.5%', '化石燃料约 19.6%', '建议变压器能效升级与绿电置换'],
    },
  },
]

const FALLBACK: AiReply = {
  title: '暂无精确匹配',
  summary: '请尝试预设问题，或切换至对应业务页查看 AI 策略面板。',
  bullets: ['可问：为什么2号仓库用能突增？', '可问：峰值负荷还会持续多久？', '可问：如何降低电力间接排放？'],
}

export function lookupAiReply(question: string): AiReply {
  const q = question.trim()
  for (const p of PRESETS) {
    if (p.keys.some((k) => q.includes(k))) return p.reply
  }
  return FALLBACK
}

export function listPresetQuestions(): string[] {
  return ['为什么2号仓库用能突增？', '峰值负荷还会持续多久？', '为什么2号仓库碳排最高？']
}
