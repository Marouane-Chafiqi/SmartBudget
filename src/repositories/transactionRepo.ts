import { getDb } from '../database/db';
import { Transaction, TxType } from '../models/types';

export interface Filters {
  type?: TxType; categoryId?: number; payment?: string; search?: string;
  from?: string; to?: string; sort?: 'date' | 'amount';
}

const SELECT = `SELECT t.*, c.name AS category_name, c.color, c.icon
                FROM transactions t JOIN categories c ON c.id = t.category_id`;

export async function list(f: Filters = {}, limit?: number) {
  const db = await getDb();
  const where: string[] = [];
  const args: any[] = [];
  if (f.type) { where.push('t.type = ?'); args.push(f.type); }
  if (f.categoryId) { where.push('t.category_id = ?'); args.push(f.categoryId); }
  if (f.payment) { where.push('t.payment_method = ?'); args.push(f.payment); }
  if (f.from) { where.push('t.date >= ?'); args.push(f.from); }
  if (f.to) { where.push('t.date <= ?'); args.push(f.to); }
  if (f.search) { where.push('(t.title LIKE ? OR t.description LIKE ?)'); args.push(`%${f.search}%`, `%${f.search}%`); }
  const order = f.sort === 'amount' ? 't.amount DESC' : 't.date DESC, t.id DESC';
  const sql = `${SELECT} ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY ${order} ${limit ? 'LIMIT ' + limit : ''}`;
  return db.getAllAsync<Transaction>(sql, args);
}

export async function get(id: number) {
  const db = await getDb();
  return db.getFirstAsync<Transaction>(`${SELECT} WHERE t.id = ?`, [id]);
}

type Input = Pick<Transaction, 'title' | 'amount' | 'type' | 'category_id' | 'date' | 'payment_method'> & { description: string | null };

export async function insert(t: Input) {
  const db = await getDb();
  await db.runAsync(
    'INSERT INTO transactions (title,amount,type,category_id,date,payment_method,description,created_at) VALUES (?,?,?,?,?,?,?,?)',
    [t.title, t.amount, t.type, t.category_id, t.date, t.payment_method, t.description, new Date().toISOString()]
  );
}

export async function update(id: number, t: Input) {
  const db = await getDb();
  await db.runAsync(
    'UPDATE transactions SET title=?, amount=?, type=?, category_id=?, date=?, payment_method=?, description=? WHERE id=?',
    [t.title, t.amount, t.type, t.category_id, t.date, t.payment_method, t.description, id]
  );
}

export async function remove(id: number) {
  const db = await getDb();
  await db.runAsync('DELETE FROM transactions WHERE id = ?', [id]);
}

export async function totals(from: string, to: string) {
  const db = await getDb();
  const rows = await db.getAllAsync<{ type: TxType; s: number }>(
    'SELECT type, SUM(amount) AS s FROM transactions WHERE date BETWEEN ? AND ? GROUP BY type', [from, to]);
  const get = (t: TxType) => rows.find(r => r.type === t)?.s ?? 0;
  return { income: get('INCOME'), expense: get('EXPENSE') };
}

export async function byCategory(from: string, to: string) {
  const db = await getDb();
  return db.getAllAsync<{ name: string; color: string; total: number }>(
    `SELECT c.name, c.color, SUM(t.amount) AS total FROM transactions t
     JOIN categories c ON c.id = t.category_id
     WHERE t.type = 'EXPENSE' AND t.date BETWEEN ? AND ?
     GROUP BY c.id ORDER BY total DESC`, [from, to]);
}

export async function dailyNet(from: string, to: string) {
  const db = await getDb();
  return db.getAllAsync<{ date: string; net: number }>(
    `SELECT date, SUM(CASE WHEN type='INCOME' THEN amount ELSE -amount END) AS net
     FROM transactions WHERE date BETWEEN ? AND ? GROUP BY date ORDER BY date`, [from, to]);
}

export async function netBefore(date: string) {
  const db = await getDb();
  const r = await db.getFirstAsync<{ n: number | null }>(
    `SELECT SUM(CASE WHEN type='INCOME' THEN amount ELSE -amount END) AS n FROM transactions WHERE date < ?`, [date]);
  return r?.n ?? 0;
}

// Total dépensé pour une catégorie (ou toutes si categoryId est null)
export async function spent(categoryId: number | null, from: string, to: string) {
  const db = await getDb();
  const r = categoryId === null
    ? await db.getFirstAsync<{ s: number | null }>(
        `SELECT SUM(amount) AS s FROM transactions WHERE type='EXPENSE' AND date BETWEEN ? AND ?`, [from, to])
    : await db.getFirstAsync<{ s: number | null }>(
        `SELECT SUM(amount) AS s FROM transactions WHERE type='EXPENSE' AND category_id=? AND date BETWEEN ? AND ?`,
        [categoryId, from, to]);
  return r?.s ?? 0;
}
