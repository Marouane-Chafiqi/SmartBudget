import * as txRepo from '../repositories/transactionRepo';
import * as catRepo from '../repositories/categoryRepo';
import { checkThresholds } from './budgetService';
import { toCents } from '../utils/money';
import { isValidDate } from '../utils/dates';
import { TxType } from '../models/types';

export interface FormData {
  title: string; amount: string; type: TxType; categoryId: number | null;
  date: string; payment: string; description: string;
}

// Valide les champs, puis enregistre. Lance une Error avec un message lisible si quelque chose ne va pas.
export async function save(f: FormData, id?: number) {
  if (!f.title.trim()) throw new Error('Le libellé est obligatoire.');
  const amount = toCents(f.amount);
  if (amount === null) throw new Error('Le montant doit être un nombre supérieur à 0.');
  if (!isValidDate(f.date)) throw new Error('La date doit être au format AAAA-MM-JJ.');
  if (f.categoryId === null) throw new Error('Choisis une catégorie.');
  const cat = await catRepo.get(f.categoryId);
  if (!cat || cat.type !== f.type) throw new Error('Cette catégorie ne correspond pas au type de transaction.');

  const data = {
    title: f.title.trim(), amount, type: f.type, category_id: f.categoryId,
    date: f.date, payment_method: f.payment, description: f.description.trim() || null,
  };

  let oldAmount = 0;
  if (id) {
    const old = await txRepo.get(id);
    if (old && old.type === 'EXPENSE') oldAmount = old.amount;
    await txRepo.update(id, data);
  } else {
    await txRepo.insert(data);
  }
  if (f.type === 'EXPENSE' && amount > oldAmount) {
    await checkThresholds(f.categoryId, f.date, amount - oldAmount);
  }
}
