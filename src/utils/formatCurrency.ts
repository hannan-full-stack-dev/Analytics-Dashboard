const numberFormat = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });

/** Formats an amount in Bangladeshi taka, e.g. ৳1,250 */
export function formatTaka(amount: number): string {
  const sign = amount < 0 ? '-' : '';
  return `${sign}\u09F3${numberFormat.format(Math.abs(amount))}`;
}
