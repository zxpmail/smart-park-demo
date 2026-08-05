import ReactECharts from 'echarts-for-react'
import { axisLine, cyan, darkText } from './theme'

type Item = { name: string; value: number }

export function HBarChart({
  items,
  unit,
  height = 160,
}: {
  items: Item[]
  unit?: string
  height?: number
}) {
  const sorted = [...items].sort((a, b) => a.value - b.value)
  const names = sorted.map((item) => item.name)
  const values = sorted.map((item) => item.value)

  const option = {
    backgroundColor: 'transparent',
    grid: { left: 80, right: unit ? 48 : 24, top: 8, bottom: 8 },
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      valueFormatter: (value: number) => (unit ? `${value} ${unit}` : String(value)),
    },
    xAxis: {
      type: 'value',
      splitLine: { lineStyle: { color: axisLine } },
      axisLabel: { color: darkText },
    },
    yAxis: {
      type: 'category',
      data: names,
      axisLabel: { color: darkText },
      axisLine: { lineStyle: { color: axisLine } },
    },
    series: [
      {
        type: 'bar',
        data: values,
        itemStyle: { color: cyan },
        barMaxWidth: 16,
        label: {
          show: true,
          position: 'right',
          color: darkText,
          formatter: unit ? `{c} ${unit}` : '{c}',
        },
      },
    ],
  }

  return <ReactECharts option={option} style={{ height, width: '100%' }} opts={{ renderer: 'canvas' }} />
}
