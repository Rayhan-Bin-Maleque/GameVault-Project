# GameVault Shared Chart Components

## Overview

Reusable Recharts-based components for GameVault
staff and customer dashboards.

Implemented under GVFT-65 to support shared dashboard
development, including GVFT-60.

## Dependencies

- recharts: 3.11.3
- react-is: 19.3.1
- react: 19.3.1
- react-dom: 19.3.1

## Components

| Component | Purpose |
|---|---|
| BarChart.tsx | Category-based comparisons |
| PieChart.tsx | Distribution and percentages |
| LineChart.tsx | Ordered historical data |
| ChartContainer.tsx | Common layout and data presentation |
| types.ts | Shared types, formatting and theme constants |

## Data Contract

```typescript
type ChartDatum = {
  label: string;
  value: number;
  color?: string;
};
```

All chart components accept:

| Property | Type | Required |
|---|---|---|
| title | string | Yes |
| description | string | No |
| data | readonly ChartDatum[] | Yes |
| emptyMessage | string | No |
| height | number | No |
| valueFormatter | (value: number) => string | No |

Default chart height: 280px.

## Bar Chart Usage

```tsx
import BarChart from "@/custom_components/charts/BarChart";

<BarChart
  title="Games by category"
  description="Game distribution by category."
  data={categoryData}
  emptyMessage="No games available."
/>
```

## Pie Chart Usage

```tsx
import PieChart from "@/custom_components/charts/PieChart";

<PieChart
  title="Listing visibility"
  description="Published and hidden game listings."
  data={visibilityData}
  emptyMessage="No listings available."
/>
```

## Line Chart Usage

```tsx
import LineChart from "@/custom_components/charts/LineChart";

<LineChart
  title="Purchase history"
  description="Purchases over time."
  data={purchaseHistory}
  emptyMessage="No purchase history available."
/>
```

The example data variables represent caller-provided
datasets, not built-in or hardcoded production data.

## Data Handling

- Components receive data through props.
- Components do not fetch API data directly.
- Non-finite numeric values are excluded.
- Pie charts exclude negative values.
- Empty datasets and datasets with no valid numeric values
  display an empty-state message.
- Valid all-zero datasets represent recorded zero activity,
  not unavailable data.
- All-zero bar and line datasets retain chart rendering.
- Zero-total pie datasets display an explicit zero total
  without sectors or undefined percentages.
- Valid zero-value labels remain available in textual data.
- Line chart data must be supplied in chronological order.
- Full labels remain available in the data list.
- Long axis labels are shortened for presentation.

## Theme and Accessibility

- Uses existing GameVault CSS design tokens.
- Supports light and dark theme styling.
- Uses responsive chart containers.
- Enables the Recharts accessibility layer.
- Provides an expandable textual data list.
- Pie charts provide numeric values and percentages.
- Chart animations are disabled.

Browser-level responsiveness, keyboard navigation,
screen-reader behavior and theme contrast require
additional verification.

## Integration Rules

- Use authorized API responses only.
- Preserve role and resource authorization.
- Do not fabricate sales or historical statistics.
- Keep loading, error and retry handling in the page.
- Use existing useLoad and LoadState patterns.
- Do not introduce unapproved API contracts.
- Financial values must follow the approved BDT contract.
- Use the approved shared currency formatter when available.
- Do not calculate authoritative revenue inside chart components.

## Planned Staff Dashboard Integration

The staff dashboard adapter is being developed
separately under GVFT-65.

It converts existing staff chart data from
{ label: string; count: number }
to the shared chart data contract
{ label: string; value: number }.

The adapter and staff dashboard pages are not
included in the shared component release.

## Verification

Local static verification completed:

- ESLint execution
- Next.js route type generation
- TypeScript type checking
- Next.js production build
- Generation of 28/28 pages
- Git whitespace checks

Known warning:

ESLint 10.17.0 exceeds the declared peer dependency
ranges of existing ESLint plugins. Lint execution
passes, but peer compatibility remains unresolved.

Pending:

- Browser rendering and responsive verification
- Keyboard and screen-reader verification
- Theme contrast verification
- Independent code review
- Integrated verification on develop
- Formal prerequisite release

Local implementation is not equivalent to final
project acceptance or prerequisite release.