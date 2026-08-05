import type { ActionMeasure, BuildingHotspot, RankItem, TrendPoint } from './shared'

export type CarbonKpi = {
  label: string
  value: string | number
  unit?: string
  delta?: string
}

export type ScopeBlock = {
  label: string
  value: number
  unit: string
  deltaPct: number
}

export type CarbonMeasureCard = ActionMeasure & {
  reductionT: number
  investmentWan: number
  roiYears: number
  priority: '高' | '中' | '低'
}

export type PathwayPhase = {
  term: '短期' | '中期' | '长期'
  horizon: string
  targetPct: number
  actions: string[]
}

export type PricePoint = { t: string; price: number }

export type CarbonMock = {
  kpis: CarbonKpi[]
  overview: {
    scope1: ScopeBlock
    scope2: ScopeBlock
    totalTco2e: number
  }
  trend: {
    daily: (TrendPoint & { target?: number })[]
    annualProjectT: number
    annualTargetT: number
    annualGapPct: number
  }
  regions: RankItem[]
  attribution: {
    donut: { name: string; value: number }[]
    top5: RankItem[]
  }
  measures: CarbonMeasureCard[]
  pathway: PathwayPhase[]
  trading: {
    quotaRemainingPct: number
    priceSeries: PricePoint[]
    aiAdvice: {
      action: '买入' | '卖出' | '观望'
      volumeT: number
      price: number
      reason: string
    }
  }
  buildings: BuildingHotspot[]
}

const DAYS = Array.from({ length: 10 }, (_, i) => {
  const d = i + 1
  return `08-${String(d).padStart(2, '0')}`
})

const ACTUAL = [52.4, 53.1, 54.8, 53.6, 55.2, 56.4, 54.9, 55.6, 56.8, 55.84]
const PREDICT = [51.8, 52.6, 53.9, 53.2, 54.6, 55.4, 54.2, 54.8, 55.6, 54.9]
const TARGET = Array(10).fill(50.7) as number[]

export const carbonMock: CarbonMock = {
  kpis: [
    { label: '总碳排', value: '55.84', unit: 'tCO2e', delta: '↑2.18%' },
    { label: '绿电占比', value: '62.40', unit: '%', delta: '↑3.21%' },
    { label: '年累计减排', value: '3,890', unit: 'tCO2e', delta: '进度 78%' },
    { label: '碳中和进度', value: '89.20', unit: '%', delta: '年目标 95%' },
    { label: '碳强度', value: '0.44', unit: 't/万元', delta: '↓4.80%' },
    { label: '碳成本', value: '239', unit: '万元', delta: '↑1.65%' },
  ],
  overview: {
    scope1: { label: 'Scope1', value: 13.68, unit: 'tCO2e', deltaPct: -2.4 },
    scope2: { label: 'Scope2', value: 42.16, unit: 'tCO2e', deltaPct: 3.8 },
    totalTco2e: 55.84,
  },
  trend: {
    daily: DAYS.map((t, i) => ({
      t,
      actual: ACTUAL[i],
      predict: PREDICT[i],
      target: TARGET[i],
    })),
    annualProjectT: 20856,
    annualTargetT: 18500,
    annualGapPct: 12.7,
  },
  regions: [
    { name: '仓库2', value: 12.35, unit: 'tCO2e' },
    { name: '仓库1', value: 8.92, unit: 'tCO2e' },
    { name: '办公楼', value: 6.48, unit: 'tCO2e' },
    { name: '主车间', value: 14.62, unit: 'tCO2e' },
    { name: '生产辅房', value: 5.28, unit: 'tCO2e' },
    { name: '公辅设施', value: 8.19, unit: 'tCO2e' },
  ],
  attribution: {
    donut: [
      { name: '外购电', value: 75.5 },
      { name: '化石燃料', value: 19.55 },
      { name: '物流', value: 4.95 },
    ],
    top5: [
      { name: '外购市电', value: 42.16, unit: 'tCO2e' },
      { name: '柴油锅炉', value: 7.82, unit: 'tCO2e' },
      { name: '天然气', value: 3.68, unit: 'tCO2e' },
      { name: '冷链物流', value: 1.86, unit: 'tCO2e' },
      { name: '冷媒逸散', value: 0.74, unit: 'tCO2e' },
    ],
  },
  measures: [
    {
      id: 'c-green-swap',
      title: '绿电置换 20%',
      saveKwh: 25800,
      saveTco2e: 12.6,
      reductionT: 12.6,
      investmentWan: 86,
      roiYears: 2.1,
      priority: '高',
      extra: '优先覆盖仓储与办公夜间负荷',
    },
    {
      id: 'c-tr-upgrade',
      title: '变压器能效升级',
      saveKwh: 8600,
      saveTco2e: 4.42,
      reductionT: 4.42,
      investmentWan: 128,
      roiYears: 3.4,
      priority: '高',
      extra: '替换高损耗干变，降低线损',
    },
    {
      id: 'c-hvac-ai',
      title: 'HVAC AI 群控',
      saveKwh: 12400,
      saveTco2e: 6.38,
      reductionT: 6.38,
      investmentWan: 45,
      roiYears: 1.6,
      priority: '中',
      extra: '基于负荷预测动态调节',
    },
    {
      id: 'c-fleet',
      title: '物流电动化试点',
      saveKwh: 0,
      saveTco2e: 2.15,
      reductionT: 2.15,
      investmentWan: 62,
      roiYears: 4.2,
      priority: '低',
      extra: '园区短驳车替换为纯电',
    },
  ],
  pathway: [
    {
      term: '短期',
      horizon: '0–12 个月',
      targetPct: 8,
      actions: ['空调与照明优化', '绿电采购提升至 70%', '完成高碳排设备巡检闭环'],
    },
    {
      term: '中期',
      horizon: '1–3 年',
      targetPct: 25,
      actions: ['储能扩容 + 光储协同', '变压器与配电能效升级', 'Scope1 柴油替代 40%'],
    },
    {
      term: '长期',
      horizon: '3–8 年',
      targetPct: 95,
      actions: ['园区近零碳运营', '碳资产常态化交易', '全价值链碳足迹数字化'],
    },
  ],
  trading: {
    quotaRemainingPct: 31.7,
    priceSeries: [
      { t: '03-01', price: 86 },
      { t: '03-15', price: 88 },
      { t: '04-01', price: 90 },
      { t: '04-15', price: 89 },
      { t: '05-01', price: 92 },
      { t: '05-15', price: 94 },
      { t: '06-01', price: 91 },
      { t: '06-15', price: 93 },
      { t: '07-01', price: 95 },
      { t: '07-15', price: 94 },
      { t: '08-01', price: 93 },
      { t: '08-05', price: 93 },
    ],
    aiAdvice: {
      action: '买入',
      volumeT: 2000,
      price: 93,
      reason: '配额剩余 31.7%，年预测超标约 12.7%，建议在 93 元/吨附近分批购入 2000t。',
    },
  },
  buildings: [
    {
      id: 'warehouse-2',
      name: '仓库2',
      position: [0, 1.2, 0],
      status: 'danger',
      metrics: [
        { label: '碳排', value: '12.35 tCO2e' },
        { label: '占比', value: '22.1%' },
        { label: '同比', value: '+8.60%' },
      ],
      carbonShare: 22.1,
      trendPct: 8.6,
    },
    {
      id: 'warehouse-1',
      name: '仓库1',
      position: [-4, 1.2, 0],
      status: 'warn',
      metrics: [
        { label: '碳排', value: '8.92 tCO2e' },
        { label: '占比', value: '16.0%' },
        { label: '同比', value: '+24.35%' },
      ],
      carbonShare: 16.0,
      trendPct: 24.35,
    },
    {
      id: 'office',
      name: '办公楼',
      position: [4, 1.2, 0],
      status: 'normal',
      metrics: [
        { label: '碳排', value: '6.48 tCO2e' },
        { label: '占比', value: '11.6%' },
        { label: '同比', value: '-1.20%' },
      ],
      carbonShare: 11.6,
      trendPct: -1.2,
    },
    {
      id: 'workshop',
      name: '主车间',
      position: [-2, 1.2, -3],
      status: 'warn',
      metrics: [
        { label: '碳排', value: '14.62 tCO2e' },
        { label: '占比', value: '26.2%' },
        { label: '同比', value: '+5.40%' },
      ],
      carbonShare: 26.2,
      trendPct: 5.4,
    },
  ],
}
