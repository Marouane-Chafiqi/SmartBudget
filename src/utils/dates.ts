const p = (n: number) => String(n).padStart(2, '0');
export const toIso = (d: Date) => `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
export const today = () => toIso(new Date());
export const isValidDate = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(new Date(s).getTime());

export type Period = 'day' | 'week' | 'month' | 'year';

export function rangeOf(period: Period) {
  const now = new Date();
  let a = new Date(now), b = new Date(now);
  if (period === 'week') {
    a.setDate(now.getDate() - ((now.getDay() + 6) % 7)); // lundi
    b = new Date(a); b.setDate(a.getDate() + 6);
  } else if (period === 'month') {
    a = new Date(now.getFullYear(), now.getMonth(), 1);
    b = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  } else if (period === 'year') {
    a = new Date(now.getFullYear(), 0, 1);
    b = new Date(now.getFullYear(), 11, 31);
  }
  return { from: toIso(a), to: toIso(b) };
}

export const daysBetween = (from: string, to: string) =>
  Math.round((new Date(to).getTime() - new Date(from).getTime()) / 86400000) + 1;
