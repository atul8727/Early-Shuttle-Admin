import { AlertTriangle, CheckCircle2, Info, ShieldAlert } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog';
import { cn } from '@/lib/utils';

const TONE_STYLES = {
  primary: {
    iconWrap: 'border-primary/35 bg-primary-soft text-primary-text',
    detailText: 'text-primary-text',
    highlight: 'text-primary-text',
    confirmVariant: 'primary',
    defaultIcon: CheckCircle2,
  },
  destructive: {
    iconWrap: 'border-destructive/30 bg-destructive/10 text-destructive',
    detailText: 'text-destructive',
    highlight: 'text-destructive',
    confirmVariant: 'destructive',
    defaultIcon: ShieldAlert,
  },
  warning: {
    iconWrap: 'border-warning/30 bg-warning/10 text-warning',
    detailText: 'text-warning',
    highlight: 'text-warning',
    confirmVariant: 'accent',
    defaultIcon: AlertTriangle,
  },
  accent: {
    iconWrap: 'border-accent/35 bg-accent-soft text-accent-edge',
    detailText: 'text-accent-edge',
    highlight: 'text-accent-edge',
    confirmVariant: 'accent',
    defaultIcon: Info,
  },
};

/**
 * Centered confirmation pop-alert for status changes and important actions across the app.
 * Supports a custom icon, semantic tone, key/value detail lines, and highlighted title suffix.
 */
export function ConfirmAlertDialog({
  open,
  onOpenChange,
  tone = 'primary',
  icon: IconProp,
  details = [],
  title,
  highlightText,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  loading = false,
  onConfirm,
  children,
}) {
  const styles = TONE_STYLES[tone] ?? TONE_STYLES.primary;
  const Icon = IconProp ?? styles.defaultIcon;
  const visibleDetails = details.filter((item) => item && item.label);

  return (
    <Dialog open={open} onOpenChange={(next) => !loading && onOpenChange(next)}>
      <DialogContent className="max-w-md gap-5 p-6 text-center sm:p-7">
        <div className="flex flex-col items-center gap-3 pt-1">
          <div
            className={cn(
              'flex size-16 items-center justify-center rounded-full border-2',
              styles.iconWrap,
            )}
          >
            <Icon className="size-8 stroke-[2.2]" />
          </div>

          {visibleDetails.length > 0 && (
            <div className={cn('space-y-0.5 text-sm font-semibold', styles.detailText)}>
              {visibleDetails.map((item) => (
                <p key={item.label} className="break-words">
                  <span>{item.label}: </span>
                  <span>{item.value || 'N/A'}</span>
                </p>
              ))}
            </div>
          )}
        </div>

        <DialogHeader className="items-center gap-1.5 pr-0 text-center">
          <DialogTitle className="text-xl font-bold tracking-tight text-foreground">
            {title}
            {highlightText ? (
              <>
                {' '}
                <span className={cn('font-extrabold', styles.highlight)}>{highlightText}</span>
              </>
            ) : null}
          </DialogTitle>
          {description ? (
            <DialogDescription className="text-sm text-muted-foreground">
              {description}
            </DialogDescription>
          ) : null}
        </DialogHeader>

        {children}

        <DialogFooter className="mt-1 flex-row justify-center gap-3 sm:justify-center">
          <Button
            variant="outline"
            className="min-w-28 border-primary-edge/60 text-primary-text hover:bg-primary-soft"
            onClick={() => onOpenChange(false)}
            disabled={loading}
          >
            {cancelLabel}
          </Button>
          <Button
            variant={styles.confirmVariant}
            className="min-w-28 font-bold"
            loading={loading}
            onClick={onConfirm}
          >
            {confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
