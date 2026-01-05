import { Transaction, Budget } from "./types";
import { AppSettings } from "./settings-context";

// This will be set via environment variable or passed in.
// For now, we'll try to read from a specific env var.
const GAS_API_URL = process.env.NEXT_PUBLIC_GAS_API_URL;

// Mock fallback data
let MOCK_DB: Transaction[] = [
    {
        id: "1",
        date: "2024-04-10",
        payee: "教材出版株式会社",
        amount: 5000,
        course: "国語",
        subject: "教材費",
        grade: "1年",
        note: "ワークブック購入",
        type: "expenditure",
        createdAt: new Date().toISOString(),
    },
    {
        id: "2",
        date: "2024-04-15",
        payee: "理科教材センター",
        amount: 12000,
        course: "理科",
        subject: "備品購入費",
        grade: "3年",
        note: "実験器具",
        type: "expenditure",
        createdAt: new Date().toISOString(),
    },
    {
        id: "3",
        date: "2024-04-01",
        payee: "予算配当",
        amount: 100000,
        course: "全教科",
        subject: "予算",
        grade: "全学年",
        note: "年度当初予算",
        type: "income",
        createdAt: new Date().toISOString(),
    },
];

const budgets: Budget[] = [
    { subject: "国語", grade: "1年", totalAmount: 50000 },
    { subject: "理科", grade: "3年", totalAmount: 60000 },
];

export const SheetsService = {
    async getTransactions(): Promise<Transaction[]> {
        if (GAS_API_URL) {
            try {
                // GET requests to GAS follow redirects. Standard fetch handles this.
                const res = await fetch(`${GAS_API_URL}?action=getTransactions`);
                if (!res.ok) throw new Error("Failed to fetch transactions");
                const data = await res.json();
                return data;
            } catch (e) {
                console.error("GAS Fetch Error:", e);
                // Return empty array if real fetch fails, or mock if we want to fallback
                // Returning empty array allows us to see "No data" vs "Mock data"
                // telling us the connection attempt happened.
                return [];
            }
        }
        await new Promise((resolve) => setTimeout(resolve, 500));
        return [...MOCK_DB];
    },

    async addTransaction(transaction: Omit<Transaction, "id" | "createdAt">): Promise<Transaction> {
        const newTransaction: Transaction = {
            ...transaction,
            id: Math.random().toString(36).substring(7),
            createdAt: new Date().toISOString(),
            course: transaction.course || "その他",
        };

        if (GAS_API_URL) {
            try {
                // Use no-cors to avoid CORS errors. 
                // We cannot read the response, so we optimistically return the local object.
                await fetch(GAS_API_URL, {
                    method: 'POST',
                    mode: 'no-cors',
                    headers: {
                        'Content-Type': 'text/plain;charset=utf-8',
                    },
                    body: JSON.stringify({
                        action: 'addTransaction',
                        data: newTransaction
                    })
                });
            } catch (e) {
                console.error("GAS Add Error:", e);
                // We still return the object to update UI optimistically
            }
        } else {
            await new Promise((resolve) => setTimeout(resolve, 500));
            MOCK_DB = [newTransaction, ...MOCK_DB];
        }
        return newTransaction;
    },

    async updateTransaction(id: string, updatedData: Partial<Transaction>): Promise<void> {
        if (GAS_API_URL) {
            await fetch(GAS_API_URL, {
                method: 'POST',
                mode: 'no-cors',
                headers: { 'Content-Type': 'text/plain;charset=utf-8' },
                body: JSON.stringify({
                    action: 'updateTransaction',
                    id: id,
                    data: updatedData
                })
            });
            // Update local state if needed (for immediate consistency if we cached)
            // But usually parent component re-fetches.
            return;
        }

        await new Promise((resolve) => setTimeout(resolve, 500));
        const index = MOCK_DB.findIndex(t => t.id === id);
        if (index !== -1) {
            MOCK_DB[index] = { ...MOCK_DB[index], ...updatedData };
        }
    },

    async getBudgets(): Promise<Budget[]> {
        await new Promise((resolve) => setTimeout(resolve, 500));
        return [...budgets];
    },

    async getSettings(): Promise<Partial<AppSettings>> {
        if (GAS_API_URL) {
            try {
                const res = await fetch(`${GAS_API_URL}?action=getSettings`);
                if (!res.ok) throw new Error("Failed to fetch settings");
                return await res.json();
            } catch (e) {
                console.error(e);
                return {};
            }
        }
        return {};
    },

    async updateSettings(settings: Partial<AppSettings>): Promise<void> {
        if (GAS_API_URL) {
            await fetch(GAS_API_URL, {
                method: 'POST',
                mode: 'no-cors',
                headers: { 'Content-Type': 'text/plain;charset=utf-8' },
                body: JSON.stringify({
                    action: 'updateSettings',
                    data: settings
                })
            });
        }
    }
};
