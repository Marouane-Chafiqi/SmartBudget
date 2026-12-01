import * as SQLite from 'expo-sqlite';

let opening: Promise<SQLite.SQLiteDatabase> | null = null;

export function getDb() {
  if (!opening) opening = init();
  return opening;
}

async function init() {
  const db = await SQLite.openDatabaseAsync('smartbudget.db');
  await db.execAsync(`
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      type TEXT NOT NULL CHECK (type IN ('INCOME','EXPENSE')),
      color TEXT NOT NULL,
      icon TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      amount INTEGER NOT NULL CHECK (amount > 0),
      type TEXT NOT NULL CHECK (type IN ('INCOME','EXPENSE')),
      category_id INTEGER NOT NULL REFERENCES categories(id),
      date TEXT NOT NULL,
      payment_method TEXT NOT NULL,
      description TEXT,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS budgets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category_id INTEGER REFERENCES categories(id),
      amount INTEGER NOT NULL CHECK (amount > 0),
      month INTEGER NOT NULL CHECK (month BETWEEN 1 AND 12),
      year INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
  `);

  const row = await db.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM categories');
  if (row && row.n === 0) {
    const seed: [string, string, string, string][] = [
      ['Alimentation', 'EXPENSE', '#E76F51', 'food'],
      ['Transport', 'EXPENSE', '#457B9D', 'car'],
      ['Logement', 'EXPENSE', '#8D6CAB', 'home'],
      ['Santé', 'EXPENSE', '#E56B8F', 'heart-pulse'],
      ['Éducation', 'EXPENSE', '#2A9D8F', 'school'],
      ['Loisirs', 'EXPENSE', '#F4A261', 'gamepad-variant'],
      ['Shopping', 'EXPENSE', '#6A994E', 'shopping'],
      ['Factures', 'EXPENSE', '#7F8C8D', 'file-document'],
      ['Autres', 'EXPENSE', '#9E9E9E', 'dots-horizontal'],
      ['Salaire', 'INCOME', '#2A9D8F', 'cash'],
      ['Freelance', 'INCOME', '#457B9D', 'laptop'],
      ['Investissement', 'INCOME', '#6A994E', 'chart-line'],
      ['Prime', 'INCOME', '#F4A261', 'gift'],
      ['Aide financière', 'INCOME', '#8D6CAB', 'hand-coin'],
      ['Autres revenus', 'INCOME', '#9E9E9E', 'dots-horizontal'],
    ];
    for (const s of seed) {
      await db.runAsync('INSERT INTO categories (name,type,color,icon) VALUES (?,?,?,?)', s);
    }
  }
  return db;
}

export async function getSetting(key: string, fallback: string) {
  const db = await getDb();
  const r = await db.getFirstAsync<{ value: string }>('SELECT value FROM settings WHERE key=?', [key]);
  return r ? r.value : fallback;
}

export async function setSetting(key: string, value: string) {
  const db = await getDb();
  await db.runAsync('INSERT OR REPLACE INTO settings (key,value) VALUES (?,?)', [key, value]);
}
