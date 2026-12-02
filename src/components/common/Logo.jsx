import { useResolvedTheme } from '@/app/providers/ThemeProvider';
import { cn } from '@/lib/utils';

const FULL_HEIGHT = { sm: 'h-9', md: 'h-11', lg: 'h-16' };
const MARK_HEIGHT = { sm: 'h-8', md: 'h-10', lg: 'h-14' };

/**
 * The real Early Shuttle logo.
 * - `/brand/logo.png` has black lettering, used on light surfaces
 * - `/brand/logo-on-dark.png` is the same artwork with white lettering, used on dark surfaces
 * Set `onDark` for surfaces that are always dark (the sidebar). Otherwise the current theme decides.
 * `showWordmark={false}` shows only the bus mascot (collapsed sidebar).
 *
 * The image sits inside a wrapper so a flex/grid parent can never stretch it out of proportion.
 */
export function Logo({ onDark = false, showWordmark = true, size = 'md', className }) {
  const theme = useResolvedTheme();
  const useLightArt = onDark || theme === 'dark';
  const src = !showWordmark
    ? '/brand/logo-mark.png'
    : useLightArt
      ? '/brand/logo-on-dark.png'
      : '/brand/logo.png';
  const height = showWordmark ? FULL_HEIGHT[size] : MARK_HEIGHT[size];

  return (
    <span className={cn('inline-flex', className)}>
      <img
        src={src}
        alt="Early Shuttle"
        className={cn('w-auto max-w-none object-contain', height)}
      />
    </span>
  );
}
