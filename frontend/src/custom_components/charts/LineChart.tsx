"use client";

import {
  LineChart as RechartsLineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import ChartContainer from "./ChartContainer";

import {
  CHART_COLORS,
  CHART_TOOLTIP_STYLE,
  CHART_TOOLTIP_TEXT_STYLE,
  formatChartValue,
  formatChartLabel,
  type BaseChartProps,
} from "./types";

export default function LineChart({
  title,
  description,
  data,
  emptyMessage,
  height = 280,
  valueFormatter = formatChartValue,
}: BaseChartProps) {
  const chartData = data.filter(
    (item) => Number.isFinite(item.value),
  );

  return (
    <ChartContainer
      title={title}
      description={description}
      data={chartData}
      emptyMessage={emptyMessage}
      valueFormatter={valueFormatter}
      allowAllZero
    >
      <div
        className="w-full min-w-0"
        style={{ height }}
      >
        <ResponsiveContainer
          width="100%"
          height="100%"
        >
          <RechartsLineChart
            data={chartData}
            margin={{
              top: 10,
              right: 15,
              bottom: 10,
              left: 0,
            }}
            accessibilityLayer
          >
            <CartesianGrid
              stroke="var(--color-line)"
              strokeDasharray="3 3"
              vertical={false}
            />

            <XAxis
              dataKey="label"
              tick={{
                fontSize: 11,
                fill: "var(--color-muted)",
              }}
              tickFormatter={(label) =>
                formatChartLabel(String(label))
              }
              minTickGap={12}
              tickLine={false}
              axisLine={false}
            />

            <YAxis
              tick={{
                fontSize: 11,
                fill: "var(--color-muted)",
              }}
              tickFormatter={valueFormatter}
              tickLine={false}
              axisLine={false}
              width={65}
            />

            <Tooltip
              contentStyle={CHART_TOOLTIP_STYLE}
              labelStyle={CHART_TOOLTIP_TEXT_STYLE}
              itemStyle={CHART_TOOLTIP_TEXT_STYLE}
              formatter={(value) =>
                valueFormatter(Number(value))
              }
            />

            <Line
              type="linear"
              dataKey="value"
              name="Value"
              stroke={CHART_COLORS[0]}
              strokeWidth={2.5}
              dot={{ r: 3 }}
              activeDot={{ r: 5 }}
              isAnimationActive={false}
            />
          </RechartsLineChart>
        </ResponsiveContainer>
      </div>
    </ChartContainer>
  );
}