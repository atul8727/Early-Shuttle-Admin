import { useState } from 'react';
import { ThemeScope } from '@/app/providers/ThemeProvider';
import { PageContainer } from '@/components/common/PageContainer';
import { PageHeader } from '@/components/common/PageHeader';
import { Button } from '@/components/ui/Button';
import { Showcase, SECTIONS } from '@/features/ui-kit/components/Showcase';
import { cn } from '@/lib/utils';

const VIEWS = [
  { id: 'current', label: 'Current theme' },
  { id: 'compare', label: 'Light vs Dark' },
];

/** Reference page: every shared component, in the current theme or in both themes side by side. */
export default function UiKitPage() {
  const [view, setView] = useState('current');

  const jumpTo = (id) =>
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  return (
    <PageContainer>
      <PageHeader
        title="UI Kit"
        description="Every shared component of the Early Shuttle design system. Use this page as the reference when building modules."
      />

      <div className="sticky top-16 z-20 -mx-4 flex flex-col gap-3 border-b border-border bg-background px-4 py-3 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8 xl:flex-row xl:items-center xl:justify-between">
        <div
          role="tablist"
          aria-label="Preview mode"
          className="inline-flex w-fit gap-1 rounded-control border border-border bg-card p-1"
        >
          {VIEWS.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={view === item.id}
              onClick={() => setView(item.id)}
              className={cn(
                'whitespace-nowrap rounded-md border px-3 py-1.5 text-sm font-semibold transition-colors',
                view === item.id
                  ? 'border-primary-edge bg-primary text-primary-foreground'
                  : 'border-transparent text-muted-foreground hover:border-border hover:bg-muted hover:text-foreground',
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
        {view === 'current' && (
          <div className="flex flex-wrap gap-1.5">
            {SECTIONS.map((section) => (
              <Button key={section.id} variant="ghost" size="sm" onClick={() => jumpTo(section.id)}>
                {section.title}
              </Button>
            ))}
          </div>
        )}
      </div>

      {view === 'current' ? (
        <Showcase />
      ) : (
        <div className="grid gap-6 2xl:grid-cols-2">
          {['light', 'dark'].map((theme) => (
            <ThemeScope
              key={theme}
              theme={theme}
              className="space-y-4 rounded-card border border-border p-4 sm:p-5"
            >
              <p className="font-display text-base font-bold">
                {theme === 'light' ? 'Light theme' : 'Dark theme'}
              </p>
              <Showcase idPrefix={`${theme}-`} />
            </ThemeScope>
          ))}
        </div>
      )}
    </PageContainer>
  );
}
