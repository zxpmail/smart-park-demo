import { AiAssistant } from '../components/AiAssistant'
import { ExecuteButton } from '../components/ExecuteButton'
import { KpiCard } from '../components/KpiCard'
import { KpiRow } from '../components/KpiRow'
import { Panel } from '../components/Panel'
import { DonutChart } from '../charts/DonutChart'
import { HBarChart } from '../charts/HBarChart'
import { LineChart } from '../charts/LineChart'
import { overviewMock } from '../mock/overview'
import { ParkCanvas } from '../scene/ParkCanvas'
import './OverviewPage.css'

export default function OverviewPage() {
  const {
    kpis,
    infoList,
    trend,
    ranking,
    buildings,
    attribution,
    relatedDevices,
    measures,
    reductionEffect,
  } = overviewMock

  const categories = trend.map((p) => p.t)
  const series = [
    { name: '昨日', data: trend.map((p) => p.yesterday ?? 0), color: '#8aa0b8', dashed: true },
    { name: '实际', data: trend.map((p) => p.actual), color: '#00e5ff' },
    { name: '预测', data: trend.map((p) => p.predict ?? 0), color: '#1890ff', dashed: true },
  ]

  return (
    <div className="overview-page">
      <KpiRow className="overview-page__kpis">
        {kpis.map((kpi) => (
          <KpiCard
            key={kpi.label}
            label={kpi.label}
            value={kpi.value}
            unit={kpi.unit}
            delta={kpi.delta}
          />
        ))}
      </KpiRow>

      <div className="overview-page__body">
        <aside className="overview-page__col overview-page__col--left">
          <Panel title="信息总览" className="overview-page__panel overview-page__panel--info">
            <ul className="overview-info-list">
              {infoList.map((item) => (
                <li key={item.label} className="overview-info-list__item">
                  <span className="overview-info-list__label">{item.label}</span>
                  <span className="overview-info-list__value">
                    {item.value}
                    {item.unit ? <em className="overview-info-list__unit">{item.unit}</em> : null}
                  </span>
                </li>
              ))}
            </ul>
          </Panel>

          <Panel title="趋势分析" className="overview-page__panel overview-page__panel--trend">
            <LineChart
              categories={categories}
              series={series}
              height={168}
              markArea={{ start: '17:00', end: '20:00', label: '峰值预警' }}
            />
          </Panel>

          <Panel title="对象排行" className="overview-page__panel overview-page__panel--rank">
            <HBarChart
              items={ranking.map((r) => ({ name: r.name, value: r.value }))}
              unit={ranking[0]?.unit}
              height={150}
            />
          </Panel>
        </aside>

        <section className="overview-page__col overview-page__col--center">
          <div className="overview-page__scene">
            <ParkCanvas mode="status" buildings={buildings} showFlows />
            <div className="overview-page__attribution">
              <Panel title="AI 能碳归因" className="overview-attribution">
                <div className="overview-attribution__chart">
                  <DonutChart data={attribution} centerLabel="归因" height={132} />
                </div>
                <ul className="overview-devices">
                  {relatedDevices.map((device) => (
                    <li key={device.id} className="overview-devices__item">
                      <div className="overview-devices__head">
                        <span className="overview-devices__name">{device.name}</span>
                        <span className="overview-devices__status">{device.status}</span>
                      </div>
                      <p className="overview-devices__detail">{device.detail}</p>
                    </li>
                  ))}
                </ul>
              </Panel>
            </div>
          </div>
        </section>

        <aside className="overview-page__col overview-page__col--right">
          <Panel title="AI减排策略" className="overview-page__panel overview-page__panel--measures">
            <ul className="overview-measures">
              {measures.map((measure) => (
                <li key={measure.id} className="overview-measures__item">
                  <div className="overview-measures__body">
                    <h4 className="overview-measures__title">{measure.title}</h4>
                    <p className="overview-measures__meta">
                      节电 {measure.saveKwh} kWh · 减排 {measure.saveTco2e} tCO₂e
                    </p>
                    {measure.extra ? (
                      <p className="overview-measures__extra">{measure.extra}</p>
                    ) : null}
                  </div>
                  <ExecuteButton measure={measure} page="overview" />
                </li>
              ))}
            </ul>
          </Panel>

          <Panel title="减排成效" className="overview-page__panel overview-page__panel--effect">
            <div className="overview-effect__stats">
              <div className="overview-effect__stat">
                <span className="overview-effect__label">累计减排</span>
                <div className="overview-effect__value-row">
                  <strong className="overview-effect__value">{reductionEffect.totalTco2e}</strong>
                  <span className="overview-effect__unit">tCO₂e</span>
                </div>
              </div>
              <div className="overview-effect__stat">
                <span className="overview-effect__label">同比提升</span>
                <div className="overview-effect__value-row">
                  <strong className="overview-effect__value overview-effect__value--up">
                    ↑{reductionEffect.deltaPct}%
                  </strong>
                </div>
              </div>
            </div>
            <DonutChart data={reductionEffect.slices} centerLabel="成效" height={140} />
          </Panel>

          <AiAssistant className="overview-page__assistant" />
        </aside>
      </div>
    </div>
  )
}
