import type { ReactNode } from "react";

import {
  formatChartValue,
  type ChartDatum,
  type ChartValueFormatter,
} from "./types";

type ChartContainerProps = {
  title: string;
  description?: string;
  data: readonly ChartDatum[];
  emptyMessage?: string;
  valueFormatter?: ChartValueFormatter;
  children: ReactNode;
};

export default function ChartContainer({
  title,
  description,
  data,
  emptyMessage = "No data available.",
  valueFormatter = formatChartValue,
  children,
}: ChartContainerProps) {
  const validData = data.filter(
    (item) => Number.isFinite(item.value),
  );

  const hasData = validData.length > 0;

  const isAllZero =
    hasData &&
    validData.every((item) => item.value === 0);

  return (
    <section className="card min-w-0">
      <h2 className="text-xl font-semibold">
        {title}
      </h2>

      {description && (
        <p className="mt-1 text-sm text-muted">
          {description}
        </p>
      )}

      {!hasData ? (
        <p className="mt-5 rounded-lg border border-line p-3 text-sm text-muted">
          {emptyMessage}
        </p>
      ) : (
        <div className="mt-5 min-w-0">
          {isAllZero && (
            <p className="mb-3 text-sm text-muted">
              All recorded values are zero.
            </p>
          )}
          {children}
        </div>
      )}

      {validData.length > 0 && (
        <details className="mt-4 text-sm">
          <summary className="cursor-pointer text-muted">
            View chart data
          </summary>

          <ul className="mt-3 space-y-2">
            {validData.map((item, index) => (
              <li
                key={`${item.label}-${index}`}
                className="flex justify-between gap-3"
              >
                <span className="min-w-0 wrap-anywhere text-muted">
                  {item.label}
                </span>

                <span className="shrink-0 font-semibold tabular-nums">
                  {valueFormatter(item.value)}
                </span>
              </li>
            ))}
          </ul>
        </details>
      )}
    </section>
  );
}