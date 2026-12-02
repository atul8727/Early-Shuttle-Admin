import { ThemeScope } from '@/app/providers/ThemeProvider';
import { Logo } from '@/components/common/Logo';
import { cn } from '@/lib/utils';
import { Sample } from './Section';

const SWATCHES = [
  { name: 'primary', className: 'bg-primary' },
  { name: 'primary-soft', className: 'bg-primary-soft' },
  { name: 'accent', className: 'bg-accent' },
  { name: 'accent-soft', className: 'bg-accent-soft' },
  { name: 'background', className: 'bg-background' },
  { name: 'card', className: 'bg-card' },
  { name: 'muted', className: 'bg-muted' },
  { name: 'border', className: 'bg-border' },
  { name: 'sidebar', className: 'bg-sidebar' },
  { name: 'success', className: 'bg-success' },
  { name: 'warning', className: 'bg-warning' },
  { name: 'destructive', className: 'bg-destructive' },
  { name: 'info', className: 'bg-info' },
];

export function BrandSection() {
  return (
    <>
      <Sample label="Logo (switches artwork with the theme)">
        <div className="grid gap-3 sm:grid-cols-2">
          {['light', 'dark'].map((theme) => (
            <ThemeScope
              key={theme}
              theme={theme}
              className="flex items-center justify-center rounded-card border border-border p-6"
            >
              <Logo size="md" />
            </ThemeScope>
          ))}
        </div>
      </Sample>

      <Sample
        label="Colors (tokens in src/styles/theme.css)"
        className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6"
      >
        {SWATCHES.map((swatch) => (
          <div key={swatch.name} className="space-y-1.5">
            <div className={cn('h-14 rounded-control border border-border', swatch.className)} />
            <p className="text-xs font-medium">{swatch.name}</p>
          </div>
        ))}
      </Sample>

      <Sample label="Typography">
        <div className="space-y-1">
          <p className="font-display text-3xl font-bold tracking-tight">Heading, Montserrat Bold</p>
          <p className="font-display text-xl font-semibold">Subheading, Montserrat Semibold</p>
          <p>Body text uses Public Sans for tables, forms and long reading.</p>
          <p className="text-sm text-muted-foreground">Muted text for descriptions and hints.</p>
        </div>
      </Sample>
    </>
  );
}
