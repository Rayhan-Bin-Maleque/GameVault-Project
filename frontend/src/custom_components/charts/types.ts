export type ChartDatum = {
  label: string;
  value: number;
  color?: string;
};

export type ChartValueFormatter = (value: number) => string;

export type BaseChartProps = {
  title: string;
  description?: string;
  data: readonly ChartDatum[];
  emptyMessage?: string;
  height?: number;
  valueFormatter?: ChartValueFormatter;
};

export const CHART_COLORS = [
  "var(--color-primary)",
  "var(--color-warning)",
  "var(--color-cyan)",
  "var(--color-success)",
  "#818cf8",
  "#f472b6",
];

export const CHART_TOOLTIP_STYLE = {
  backgroundColor: "var(--color-field)",
  border: "1px solid var(--color-line)",
  borderRadius: "8px",
  color: "var(--color-foreground)",
  fontSize: "12px",
};

export const CHART_TOOLTIP_TEXT_STYLE = {
  color: "var(--color-foreground)",
};

export function formatChartValue(value: number): string {
  return new Intl.NumberFormat("en-BD").format(value);
}

export function formatChartLabel(
  label: string,
  maxLength = 12,
): string {
  return label.length > maxLength
    ? `${label.slice(0, maxLength - 1)}…`
    : label;
}