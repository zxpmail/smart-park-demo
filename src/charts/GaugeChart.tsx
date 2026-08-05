import ReactECharts from 'echarts-for-react'
import { axisLine, cyan, darkText } from './theme'

export function GaugeChart({
  value,
  name,
  height = 160,
}: {
  value: number
  name: string
  height?: number
}) {
  const option = {
    backgroundColor: 'transparent',
    series: [
      {
        type: 'gauge',
        min: 0,
        max: 100,
        progress: { show: true, width: 12, itemStyle: { color: cyan } },
        axisLine: { lineStyle: { width: 12, color: [[1, axisLine]] } },
        axisTick: { show: false },
        splitLine: { show: false },
        axisLabel: { color: darkText, distance: 20 },
        pointer: { itemStyle: { color: cyan } },
        detail: {
          valueAnimation: true,
          formatter: '{value}%',
          color: darkText,
          fontSize: 20,
        },
        title: { show: true, offsetCenter: [0, '70%'], color: darkText, fontSize: 12 },
        data: [{ value, name }],
      },
    ],
  }

  return <ReactECharts option={option} style={{ height, width: '100%' }} opts={{ renderer: 'canvas' }} />
}
