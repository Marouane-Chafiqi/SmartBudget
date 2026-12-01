import { getDb } from '../database/db';
import { Category, TxType } from '../models/types';

export async function all(type?: TxType) {
  const db = await getDb();
  return type
    ? db.getAllAsync<Category>('SELECT * FROM categories WHERE type=? ORDER BY name', [type])
    : db.getAllAsync<Category>('SELECT * FROM categories ORDER BY type, name');
}

export async function get(id: number) {
  const db = await getDb();
  return db.getFirstAsync<Category>('SELECT * FROM categories WHERE id=?', [id]);
}

export async function insert(c: Omit<Category, 'id'>) {
  const db = await getDb();
  await db.runAsync('INSERT INTO categories (name,type,color,icon) VALUES (?,?,?,?)', [c.name, c.type, c.color, c.icon]);
}

export async function countUsed(id: number) {
  const db = await getDb();
  const r = await db.getFirstAsync<{ n: number }>(
    `SELECT (SELECT COUNT(*) FROM transactions WHERE category_id=?) +
            (SELECT COUNT(*) FROM budgets WHERE category_id=?) AS n`, [id, id]);
  return r?.n ?? 0;
}

// Déplace transactions et budgets vers une autre catégorie, puis supprime l'ancienne.
export async function removeAndReassign(id: number, newId: number | null) {
  const db = await getDb();
  if (newId !== null) {
    await db.runAsync('UPDATE transactions SET category_id=? WHERE category_id=?', [newId, id]);
    await db.runAsync('UPDATE budgets SET category_id=? WHERE category_id=?', [newId, id]);
  }
  await db.runAsync('DELETE FROM categories WHERE id=?', [id]);
}
