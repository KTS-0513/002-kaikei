"use client";

import { useEffect, useState } from "react";
import AppLayout from "@/components/Layout";
import {
  CreditCard,
  TrendingUp,
  Wallet,
  Activity,
  Filter
} from "lucide-react";
import { SheetsService } from "@/lib/sheets";
import { Transaction } from "@/lib/types";
import { COURSES, GRADES } from "@/lib/constants";
import { useSettings } from "@/lib/settings-context";

export default function DashboardPage() {
  const { settings } = useSettings();
  const [loading, setLoading] = useState(true);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [selectedCourse, setSelectedCourse] = useState<string>("all");
  const [selectedGrade, setSelectedGrade] = useState<string>("all");

  // Stats
  const [summary, setSummary] = useState({
    totalBudget: 0,
    totalIncome: 0,
    totalExpenditure: 0,
    balance: 0,
  });

  useEffect(() => {
    // Initial fetch of data
    fetchData();
  }, [selectedCourse, selectedGrade]); // Re-run when filters change, though we can also filter client-side

  const fetchData = async () => {
    setLoading(true);
    try {
      const data = await SheetsService.getTransactions();

      // Filter logic
      let filtered = data;
      if (selectedCourse !== "all") {
        filtered = filtered.filter(t => t.course === selectedCourse || (t.type === 'income' && t.course === '全教科' && selectedCourse === '全教科'));
      }
      if (selectedGrade !== "all") {
        filtered = filtered.filter(t => t.grade === selectedGrade || (t.type === 'income' && t.grade === '全学年' && selectedGrade === '全学年'));
      }

      setTransactions(filtered);

      // Calculate totals based on FILTERED data
      const income = filtered
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0);

      const expenditure = filtered
        .filter(t => t.type === 'expenditure')
        .reduce((sum, t) => sum + t.amount, 0);

      setSummary({
        totalBudget: income, // Assuming budget is tracked as income for now
        totalIncome: income,
        totalExpenditure: expenditure,
        balance: income - expenditure,
      });

    } catch (error) {
      console.error("Failed to fetch dashboard data", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppLayout>
      <div className="flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">ダッシュボード</h1>
            <p className="text-muted-foreground">{settings.schoolName} {settings.accountName} ({settings.fiscalYear}年度)</p>
          </div>

          {/* Filters */}
          <div className="flex items-center gap-2 bg-white p-2 rounded-lg border shadow-sm">
            <Filter className="w-4 h-4 text-muted-foreground ml-2" />
            <select
              className="h-8 rounded-md border-0 bg-transparent text-sm font-medium focus:ring-0"
              value={selectedCourse}
              onChange={(e) => setSelectedCourse(e.target.value)}
            >
              <option value="all">全教科</option>
              {COURSES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <div className="w-px h-4 bg-border"></div>
            <select
              className="h-8 rounded-md border-0 bg-transparent text-sm font-medium focus:ring-0"
              value={selectedGrade}
              onChange={(e) => setSelectedGrade(e.target.value)}
            >
              <option value="all">全学年</option>
              {GRADES.map(g => <option key={g} value={g}>{g}</option>)}
            </select>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card title="予算総額" value={`¥${summary.totalBudget.toLocaleString()}`} icon={CreditCard} description="（収入含む）" />
          <Card title="支出合計" value={`¥${summary.totalExpenditure.toLocaleString()}`} icon={TrendingUp} description="これまでの支出" />
          <Card title="現在の残高" value={`¥${summary.balance.toLocaleString()}`} icon={Wallet} description="使用可能額" className={summary.balance < 0 ? "text-red-600" : "text-green-600"} />
        </div>

        {/* Recent Activity */}
        <div className="rounded-xl border bg-card text-card-foreground shadow-sm">
          <div className="p-6 flex flex-col space-y-1.5 ">
            <h3 className="font-semibold leading-none tracking-tight flex items-center gap-2">
              <Activity className="w-5 h-5 text-primary" />
              最近の活動
            </h3>
            <p className="text-sm text-muted-foreground">直近の取引履歴 (フィルター適用)</p>
          </div>
          <div className="p-6 pt-0">
            <div className="space-y-4">
              {loading ? (
                <div className="text-sm text-muted-foreground">Loading...</div>
              ) : transactions.length === 0 ? (
                <div className="text-sm text-muted-foreground">データがありません</div>
              ) : (
                transactions.slice(0, 5).map((t) => (
                  <div key={t.id} className="flex items-center justify-between border-b pb-2 last:border-0 last:pb-0">
                    <div className="space-y-1">
                      <p className="text-sm font-medium leading-none">{t.payee}</p>
                      <p className="text-xs text-muted-foreground">{t.date} | {t.course}・{t.grade} ({t.subject})</p>
                    </div>
                    <div className={`font-mono font-medium ${t.type === 'income' ? 'text-green-600' : 'text-red-600'}`}>
                      {t.type === 'income' ? '+' : '-'}¥{t.amount.toLocaleString()}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

function Card({ title, value, icon: Icon, description, className }: any) {
  return (
    <div className="rounded-xl border bg-card text-card-foreground shadow-sm">
      <div className="p-6 flex flex-row items-center justify-between space-y-0 pb-2">
        <h3 className="tracking-tight text-sm font-medium text-muted-foreground">{title}</h3>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </div>
      <div className="p-6 pt-0">
        <div className={`text-2xl font-bold ${className}`}>{value}</div>
        <p className="text-xs text-muted-foreground">{description}</p>
      </div>
    </div>
  )
}
