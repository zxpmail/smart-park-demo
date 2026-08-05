import ReactECharts from 'echarts-for-react'
import { axisLine, blue, cyan, darkText, green } from './theme'

type Series = { name: string; data: number[]; color?: string }

const palette = [cyan, blue, green]

export function BarChart({
  categories,
  series,
  height = 160,
}: {
  categories: string[]
  series: Series[]
  height?: number
}) {
  const option = {
    backgroundColor: 'transparent',
    grid: { left: 36, right: 12, top: 28, bottom: 24 },
    tooltip: { trigger: 'axis' },
    legend: { textStyle: { color: darkText }, top: 0 },
    xAxis: {
      type: 'category',
      data: categories,
      axisLabel: { color: darkText },
      axisLine: { lineStyle: { color: axisLine } },
    },
    yAxis: {
      type: 'value',
      splitLine: { lineStyle: { color: axisLine } },
      axisLabel: { color: darkText },
    },
    series: series.map((s, i) => ({
      type: 'bar',
      name: s.name,
      data: s.data,
      itemStyle: { color: s.color ?? palette[i % palette.length] },
      barMaxWidth: 24,
    })),
  }

  return <ReactECharts option={option} style={{ height, width: '100%' }} opts={{ renderer: 'canvas' }} />
}
