import ReactECharts from 'echarts-for-react'
import { blue, cyan, darkText, green, warn } from './theme'

type Item = { name: string; value: number; color?: string }

const palette = [cyan, blue, green, warn]

export function DonutChart({
  data,
  centerLabel,
  height = 160,
}: {
  data: Item[]
  centerLabel?: string
  height?: number
}) {
  const option = {
    backgroundColor: 'transparent',
    tooltip: { trigger: 'item' },
    legend: {
      orient: 'vertical',
      right: 0,
      top: 'center',
      textStyle: { color: darkText },
    },
    graphic: centerLabel
      ? [
          {
            type: 'text',
            left: 'center',
            top: 'middle',
            style: {
              text: centerLabel,
              textAlign: 'center',
              fill: darkText,
              fontSize: 14,
            },
          },
        ]
      : undefined,
    series: [
      {
        type: 'pie',
        radius: ['55%', '75%'],
        center: ['45%', '50%'],
        data: data.map((d, i) => ({
          name: d.name,
          value: d.value,
          itemStyle: { color: d.color ?? palette[i % palette.length] },
        })),
        label: { color: darkText },
        labelLine: { lineStyle: { color: darkText } },
      },
    ],
  }

  return <ReactECharts option={option} style={{ height, width: '100%' }} opts={{ renderer: 'canvas' }} />
}
