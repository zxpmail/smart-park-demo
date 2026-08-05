import { AiAssistant } from '../components/AiAssistant'
import { ExecuteButton } from '../components/ExecuteButton'
import { KpiCard } from '../components/KpiCard'
import { KpiRow } from '../components/KpiRow'
import { Panel } from '../components/Panel'
import { BarChart } from '../charts/BarChart'
import { DonutChart } from '../charts/DonutChart'
import { HBarChart } from '../charts/HBarChart'
import { LineChart } from '../charts/LineChart'
import { carbonMock } from '../mock/carbon'
import type { CarbonMeasureCard } from '../mock/carbon'
import { ParkCanvas } from '../scene/ParkCanvas'
import './CarbonPage.css'

const PRIORITY_CLASS: Record<CarbonMeasureCard['priority'], string> = {
  高: 'carbon-priority--high',
  中: 'carbon-priority--mid',
  低: 'carbon-priority--low',
}

function formatDeltaPct(pct: number): string {
  return pct >= 0 ? `↑${pct}%` : `↓${Math.abs(pct)}%`
}

export default function CarbonPage() {
  const { kpis, overview, trend, regions, attribution, measures, pathway, trading, buildings } =
    carbonMock

  const trendCategories = trend.daily.map((p) => p.t)
  const trendSeries = [
    { name: '实际', data: trend.daily.map((p) => p.actual), color: '#00e5ff' },
    {
      name: 'AI预测',
      data: trend.daily.map((p) => p.predict ?? 0),
      color: '#1890ff',
      dashed: true,
    },
    {
      name: '目标',
      data: trend.daily.map((p) => p.target ?? 0),
      color: '#00ff9d',
      dashed: true,
    },
  ]

  const top5Categories = attribution.top5.map((r) => r.name)
  const top5Series = [
    {
      name: '碳排',
      data: attribution.top5.map((r) => r.value),
      color: '#00e5ff',
    },
  ]

  const quotaUsedPct = Math.max(0, Math.min(100, 100 - trading.quotaRemainingPct))
  const quotaDonut = [
    { name: '已用配额', value: Number(quotaUsedPct.toFixed(1)), color: '#1890ff' },
    { name: '剩余配额', value: trading.quotaRemainingPct, color: '#00ff9d' },
  ]

  const priceCategories = trading.priceSeries.map((p) => p.t)
  const priceSeries = [
    {
      name: '碳价',
      data: trading.priceSeries.map((p) => p.price),
      color: '#faad14',
    },
  ]

  return (
    <div className="carbon-page">
      <KpiRow className="carbon-page__kpis">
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

      <div className="carbon-page__body">
        <aside className="carbon-page__col carbon-page__col--left">
          <Panel title="碳排总览" className="carbon-page__panel carbon-page__panel--overview">
            <div className="carbon-scope">
              <div className="carbon-scope__card">
                <span className="carbon-scope__label">{overview.scope1.label}</span>
                <div className="carbon-scope__value-row">
                  <strong>{overview.scope1.value}</strong>
                  <em>{overview.scope1.unit}</em>
                </div>
                <span
                  className={`carbon-scope__delta ${
                    overview.scope1.deltaPct >= 0
                      ? 'carbon-scope__delta--up'
                      : 'carbon-scope__delta--down'
                  }`}
                >
                  {formatDeltaPct(overview.scope1.deltaPct)}
                </span>
              </div>
              <div className="carbon-scope__card">
                <span className="carbon-scope__label">{overview.scope2.label}</span>
                <div className="carbon-scope__value-row">
                  <strong>{overview.scope2.value}</strong>
                  <em>{overview.scope2.unit}</em>
                </div>
                <span
                  className={`carbon-scope__delta ${
                    overview.scope2.deltaPct >= 0
                      ? 'carbon-scope__delta--up'
                      : 'carbon-scope__delta--down'
                  }`}
                >
                  {formatDeltaPct(overview.scope2.deltaPct)}
                </span>
              </div>
              <div className="carbon-scope__total">
                <span>合计</span>
                <strong>
                  {overview.totalTco2e}
                  <em>tCO2e</em>
                </strong>
              </div>
            </div>
          </Panel>

          <Panel title="碳排趋势" className="carbon-page__panel carbon-page__panel--trend">
            <LineChart categories={trendCategories} series={trendSeries} height={130} />
            <p className="carbon-trend-note">
              年预测 {trend.annualProjectT.toLocaleString()} t / 年目标{' '}
              {trend.annualTargetT.toLocaleString()} t，缺口约 {trend.annualGapPct}%
            </p>
          </Panel>

          <Panel title="区域分布" className="carbon-page__panel carbon-page__panel--regions">
            <HBarChart
              items={regions.map((r) => ({ name: r.name, value: r.value }))}
              unit={regions[0]?.unit}
              height={168}
            />
          </Panel>
        </aside>

        <section className="carbon-page__col carbon-page__col--center">
          <div className="carbon-page__scene">
            <ParkCanvas mode="carbon" buildings={buildings} showFlows />
          </div>
        </section>

        <aside className="carbon-page__col carbon-page__col--right">
          <Panel title="AI碳排归因" className="carbon-page__panel carbon-page__panel--attr">
            <DonutChart data={attribution.donut} centerLabel="归因" height={120} />
            <BarChart categories={top5Categories} series={top5Series} height={130} />
          </Panel>

          <Panel title="AI减排措施推荐" className="carbon-page__panel carbon-page__panel--measures">
            <ul className="carbon-measures">
              {measures.map((measure) => (
                <li key={measure.id} className="carbon-measures__item">
                  <div className="carbon-measures__body">
                    <div className="carbon-measures__head">
                      <h4 className="carbon-measures__title">{measure.title}</h4>
                      <span
                        className={`carbon-priority ${PRIORITY_CLASS[measure.priority]}`}
                      >
                        {measure.priority}
                      </span>
                    </div>
                    <p className="carbon-measures__meta">
                      减排 {measure.reductionT} t · 投资 {measure.investmentWan} 万 · ROI{' '}
                      {measure.roiYears} 年
                    </p>
                    {measure.extra ? (
                      <p className="carbon-measures__extra">{measure.extra}</p>
                    ) : null}
                  </div>
                  <ExecuteButton measure={measure} page="carbon" />
                </li>
              ))}
            </ul>
          </Panel>
        </aside>
      </div>

      <div className="carbon-page__bottom">
        <Panel title="AI零碳路径规划" className="carbon-page__panel carbon-page__panel--pathway">
          <div className="carbon-pathway">
            {pathway.map((phase) => (
              <div key={phase.term} className="carbon-pathway__stage">
                <div className="carbon-pathway__head">
                  <strong>{phase.term}</strong>
                  <span>{phase.horizon}</span>
                </div>
                <div className="carbon-pathway__target">目标减排 {phase.targetPct}%</div>
                <ul className="carbon-pathway__actions">
                  {phase.actions.map((action) => (
                    <li key={action}>{action}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Panel>

        <Panel title="碳资产与交易" className="carbon-page__panel carbon-page__panel--trading">
          <div className="carbon-trading">
            <div className="carbon-trading__quota">
              <DonutChart data={quotaDonut} centerLabel="配额" height={110} />
            </div>
            <div className="carbon-trading__price">
              <LineChart categories={priceCategories} series={priceSeries} height={100} />
            </div>
            <div className="carbon-trading__advice">
              <div className="carbon-trading__advice-head">
                <span>AI 交易建议</span>
                <strong className="carbon-trading__action">{trading.aiAdvice.action}</strong>
              </div>
              <p className="carbon-trading__advice-meta">
                {trading.aiAdvice.volumeT} t @ {trading.aiAdvice.price} 元/吨
              </p>
              <p className="carbon-trading__advice-reason">{trading.aiAdvice.reason}</p>
            </div>
          </div>
        </Panel>

        <AiAssistant className="carbon-page__assistant" />
      </div>
    </div>
  )
}
