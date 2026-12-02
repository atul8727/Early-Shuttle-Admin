import { Spinner } from './Spinner';
import { cn } from '@/lib/utils';

export function LoadingState({ label = 'Loading', fullScreen = false, className }) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center gap-3 text-sm text-muted-foreground',
        fullScreen ? 'min-h-screen' : 'py-12',
        className,
      )}
    >
      <Spinner className="size-6 text-primary-text" label={label} />
      <span aria-hidden="true">{label}</span>
    </div>
  );
}
