/**
 * Return a date string in YYYY-MM-DD format.
 * Accepts an optional ISO date string; defaults to today (local time).
 */
export function formatDate(iso?: string): string {
  const d = iso ? new Date(iso) : new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

/**
 * Return today's date as YYYY-MM-DD (local time).
 */
export function today(): string {
  return formatDate();
}
