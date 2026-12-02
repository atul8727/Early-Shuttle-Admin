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