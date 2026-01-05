"use client";

import { useEffect, useState } from "react";
import { SheetsService } from "@/lib/sheets";
import { Transaction } from "@/lib/types";
import AppLayout from "@/components/Layout";
import { Printer, CheckSquare } from "lucide-react";
import { cn } from "@/lib/utils";
import { useSettings } from "@/lib/settings-context";

export default function OrderBookPage() {
  const { settings } = useSettings();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    SheetsService.getTransactions().then((data) => {
      // 1. Filter only expenditures
      // 2. Sort by date (ascending)
      const sortedExpenditures = data
        .filter(t => t.type === 'expenditure')
        .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

      setTransactions(sortedExpenditures);
      // Default: select all
      setSelectedIds(new Set(sortedExpenditures.map(t => t.id)));
    });
  }, []);

  const toggleSelection = (id: string) => {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedIds(newSelected);
  };

  const toggleAll = () => {
    if (selectedIds.size === transactions.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(transactions.map(t => t.id)));
    }
  };

  const handlePrint = () => {
    window.print();
  };

  // Filter transactions for print view based on selection
  const printTransactions = transactions.filter(t => selectedIds.has(t.id));

  return (
    <AppLayout>
      <div className="flex flex-col gap-6 print:hidden mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">支出命令簿</h1>
            <p className="text-muted-foreground">印刷する項目を選択してください ({printTransactions.length}件選択中)</p>
          </div>
          <div className="flex gap-4">
            <button
              onClick={toggleAll}
              className="text-sm text-muted-foreground hover:text-foreground underline"
            >
              {selectedIds.size === transactions.length ? "全解除" : "全選択"}
            </button>
            <button
              onClick={handlePrint}
              disabled={printTransactions.length === 0}
              className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground ring-offset-background transition-colors hover:bg-primary/90 disabled:opacity-50 disabled:pointer-events-none"
            >
              <Printer className="mr-2 h-4 w-4" />
              印刷する
            </button>
          </div>
        </div>

        {/* Selection List UI */}
        <div className="bg-card border rounded-md overflow-hidden">
          <table className="w-full text-sm text-left">
            <thead className="bg-muted/50 border-b">
              <tr>
                <th className="h-10 px-4 w-12 text-center">選択</th>
                <th className="h-10 px-4 font-medium">日付</th>
                <th className="h-10 px-4 font-medium">科目</th>
                <th className="h-10 px-4 font-medium">支払先 / 摘要</th>
                <th className="h-10 px-4 font-medium text-right">金額</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {transactions.map(t => (
                <tr key={t.id}
                  className={cn("hover:bg-muted/50 cursor-pointer transition-colors", selectedIds.has(t.id) ? "bg-blue-50/50" : "")}
                  onClick={() => toggleSelection(t.id)}
                >
                  <td className="p-4 text-center">
                    <div className={cn(
                      "w-5 h-5 rounded border flex items-center justify-center mx-auto transition-colors",
                      selectedIds.has(t.id) ? "bg-primary border-primary text-primary-foreground" : "border-input bg-background"
                    )}>
                      {selectedIds.has(t.id) && <CheckSquare className="w-3.5 h-3.5" />}
                    </div>
                  </td>
                  <td className="p-4">{t.date}</td>
                  <td className="p-4"><span className="inline-flex items-center rounded-md bg-gray-100 px-2 py-1 text-xs font-medium text-gray-600 ring-1 ring-inset ring-gray-500/10">{t.subject}</span></td>
                  <td className="p-4">
                    <span className="font-semibold block">{t.payee}</span>
                    <span className="text-muted-foreground text-xs">{t.note}</span>
                  </td>
                  <td className="p-4 text-right font-mono">¥{t.amount.toLocaleString()}</td>
                </tr>
              ))}
              {transactions.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-muted-foreground">支出データがありません</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="space-y-12 print:space-y-0 hidden print:block">
        {printTransactions.map((t) => (
          <div key={t.id} className="bg-white text-black print:break-after-page max-w-[210mm] mx-auto p-4 md:p-0">
            {/* 支出承認伺票 (Top Section) */}
            <div className="border border-black p-1 mb-1">
              <div className="flex justify-between items-center mb-4 px-2">
                <h2 className="text-xl font-serif font-bold border-2 border-black px-8 py-2 rounded-lg">支出承認伺票</h2>
                <table className="border-collapse border border-black text-center text-sm">
                  <tbody>
                    <tr>
                      <th className="border border-black px-2 py-1 w-16 bg-gray-100">責任者</th>
                      <th className="border border-black px-2 py-1 w-16 bg-gray-100">担当</th>
                    </tr>
                    <tr>
                      <td className="border border-black h-16 align-bottom pb-1">校長印</td>
                      <td className="border border-black h-16 align-bottom pb-1">会計印</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="mb-2 text-sm font-serif">
                【会計名】 {t.subject}・{t.grade}
              </div>

              {/* Main Info Table */}
              <table className="w-full border-collapse border border-black text-sm mb-4 font-serif">
                <tbody>
                  <tr>
                    <td className="border border-black bg-gray-50 px-2 py-1 w-24 text-center">支出費目</td>
                    <td className="border border-black px-2 py-1">{t.subject}費</td>
                    <td className="border border-black bg-gray-50 px-2 py-1 w-24 text-center">支出予定金額</td>
                    <td className="border border-black px-2 py-1 text-center text-lg font-bold">¥{t.amount.toLocaleString()}</td>
                    <td className="border border-black bg-gray-50 px-2 py-1 w-20 text-center">支払方法</td>
                    <td className="border border-black px-2 py-1 text-center">後払い</td>
                    <td className="border border-black bg-gray-50 px-2 py-1 w-20 text-center">起票日</td>
                    <td className="border border-black px-2 py-1 text-center">{t.date}</td>
                  </tr>
                </tbody>
              </table>

              {/* Detail Items Table */}
              <table className="w-full border-collapse border border-black text-sm mb-4 font-serif">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="border border-black px-2 py-1 w-16">支出目的</th>
                    <th className="border border-black px-2 py-1 w-24">内容</th>
                    <th className="border border-black px-2 py-1 w-auto">品名</th>
                    <th className="border border-black px-2 py-1 w-12">数量</th>
                    <th className="border border-black px-2 py-1 w-20">単価</th>
                    <th className="border border-black px-2 py-1 w-24">金額</th>
                    <th className="border border-black px-2 py-1 w-32">備考</th>
                  </tr>
                </thead>
                <tbody>
                  {/* Row 1: The item */}
                  <tr>
                    <td rowSpan={3} className="border border-black px-2 py-1 text-center align-middle">
                      <div className="border border-black rounded-full px-2 py-1 inline-block text-xs">物品購入</div>
                    </td>
                    <td className="border border-black px-2 py-1 text-center">購入</td>
                    <td className="border border-black px-2 py-1">{t.note}</td>
                    <td className="border border-black px-2 py-1 text-center">1</td>
                    <td className="border border-black px-2 py-1 text-right">-</td>
                    <td className="border border-black px-2 py-1 text-right">¥{t.amount.toLocaleString()}</td>
                    <td className="border border-black px-2 py-1"></td>
                  </tr>
                  {/* Empty rows for visual spacing */}
                  <tr>
                    <td className="border border-black px-2 py-4"></td>
                    <td className="border border-black px-2 py-4"></td>
                    <td className="border border-black px-2 py-4"></td>
                    <td className="border border-black px-2 py-4"></td>
                    <td className="border border-black px-2 py-4"></td>
                  </tr>
                  <tr>
                    <td className="border border-black px-2 py-1 text-center bg-gray-50" colSpan={4}>消費税</td>
                    <td className="border border-black px-2 py-1 text-center">込</td>
                    <td className="border border-black px-2 py-1"></td>
                  </tr>
                </tbody>
              </table>

              {/* Footer Inputs */}
              <div className="flex border border-black mb-2 font-serif text-sm">
                <div className="w-32 bg-gray-50 border-r border-black flex items-center justify-center p-2">支払先</div>
                <div className="flex-1 p-2">{t.payee}</div>
              </div>
              <div className="flex border border-black font-serif text-sm">
                <div className="w-32 bg-gray-50 border-r border-black flex items-center justify-center p-2">起票者名(印)</div>
                <div className="flex-1 flex justify-end items-center p-2 pr-8 gap-4">
                  <span>担当者 {settings.accountingManager}</span>
                  <div className="h-8 w-8 border border-black rounded-full grid place-items-center text-[10px]">印</div>
                </div>
              </div>
            </div>

            {/* Seprator Line if needed, usually just double line or space */}
            <div className="border-t-4 border-double border-gray-400 my-4 h-1"></div>

            {/* 支出命令票 (Bottom Section) */}
            <div className="border border-black p-1">
              <div className="flex justify-between items-center mb-4 px-2">
                <h2 className="text-xl font-serif font-bold border-2 border-black px-8 py-2 rounded-lg">支出命令票</h2>
                <table className="border-collapse border border-black text-center text-sm">
                  <tbody>
                    <tr>
                      <th className="border border-black px-2 py-1 w-16 bg-gray-100">責任者</th>
                      <th className="border border-black px-2 py-1 w-16 bg-gray-100">担当</th>
                    </tr>
                    <tr>
                      <td className="border border-black h-16 align-bottom pb-1">校長印</td>
                      <td className="border border-black h-16 align-bottom pb-1">会計印</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="flex text-sm border-l border-t border-r border-black font-serif">
                <div className="w-32 bg-gray-50 border-r border-b border-black flex items-center justify-center p-2">支出決定額</div>
                <div className="flex-1 border-b border-black text-center bg-gray-50 p-2">内容</div>
              </div>
              <table className="w-full border-collapse border border-black text-sm mb-4 font-serif">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="border border-black px-2 py-1 w-auto">品名</th>
                    <th className="border border-black px-2 py-1 w-16">数量</th>
                    <th className="border border-black px-2 py-1 w-24">単価</th>
                    <th className="border border-black px-2 py-1 w-32">金額</th>
                    <th className="border border-black px-2 py-1 w-32">備考</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="border border-black px-2 py-2 text-center text-lg">{t.note}</td>
                    <td className="border border-black px-2 py-2 text-center">1</td>
                    <td className="border border-black px-2 py-2 text-right">-</td>
                    <td className="border border-black px-2 py-2 text-right text-lg font-bold">¥{t.amount.toLocaleString()}</td>
                    <td className="border border-black px-2 py-2"></td>
                  </tr>
                  {/* Empty Rows */}
                  <tr>
                    <td className="border border-black px-2 py-4"></td>
                    <td className="border border-black px-2 py-4"></td>
                    <td className="border border-black px-2 py-4"></td>
                    <td className="border border-black px-2 py-4"></td>
                    <td className="border border-black px-2 py-4"></td>
                  </tr>
                  <tr>
                    <td className="border border-black px-2 py-4"></td>
                    <td className="border border-black px-2 py-4"></td>
                    <td className="border border-black px-2 py-4"></td>
                    <td className="border border-black px-2 py-4"></td>
                    <td className="border border-black px-2 py-4"></td>
                  </tr>
                  <tr>
                    <td className="border border-black px-2 py-1 text-center bg-gray-50" colSpan={3}>消費税</td>
                    <td className="border border-black px-2 py-1 text-center"></td>
                    <td className="border border-black px-2 py-1"></td>
                  </tr>
                </tbody>
              </table>

              <div className="flex border border-black mb-0 font-serif text-sm">
                <div className="w-32 bg-gray-50 border-r border-black flex items-center justify-center p-2">支払先</div>
                <div className="flex-1 border-r border-black p-2 flex items-center justify-between">
                  <span>下記支払先に支出してよろしいか</span>
                  <span className="font-bold">{t.payee}</span>
                </div>
                <div className="w-24 bg-gray-50 border-r border-black flex items-center justify-center p-2">変更</div>
                <div className="w-16 flex items-center justify-center p-2">なし</div>
                <div className="w-24 bg-gray-50 border-l border-r border-black flex items-center justify-center p-2">起票日</div>
                <div className="w-32 flex items-center justify-center p-2">{t.date}</div>
              </div>
              <div className="flex border-l border-r border-b border-black font-serif text-sm">
                <div className="w-32 bg-gray-50 border-r border-black flex items-center justify-center p-2">納入履行確認日</div>
                <div className="flex-1 border-r border-black p-2"></div>
                <div className="w-24 bg-gray-50 border-r border-black flex items-center justify-center p-2">起票者名</div>
                <div className="flex-1 flex justify-end items-center p-2 pr-4">
                  <div className="h-6 w-6 border border-black rounded-full grid place-items-center text-[8px]">印</div>
                </div>
              </div>

            </div>
          </div>
        ))}
      </div>

      {/* Print Styles */}
      <style jsx global>{`
        @media print {
          @page {
            size: A4;
            margin: 10mm;
          }
          body {
            background: white;
            color: black;
          }
          /* Hide Sidebar and Layout wrappers and NON-PRINTABLE content */
          aside, nav, header, button, .print\\:hidden {
            display: none !important;
          }
           /* Show only the printable content */
          .print\\:break-inside-avoid {
             break-inside: avoid;
             page-break-inside: avoid;
          }
          .print\\:break-after-page {
             break-after: page;
          }
          .print\\:space-y-0 {
             space-y: 0 !important;
          }
          /* Content area reset */
          main {
            padding: 0 !important;
            margin: 0 !important;
            overflow: visible !important;
            display: block !important;
            height: auto !important;
          }
          /* Ensure backgrounds print */
          * {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          
          /* Reset visibility */
          body * {
            visibility: visible;
          }
        }
      `}</style>
    </AppLayout>
  );
}
