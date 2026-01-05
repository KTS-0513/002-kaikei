"use client";

import { useState, useEffect } from "react";
import AppLayout from "@/components/Layout";
import { useSettings } from "@/lib/settings-context";
import { Loader2, Save } from "lucide-react";

export default function SettingsPage() {
    const { settings, updateSettings } = useSettings();
    const [formData, setFormData] = useState(settings);
    const [isSaving, setIsSaving] = useState(false);

    // Sync form data if settings change externally (unlikely but good practice)
    useEffect(() => {
        setFormData(settings);
    }, [settings]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);
        // Simulate slight delay for feedback
        setTimeout(() => {
            updateSettings(formData);
            setIsSaving(false);
            alert("設定を保存しました");
        }, 500);
    };

    return (
        <AppLayout>
            <div className="mx-auto max-w-2xl">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold tracking-tight">基本設定</h1>
                    <p className="text-muted-foreground">会計簿のヘッダー情報や監査委員の設定</p>
                </div>

                <div className="rounded-xl border bg-card p-6 shadow-sm">
                    <form onSubmit={handleSubmit} className="space-y-6">

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium leading-none">年度</label>
                                <input
                                    type="text"
                                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                                    value={formData.fiscalYear}
                                    onChange={(e) => setFormData({ ...formData, fiscalYear: e.target.value })}
                                    placeholder="例: 令和5年度"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium leading-none">学校名</label>
                                <input
                                    type="text"
                                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                                    value={formData.schoolName}
                                    onChange={(e) => setFormData({ ...formData, schoolName: e.target.value })}
                                    placeholder="例: 西神楽中学校"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium leading-none">会計名</label>
                            <input
                                type="text"
                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                                value={formData.accountName}
                                onChange={(e) => setFormData({ ...formData, accountName: e.target.value })}
                                placeholder="例: 技術会計"
                            />
                        </div>

                        <div className="border-t pt-4">
                            <h3 className="mb-4 text-sm font-semibold">学校監査委員</h3>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium leading-none">監査委員 1</label>
                                    <input
                                        type="text"
                                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                                        value={formData.auditor1}
                                        onChange={(e) => setFormData({ ...formData, auditor1: e.target.value })}
                                        placeholder="氏名を入力"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium leading-none">監査委員 2</label>
                                    <input
                                        type="text"
                                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                                        value={formData.auditor2}
                                        onChange={(e) => setFormData({ ...formData, auditor2: e.target.value })}
                                        placeholder="氏名を入力"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="space-y-2 border-t pt-4">
                            <label className="text-sm font-medium leading-none">会計担当者</label>
                            <input
                                type="text"
                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                                value={formData.accountingManager}
                                onChange={(e) => setFormData({ ...formData, accountingManager: e.target.value })}
                                placeholder="担当名を入力"
                            />
                            <p className="text-[0.8rem] text-muted-foreground">
                                支出命令票の「担当」欄に表示されます。
                            </p>
                        </div>

                        <div className="border-t pt-4 space-y-4">
                            <h3 className="text-sm font-semibold">監査報告日</h3>
                            <p className="text-[0.8rem] text-muted-foreground">
                                会計簿の「監査報告」欄に記載される日付を設定します。
                            </p>
                            <div className="grid grid-cols-3 gap-4">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium leading-none">年 <span className="text-red-500">*</span></label>
                                    <input
                                        type="text"
                                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                                        value={formData.auditorYear}
                                        onChange={(e) => setFormData({ ...formData, auditorYear: e.target.value })}
                                        placeholder="令和〇年"
                                        required
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium leading-none">月 <span className="text-red-500">*</span></label>
                                    <input
                                        type="text"
                                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                                        value={formData.auditorMonth}
                                        onChange={(e) => setFormData({ ...formData, auditorMonth: e.target.value })}
                                        placeholder="〇月"
                                        required
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium leading-none">日 (任意)</label>
                                    <input
                                        type="text"
                                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                                        value={formData.auditorDay}
                                        onChange={(e) => setFormData({ ...formData, auditorDay: e.target.value })}
                                        placeholder="〇日"
                                    />
                                </div>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={isSaving}
                            className="inline-flex h-10 w-full items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground ring-offset-background transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50"
                        >
                            {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                            保存する
                        </button>
                    </form>
                </div>
            </div>
        </AppLayout>
    );
}
