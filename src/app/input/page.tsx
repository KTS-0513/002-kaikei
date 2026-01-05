"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { SheetsService } from "@/lib/sheets";
import { Transaction } from "@/lib/types";
import { SUBJECTS, GRADES, COURSES } from "@/lib/constants";
import AppLayout from "@/components/Layout";
import { Plus, Loader2, ArrowUpRight, ArrowDownLeft, Save } from "lucide-react";

export default function InputPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [editingId, setEditingId] = useState<string | null>(null);

    // Initial Form State
    const initialFormState = {
        date: new Date().toISOString().split('T')[0],
        amount: '',
        payee: '',
        subject: SUBJECTS[0],
        course: COURSES[0],
        grade: GRADES[0],
        note: '',
        type: 'expenditure' as 'expenditure' | 'income'
    };

    const [formData, setFormData] = useState(initialFormState);

    const fetchTransactions = async () => {
        const data = await SheetsService.getTransactions();
        // Sort by date desc for this view
        setTransactions(data.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
    };

    useEffect(() => {
        fetchTransactions();
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            const transactionData = {
                date: formData.date,
                amount: Number(formData.amount),
                payee: formData.payee,
                subject: formData.subject,
                course: formData.course,
                grade: formData.grade,
                note: formData.note,
                type: formData.type,
            };

            if (editingId) {
                await SheetsService.updateTransaction(editingId, transactionData);
                alert("修正しました");
                setEditingId(null);
            } else {
                await SheetsService.addTransaction(transactionData);
                alert("登録しました");
            }

            setFormData(initialFormState);
            setEditingId(null);
            fetchTransactions();
        } catch (error) {
            console.error(error);
            alert("エラーが発生しました");
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = (transaction: Transaction) => {
        setEditingId(transaction.id);
        setFormData({
            date: transaction.date,
            amount: transaction.amount.toString(),
            payee: transaction.payee,
            subject: transaction.subject as any,
            course: transaction.course || COURSES[0],
            grade: transaction.grade,
            note: transaction.note,
            type: transaction.type
        });
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const cancelEdit = () => {
        setEditingId(null);
        setFormData(initialFormState);
    };

    return (
        <AppLayout>
            <div className="mx-auto max-w-4xl">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold tracking-tight">取引入力</h1>
                    <p className="text-muted-foreground">{editingId ? "既存の取引を修正しています" : "新しい収入・支出を登録します"}</p>
                </div>

                <div className="grid gap-8 lg:grid-cols-3">
                    {/* Input Form */}
                    <div className="lg:col-span-2">
                        <div className={`rounded-xl border bg-card p-6 shadow-sm ${editingId ? "ring-2 ring-primary" : ""}`}>
                            <form onSubmit={handleSubmit} className="space-y-6">

                                <div className="space-y-2">
                                    <label className="text-sm font-medium leading-none">種別</label>
                                    <div className="flex gap-4">
                                        <label className={`flex-1 flex items-center justify-center gap-2 rounded-md border px-4 py-3 cursor-pointer transition-all ${formData.type === 'expenditure' ? 'bg-red-50 border-red-200 text-red-600 ring-1 ring-red-200' : 'hover:bg-muted'}`}>
                                            <input
                                                type="radio"
                                                name="type"
                                                value="expenditure"
                                                checked={formData.type === "expenditure"}
                                                onChange={(e) => setFormData({ ...formData, type: "expenditure" as any })}
                                                className="hidden"
                                            />
                                            <ArrowUpRight className="h-4 w-4" />
                                            支出
                                        </label>
                                        <label className={`flex-1 flex items-center justify-center gap-2 rounded-md border px-4 py-3 cursor-pointer transition-all ${formData.type === 'income' ? 'bg-green-50 border-green-200 text-green-600 ring-1 ring-green-200' : 'hover:bg-muted'}`}>
                                            <input
                                                type="radio"
                                                name="type"
                                                value="income"
                                                checked={formData.type === "income"}
                                                onChange={(e) => setFormData({ ...formData, type: "income" as any })}
                                                className="hidden"
                                            />
                                            <ArrowDownLeft className="h-4 w-4" />
                                            収入
                                        </label>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium leading-none">日付</label>
                                        <input
                                            type="date"
                                            required
                                            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                                            value={formData.date}
                                            onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium leading-none">金額</label>
                                        <div className="relative">
                                            <span className="absolute left-3 top-2.5 text-muted-foreground">¥</span>
                                            <input
                                                type="number"
                                                required
                                                min="0"
                                                placeholder="0"
                                                className="flex h-10 w-full rounded-md border border-input bg-background pl-7 pr-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                                                value={formData.amount}
                                                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm font-medium leading-none">支払い先 / 摘要</label>
                                    <input
                                        type="text"
                                        required
                                        placeholder="例: 教材出版販売(株)"
                                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                                        value={formData.payee}
                                        onChange={(e) => setFormData({ ...formData, payee: e.target.value })}
                                    />
                                </div>

                                <div className="grid grid-cols-3 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium leading-none">教科</label>
                                        <select
                                            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                                            value={formData.course}
                                            onChange={(e) => setFormData({ ...formData, course: e.target.value })}
                                        >
                                            {COURSES.map((c) => (
                                                <option key={c} value={c}>{c}</option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-sm font-medium leading-none">科目</label>
                                        <select
                                            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                                            value={formData.subject}
                                            onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                                        >
                                            {SUBJECTS.map((s) => (
                                                <option key={s} value={s}>{s}</option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-sm font-medium leading-none">学年</label>
                                        <select
                                            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                                            value={formData.grade}
                                            onChange={(e) => setFormData({ ...formData, grade: e.target.value })}
                                        >
                                            {GRADES.map((g) => (
                                                <option key={g} value={g}>{g}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm font-medium leading-none">備考</label>
                                    <textarea
                                        className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                                        placeholder="詳細やメモ..."
                                        value={formData.note}
                                        onChange={(e) => setFormData({ ...formData, note: e.target.value })}
                                    />
                                </div>

                                <div className="flex gap-4">
                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="flex-1 inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground ring-offset-background transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50"
                                    >
                                        {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : (editingId ? <Save className="mr-2 h-4 w-4" /> : <Plus className="mr-2 h-4 w-4" />)}
                                        {editingId ? "変更を保存" : "登録する"}
                                    </button>

                                    {editingId && (
                                        <button
                                            type="button"
                                            onClick={cancelEdit}
                                            className="inline-flex h-10 w-24 items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium ring-offset-background transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                                        >
                                            キャンセル
                                        </button>
                                    )}
                                </div>
                            </form>
                        </div>
                    </div>

                    {/* Recent Transactions List */}
                    <div className="space-y-6">
                        <h3 className="font-semibold text-lg">最近の取引</h3>
                        <div className="space-y-4">
                            {transactions.slice(0, 5).map((t) => (
                                <div key={t.id} className="group relative rounded-lg border bg-card p-4 transition-all hover:shadow-md">
                                    <div className="flex items-start justify-between gap-4">
                                        <div className="flex items-center gap-3">
                                            <div className={`flex h-8 w-8 items-center justify-center rounded-full border ${t.type === 'income' ? 'bg-green-100 text-green-600 border-green-200' : 'bg-red-100 text-red-600 border-red-200'
                                                }`}>
                                                {t.type === 'income' ? <ArrowDownLeft className="h-4 w-4" /> : <ArrowUpRight className="h-4 w-4" />}
                                            </div>
                                            <div className="space-y-1">
                                                <p className="text-sm font-medium leading-none">{t.payee}</p>
                                                <p className="text-xs text-muted-foreground">{t.date} · {t.subject}</p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-sm font-mono font-medium">¥{t.amount.toLocaleString()}</p>
                                        </div>
                                    </div>

                                    {/* Hover Actions */}
                                    <div className="mt-3 flex justify-end opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button
                                            onClick={() => handleEdit(t)}
                                            className="text-xs font-medium text-primary hover:underline flex items-center gap-1"
                                        >
                                            <Save className="h-3 w-3" />
                                            修正する
                                        </button>
                                    </div>
                                </div>
                            ))}
                            {transactions.length === 0 && (
                                <p className="text-sm text-muted-foreground text-center py-8">取引はまだありません</p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
