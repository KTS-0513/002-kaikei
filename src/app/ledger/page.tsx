"use client";

import { useEffect, useState } from "react";
import { SheetsService } from "@/lib/sheets";
import { Transaction } from "@/lib/types";
import { useSettings } from "@/lib/settings-context";
import AppLayout from "@/components/Layout";
import { Printer } from "lucide-react";
import { cn } from "@/lib/utils";

export default function LedgerPage() {
    const { settings } = useSettings();
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        SheetsService.getTransactions().then((data) => {
            // Sort by date ascending
            const sorted = [...data].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
            setTransactions(sorted);
            setLoading(false);
        });
    }, []);

    // Calculate running balance
    let runningBalance = 0;
    const processedTransactions = transactions.map(t => {
        if (t.type === 'income') {
            runningBalance += t.amount;
        } else {
            runningBalance -= t.amount;
        }
        return { ...t, balance: runningBalance };
    });

    const totalIncome = transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
    const totalExpenditure = transactions.filter(t => t.type === 'expenditure').reduce((sum, t) => sum + t.amount, 0);
    const finalBalance = totalIncome - totalExpenditure;

    const handlePrint = () => {
        window.print();
    };

    return (
        <AppLayout>
            <div className="flex flex-col gap-6 print:hidden mb-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">会計簿</h1>
                        <p className="text-muted-foreground">正式な帳簿形式での表示</p>
                    </div>
                    <button
                        onClick={handlePrint}
                        className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground ring-offset-background transition-colors hover:bg-primary/90"
                    >
                        <Printer className="mr-2 h-4 w-4" />
                        印刷する
                    </button>
                </div>
            </div>

            <div className="bg-white text-black min-h-screen font-serif print:w-full">
                {/* Header */}
                <div className="text-center mb-2 pt-4">
                    <h2 className="text-xl font-bold">
                        <span className="mr-4">{settings.fiscalYear}</span>
                        <span className="mr-4">{settings.schoolName}</span>
                        <span>{settings.accountName}簿</span>
                    </h2>
                </div>
                <div className="text-right text-xs mb-1 px-4">No. 1</div>

                {/* Ledger Table */}
                <div className="relative w-full">
                    {/* Background Lines (Using CSS Gradients could be an option, but table borders are safer for print) */}
                    <table className="w-full border-collapse text-sm ledger-table">
                        <thead>
                            <tr className="h-12 border-t border-b-2 border-pink-400">
                                <th className="w-8 border-r border-pink-400 font-normal">年<br />月</th>
                                <th className="w-8 border-r-2 border-pink-400 font-normal">日</th>
                                <th className="w-16 border-r border-pink-400 font-bold">収 支</th>
                                <th className="w-24 border-r border-pink-300 border-dashed font-bold">科 目</th>
                                <th className="w-auto border-r border-pink-400 font-bold">摘 要</th>
                                <th className="w-28 border-r-2 border-pink-400 font-bold">収入金額</th>
                                <th className="w-28 border-r-2 border-pink-400 font-bold">支出金額</th>
                                <th className="w-28 font-bold">差引残額</th>
                            </tr>
                        </thead>
                        <tbody>
                            {processedTransactions.map((t, i) => {
                                const dateObj = new Date(t.date);
                                const month = dateObj.getMonth() + 1;
                                const day = dateObj.getDate();
                                const prevMonth = i > 0 ? new Date(processedTransactions[i - 1].date).getMonth() + 1 : -1;

                                return (
                                    <tr key={t.id} className="h-10 border-b border-blue-200">
                                        <td className="text-center border-r border-pink-400">{month !== prevMonth ? month : ''}</td>
                                        <td className="text-center border-r-2 border-pink-400">{day}</td>
                                        <td className="text-center border-r border-pink-400">{t.type === 'income' ? '収入' : '支出'}</td>
                                        <td className="pl-1 border-r border-pink-300 border-dashed">{t.subject}</td>
                                        <td className="pl-1 border-r border-pink-400 truncate max-w-[200px]">{t.payee} {t.note ? `(${t.note})` : ''}</td>
                                        <td className="text-right pr-1 border-r-2 border-pink-400 font-mono text-base">
                                            {t.type === 'income' ? t.amount.toLocaleString() : ''}
                                        </td>
                                        <td className="text-right pr-1 border-r-2 border-pink-400 font-mono text-base">
                                            {t.type === 'expenditure' ? t.amount.toLocaleString() : ''}
                                        </td>
                                        <td className="text-right pr-1 font-mono text-base">
                                            <span className="mr-1 text-xs">▲</span>{t.balance.toLocaleString()}
                                        </td>
                                    </tr>
                                );
                            })}

                            {/* Empty Rows Filler (visual only, e.g. 5 rows) */}
                            {[...Array(5)].map((_, i) => (
                                <tr key={`empty-${i}`} className="h-10 border-b border-blue-200">
                                    <td className="border-r border-pink-400"></td>
                                    <td className="border-r-2 border-pink-400"></td>
                                    <td className="border-r border-pink-400"></td>
                                    <td className="border-r border-pink-300 border-dashed"></td>
                                    <td className="border-r border-pink-400"></td>
                                    <td className="border-r-2 border-pink-400"></td>
                                    <td className="border-r-2 border-pink-400"></td>
                                    <td className=""></td>
                                </tr>
                            ))}

                            {/* Total Row */}
                            <tr className="h-12 border-t-2 border-b-2 border-pink-400 font-bold">
                                <td colSpan={5} className="text-center border-r border-pink-400 tracking-widest">累 計</td>
                                <td className="text-right pr-1 border-r-2 border-pink-400 font-mono text-lg">{totalIncome.toLocaleString()}</td>
                                <td className="text-right pr-1 border-r-2 border-pink-400 font-mono text-lg">{totalExpenditure.toLocaleString()}</td>
                                <td className="text-right pr-1 font-mono text-lg"><span className="mr-1 text-xs">▲</span>{finalBalance.toLocaleString()}</td>
                            </tr>
                        </tbody>
                    </table>
                </div>

                {/* Auditor Report Section */}
                <div className="mt-12 px-8 break-inside-avoid">
                    <h3 className="text-center font-bold mb-4">【決算の部】</h3>
                    <div className="flex justify-center items-center gap-4 text-sm mb-12">
                        <div className="flex flex-col items-center">
                            <span>収入</span>
                            <span className="border-b border-black w-24 text-center font-mono text-lg">{totalIncome.toLocaleString()}</span>
                        </div>
                        <span>-</span>
                        <div className="flex flex-col items-center">
                            <span>支出</span>
                            <span className="border-b border-black w-24 text-center font-mono text-lg">{totalExpenditure.toLocaleString()}</span>
                        </div>
                        <span>=</span>
                        <div className="flex flex-col items-center">
                            <span>差引残高</span>
                            <span className="border-b border-black w-24 text-center font-mono text-lg font-bold">▲ {finalBalance.toLocaleString()}</span>
                        </div>
                    </div>

                    <div className="mb-4 font-bold">監査報告</div>
                    <div className="leading-relaxed mb-8">
                        {settings.auditorYear ? settings.auditorYear : "　　年"}
                        {settings.auditorMonth ? ` ${settings.auditorMonth} ` : "　　月"}
                        {settings.auditorDay ? ` ${settings.auditorDay} ` : "　　日"}
                        に会計監査を行い，諸帳簿，領収書綴りが適切かつ<br />
                        正確に処置されていたことを認めます。
                    </div>

                    <div className="flex justify-end gap-12 pr-12">
                        <div className="flex items-center gap-8">
                            <span>学校監査委員</span>
                            <div className="flex flex-col gap-4">
                                <div className="flex items-center gap-8">
                                    <span className="w-32">{settings.auditor1}</span>
                                    <span>印</span>
                                </div>
                                <div className="flex items-center gap-8">
                                    <span className="w-32">{settings.auditor2}</span>
                                    <span>印</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

            </div>

            <style jsx global>{`
            /* Custom Table Borders to match the pink/blue styling */
            /* Tailwind classes cover most, but ensuring specific print behavior */
            @media print {
                 @page {
                    size: A4;
                    margin: 10mm;
                  }
                .ledger-table th, .ledger-table td {
                    -webkit-print-color-adjust: exact !important;
                    print-color-adjust: exact !important;
                }
                /* Ensure pink borders print as pink */
                .border-pink-400 {
                    border-color: #f472b6 !important;
                }
                .border-pink-300 {
                    border-color: #f9a8d4 !important;
                }
                .border-blue-200 {
                    border-color: #bfdbfe !important;
                }
                
                body * {
                    visibility: hidden;
                }
                .print\\:w-full, .print\\:w-full * {
                    visibility: visible;
                }
                 /* Hide Sidebar and Layout wrappers */
                aside, nav, header, button {
                    display: none !important;
                }
                main {
                    padding: 0 !important;
                    margin: 0 !important;
                    overflow: visible !important;
                    display: block !important;
                     height: auto !important;
                }
            }
        `}</style>
        </AppLayout>
    );
}
