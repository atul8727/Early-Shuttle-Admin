import { Check, Copy } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { Tooltip } from '@/components/ui/Tooltip';
import { cn } from '@/lib/utils';

/**
 * Displays a truncated identifier/value with a one-click copy button and visual feedback.
 */
export function CopyableText({
  value,
  maxLength = 7,
  label = 'ID',
  toastMessage,
  className,
}) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  if (!value) {
    return <span className={cn('text-muted-foreground', className)}>N/A</span>;
  }

  const text = String(value);
  const display = text.length > maxLength ? `${text.slice(0, maxLength)}...` : text;

  const handleCopy = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const area = document.createElement('textarea');
        area.value = text;
        area.setAttribute('readonly', '');
        area.style.position = 'fixed';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.select();
        document.execCommand('copy');
        document.body.removeChild(area);
      }
      setCopied(true);
      clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setCopied(false), 1500);
      toast.success(toastMessage ?? `${label} copied to clipboard.`);
    } catch {
      toast.error(`Could not copy ${label.toLowerCase()}.`);
    }
  };

  return (
    <div className={cn('inline-flex items-center gap-1.5', className)}>
      <Tooltip content={text}>
        <span className="font-mono text-xs font-semibold text-foreground">{display}</span>
      </Tooltip>
      <Tooltip content={copied ? 'Copied!' : `Copy ${label}`}>
        <button
          type="button"
          onClick={handleCopy}
          aria-label={`Copy ${label} ${text}`}
          className={cn(
            'inline-flex size-7 items-center justify-center rounded-md border border-transparent text-muted-foreground transition-colors hover:border-border hover:bg-muted hover:text-foreground',
            copied && 'border-primary/30 bg-primary-soft text-primary-text',
          )}
        >
          {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
        </button>
      </Tooltip>
    </div>
  );
}
