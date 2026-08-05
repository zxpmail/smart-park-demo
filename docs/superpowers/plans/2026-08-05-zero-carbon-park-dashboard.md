# 智慧零碳园区管理平台前端原型 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 用 React + Vite + ECharts + Three.js 交付可演示的四页智慧零碳园区大屏原型（Mock 数据 + 轻交互）。

**Architecture:** 单应用 React Router；共享 Layout（顶栏/时钟/actionLog）；四业务页各自消费 `src/mock/*`；中央 `ParkCanvas` 按 `mode` 切换标注与着色；图表统一封装在 `src/charts`。

**Tech Stack:** React 18、TypeScript、Vite、React Router 6、ECharts、@react-three/fiber、@react-three/drei、Vitest

**Spec:** `docs/superpowers/specs/2026-08-05-zero-carbon-park-dashboard-design.md`

---

## File Structure

| Path | Responsibility |
|------|----------------|
| `package.json` / `vite.config.ts` / `tsconfig*.json` / `index.html` | 工程与构建 |
| `src/main.tsx` / `src/app/App.tsx` / `src/app/router.tsx` | 入口与路由 |
| `src/app/Layout.tsx` | 顶栏壳层、Outlet、操作日志入口 |
| `src/app/ActionLogContext.tsx` | 执行日志状态 |
| `src/styles/tokens.css` / `src/styles/global.css` / `src/styles/panel.css` | 设计 token 与大屏样式 |
| `src/hooks/useClock.ts` | 本地时钟 |
| `src/hooks/useActionLog.ts` | 对 Context 的薄封装（可测） |
| `src/mock/shared.ts` | 公共类型与天气等 |
| `src/mock/overview.ts` / `energy.ts` / `load.ts` / `carbon.ts` / `aiReplies.ts` | 页面 Mock |
| `src/mock/sandbox.ts` | 负荷沙盘计算纯函数 |
| `src/components/Header.tsx` | 顶栏导航 |
| `src/components/Panel.tsx` | 玻璃拟态面板 |
| `src/components/KpiCard.tsx` / `KpiRow.tsx` | KPI |
| `src/components/ConfirmModal.tsx` / `Toast.tsx` | 执行确认与提示 |
| `src/components/AiAssistant.tsx` | 预设问答助手 |
| `src/components/ActionLogDrawer.tsx` | 最近操作 |
| `src/charts/*.tsx` | ECharts 封装 |
| `src/scene/ParkCanvas.tsx` | R3F Canvas 入口 |
| `src/scene/ParkModel.tsx` | 简化楼宇/光伏/储能几何 |
| `src/scene/Hotspots.tsx` | HTML 浮标叠加 |
| `src/scene/EnergyFlows.tsx` | 能流粒子/线 |
| `src/pages/OverviewPage.tsx` 等 | 四业务页 + Placeholder |
| `src/vite-env.d.ts` | Vite 类型 |
| `tests/sandbox.test.ts` / `tests/aiReplies.test.ts` / `tests/actionLog.test.ts` | 单元测试 |

---

### Task 1: Scaffold Vite React TypeScript 工程

**Files:**
- Create: `package.json`, `vite.config.ts`, `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json`, `index.html`, `src/main.tsx`, `src/vite-env.d.ts`, `src/app/App.tsx`

- [ ] **Step 1: 用 Vite 脚手架生成项目到当前目录**

Run（在 `C:\test3`）:

```bash
npm create vite@latest . -- --template react-ts
```

若目录非空提示冲突：手动创建 `package.json` 等文件（见 Step 2），跳过脚手架覆盖 docs。

Expected: 生成 React-TS 模板文件。

- [ ] **Step 2: 安装运行时与开发依赖**

```bash
npm install react-router-dom echarts echarts-for-react three @react-three/fiber @react-three/drei
npm install -D vitest @types/three jsdom
```

在 `vite.config.ts` 加入 Vitest：

```ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
  },
})
```

在 `package.json` scripts 增加：

```json
"test": "vitest run",
"test:watch": "vitest"
```

- [ ] **Step 3: 最小可运行入口**

`src/main.tsx`:

```tsx
import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './app/App'
import './styles/global.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>,
)
```

`src/app/App.tsx` 临时：

```tsx
export default function App() {
  return <div style={{ color: '#00e5ff', padding: 24 }}>零碳园区原型脚手架 OK</div>
}
```

`index.html` title 设为 `智慧零碳园区管理平台`。

- [ ] **Step 4: 验证开发服务器**

```bash
npm run dev
```

Expected: 浏览器打开后可见青色「脚手架 OK」文案。

- [ ] **Step 5: Commit**

```bash
git add package.json package-lock.json vite.config.ts tsconfig*.json index.html src
git commit -m "chore: scaffold Vite React TS app with chart and 3D deps"
```

---

### Task 2: 设计 Token 与全局大屏样式

**Files:**
- Create: `src/styles/tokens.css`, `src/styles/global.css`, `src/styles/panel.css`

- [ ] **Step 1: 写入 tokens**

`src/styles/tokens.css`:

```css
:root {
  --bg-deep: #020b1c;
  --bg-panel: rgba(25, 40, 70, 0.72);
  --border-glow: rgba(0, 229, 255, 0.35);
  --cyan: #00e5ff;
  --blue: #1890ff;
  --green: #00ff9d;
  --warn: #faad14;
  --danger: #ff4d4f;
  --text: #e8f4ff;
  --text-dim: #8aa0b8;
  --font-ui: "Noto Sans SC", "Segoe UI", sans-serif;
  --font-display: "Orbitron", "DIN Alternate", "Noto Sans SC", sans-serif;
}
```

- [ ] **Step 2: 写入 global + panel**

`src/styles/global.css`:

```css
@import url('https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@400;500;700&family=Orbitron:wght@500;700&display=swap');
@import './tokens.css';
@import './panel.css';

* { box-sizing: border-box; margin: 0; padding: 0; }
html, body, #root {
  width: 100%;
  height: 100%;
  overflow: hidden;
  background: radial-gradient(ellipse at 50% 0%, #0a1a3a 0%, var(--bg-deep) 55%);
  color: var(--text);
  font-family: var(--font-ui);
}
```

`src/styles/panel.css`:

```css
.panel {
  background: var(--bg-panel);
  border: 1px solid var(--border-glow);
  backdrop-filter: blur(10px);
  border-radius: 4px;
  padding: 10px 12px;
  min-height: 0;
}
.panel__title {
  font-size: 13px;
  color: var(--cyan);
  letter-spacing: 0.08em;
  margin-bottom: 8px;
  display: flex;
  align-items: center;
  gap: 6px;
}
.panel__title::before {
  content: '';
  width: 3px;
  height: 12px;
  background: var(--cyan);
  box-shadow: 0 0 8px var(--cyan);
}
```

- [ ] **Step 3: 确认 App 仍可运行后 Commit**

```bash
git add src/styles
git commit -m "style: add dark command-center design tokens"
```

---

### Task 3: 共享类型、Mock 基础与可测纯函数

**Files:**
- Create: `src/mock/shared.ts`, `src/mock/sandbox.ts`, `src/mock/aiReplies.ts`
- Test: `tests/sandbox.test.ts`, `tests/aiReplies.test.ts`

- [ ] **Step 1: 写失败测试 — 沙盘计算**

`tests/sandbox.test.ts`:

```ts
import { describe, it, expect } from 'vitest'
import { calcSandbox } from '../src/mock/sandbox'

describe('calcSandbox', () => {
  it('reduces energy and carbon when AC cut and storage rise', () => {
    const base = { energyMwh: 100, carbonT: 50, costWan: 10 }
    const r = calcSandbox(base, { acCutPct: 15, storageUpPct: 10 })
    expect(r.energyDeltaMwh).toBeLessThan(0)
    expect(r.carbonDeltaT).toBeLessThan(0)
    expect(r.costSaveWan).toBeGreaterThan(0)
  })

  it('returns zeros when both sliders are 0', () => {
    const base = { energyMwh: 100, carbonT: 50, costWan: 10 }
    const r = calcSandbox(base, { acCutPct: 0, storageUpPct: 0 })
    expect(r.energyDeltaMwh).toBe(0)
    expect(r.carbonDeltaT).toBe(0)
    expect(r.costSaveWan).toBe(0)
  })
})
```

- [ ] **Step 2: 写失败测试 — AI 答复查找**

`tests/aiReplies.test.ts`:

```ts
import { describe, it, expect } from 'vitest'
import { lookupAiReply } from '../src/mock/aiReplies'

describe('lookupAiReply', () => {
  it('matches preset question substring', () => {
    const r = lookupAiReply('为什么2号仓库用能突增？')
    expect(r.title).toContain('仓库')
    expect(r.bullets.length).toBeGreaterThan(0)
  })

  it('returns fallback for unknown question', () => {
    const r = lookupAiReply('随便问问无关内容')
    expect(r.title).toBe('暂无精确匹配')
  })
})
```

- [ ] **Step 3: 运行测试确认失败**

```bash
npm test
```

Expected: FAIL — 模块不存在。

- [ ] **Step 4: 实现 shared / sandbox / aiReplies**

`src/mock/shared.ts`:

```ts
export type TrendPoint = { t: string; actual: number; predict?: number; yesterday?: number }
export type RankItem = { name: string; value: number; unit?: string }
export type BuildingHotspot = {
  id: string
  name: string
  position: [number, number, number]
  status: 'normal' | 'warn' | 'danger'
  metrics: { label: string; value: string }[]
  carbonShare?: number
  trendPct?: number
}
export type ActionMeasure = {
  id: string
  title: string
  saveKwh: number
  saveTco2e: number
  extra?: string
}
export type AiReply = { title: string; summary: string; bullets: string[] }
```

`src/mock/sandbox.ts`:

```ts
export type SandboxBase = { energyMwh: number; carbonT: number; costWan: number }
export type SandboxSliders = { acCutPct: number; storageUpPct: number }

export function calcSandbox(base: SandboxBase, s: SandboxSliders) {
  const acFactor = s.acCutPct / 100
  const stFactor = s.storageUpPct / 100
  const energyDeltaMwh = -(base.energyMwh * (acFactor * 0.12 + stFactor * 0.05))
  const carbonDeltaT = energyDeltaMwh * 0.52
  const costSaveWan = Math.abs(energyDeltaMwh) * 0.085 + stFactor * 1.2
  return {
    energyDeltaMwh: round2(energyDeltaMwh),
    carbonDeltaT: round2(carbonDeltaT),
    costSaveWan: round2(costSaveWan),
  }
}

function round2(n: number) {
  return Math.round(n * 100) / 100
}
```

`src/mock/aiReplies.ts`:

```ts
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
```

- [ ] **Step 5: 运行测试确认通过**

```bash
npm test
```

Expected: PASS（全部绿）。

- [ ] **Step 6: Commit**

```bash
git add src/mock tests
git commit -m "feat: add shared mock types, sandbox calc, and AI reply lookup"
```

---

### Task 4: ActionLog Context（可测逻辑）

**Files:**
- Create: `src/app/ActionLogContext.tsx`, `src/hooks/useActionLog.ts`（若逻辑在纯函数则放 `src/mock/actionLog.ts`）
- Test: `tests/actionLog.test.ts`

- [ ] **Step 1: 写失败测试**

`src/mock/actionLog.ts`:

```ts
export type ActionLogItem = {
  id: string
  time: string
  page: string
  title: string
  operator: string
}

export function appendActionLog(
  list: ActionLogItem[],
  item: Omit<ActionLogItem, 'id'>,
  max = 50,
): ActionLogItem[] {
  const next = [{ ...item, id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}` }, ...list]
  return next.slice(0, max)
}
```

先只写测试文件引用该 API，再实现。

`tests/actionLog.test.ts`:

```ts
import { describe, it, expect } from 'vitest'
import { appendActionLog } from '../src/mock/actionLog'

describe('appendActionLog', () => {
  it('prepends new item', () => {
    const list = appendActionLog([], {
      time: '16:00:00',
      page: 'overview',
      title: '优化空调运行',
      operator: '演示员',
    })
    expect(list).toHaveLength(1)
    expect(list[0].title).toBe('优化空调运行')
  })

  it('caps at max 50', () => {
    let list: ReturnType<typeof appendActionLog> = []
    for (let i = 0; i < 60; i++) {
      list = appendActionLog(list, {
        time: '16:00:00',
        page: 'overview',
        title: `m${i}`,
        operator: '演示员',
      })
    }
    expect(list).toHaveLength(50)
    expect(list[0].title).toBe('m59')
  })
})
```

- [ ] **Step 2: npm test 失败则补实现，再测通过**

- [ ] **Step 3: 实现 Context**

`src/app/ActionLogContext.tsx`:

```tsx
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import { appendActionLog, type ActionLogItem } from '../mock/actionLog'

type Ctx = {
  logs: ActionLogItem[]
  push: (item: Omit<ActionLogItem, 'id'>) => void
}

const ActionLogContext = createContext<Ctx | null>(null)

export function ActionLogProvider({ children }: { children: ReactNode }) {
  const [logs, setLogs] = useState<ActionLogItem[]>([])
  const push = useCallback((item: Omit<ActionLogItem, 'id'>) => {
    setLogs((prev) => appendActionLog(prev, item))
  }, [])
  const value = useMemo(() => ({ logs, push }), [logs, push])
  return <ActionLogContext.Provider value={value}>{children}</ActionLogContext.Provider>
}

export function useActionLog() {
  const ctx = useContext(ActionLogContext)
  if (!ctx) throw new Error('useActionLog outside provider')
  return ctx
}
```

- [ ] **Step 4: Commit**

```bash
git add src/mock/actionLog.ts src/app/ActionLogContext.tsx tests/actionLog.test.ts
git commit -m "feat: add action log model and React context"
```

---

### Task 5: Layout、Header、路由骨架

**Files:**
- Create: `src/hooks/useClock.ts`, `src/components/Header.tsx`, `src/app/Layout.tsx`, `src/app/router.tsx`, `src/pages/PlaceholderPage.tsx`
- Modify: `src/app/App.tsx`, `src/main.tsx`

- [ ] **Step 1: useClock**

```ts
import { useEffect, useState } from 'react'

export function useClock(tickMs = 1000) {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), tickMs)
    return () => clearInterval(id)
  }, [tickMs])
  const pad = (n: number) => String(n).padStart(2, '0')
  const date = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
  const time = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`
  return { date, time, now }
}
```

- [ ] **Step 2: Header + Layout + router**

导航项：

```ts
export const NAV = [
  { to: '/overview', label: '园区总览' },
  { to: '/energy', label: '能源监测' },
  { to: '/load', label: '负荷管理' },
  { to: '/carbon', label: '碳排管理' },
  { to: '/equipment', label: '设备运维' },
  { to: '/ai', label: 'AI助手' },
] as const
```

`Layout`：顶栏全宽 + `<Outlet />`；右上角显示 `useClock` + `18-24°C` + `晴转多云`；提供打开操作日志的按钮（可先 console）。

`router.tsx`：

```tsx
import { Navigate, Route, Routes } from 'react-router-dom'
import Layout from './Layout'
import PlaceholderPage from '../pages/PlaceholderPage'

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Navigate to="/overview" replace />} />
        <Route path="overview" element={<PlaceholderPage title="园区总览" />} />
        <Route path="energy" element={<PlaceholderPage title="能源监测" />} />
        <Route path="load" element={<PlaceholderPage title="负荷管理" />} />
        <Route path="carbon" element={<PlaceholderPage title="碳排管理" />} />
        <Route path="equipment" element={<PlaceholderPage title="设备运维" hint="建设中" />} />
        <Route path="ai" element={<PlaceholderPage title="AI助手" hint="请使用各业务页右下角助手" />} />
        <Route path="*" element={<Navigate to="/overview" replace />} />
      </Route>
    </Routes>
  )
}
```

`App.tsx` 包裹 `ActionLogProvider` + `AppRoutes`。

- [ ] **Step 3: 手动验证导航切换**

```bash
npm run dev
```

Expected: 顶栏可切换六个路由，默认进入总览占位。

- [ ] **Step 4: Commit**

```bash
git add src
git commit -m "feat: add shell layout, header nav, and route placeholders"
```

---

### Task 6: 通用 UI 组件（Panel / KPI / Confirm / Toast / AiAssistant）

**Files:**
- Create: `src/components/Panel.tsx`, `KpiCard.tsx`, `KpiRow.tsx`, `ConfirmModal.tsx`, `Toast.tsx`, `AiAssistant.tsx`, `ActionLogDrawer.tsx`, `ExecuteButton.tsx`

- [ ] **Step 1: Panel / KPI**

```tsx
// Panel.tsx
export function Panel({ title, children, className = '' }: { title?: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={`panel ${className}`}>
      {title ? <h3 className="panel__title">{title}</h3> : null}
      {children}
    </section>
  )
}
```

`KpiCard` 显示 `label`、`value`、`unit`、可选 `delta`（正红负绿或按业务：增长用红/青按截图）。

- [ ] **Step 2: ConfirmModal + ExecuteButton**

`ExecuteButton` props：`measure: ActionMeasure`, `page: string`。点击打开 ConfirmModal；确认后 `useActionLog().push(...)` 并触发 Toast「已提交执行（演示）」。

- [ ] **Step 3: AiAssistant**

Props：`presets?: string[]`（默认 `listPresetQuestions()`）。点击预设或提交输入 → `lookupAiReply` → 展示 `title/summary/bullets`。

- [ ] **Step 4: ActionLogDrawer**

读取 `logs` 展示最近 5～50 条；Layout 按钮控制开闭。

- [ ] **Step 5: 在 PlaceholderPage 临时挂载 AiAssistant + 一个 ExecuteButton 做联调，验证后 Commit**

```bash
git add src/components
git commit -m "feat: add panel, KPI, execute confirm, toast, and AI assistant"
```

---

### Task 7: ECharts 封装

**Files:**
- Create: `src/charts/LineChart.tsx`, `BarChart.tsx`, `DonutChart.tsx`, `HBarChart.tsx`, `GaugeChart.tsx`
- Create: `src/charts/theme.ts`

- [ ] **Step 1: theme.ts**

```ts
export const darkText = '#8aa0b8'
export const axisLine = 'rgba(0,229,255,0.25)'
export const cyan = '#00e5ff'
export const blue = '#1890ff'
export const green = '#00ff9d'
export const warn = '#faad14'
```

- [ ] **Step 2: 各图表组件接受明确 props**

示例 `LineChart.tsx`：

```tsx
import ReactECharts from 'echarts-for-react'
import { axisLine, cyan, darkText, blue } from './theme'

type Series = { name: string; data: number[]; dashed?: boolean; color?: string }

export function LineChart({
  categories,
  series,
  height = 160,
  markArea,
}: {
  categories: string[]
  series: Series[]
  height?: number
  markArea?: { start: string; end: string; label: string }
}) {
  const option = {
    backgroundColor: 'transparent',
    grid: { left: 36, right: 12, top: 28, bottom: 24 },
    tooltip: { trigger: 'axis' },
    legend: { textStyle: { color: darkText }, top: 0 },
    xAxis: { type: 'category', data: categories, axisLabel: { color: darkText }, axisLine: { lineStyle: { color: axisLine } } },
    yAxis: { type: 'value', splitLine: { lineStyle: { color: axisLine } }, axisLabel: { color: darkText } },
    series: series.map((s) => ({
      type: 'line',
      name: s.name,
      data: s.data,
      smooth: true,
      showSymbol: false,
      lineStyle: { type: s.dashed ? 'dashed' : 'solid', color: s.color ?? cyan, width: 2 },
      itemStyle: { color: s.color ?? cyan },
      ...(markArea
        ? {
            markArea: {
              itemStyle: { color: 'rgba(255,77,79,0.15)' },
              data: [[{ xAxis: markArea.start, name: markArea.label }, { xAxis: markArea.end }]],
            },
          }
        : {}),
    })),
  }
  return <ReactECharts option={option} style={{ height, width: '100%' }} opts={{ renderer: 'canvas' }} />
}
```

`DonutChart`、`BarChart`、`HBarChart`、`GaugeChart` 按同样模式实现（透明背景、青色强调）。

- [ ] **Step 3: 在某一占位页塞入 LineChart 烟雾测试后 Commit**

```bash
git add src/charts
git commit -m "feat: add dark-theme ECharts wrappers"
```

---

### Task 8: Three.js 园区场景基础

**Files:**
- Create: `src/scene/ParkCanvas.tsx`, `ParkModel.tsx`, `Hotspots.tsx`, `EnergyFlows.tsx`, `types.ts`

- [ ] **Step 1: 定义场景 props**

`src/scene/types.ts`:

```ts
import type { BuildingHotspot } from '../mock/shared'

export type ParkMode = 'status' | 'energy' | 'load' | 'carbon'

export type ParkSceneProps = {
  mode: ParkMode
  buildings: BuildingHotspot[]
  showFlows?: boolean
}
```

- [ ] **Step 2: ParkModel — 简化几何**

用 `Box`/`Plane` 搭 3 栋厂房 + 光伏阵列平面 + 储能方块；`mode==='carbon'` 时按 `status` 设 emissive 红/橙/绿。

- [ ] **Step 3: Hotspots**

用 `@react-three/drei` 的 `Html` 在 `building.position` 渲染浮标卡片（名称 + metrics）。

- [ ] **Step 4: EnergyFlows**

若干 `Line` 或移动的小球沿路径循环（黄=发电、青=储能、橙=放电）。`showFlows===false` 时不渲染。

- [ ] **Step 5: ParkCanvas**

```tsx
import { Canvas } from '@react-three/fiber'
import { OrbitControls, PerspectiveCamera } from '@react-three/drei'
import { ParkModel } from './ParkModel'
import { Hotspots } from './Hotspots'
import { EnergyFlows } from './EnergyFlows'
import type { ParkSceneProps } from './types'

export function ParkCanvas(props: ParkSceneProps) {
  return (
    <div style={{ width: '100%', height: '100%', minHeight: 320 }}>
      <Canvas shadows>
        <color attach="background" args={['#020b1c']} />
        <ambientLight intensity={0.55} />
        <directionalLight position={[8, 12, 5]} intensity={1.1} />
        <PerspectiveCamera makeDefault position={[14, 10, 14]} fov={40} />
        <ParkModel mode={props.mode} buildings={props.buildings} />
        {props.showFlows ? <EnergyFlows /> : null}
        <Hotspots buildings={props.buildings} />
        <OrbitControls enablePan={false} minDistance={10} maxDistance={28} maxPolarAngle={Math.PI / 2.2} />
      </Canvas>
    </div>
  )
}
```

- [ ] **Step 6: 在 `/overview` 临时路由换成含 `ParkCanvas` 的试验页，手动旋转验证后 Commit**

```bash
git add src/scene
git commit -m "feat: add Three.js park scene with hotspots and flows"
```

---

### Task 9: 完善四页 Mock 数据

**Files:**
- Create: `src/mock/overview.ts`, `energy.ts`, `load.ts`, `carbon.ts`

- [ ] **Step 1: overview.ts** — KPI、信息总览、24h 趋势、排行、buildings、measures、归因环图数据（数字对齐 spec/截图）

- [ ] **Step 2: energy.ts** — 发电统计、月趋势、设备健康、功率曲线、调度策略段、SOH、底部洞察

- [ ] **Step 3: load.ts** — 实时负荷、趋势、分类、构成、异常表、削峰建议、结构对比、底栏策略轴

- [ ] **Step 4: carbon.ts** — 六 KPI、Scope、趋势、区域、归因、措施、路径、交易建议

每文件 `export const xxxMock = { ... } satisfies ...` 或显式类型。`buildings` 数组供 `ParkCanvas` 复用/覆盖。

- [ ] **Step 5: Commit**

```bash
git add src/mock
git commit -m "feat: add page-level mock datasets aligned to dashboard screens"
```

---

### Task 10: 实现园区总览页

**Files:**
- Create: `src/pages/OverviewPage.tsx`
- Modify: `src/app/router.tsx`

- [ ] **Step 1: 页面网格布局**

CSS Grid：`grid-template-columns: 340px 1fr 340px`；上 KPI 行；中央 `ParkCanvas mode="status"`；右下 `AiAssistant`；右上措施列表用 `ExecuteButton`。

- [ ] **Step 2: 绑定 overviewMock 到图表与列表**

- [ ] **Step 3: 手动验收 KPI 数字、异常仓库红色浮标、执行写日志**

- [ ] **Step 4: Commit**

```bash
git add src/pages/OverviewPage.tsx src/app/router.tsx
git commit -m "feat: implement park overview dashboard page"
```

---

### Task 11: 实现能源监测页

**Files:**
- Create: `src/pages/EnergyPage.tsx`
- Modify: `src/app/router.tsx`

- [ ] **Step 1: 左栏发电/趋势/健康/功率曲线；中央 `mode="energy"` + 效率异常浮层（绝对定位 HTML）；右栏调度/收益/SOH；底栏四洞察卡**

- [ ] **Step 2: 优化建议卡绑定 ExecuteButton**

- [ ] **Step 3: 手动验收后 Commit**

```bash
git add src/pages/EnergyPage.tsx src/app/router.tsx
git commit -m "feat: implement energy monitoring dashboard page"
```

---

### Task 12: 实现负荷管理页

**Files:**
- Create: `src/pages/LoadPage.tsx`
- Modify: `src/app/router.tsx`

- [ ] **Step 1: 左栏负荷总览/趋势（markArea 18:00–20:00）/分类/环图/异常表**

- [ ] **Step 2: 右栏削峰表 + 沙盘**

```tsx
const [ac, setAc] = useState(10)
const [st, setSt] = useState(8)
const result = calcSandbox(loadMock.sandboxBase, { acCutPct: ac, storageUpPct: st })
```

滑条变更即时显示 `energyDeltaMwh` / `carbonDeltaT` / `costSaveWan`。

- [ ] **Step 3: 底栏预测曲线 + 策略时间轴；中央 `mode="load"`**

- [ ] **Step 4: Commit**

```bash
git add src/pages/LoadPage.tsx src/app/router.tsx
git commit -m "feat: implement load management dashboard with sandbox"
```

---

### Task 13: 实现碳排管理页

**Files:**
- Create: `src/pages/CarbonPage.tsx`
- Modify: `src/app/router.tsx`

- [ ] **Step 1: 顶六 KPI；左总览/趋势/区域；中央 `mode="carbon"` 热力；右归因+措施；底路径+交易+助手**

- [ ] **Step 2: 手动验收后 Commit**

```bash
git add src/pages/CarbonPage.tsx src/app/router.tsx
git commit -m "feat: implement carbon management dashboard page"
```

---

### Task 14: 占位页打磨、README、总验收

**Files:**
- Modify: `src/pages/PlaceholderPage.tsx`
- Create: `README.md`

- [ ] **Step 1: Placeholder 提供返回总览按钮与统一空态文案**

- [ ] **Step 2: README 写明**

```md
# 智慧零碳园区管理平台（前端原型）

## 启动
npm install
npm run dev

## 测试
npm test

## 页面
/overview /energy /load /carbon /equipment /ai
```

- [ ] **Step 3: 跑测试与生产构建**

```bash
npm test
npm run build
```

Expected: 测试通过；`build` 成功。

- [ ] **Step 4: 对照 spec §9 手工清单勾验**

- [ ] **Step 5: Commit**

```bash
git add README.md src/pages/PlaceholderPage.tsx
git commit -m "docs: add README and polish placeholder pages"
```

---

## Spec Coverage Checklist

| Spec 项 | Task |
|---------|------|
| 四主路由 + 两占位 | 5, 10–13, 14 |
| 深色 token / 玻璃面板 | 2, 6 |
| Mock 对齐关键指标 | 9 |
| ECharts 趋势/环/条 | 7, 10–13 |
| Three.js 中央场景 | 8, 10–13 |
| 执行确认 + actionLog | 4, 6 |
| AI 预设问答 | 3, 6 |
| 负荷沙盘 | 3, 12 |
| 1920 大屏布局 | 10–13 |
| 非目标（无后端） | 全程遵守 |

## Self-Review Notes

- 无 TBD/TODO 占位步骤
- `calcSandbox` / `lookupAiReply` / `appendActionLog` 命名在测试与实现间一致
- UI 以手工验收为主；纯函数走 Vitest，避免为每个面板写脆弱快照测试
