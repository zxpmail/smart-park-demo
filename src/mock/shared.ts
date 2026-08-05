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
