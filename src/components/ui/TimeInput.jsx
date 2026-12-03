import { Clock } from 'lucide-react';
import { useRef, useState } from 'react';
import { inputBase } from '@/components/ui/Input';
import { cn } from '@/lib/utils';

function parseTimeValue(value) {
  if (!value) return { hh: '', mm: '' };
  const [rawH = '', rawM = ''] = String(value).trim().split(':');
  const hh = rawH.replace(/\D/g, '').slice(0, 2);
  const mm = rawM.replace(/\D/g, '').slice(0, 2);
  return { hh, mm };
}

function clampSegment(raw, max) {
  const digits = raw.replace(/\D/g, '').slice(0, 2);
  if (!digits) return '';
  const num = Number(digits);
  if (digits.length === 2) {
    return String(Math.min(num, max)).padStart(2, '0');
  }
  return digits;
}

/**
 * 24-hour `HH : MM` time input with explicit `HH : MM` placeholders and optional native clock picker.
 * Accepts/emits `HH:MM` strings (or `''` when cleared).
 */
export function TimeInput({
  id,
  value = '',
  onChange,
  onBlur,
  disabled = false,
  className,
  containerClassName,
  iconClassName,
  title,
  'aria-label': ariaLabel,
  'aria-invalid': ariaInvalid,
  'aria-describedby': ariaDescribedBy,
}) {
  const hourRef = useRef(null);
  const minuteRef = useRef(null);
  const pickerRef = useRef(null);
  const [draft, setDraft] = useState(null);

  const parsed = parseTimeValue(value);
  const activeDraft = draft && draft.baseValue === value ? draft : null;
  const hh = activeDraft ? activeDraft.hh : parsed.hh;
  const mm = activeDraft ? activeDraft.mm : parsed.mm;

  const commitIfReady = (nextHh, nextMm) => {
    if (!nextHh && !nextMm) {
      setDraft(null);
      onChange?.('');
      return;
    }
    if (nextHh.length === 2 && nextMm.length === 2) {
      const h = clampSegment(nextHh, 23);
      const m = clampSegment(nextMm, 59);
      setDraft(null);
      onChange?.(`${h}:${m}`);
      return;
    }
    setDraft({ hh: nextHh, mm: nextMm, baseValue: value });
  };

  const handleHourChange = (event) => {
    const raw = event.target.value.replace(/\D/g, '').slice(0, 2);
    if (!raw) {
      commitIfReady('', mm);
      return;
    }
    let nextHh = raw;
    if (raw.length === 1 && Number(raw) > 2) {
      nextHh = `0${raw}`;
    } else if (raw.length === 2) {
      nextHh = clampSegment(raw, 23);
    }

    commitIfReady(nextHh, mm);
    if (nextHh.length === 2) {
      minuteRef.current?.focus();
      minuteRef.current?.select();
    }
  };

  const handleMinuteChange = (event) => {
    const raw = event.target.value.replace(/\D/g, '').slice(0, 2);
    if (!raw) {
      commitIfReady(hh, '');
      return;
    }
    let nextMm = raw;
    if (raw.length === 1 && Number(raw) > 5) {
      nextMm = `0${raw}`;
    } else if (raw.length === 2) {
      nextMm = clampSegment(raw, 59);
    }

    const paddedHh = nextMm.length === 2 && hh.length === 1 ? hh.padStart(2, '0') : hh;
    commitIfReady(paddedHh, nextMm);
  };

  const handleHourKeyDown = (event) => {
    if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault();
      const current = hh ? Number(hh) : 0;
      const delta = event.key === 'ArrowUp' ? 1 : -1;
      const next = String((current + delta + 24) % 24).padStart(2, '0');
      commitIfReady(next, mm || '00');
    } else if (event.key === ':' || event.key === 'ArrowRight') {
      if (event.key === ':' || event.currentTarget.selectionStart === hh.length) {
        event.preventDefault();
        minuteRef.current?.focus();
        minuteRef.current?.select();
      }
    }
  };

  const handleMinuteKeyDown = (event) => {
    if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault();
      const current = mm ? Number(mm) : 0;
      const delta = event.key === 'ArrowUp' ? 1 : -1;
      const next = String((current + delta + 60) % 60).padStart(2, '0');
      commitIfReady(hh ? hh.padStart(2, '0') : '00', next);
    } else if (
      (event.key === 'Backspace' && !mm) ||
      (event.key === 'ArrowLeft' && event.currentTarget.selectionStart === 0)
    ) {
      event.preventDefault();
      hourRef.current?.focus();
      hourRef.current?.select();
    }
  };

  const handleContainerBlur = (event) => {
    if (event.currentTarget.contains(event.relatedTarget)) return;
    if (hh || mm) {
      const finalHh = clampSegment((hh || '00').padStart(2, '0'), 23);
      const finalMm = clampSegment((mm || '00').padStart(2, '0'), 59);
      setDraft(null);
      if (`${finalHh}:${finalMm}` !== `${parsed.hh}:${parsed.mm}`) {
        onChange?.(`${finalHh}:${finalMm}`);
      }
    } else {
      setDraft(null);
    }
    onBlur?.();
  };

  const openNativePicker = () => {
    if (disabled || !pickerRef.current) return;
    if (typeof pickerRef.current.showPicker === 'function') {
      pickerRef.current.showPicker();
    } else {
      pickerRef.current.focus();
      pickerRef.current.click();
    }
  };

  const nativeValue = hh.length === 2 && mm.length === 2 ? `${hh}:${mm}` : '';

  return (
    <div
      title={title}
      onBlur={handleContainerBlur}
      className={cn(
        inputBase,
        'relative flex items-center justify-between gap-1.5 px-3',
        ariaInvalid && 'border-destructive focus-within:outline-destructive/30',
        disabled && 'cursor-not-allowed opacity-60',
        containerClassName,
        className,
      )}
    >
      <div className="flex items-center gap-1">
        <input
          id={id}
          ref={hourRef}
          type="text"
          inputMode="numeric"
          maxLength={2}
          disabled={disabled}
          value={hh}
          placeholder="HH"
          aria-label={ariaLabel ? `${ariaLabel} hours` : 'Hours'}
          aria-invalid={ariaInvalid}
          aria-describedby={ariaDescribedBy}
          onChange={handleHourChange}
          onKeyDown={handleHourKeyDown}
          onFocus={(event) => event.target.select()}
          className="w-7 bg-transparent text-center text-sm font-medium text-foreground placeholder:font-normal placeholder:text-muted-foreground focus:outline-none"
        />
        <span className="select-none text-sm font-medium text-muted-foreground" aria-hidden="true">
          :
        </span>
        <input
          ref={minuteRef}
          type="text"
          inputMode="numeric"
          maxLength={2}
          disabled={disabled}
          value={mm}
          placeholder="MM"
          aria-label={ariaLabel ? `${ariaLabel} minutes` : 'Minutes'}
          aria-invalid={ariaInvalid}
          onChange={handleMinuteChange}
          onKeyDown={handleMinuteKeyDown}
          onFocus={(event) => event.target.select()}
          className="w-7 bg-transparent text-center text-sm font-medium text-foreground placeholder:font-normal placeholder:text-muted-foreground focus:outline-none"
        />
      </div>

      <button
        type="button"
        disabled={disabled}
        onClick={openNativePicker}
        aria-label={ariaLabel ? `Pick ${ariaLabel}` : 'Open time picker'}
        tabIndex={-1}
        className={cn(
          'flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-primary-soft hover:text-primary-text',
          iconClassName,
        )}
      >
        <Clock className="size-4" />
      </button>

      <input
        ref={pickerRef}
        type="time"
        tabIndex={-1}
        aria-hidden="true"
        disabled={disabled}
        value={nativeValue}
        onChange={(event) => {
          setDraft(null);
          onChange?.(event.target.value || '');
        }}
        className="pointer-events-none absolute right-2 top-1/2 size-0 opacity-0"
      />
    </div>
  );
}
