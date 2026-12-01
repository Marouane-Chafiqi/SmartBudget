import * as Notifications from 'expo-notifications';
import * as budgets from '../repositories/budgetRepo';
import * as txRepo from '../repositories/transactionRepo';
import { fmt } from '../utils/money';

Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowAlert: true, shouldPlaySound: false, shouldSetBadge: false }),
});

export const askNotificationPermission = () => Notifications.requestPermissionsAsync();

const notify = (title: string, body: string) =>
  Notifications.scheduleNotificationAsync({ content: { title, body }, trigger: null });

export function monthRange(month: number, year: number) {
  const p = (n: number) => String(n).padStart(2, '0');
  const last = new Date(year, month, 0).getDate();
  return { from: `${year}-${p(month)}-01`, to: `${year}-${p(month)}-${p(last)}` };
}

// Appelé après une dépense : prévient si on vient de passer 80 % ou 100 % d'un budget.
export async function checkThresholds(categoryId: number, date: string, added: number) {
  const year = Number(date.slice(0, 4));
  const month = Number(date.slice(5, 7));
  const { from, to } = monthRange(month, year);
  const list = await budgets.forMonth(month, year);
  for (const b of list) {
    if (b.category_id !== null && b.category_id !== categoryId) continue;
    const after = await txRepo.spent(b.category_id, from, to);
    const before = after - added;
    const label = b.name ?? 'global';
    if (before < b.amount && after >= b.amount) {
      await notify('Budget dépassé', `Le budget ${label} est atteint (${fmt(after)} / ${fmt(b.amount)}).`);
    } else if (before < b.amount * 0.8 && after >= b.amount * 0.8) {
      await notify('Budget bientôt atteint', `Tu as utilisé 80 % du budget ${label}.`);
    }
  }
}
