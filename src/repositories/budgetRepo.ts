import { getDb } from '../database/db';
import { Budget } from '../models/types';

export async function forMonth(month: number, year: number) {
  const db = await getDb();
  return db.getAllAsync<Budget & { name: string | null }>(
    `SELECT b.*, c.name FROM budgets b LEFT JOIN categories c ON c.id = b.category_id
     WHERE b.month=? AND b.year=? ORDER BY b.category_id IS NOT NULL, c.name`, [month, year]);
}

export async function upsert(categoryId: number | null, amount: number, month: number, year: number) {
  const db = await getDb();
  await db.runAsync('DELETE FROM budgets WHERE month=? AND year=? AND category_id IS ?', [month, year, categoryId]);
  await db.runAsync('INSERT INTO budgets (category_id,amount,month,year) VALUES (?,?,?,?)', [categoryId, amount, month, year]);
}

export async function remove(id: number) {
  const db = await getDb();
  await db.runAsync('DELETE FROM budgets WHERE id=?', [id]);
}
