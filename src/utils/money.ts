// Les montants sont stockés en centimes (entiers) pour éviter les erreurs d'arrondi.
let currency = 'MAD';
export const setCurrency = (c: string) => { currency = c || 'MAD'; };
export const getCurrency = () => currency;

export function toCents(text: string): number | null {
  const v = parseFloat(text.replace(',', '.'));
  return isFinite(v) && v > 0 ? Math.round(v * 100) : null;
}

export const fmt = (cents: number) =>
  `${(cents / 100).toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${currency}`;
