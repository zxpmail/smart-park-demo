import type { ActionMeasure, BuildingHotspot, RankItem, TrendPoint } from './shared'

export type OverviewKpi = {
  label: string
  value: string | number
  unit?: string
  delta?: string
}

export type OverviewInfoItem = {
  label: string
  value: string
  unit?: string
}

export type DonutSlice = { name: string; value: number }

export type RelatedDevice = {
  id: string
  name: string
  status: string
  detail: string
}

export type OverviewMock = {
  kpis: OverviewKpi[]
  infoList: OverviewInfoItem[]
  trend: TrendPoint[]
  ranking: RankItem[]
  buildings: BuildingHotspot[]
  attribution: DonutSlice[]
  relatedDevices: RelatedDevice[]
  measures: ActionMeasure[]
  reductionEffect: {
    totalTco2e: number
    deltaPct: number
    slices: DonutSlice[]
  }
}

const HOURS = Array.from({ length: 24 }, (_, i) => `${String(i).padStart(2, '0')}:00`)

const ACTUAL = [
  3820, 3610, 3480, 3350, 3290, 3420, 3980, 5120, 6280, 6890, 7120, 7350, 7480, 7310, 7050, 6820,
  6980, 7640, 8120, 7950, 6980, 5620, 4680, 4120,
]
const YESTERDAY = [
  3610, 3480, 3320, 3180, 3120, 3280, 3760, 4860, 5920, 6480, 6720, 6980, 7100, 6920, 6680, 6460,
  6620, 7180, 7620, 7480, 6580, 5280, 4420, 3880,
]
const PREDICT = [
  3760, 3550, 3420, 3300, 3240, 3380, 3920, 5040, 6180, 6780, 7020, 7260, 7380, 7220, 6960, 6740,
  6900, 7520, 7980, 7820, 6860, 5520, 4580, 4040,
]

export const overviewMock: OverviewMock = {
  kpis: [
    { label: '今日用电', value: '128,644.00', unit: 'kWh', delta: '↑12.35%' },
    { label: '今日碳排', value: '20,245.00', unit: 'kgCO2e', delta: '绿电 62.40%' },
    { label: '绿电利用率', value: '15.70', unit: '%', delta: '↑3.21%' },
    { label: '碳中和进度', value: '89.20', unit: '%', delta: '年目标 95%' },
    { label: '电网可靠率', value: '99.92', unit: '%', delta: '↑0.12%' },
  ],
  infoList: [
    { label: '总用电', value: '128,644.00', unit: 'kWh' },
    { label: '柴油消耗', value: '1,286.40', unit: 'L' },
    { label: 'Scope2 碳排', value: '42.16', unit: 'tCO2e' },
    { label: 'Scope1 碳排', value: '13.68', unit: 'tCO2e' },
    { label: '日碳足迹', value: '55.84', unit: 'tCO2e' },
    { label: '异常数', value: '7', unit: '项' },
  ],
  trend: HOURS.map((t, i) => ({
    t,
    actual: ACTUAL[i],
    yesterday: YESTERDAY[i],
    predict: PREDICT[i],
  })),
  ranking: [
    { name: 'HVAC', value: 9.82, unit: 'tCO2e' },
    { name: '主车间', value: 8.36, unit: 'tCO2e' },
    { name: '综合办公', value: 6.94, unit: 'tCO2e' },
    { name: '生产辅房', value: 6.22, unit: 'tCO2e' },
    { name: '变压器维保', value: 4.78, unit: 'tCO2e' },
  ],
  buildings: [
    {
      id: 'warehouse-1',
      name: '仓库1',
      position: [-4, 1.2, 0],
      status: 'danger',
      metrics: [
        { label: '用电', value: '18,640 kWh' },
        { label: '碳排', value: '8.92 tCO2e' },
        { label: '同比', value: '+24.35%' },
      ],
      carbonShare: 16.0,
      trendPct: 24.35,
    },
    {
      id: 'warehouse-2',
      name: '仓库2',
      position: [0, 1.2, 0],
      status: 'normal',
      metrics: [
        { label: '用电', value: '12,350 kWh' },
        { label: '碳排', value: '5.48 tCO2e' },
        { label: '同比', value: '+2.18%' },
      ],
      carbonShare: 9.8,
      trendPct: 2.18,
    },
    {
      id: 'office',
      name: '办公楼',
      position: [4, 1.2, 0],
      status: 'normal',
      metrics: [
        { label: '用电', value: '9,820 kWh' },
        { label: '碳排', value: '4.12 tCO2e' },
        { label: '同比', value: '-1.05%' },
      ],
      carbonShare: 7.4,
      trendPct: -1.05,
    },
  ],
  attribution: [
    { name: '设备异常', value: 42.35 },
    { name: '空调负荷', value: 31.2 },
    { name: '生产计划', value: 18.75 },
    { name: '其他', value: 7.7 },
  ],
  relatedDevices: [
    { id: 'ahu-3', name: 'AHU-3', status: '异常', detail: '送风温度偏差超限，建议检修' },
    { id: 'ct-2', name: 'CT-2', status: '高负荷', detail: '冷却塔负荷持续高于额定 92%' },
    { id: 'wh-2', name: '2#仓库', status: '高风险', detail: '近 2h 碳排同比 +24.35%' },
  ],
  measures: [
    {
      id: 'm-ahu-opt',
      title: '优化空调运行策略',
      saveKwh: 3200,
      saveTco2e: 1.65,
      extra: '晚高峰窗口下调 HVAC 设定温度 1.5℃',
    },
    {
      id: 'm-light-opt',
      title: '照明分区调光',
      saveKwh: 1800,
      saveTco2e: 0.92,
      extra: '非作业区照度降至 60%',
    },
    {
      id: 'm-idle-off',
      title: '关停闲置产线辅机',
      saveKwh: 2500,
      saveTco2e: 1.28,
      extra: '空闲时段自动断电，保留最小待机',
    },
  ],
  reductionEffect: {
    totalTco2e: 34.87,
    deltaPct: 12.35,
    slices: [
      { name: '空调优化', value: 12.4 },
      { name: '照明与待机', value: 9.8 },
      { name: '调度与绿电', value: 8.2 },
      { name: '其他措施', value: 4.47 },
    ],
  },
}
