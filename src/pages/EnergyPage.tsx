import { AiAssistant } from '../components/AiAssistant'
import { ExecuteButton } from '../components/ExecuteButton'
import { KpiCard } from '../components/KpiCard'
import { Panel } from '../components/Panel'
import { BarChart } from '../charts/BarChart'
import { DonutChart } from '../charts/DonutChart'
import { GaugeChart } from '../charts/GaugeChart'
import { LineChart } from '../charts/LineChart'
import { energyMock } from '../mock/energy'
import type { ScheduleSegment } from '../mock/energy'
import { ParkCanvas } from '../scene/ParkCanvas'
import './EnergyPage.css'

const STATUS_LABEL: Record<'normal' | 'warn' | 'danger', string> = {
  normal: '正常',
  warn: '预警',
  danger: '告警',
}

const MODE_CLASS: Record<ScheduleSegment['mode'], string> = {
  charge: 'energy-timeline__seg--charge',
  discharge: 'energy-timeline__seg--discharge',
  grid: 'energy-timeline__seg--grid',
}

function formatDelta(pct: number): string {
  return pct >= 0 ? `↑${pct}%` : `↓${Math.abs(pct)}%`
}

function TimelineRow({ label, segments }: { label: string; segments: ScheduleSegment[] }) {
  return (
    <div className="energy-timeline__row">
      <span className="energy-timeline__label">{label}</span>
      <div className="energy-timeline__track" role="list" aria-label={label}>
        {segments.map((seg) => (
          <div
            key={`${label}-${seg.start}-${seg.end}`}
            className={`energy-timeline__seg ${MODE_CLASS[seg.mode]}`}
            style={{ flex: Math.max(timeSpanHours(seg.start, seg.end), 0.5) }}
            title={`${seg.start}–${seg.end} ${seg.label}`}
            role="listitem"
          >
            <span className="energy-timeline__seg-text">{seg.label}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function timeSpanHours(start: string, end: string): number {
  const toH = (t: string) => {
    const [h, m] = t.split(':').map(Number)
    return h + (m || 0) / 60
  }
  const span = toH(end) - toH(start)
  return span > 0 ? span : 24 - toH(start) + toH(end)
}

export default function EnergyPage() {
  const {
    genStats,
    genTrend,
    status,
    deviceHealth,
    powerCurve,
    buildings,
    schedule,
    profit,
    soh,
    bottomInsights,
  } = energyMock

  const trendCategories = genTrend.map((p) => p.month)
  const trendSeries = [
    { name: '实际', data: genTrend.map((p) => p.actual), color: '#00e5ff' },
    { name: 'AI预测', data: genTrend.map((p) => p.predict), color: '#1890ff' },
  ]

  const powerCategories = powerCurve.map((p) => p.t)
  const powerSeries = [
    { name: '光伏', data: powerCurve.map((p) => p.pv), color: '#faad14' },
    { name: '充电', data: powerCurve.map((p) => p.charge), color: '#1890ff' },
    { name: '放电', data: powerCurve.map((p) => p.discharge), color: '#00ff9d' },
    { name: '负荷', data: powerCurve.map((p) => p.load), color: '#00e5ff' },
  ]

  const revenueCategories = profit.revenueCurve.map((p) => p.t)
  const revenueSeries = [
    { name: '实际', data: profit.revenueCurve.map((p) => p.actual), color: '#00e5ff' },
    {
      name: 'AI优化',
      data: profit.revenueCurve.map((p) => p.predict ?? 0),
      color: '#00ff9d',
      dashed: true,
    },
  ]

  const insights = [
    bottomInsights.forecast,
    bottomInsights.warnings,
    bottomInsights.suggestions,
    bottomInsights.evaluation,
  ]

  return (
    <div className="energy-page">
      <div className="energy-page__body">
        <aside className="energy-page__col energy-page__col--left">
          <Panel title="发电统计" className="energy-page__panel energy-page__panel--gen">
            <div className="energy-gen-stats">
              {genStats.map((stat) => (
                <KpiCard
                  key={stat.period}
                  label={`${stat.period}发电量`}
                  value={stat.valueWanKwh}
                  unit="万kWh"
                  delta={formatDelta(stat.deltaPct)}
                  className="energy-gen-stats__card"
                />
              ))}
            </div>
          </Panel>

          <Panel title="发电趋势" className="energy-page__panel energy-page__panel--trend">
            <BarChart categories={trendCategories} series={trendSeries} height={120} />
          </Panel>

          <Panel title="状态统计" className="energy-page__panel energy-page__panel--status">
            <ul className="energy-status">
              <li className="energy-status__item">
                <span className="energy-status__label">交流侧</span>
                <span className={`energy-status__value energy-status__value--${status.ac}`}>
                  {STATUS_LABEL[status.ac]}
                </span>
              </li>
              <li className="energy-status__item">
                <span className="energy-status__label">直流侧</span>
                <span className={`energy-status__value energy-status__value--${status.dc}`}>
                  {STATUS_LABEL[status.dc]}
                </span>
              </li>
              <li className="energy-status__item">
                <span className="energy-status__label">充电功率</span>
                <span className="energy-status__value">
                  {status.chargingPowerKw.toLocaleString()}
                  <em className="energy-status__unit">kW</em>
                </span>
              </li>
            </ul>
          </Panel>

          <Panel title="设备运行状态" className="energy-page__panel energy-page__panel--gauges">
            <div className="energy-gauges">
              {deviceHealth.map((d) => (
                <div key={d.name} className="energy-gauges__item">
                  <GaugeChart value={d.rate} name={d.name} height={72} />
                </div>
              ))}
            </div>
          </Panel>

          <Panel title="功率曲线" className="energy-page__panel energy-page__panel--power">
            <LineChart categories={powerCategories} series={powerSeries} height={118} />
          </Panel>
        </aside>

        <section className="energy-page__col energy-page__col--center">
          <div className="energy-page__scene">
            <ParkCanvas mode="energy" buildings={buildings} showFlows />
            <div className="energy-page__alert">
              <Panel title="AI 效率异常" className="energy-alert">
                <p className="energy-alert__summary">{bottomInsights.warnings.summary}</p>
                <ul className="energy-alert__bullets">
                  {bottomInsights.warnings.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              </Panel>
            </div>
          </div>
        </section>

        <aside className="energy-page__col energy-page__col--right">
          <Panel title="AI调度策略" className="energy-page__panel energy-page__panel--schedule">
            <div className="energy-timeline">
              <TimelineRow label="当前" segments={schedule.current} />
              <TimelineRow label="AI优化" segments={schedule.aiOptimized} />
              <div className="energy-timeline__legend">
                <span className="energy-timeline__dot energy-timeline__dot--charge">充电</span>
                <span className="energy-timeline__dot energy-timeline__dot--discharge">放电</span>
                <span className="energy-timeline__dot energy-timeline__dot--grid">并网</span>
              </div>
            </div>
          </Panel>

          <Panel title="AI收益优化" className="energy-page__panel energy-page__panel--profit">
            <div className="energy-profit__delta">
              收益提升
              <strong>+{profit.revenueDeltaPct}%</strong>
            </div>
            <DonutChart data={profit.donut} centerLabel="构成" height={110} />
            <LineChart categories={revenueCategories} series={revenueSeries} height={96} />
          </Panel>

          <Panel title="SOH电池健康" className="energy-page__panel energy-page__panel--soh">
            <div className="energy-soh">
              <div className="energy-soh__gauge">
                <GaugeChart value={soh.sohPct} name="SOH" height={100} />
              </div>
              <ul className="energy-soh__metrics">
                <li>
                  <span>预计寿命</span>
                  <strong>{soh.lifeYears} 年</strong>
                </li>
                <li>
                  <span>循环次数</span>
                  <strong>{soh.cycles}</strong>
                </li>
                <li>
                  <span>电芯温度</span>
                  <strong>{soh.tempC} °C</strong>
                </li>
                <li>
                  <span>健康占比</span>
                  <strong>{soh.healthyPct}%</strong>
                </li>
              </ul>
            </div>
          </Panel>

          <AiAssistant className="energy-page__assistant" />
        </aside>
      </div>

      <div className="energy-page__bottom">
        {insights.map((insight) => (
          <Panel key={insight.id} title={insight.title} className="energy-insight">
            <p className="energy-insight__summary">{insight.summary}</p>
            <ul className="energy-insight__bullets">
              {insight.bullets.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
            {insight.measures?.length ? (
              <div className="energy-insight__actions">
                {insight.measures.map((m) => (
                  <div key={m.id} className="energy-insight__action">
                    <span className="energy-insight__action-title">{m.title}</span>
                    <ExecuteButton measure={m} page="energy" />
                  </div>
                ))}
              </div>
            ) : null}
          </Panel>
        ))}
      </div>
    </div>
  )
}
