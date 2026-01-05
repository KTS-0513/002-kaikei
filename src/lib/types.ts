export type TransactionType = 'income' | 'expenditure';

export interface Transaction {
    id: string;
    date: string; // YYYY-MM-DD
    payee: string; // 支払い先 / 摘要
    amount: number;
    subject: string; // 教科 (e.g., 国語, 算数)
    grade: string; // 学年 (e.g., 1年, 2年, 全学年)
    note: string; // 備考
    type: TransactionType;
    createdAt: string;
}

export interface Budget {
    subject: string;
    grade: string;
    totalAmount: number; // 予算額
}
