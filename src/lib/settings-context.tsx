"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";

export interface AppSettings {
    fiscalYear: string; // e.g., "令和6年度"
    schoolName: string; // e.g., "西神楽中学校"
    accountName: string; // e.g., "技術会計"
    auditor1: string; // e.g., "中筋 一之"
    auditor2: string; // e.g., "齊藤 悦代"
    accountingManager: string; // e.g. "会計 担当"
    auditorYear: string; // e.g. "令和6年" (Required)
    auditorMonth: string; // e.g. "2月" (Required)
    auditorDay: string; // e.g. "20日" (Optional)
}

const defaultSettings: AppSettings = {
    fiscalYear: "令和5年度",
    schoolName: "西神楽中学校",
    accountName: "技術会計",
    auditor1: "",
    auditor2: "",
    accountingManager: "",
    auditorYear: "",
    auditorMonth: "",
    auditorDay: "",
};

interface SettingsContextType {
    settings: AppSettings;
    updateSettings: (newSettings: Partial<AppSettings>) => void;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export function SettingsProvider({ children }: { children: ReactNode }) {
    const [settings, setSettings] = useState<AppSettings>(defaultSettings);
    const [loaded, setLoaded] = useState(false);

    useEffect(() => {
        const saved = localStorage.getItem("app-settings");
        if (saved) {
            try {
                setSettings({ ...defaultSettings, ...JSON.parse(saved) });
            } catch (e) {
                console.error("Failed to parse settings", e);
            }
        }
        setLoaded(true);
    }, []);

    const updateSettings = (newSettings: Partial<AppSettings>) => {
        const updated = { ...settings, ...newSettings };
        setSettings(updated);
        localStorage.setItem("app-settings", JSON.stringify(updated));
    };

    if (!loaded) return null; // or a loading spinner

    return (
        <SettingsContext.Provider value={{ settings, updateSettings }}>
            {children}
        </SettingsContext.Provider>
    );
}

export function useSettings() {
    const context = useContext(SettingsContext);
    if (context === undefined) {
        throw new Error("useSettings must be used within a SettingsProvider");
    }
    return context;
}
