import ReactECharts from 'echarts-for-react'
import { axisLine, cyan, darkText } from './theme'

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
