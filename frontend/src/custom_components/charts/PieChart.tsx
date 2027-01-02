"use client";

import {
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import ChartContainer from "./ChartContainer";

import {
  CHART_COLORS,
  CHART_TOOLTIP_STYLE,
  CHART_TOOLTIP_TEXT_STYLE,
  formatChartValue,
  type BaseChartProps,
} from "./types";

export default function PieChart({
  title,
  description,
  data,
  emptyMessage,
  height = 280,
  valueFormatter = formatChartValue,
}: BaseChartProps) {
  const validData = data
    .filter(
      (item) =>
        Number.isFinite(item.value) &&
        item.value >= 0,
    )
    .map((item, index) => ({
      ...item,
      color:
        item.color ??
        CHART_COLORS[index % CHART_COLORS.length],
    }));

  const chartData = validData.filter(
    (item) => item.value > 0,
  );

  const total = chartData.reduce(
    (sum, item) => sum + item.value,
    0,
  );

  return (
    <ChartContainer
      title={title}
      description={description}
      data={validData}
      emptyMessage={emptyMessage}
      valueFormatter={valueFormatter}
    >
      {total === 0 ? (
        <p className="rounded-lg border border-line p-3 text-sm text-muted">
          Total: {valueFormatter(0)}.
          No distribution to display.
        </p>
      ) : (
        <div
          className="w-full min-w-0"
          style={{ height }}
        >
          <ResponsiveContainer
            width="100%"
            height="100%"
          >
            <RechartsPieChart accessibilityLayer>
              <Pie
                data={chartData}
                dataKey="value"
                nameKey="label"
                cx="50%"
                cy="50%"
                innerRadius="48%"
                outerRadius="78%"
                paddingAngle={
                  chartData.length > 1 ? 2 : 0
                }
                stroke="none"
                isAnimationActive={false}
              >
                {chartData.map((item, index) => (
                  <Cell
                    key={`${item.label}-${index}`}
                    fill={item.color}
                  />
                ))}
              </Pie>

              <Tooltip
                contentStyle={CHART_TOOLTIP_STYLE}
                labelStyle={CHART_TOOLTIP_TEXT_STYLE}
                itemStyle={CHART_TOOLTIP_TEXT_STYLE}
                formatter={(value) =>
                  valueFormatter(Number(value))
                }
              />
            </RechartsPieChart>
          </ResponsiveContainer>
        </div>
      )}

      <ul className="mt-3 space-y-2 text-sm">
        {validData.map((item, index) => {
          const percentage =
            total > 0
              ? (item.value / total) * 100
              : null;

          return (
            <li
              key={`${item.label}-${index}`}
              className="flex items-center justify-between gap-3"
            >
              <div className="flex min-w-0 items-center gap-2">
                <span
                  aria-hidden="true"
                  className="h-3 w-3 shrink-0 rounded-full"
                  style={{
                    backgroundColor: item.color,
                  }}
                />

                <span className="min-w-0 wrap-anywhere">
                  {item.label}
                </span>
              </div>

              <span className="shrink-0 tabular-nums">
                {valueFormatter(item.value)}
                {percentage !== null &&
                  ` (${percentage.toFixed(1)}%)`}
              </span>
            </li>
          );
        })}
      </ul>
    </ChartContainer>
  );
}