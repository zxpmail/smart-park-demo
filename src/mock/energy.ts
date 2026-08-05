import type { ActionMeasure, BuildingHotspot, TrendPoint } from './shared'

export type GenStat = {
  period: '日' | '月' | '年'
  valueWanKwh: number
  deltaPct: number
}

export type DeviceHealthItem = {
  name: string
  rate: number
}

export type PowerCurvePoint = {
  t: string
  pv: number
  charge: number
  discharge: number
  load: number
}

export type ScheduleSegment = {
  start: string
  end: string
  mode: 'charge' | 'discharge' | 'grid'
  label: string
}

export type BottomInsight = {
  id: string
  title: string
  summary: string
  bullets: string[]
  measures?: ActionMeasure[]
}

export type EnergyMock = {
  genStats: GenStat[]
  genTrend: { month: string; actual: number; predict: number }[]
  status: {
    ac: 'normal' | 'warn' | 'danger'
    dc: 'normal' | 'warn' | 'danger'
    chargingPowerKw: number
  }
  deviceHealth: DeviceHealthItem[]
  powerCurve: PowerCurvePoint[]
  buildings: BuildingHotspot[]
  hotspots: BuildingHotspot[]
  schedule: {
    current: ScheduleSegment[]
    aiOptimized: ScheduleSegment[]
  }
  profit: {
    revenueDeltaPct: number
    donut: { name: string; value: number }[]
    revenueCurve: TrendPoint[]
  }
  soh: {
    sohPct: number
    lifeYears: number
    cycles: number
    tempC: number
    healthyPct: number
  }
  bottomInsights: {
    forecast: BottomInsight
    warnings: BottomInsight
    suggestions: BottomInsight
    evaluation: BottomInsight
  }
}

const HOURS = Array.from({ length: 24 }, (_, i) => `${String(i).padStart(2, '0')}:00`)

const PV = [
  0, 0, 0, 0, 120, 860, 2480, 5120, 8960, 12840, 16200, 18640, 19820, 18600, 15240, 11200, 6840,
  2860, 420, 0, 0, 0, 0, 0,
]
const CHARGE = [
  2200, 2400, 2600, 2500, 1800, 800, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1200, 2800, 3200, 3000,
  2600, 2400,
]
const DISCHARGE = [
  0, 0, 0, 0, 0, 0, 0, 600, 1200, 1800, 2200, 2600, 2800, 2400, 1800, 1400, 2200, 3600, 4200, 3800,
  1600, 400, 0, 0,
]
const LOAD = [
  8200, 7800, 7400, 7200, 7600, 9200, 11800, 14600, 16200, 17400, 18200, 18800, 18640, 17800, 17200,
  16800, 17600, 19200, 20800, 19800, 15600, 12200, 9800, 8600,
]

const REVENUE = [
  1.2, 1.1, 1.0, 0.9, 1.1, 1.6, 2.4, 3.2, 4.1, 4.8, 5.2, 5.6, 5.8, 5.4, 4.9, 4.3, 4.6, 5.5, 6.2, 5.8,
  4.2, 2.8, 1.9, 1.4,
]

const energyBuildings: BuildingHotspot[] = [
  {
    id: 'pv-array',
    name: '光伏阵列',
    position: [-4, 1.2, 0],
    status: 'normal',
    metrics: [
      { label: '出力', value: '25,320 kW' },
      { label: '效率', value: '96.8%' },
    ],
  },
  {
    id: 'ess',
    name: '储能站',
    position: [0, 1.2, 0],
    status: 'normal',
    metrics: [
      { label: '功率', value: '12,350 kW' },
      { label: 'SOC', value: '62.4%' },
    ],
  },
  {
    id: 'park-load',
    name: '园区负荷',
    position: [4, 1.2, 0],
    status: 'warn',
    metrics: [
      { label: '负荷', value: '18,640 kW' },
      { label: '同比', value: '+8.20%' },
    ],
  },
]

export const energyMock: EnergyMock = {
  genStats: [
    { period: '日', valueWanKwh: 1.233, deltaPct: 12.35 },
    { period: '月', valueWanKwh: 36.82, deltaPct: 8.64 },
    { period: '年', valueWanKwh: 412.56, deltaPct: 11.28 },
  ],
  genTrend: [
    { month: '1月', actual: 28.4, predict: 27.8 },
    { month: '2月', actual: 26.1, predict: 26.5 },
    { month: '3月', actual: 31.2, predict: 30.6 },
    { month: '4月', actual: 34.8, predict: 33.9 },
    { month: '5月', actual: 38.6, predict: 37.2 },
    { month: '6月', actual: 41.2, predict: 40.1 },
    { month: '7月', actual: 43.5, predict: 42.8 },
    { month: '8月', actual: 36.8, predict: 39.4 },
    { month: '9月', actual: 0, predict: 35.6 },
    { month: '10月', actual: 0, predict: 32.1 },
    { month: '11月', actual: 0, predict: 28.4 },
    { month: '12月', actual: 0, predict: 26.9 },
  ],
  status: {
    ac: 'normal',
    dc: 'normal',
    chargingPowerKw: 1860,
  },
  deviceHealth: [
    { name: '光伏', rate: 99.42 },
    { name: '储能', rate: 98.86 },
    { name: '充电桩', rate: 99.12 },
    { name: '变压器', rate: 99.68 },
  ],
  powerCurve: HOURS.map((t, i) => ({
    t,
    pv: PV[i],
    charge: CHARGE[i],
    discharge: DISCHARGE[i],
    load: LOAD[i],
  })),
  buildings: energyBuildings,
  hotspots: energyBuildings,
  schedule: {
    current: [
      { start: '00:00', end: '06:00', mode: 'charge', label: '谷时充电' },
      { start: '06:00', end: '11:00', mode: 'grid', label: '并网消纳' },
      { start: '11:00', end: '14:00', mode: 'discharge', label: '午峰放电' },
      { start: '14:00', end: '17:00', mode: 'grid', label: '市电补充' },
      { start: '17:00', end: '21:00', mode: 'discharge', label: '晚峰放电' },
      { start: '21:00', end: '24:00', mode: 'charge', label: '夜间补电' },
    ],
    aiOptimized: [
      { start: '00:00', end: '07:00', mode: 'charge', label: 'AI 谷时深充' },
      { start: '07:00', end: '10:00', mode: 'grid', label: '光伏优先' },
      { start: '10:00', end: '15:00', mode: 'discharge', label: 'AI 午峰削峰' },
      { start: '15:00', end: '17:30', mode: 'charge', label: '余电入储' },
      { start: '17:30', end: '21:30', mode: 'discharge', label: 'AI 晚峰覆盖' },
      { start: '21:30', end: '24:00', mode: 'charge', label: '低价补能' },
    ],
  },
  profit: {
    revenueDeltaPct: 12.35,
    donut: [
      { name: '自发自用', value: 65 },
      { name: '储能套利', value: 20 },
      { name: '余电上网', value: 15 },
    ],
    revenueCurve: HOURS.map((t, i) => ({
      t,
      actual: REVENUE[i],
      predict: +(REVENUE[i] * 1.08).toFixed(2),
    })),
  },
  soh: {
    sohPct: 62.4,
    lifeYears: 7.2,
    cycles: 1362,
    tempC: 36.6,
    healthyPct: 78,
  },
  bottomInsights: {
    forecast: {
      id: 'forecast',
      title: '功率预测',
      summary: '明日午间光伏峰值预计 21.8 MW，晚高峰需储能放电约 1.6h。',
      bullets: ['08:00–15:00 光伏充足', '18:00–20:00 负荷峰值窗口', '建议 SOC 维持 ≥55%'],
    },
    warnings: {
      id: 'warnings',
      title: '异常预警',
      summary: '阵列 A-3 发电效率偏低 6.8%，建议巡检清洁与逆变器状态。',
      bullets: ['A-3 组串电流波动', 'CT-2 冷却塔高负荷', '2# 充电桩通信偶发中断'],
    },
    suggestions: {
      id: 'suggestions',
      title: '优化建议',
      summary: '执行 AI 调度可提升收益约 12.35%，并降低晚峰市电依赖。',
      bullets: ['延长谷时充电至 07:00', '午峰提前放电 0.5h', '错峰充电桩功率上限'],
      measures: [
        {
          id: 'e-sched-opt',
          title: '应用 AI 优化调度',
          saveKwh: 4200,
          saveTco2e: 2.15,
          extra: '按 AI 时间轴切换充放电策略',
        },
        {
          id: 'e-pv-clean',
          title: 'A-3 阵列清洁维保',
          saveKwh: 1680,
          saveTco2e: 0.86,
          extra: '恢复发电效率约 5–7%',
        },
      ],
    },
    evaluation: {
      id: 'evaluation',
      title: '综合评价',
      summary: '园区能源系统整体健康，绿电消纳与储能协同处于良好区间。',
      bullets: ['设备健康均值 99.27%', 'SOH 62.4% / 预计寿命 7.2 年', '今日收益较昨日 +12.35%'],
    },
  },
}
