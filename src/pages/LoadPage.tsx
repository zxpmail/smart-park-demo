import { useMemo, useState } from 'react'
import { AiAssistant } from '../components/AiAssistant'
import { ExecuteButton } from '../components/ExecuteButton'
import { KpiCard } from '../components/KpiCard'
import { Panel } from '../components/Panel'
import { DonutChart } from '../charts/DonutChart'
import { LineChart } from '../charts/LineChart'
import { loadMock } from '../mock/load'
import type { StrategySegment } from '../mock/load'
import { calcSandbox } from '../mock/sandbox'
import { ParkCanvas } from '../scene/ParkCanvas'
import './LoadPage.css'

const LEVEL_CLASS: Record<'提示' | '警告' | '严重', string> = {
  提示: 'load-level--info',
  警告: 'load-level--warn',
  严重: 'load-level--danger',
}

const INTENSITY_CLASS: Record<StrategySegment['intensity'], string> = {
  低: 'load-timeline__seg--low',
  中: 'load-timeline__seg--mid',
  高: 'load-timeline__seg--high',
}

function timeSpanHours(start: string, end: string): number {
  const toH = (t: string) => {
    const [h, m] = t.split(':').map(Number)
    return h + (m || 0) / 60
  }
  const span = toH(end) - toH(start)
  return span > 0 ? span : 24 - toH(start) + toH(end)
}

function formatSigned(n: number, digits = 2): string {
  if (n > 0) return `+${n.toFixed(digits)}`
  return n.toFixed(digits)
}

export default function LoadPage() {
  const {
    realtime,
    trend,
    peakWindow,
    categories,
    composition,
    anomalies,
    peakSuggestions,
    sandboxBase,
    structureCompare,
    bottom,
    buildings,
  } = loadMock

  const [acCutPct, setAcCutPct] = useState(10)
  const [storageUpPct, setStorageUpPct] = useState(8)

  const sandbox = useMemo(
    () => calcSandbox(sandboxBase, { acCutPct, storageUpPct }),
    [sandboxBase, acCutPct, storageUpPct],
  )

  const trendCategories = trend.map((p) => p.t)
  const trendSeries = [
    { name: '实际', data: trend.map((p) => p.actual), color: '#00e5ff' },
    {
      name: 'AI预测',
      data: trend.map((p) => p.predict ?? 0),
      color: '#1890ff',
      dashed: true,
    },
  ]

  const forecastCategories = bottom.forecastCurve.map((p) => p.t)
  const forecastSeries = [
    { name: '实际', data: bottom.forecastCurve.map((p) => p.actual), color: '#00e5ff' },
    {
      name: '优化后',
      data: bottom.forecastCurve.map((p) => p.predict ?? 0),
      color: '#00ff9d',
      dashed: true,
    },
  ]

  return (
    <div className="load-page">
      <div className="load-page__body">
        <aside className="load-page__col load-page__col--left">
          <Panel title="实时负荷总览" className="load-page__panel load-page__panel--realtime">
            <div className="load-realtime">
              <KpiCard
                label="实时负荷"
                value={realtime.mw}
                unit="MW"
                className="load-realtime__card"
              />
              <KpiCard
                label="今日峰值"
                value={realtime.todayMaxMw}
                unit="MW"
                delta={`@ ${realtime.todayMaxAt}`}
                className="load-realtime__card"
              />
              <KpiCard
                label="今日用电"
                value={realtime.energyMwh}
                unit="MWh"
                className="load-realtime__card"
              />
              <KpiCard
                label="负荷率"
                value={realtime.loadRatePct}
                unit="%"
                className="load-realtime__card"
              />
            </div>
          </Panel>

          <Panel title="负荷趋势" className="load-page__panel load-page__panel--trend">
            <LineChart
              categories={trendCategories}
              series={trendSeries}
              height={118}
              markArea={{
                start: peakWindow.start,
                end: peakWindow.end,
                label: '峰值窗口',
              }}
            />
          </Panel>

          <Panel title="用能分类" className="load-page__panel load-page__panel--categories">
            <ul className="load-categories">
              {categories.map((cat) => (
                <li key={cat.name} className="load-categories__item">
                  <div className="load-categories__head">
                    <span>{cat.name}</span>
                    <span>
                      {cat.mw} MW · {cat.pct}%
                    </span>
                  </div>
                  <div className="load-categories__bar" aria-hidden>
                    <div
                      className="load-categories__fill"
                      style={{ width: `${Math.min(cat.pct, 100)}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          </Panel>

          <Panel title="负荷构成" className="load-page__panel load-page__panel--composition">
            <DonutChart data={composition} centerLabel="构成" height={110} />
          </Panel>

          <Panel title="用能异常" className="load-page__panel load-page__panel--anomalies">
            <div className="load-table-wrap">
              <table className="load-table">
                <thead>
                  <tr>
                    <th>时间</th>
                    <th>区域</th>
                    <th>设备</th>
                    <th>级别</th>
                    <th>偏离</th>
                  </tr>
                </thead>
                <tbody>
                  {anomalies.map((a) => (
                    <tr key={a.id} title={a.description}>
                      <td>{a.time}</td>
                      <td>{a.zone}</td>
                      <td>{a.device}</td>
                      <td>
                        <span className={`load-level ${LEVEL_CLASS[a.level]}`}>{a.level}</span>
                      </td>
                      <td>+{a.deltaPct}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>
        </aside>

        <section className="load-page__col load-page__col--center">
          <div className="load-page__scene">
            <ParkCanvas mode="load" buildings={buildings} showFlows />
          </div>
          <div className="load-metrics">
            <div className="load-metrics__item">
              <span className="load-metrics__label">预测峰值</span>
              <strong className="load-metrics__value">
                {bottom.peakMw}
                <em>MW</em>
              </strong>
            </div>
            <div className="load-metrics__item">
              <span className="load-metrics__label">较昨日</span>
              <strong className="load-metrics__value load-metrics__value--up">
                ↑{bottom.peakDeltaPct}%
              </strong>
            </div>
            <div className="load-metrics__item">
              <span className="load-metrics__label">可调潜力</span>
              <strong className="load-metrics__value">
                {bottom.adjustableMw}
                <em>MW</em>
              </strong>
            </div>
            <div className="load-metrics__item">
              <span className="load-metrics__label">预计节电</span>
              <strong className="load-metrics__value">
                {bottom.saveMwh}
                <em>MWh</em>
              </strong>
              <span className="load-metrics__sub">约 ¥{bottom.predictedSaveWan} 万</span>
            </div>
          </div>
        </section>

        <aside className="load-page__col load-page__col--right">
          <Panel title="AI削峰填谷建议" className="load-page__panel load-page__panel--suggestions">
            <div className="load-table-wrap">
              <table className="load-table load-table--suggest">
                <thead>
                  <tr>
                    <th>系统</th>
                    <th>窗口</th>
                    <th>调节</th>
                    <th>节电</th>
                    <th>操作</th>
                  </tr>
                </thead>
                <tbody>
                  {peakSuggestions.map((s) => (
                    <tr key={s.id}>
                      <td>{s.system}</td>
                      <td>{s.window}</td>
                      <td>-{s.adjustPct}%</td>
                      <td>
                        {s.saveMwh} MWh
                        <br />
                        <span className="load-table__muted">¥{s.saveWan} 万</span>
                      </td>
                      <td>
                        <ExecuteButton measure={s.executable} page="load" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>

          <Panel title="AI用能模拟沙盘" className="load-page__panel load-page__panel--sandbox">
            <div className="load-sandbox">
              <label className="load-sandbox__slider">
                <span className="load-sandbox__slider-head">
                  <span>空调降幅</span>
                  <strong>{acCutPct}%</strong>
                </span>
                <input
                  type="range"
                  min={0}
                  max={40}
                  step={1}
                  value={acCutPct}
                  onChange={(e) => setAcCutPct(Number(e.target.value))}
                />
              </label>
              <label className="load-sandbox__slider">
                <span className="load-sandbox__slider-head">
                  <span>储能增幅</span>
                  <strong>{storageUpPct}%</strong>
                </span>
                <input
                  type="range"
                  min={0}
                  max={40}
                  step={1}
                  value={storageUpPct}
                  onChange={(e) => setStorageUpPct(Number(e.target.value))}
                />
              </label>
              <ul className="load-sandbox__results">
                <li>
                  <span>能耗变化</span>
                  <strong>{formatSigned(sandbox.energyDeltaMwh)} MWh</strong>
                </li>
                <li>
                  <span>碳减排</span>
                  <strong>{formatSigned(sandbox.carbonDeltaT)} t</strong>
                </li>
                <li>
                  <span>成本节约</span>
                  <strong>{sandbox.costSaveWan.toFixed(2)} 万</strong>
                </li>
              </ul>
            </div>
          </Panel>

          <Panel title="AI负荷结构优化" className="load-page__panel load-page__panel--structure">
            <div className="load-structure__space">
              优化空间
              <strong>{structureCompare.optimizationSpacePct}%</strong>
            </div>
            <div className="load-structure__charts">
              <div className="load-structure__chart">
                <span className="load-structure__label">当前</span>
                <DonutChart data={structureCompare.current} centerLabel="当前" height={100} />
              </div>
              <div className="load-structure__chart">
                <span className="load-structure__label">最优</span>
                <DonutChart data={structureCompare.optimal} centerLabel="最优" height={100} />
              </div>
            </div>
          </Panel>

          <AiAssistant className="load-page__assistant" />
        </aside>
      </div>

      <div className="load-page__bottom">
        <Panel title="今日负荷预测曲线" className="load-page__panel load-page__panel--forecast">
          <LineChart categories={forecastCategories} series={forecastSeries} height={120} />
        </Panel>

        <Panel title="负荷优化调度策略" className="load-page__panel load-page__panel--strategy">
          <div className="load-timeline" role="list" aria-label="负荷优化调度策略">
            {bottom.strategy.map((seg) => (
              <div
                key={`${seg.start}-${seg.end}`}
                className={`load-timeline__seg ${INTENSITY_CLASS[seg.intensity]}`}
                style={{ flex: Math.max(timeSpanHours(seg.start, seg.end), 0.5) }}
                title={`${seg.start}–${seg.end} ${seg.action}（强度：${seg.intensity}）`}
                role="listitem"
              >
                <span className="load-timeline__time">
                  {seg.start}–{seg.end}
                </span>
                <span className="load-timeline__action">{seg.action}</span>
              </div>
            ))}
          </div>
          <div className="load-timeline__legend">
            <span className="load-timeline__dot load-timeline__dot--low">低</span>
            <span className="load-timeline__dot load-timeline__dot--mid">中</span>
            <span className="load-timeline__dot load-timeline__dot--high">高</span>
          </div>
        </Panel>
      </div>
    </div>
  )
}
