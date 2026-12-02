import { Card } from '@/components/ui/Card';

/** Titled block used by the UI Kit page. */
export function Section({ id, title, description, children }) {
  return (
    <section id={id} className="scroll-mt-44 space-y-3">
      <div>
        <h2 className="font-display text-lg font-semibold">{title}</h2>
        {description && <p className="text-sm text-muted-foreground">{description}</p>}
      </div>
      <Card className="space-y-6 p-5">{children}</Card>
    </section>
  );
}

/** Small caption above a group of examples. */
export function Sample({ label, children, className = '' }) {
  return (
    <div className="space-y-2.5">
      {label && <p className="text-xs font-semibold text-muted-foreground">{label}</p>}
      <div className={className}>{children}</div>
    </div>
  );
}
