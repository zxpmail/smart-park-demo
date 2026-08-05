import { AiAssistant } from '../components/AiAssistant'
import { ExecuteButton } from '../components/ExecuteButton'
import { Panel } from '../components/Panel'
import { LineChart } from '../charts/LineChart'
import { ParkCanvas } from '../scene/ParkCanvas'
import type { ActionMeasure, BuildingHotspot } from '../mock/shared'

type Props = {
  title: string
  hint?: string
}

const SAMPLE_MEASURE: ActionMeasure = {
  id: 'demo-ahu-opt',
  title: '空调优化策略（演示）',
  saveKwh: 1280,
  saveTco2e: 0.72,
  extra: '联调示例措施，确认后写入操作日志。',
}

const SAMPLE_BUILDINGS: BuildingHotspot[] = [
  {
    id: 'b1',
    name: '1号厂房',
    position: [-2, 0, 0],
    status: 'normal',
    metrics: [
      { label: '负荷', value: '420 kW' },
      { label: '碳排', value: '1.2 t' },
    ],
  },
  {
    id: 'b2',
    name: '仓储中心',
    position: [4, 0, -3],
    status: 'warn',
    metrics: [
      { label: '负荷', value: '310 kW' },
      { label: '碳排', value: '0.9 t' },
    ],
  },
  {
    id: 'b3',
    name: '装配车间',
    position: [1, 0, 5],
    status: 'danger',
    metrics: [
      { label: '负荷', value: '580 kW' },
      { label: '碳排', value: '2.1 t' },
    ],
  },
]

export default function PlaceholderPage({ title, hint }: Props) {
  return (
    <div className="placeholder-page">
      <h1 className="placeholder-page__title">{title}</h1>
      {hint ? <p className="placeholder-page__hint">{hint}</p> : null}

      <Panel title="联调：园区场景" className="placeholder-page__panel">
        <div style={{ height: 420 }}>
          <ParkCanvas mode="status" buildings={SAMPLE_BUILDINGS} showFlows />
        </div>
      </Panel>

      <Panel title="联调：执行确认" className="placeholder-page__panel">
        <p className="placeholder-page__hint">
          {SAMPLE_MEASURE.title} · 预估节电 {SAMPLE_MEASURE.saveKwh} kWh
        </p>
        <ExecuteButton measure={SAMPLE_MEASURE} page={title} />
      </Panel>

      <Panel title="联调：图表" className="placeholder-page__panel">
        <LineChart
          categories={['08:00', '12:00', '16:00', '20:00']}
          series={[{ name: '负荷', data: [420, 580, 510, 640] }]}
          height={120}
        />
      </Panel>

      <AiAssistant />
    </div>
  )
}
