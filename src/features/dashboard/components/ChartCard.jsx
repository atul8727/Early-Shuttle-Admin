import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';

/** Titled card that hosts any chart. Swap the children for Recharts later without touching the frame. */
export function ChartCard({ title, description, action, children, className }) {
  return (
    <Card className={className}>
      <CardHeader className="flex-row items-start justify-between gap-3">
        <div className="space-y-1">
          <CardTitle>{title}</CardTitle>
          {description && <CardDescription>{description}</CardDescription>}
        </div>
        {action}
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

/** Minimal dependency-free bar chart for the demo. data: [{ label, value }] */
export function SimpleBarChart({ data, height = 180 }) {
  const max = Math.max(...data.map((d) => d.value), 1);
  return (
    <div
      className="flex items-end gap-3"
      style={{ height }}
      role="img"
      aria-label="Bar chart of sample values"
    >
      {data.map((d) => (
        <div key={d.label} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
          <div
            className={`w-full rounded-t-md border ${d.value === max ? 'border-accent-edge bg-accent' : 'border-primary-edge bg-primary'}`}
            style={{ height: `${(d.value / max) * 100}%` }}
            title={`${d.label}: ${d.value}`}
          />
          <span className="text-xs text-muted-foreground">{d.label}</span>
        </div>
      ))}
    </div>
  );
}
