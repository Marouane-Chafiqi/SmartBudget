export type TxType = 'INCOME' | 'EXPENSE';

export interface Category { id: number; name: string; type: TxType; color: string; icon: string }

export interface Transaction {
  id: number; title: string; amount: number; type: TxType; category_id: number;
  date: string; payment_method: string; description: string | null; created_at: string;
  category_name?: string; color?: string; icon?: string;
}

export interface Budget { id: number; category_id: number | null; amount: number; month: number; year: number }

export const PAYMENTS = ['Espèces', 'Carte', 'Virement'];
