/** Display formatting in one place. Indian digit grouping (1,14,042) to match the business. */
const LOCALE = 'en-IN';
const CURRENCY = 'INR'; // change here if amounts are in another currency

const numberFormat = new Intl.NumberFormat(LOCALE);
const currencyFormat = new Intl.NumberFormat(LOCALE, {
  style: 'currency',
  currency: CURRENCY,
  maximumFractionDigits: 0,
});

export const formatNumber = (value) => numberFormat.format(Number(value) || 0);
export const formatCurrency = (value) => currencyFormat.format(Number(value) || 0);

/** Share of `part` in `total` as text, e.g. "85.8%". Returns "0%" when total is 0. */
export function formatPercent(part, total) {
  if (!total) return '0%';
  const pct = (Number(part) / Number(total)) * 100;
  return `${pct >= 10 || Number.isInteger(pct) ? pct.toFixed(pct % 1 === 0 ? 0 : 1) : pct.toFixed(1)}%`;
}

/** Auto-prepends +91 when a 10-digit Indian mobile number is entered or pasted. */
export function formatIndianPhoneInput(rawValue) {
  const cleaned = String(rawValue ?? '').replace(/[^\d+]/g, '');
  if (!cleaned) return '';
  if (cleaned.startsWith('+')) {
    const digits = cleaned.slice(1).replace(/\D/g, '');
    return `+${digits.slice(0, 12)}`;
  }
  const digits = cleaned.replace(/\D/g, '');
  if (digits.length === 10 && !digits.startsWith('0')) {
    return `+91${digits}`;
  }
  if (digits.length === 12 && digits.startsWith('91')) {
    return `+${digits}`;
  }
  return digits.slice(0, 11);
}

/** Triggers a browser file download for a Blob response. */
export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}