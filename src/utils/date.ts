/**
 * 날짜를 YYYY-MM-DD 형식 문자열로 반환한다.
 * ISO 날짜 문자열을 받으며, 없으면 오늘 날짜(로컬 시간) 사용.
 */
export function formatDate(iso?: string): string {
  const d = iso ? new Date(iso) : new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

/**
 * 오늘 날짜를 YYYY-MM-DD 형식으로 반환한다.
 */
export function today(): string {
  return formatDate();
}
