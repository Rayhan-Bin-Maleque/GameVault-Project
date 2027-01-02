"use client";

import {
  BarChart as RechartsBarChart,
  Bar,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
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

export default function BarChart({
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
    >
      <div
        className="w-full min-w-0"
        style={{ height }}
      >
        <ResponsiveContainer
          width="100%"
          height="100%"
        >
          <RechartsBarChart
            data={chartData}
            margin={{
              top: 10,
              right: 10,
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
              cursor={{
                fill: "var(--color-line)",
                opacity: 0.25,
              }}
            />

            <Bar
              dataKey="value"
              name="Value"
              radius={[5, 5, 0, 0]}
              maxBarSize={48}
              isAnimationActive={false}
            >
              {chartData.map((item, index) => (
                <Cell
                  key={`${item.label}-${index}`}
                  fill={
                    item.color ??
                    CHART_COLORS[
                      index % CHART_COLORS.length
                    ]
                  }
                />
              ))}
            </Bar>
          </RechartsBarChart>
        </ResponsiveContainer>
      </div>
    </ChartContainer>
  );
}