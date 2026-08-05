import type { ActionMeasure, BuildingHotspot, TrendPoint } from './shared'
import type { SandboxBase } from './sandbox'

export type LoadCategory = {
  name: string
  mw: number
  pct: number
}

export type CompositionSlice = { name: string; value: number }

export type LoadAnomaly = {
  id: string
  time: string
  zone: string
  device: string
  level: '提示' | '警告' | '严重'
  description: string
  deltaPct: number
}

export type PeakSuggestion = {
  id: string
  system: string
  window: string
  adjustPct: number
  saveMwh: number
  saveWan: number
  executable: ActionMeasure
}

export type StructureItem = { name: string; value: number }

export type StrategySegment = {
  start: string
  end: string
  action: string
  intensity: '低' | '中' | '高'
}

export type LoadMock = {
  realtime: {
    mw: number
    todayMaxMw: number
    todayMaxAt: string
    energyMwh: number
    loadRatePct: number
  }
  trend: TrendPoint[]
  peakWindow: { start: string; end: string }
  categories: LoadCategory[]
  composition: CompositionSlice[]
  anomalies: LoadAnomaly[]
  peakSuggestions: PeakSuggestion[]
  sandboxBase: SandboxBase
  structureCompare: {
    current: StructureItem[]
    optimal: StructureItem[]
    optimizationSpacePct: number
  }
  bottom: {
    peakMw: number
    peakDeltaPct: number
    adjustableMw: number
    saveMwh: number
    predictedSaveWan: number
    strategy: StrategySegment[]
    forecastCurve: TrendPoint[]
  }
  buildings: BuildingHotspot[]
}

const HOURS = Array.from({ length: 24 }, (_, i) => `${String(i).padStart(2, '0')}:00`)

const ACTUAL = [
  12.4, 11.8, 11.2, 10.9, 11.4, 13.2, 15.6, 17.2, 18.1, 18.6, 19.0, 19.2, 18.8, 18.4, 18.1, 17.8,
  18.4, 20.6, 22.8, 21.4, 17.6, 15.2, 13.8, 12.9,
]
const PREDICT = [
  12.2, 11.6, 11.0, 10.8, 11.2, 12.9, 15.2, 16.9, 17.8, 18.3, 18.7, 18.9, 18.5, 18.1, 17.8, 17.5,
  18.1, 20.2, 22.4, 21.0, 17.2, 14.9, 13.5, 12.6,
]

export const loadMock: LoadMock = {
  realtime: {
    mw: 19.58,
    todayMaxMw: 22.8,
    todayMaxAt: '18:00',
    energyMwh: 386.42,
    loadRatePct: 78.32,
  },
  trend: HOURS.map((t, i) => ({
    t,
    actual: ACTUAL[i],
    predict: PREDICT[i],
  })),
  peakWindow: { start: '18:00', end: '20:00' },
  categories: [
    { name: '生产区', mw: 7.82, pct: 39.9 },
    { name: '仓储区', mw: 4.56, pct: 23.3 },
    { name: '办公区', mw: 3.28, pct: 16.8 },
    { name: '公辅设施', mw: 2.46, pct: 12.6 },
    { name: '充电与其他', mw: 1.46, pct: 7.4 },
  ],
  composition: [
    { name: 'HVAC', value: 42.1 },
    { name: '照明', value: 21.1 },
    { name: '生产设备', value: 17.1 },
    { name: '其他', value: 19.7 },
  ],
  anomalies: [
    {
      id: 'a1',
      time: '16:42',
      zone: '仓库1',
      device: 'AHU-3',
      level: '严重',
      description: '负荷突增，偏离基线',
      deltaPct: 24.35,
    },
    {
      id: 'a2',
      time: '17:05',
      zone: '主车间',
      device: 'CT-2',
      level: '警告',
      description: '冷却塔高负荷运行',
      deltaPct: 12.8,
    },
    {
      id: 'a3',
      time: '17:28',
      zone: '办公楼',
      device: 'LT-12',
      level: '提示',
      description: '照明回路功率偏高',
      deltaPct: 6.4,
    },
    {
      id: 'a4',
      time: '17:51',
      zone: '充电站',
      device: 'EV-08',
      level: '警告',
      description: '并网充电叠加晚峰',
      deltaPct: 15.2,
    },
  ],
  peakSuggestions: [
    {
      id: 'ps1',
      system: '中央空调',
      window: '18:00–20:00',
      adjustPct: 15,
      saveMwh: 3.28,
      saveWan: 0.42,
      executable: {
        id: 'l-hvac-cut',
        title: '空调削峰 15%',
        saveKwh: 3280,
        saveTco2e: 1.68,
        extra: '晚高峰窗口下调设定温度与风机频率',
      },
    },
    {
      id: 'ps2',
      system: '充电桩群',
      window: '17:30–20:30',
      adjustPct: 10,
      saveMwh: 1.86,
      saveWan: 0.24,
      executable: {
        id: 'l-ev-shift',
        title: '充电桩错峰 10%',
        saveKwh: 1860,
        saveTco2e: 0.95,
        extra: '高峰限功率，谷时补充',
      },
    },
    {
      id: 'ps3',
      system: '储能放电',
      window: '18:00–19:30',
      adjustPct: 20,
      saveMwh: 2.48,
      saveWan: 0.31,
      executable: {
        id: 'l-ess-peak',
        title: '储能覆盖晚峰 1.5h',
        saveKwh: 2480,
        saveTco2e: 1.27,
        extra: '优先支撑生产与仓储关键负荷',
      },
    },
  ],
  sandboxBase: { energyMwh: 100, carbonT: 50, costWan: 10 },
  structureCompare: {
    current: [
      { name: 'HVAC', value: 42.1 },
      { name: '照明', value: 21.1 },
      { name: '生产设备', value: 17.1 },
      { name: '其他', value: 19.7 },
    ],
    optimal: [
      { name: 'HVAC', value: 35.4 },
      { name: '照明', value: 18.6 },
      { name: '生产设备', value: 19.8 },
      { name: '其他', value: 26.2 },
    ],
    optimizationSpacePct: 15.6,
  },
  bottom: {
    peakMw: 26.35,
    peakDeltaPct: 12.35,
    adjustableMw: 5.62,
    saveMwh: 8.62,
    predictedSaveWan: 235,
    strategy: [
      { start: '00:00', end: '06:00', action: '储能充电 / 低负荷待机', intensity: '低' },
      { start: '06:00', end: '11:00', action: '正常生产爬坡', intensity: '中' },
      { start: '11:00', end: '14:00', action: '光伏消纳 + 轻度削峰', intensity: '中' },
      { start: '14:00', end: '17:00', action: '预冷与负荷转移准备', intensity: '中' },
      { start: '17:00', end: '21:00', action: '空调下调 + 储能放电 + 充电错峰', intensity: '高' },
      { start: '21:00', end: '24:00', action: '谷时补能与设备复位', intensity: '低' },
    ],
    forecastCurve: HOURS.map((t, i) => ({
      t,
      actual: ACTUAL[i],
      predict: +(PREDICT[i] * 0.92).toFixed(2),
    })),
  },
  buildings: [
    {
      id: 'warehouse-1',
      name: '仓库1',
      position: [-4, 1.2, 0],
      status: 'danger',
      metrics: [
        { label: '负荷', value: '4.86 MW' },
        { label: '占比', value: '24.8%' },
      ],
      trendPct: 24.35,
    },
    {
      id: 'warehouse-2',
      name: '仓库2',
      position: [0, 1.2, 0],
      status: 'normal',
      metrics: [
        { label: '负荷', value: '3.12 MW' },
        { label: '占比', value: '15.9%' },
      ],
      trendPct: 3.2,
    },
    {
      id: 'office',
      name: '办公楼',
      position: [4, 1.2, 0],
      status: 'normal',
      metrics: [
        { label: '负荷', value: '2.48 MW' },
        { label: '占比', value: '12.7%' },
      ],
      trendPct: -1.4,
    },
    {
      id: 'workshop',
      name: '主车间',
      position: [-2, 1.2, -3],
      status: 'warn',
      metrics: [
        { label: '负荷', value: '6.42 MW' },
        { label: '占比', value: '32.8%' },
      ],
      trendPct: 8.6,
    },
  ],
}
