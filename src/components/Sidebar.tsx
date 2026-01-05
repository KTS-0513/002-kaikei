"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, BookOpen, ScrollText, PenTool, Settings } from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
    { href: "/", label: "ダッシュボード", icon: LayoutDashboard },
    { href: "/input", label: "入力", icon: PenTool },
    { href: "/ledger", label: "会計簿", icon: BookOpen },
    { href: "/orders", label: "支出命令簿", icon: ScrollText },
    { href: "/settings", label: "設定", icon: Settings },
];

export function Sidebar() {
    const pathname = usePathname();

    return (
        <aside className="hidden w-64 flex-col border-r bg-card px-4 py-6 md:flex">
            <div className="mb-8 flex items-center gap-2 px-2">
                <div className="h-8 w-8 rounded-lg bg-primary text-primary-foreground grid place-items-center font-bold">
                    帳
                </div>
                <span className="text-lg font-bold tracking-tight">会計管理</span>
            </div>
            <nav className="flex flex-col gap-2">
                {navItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = pathname === item.href;
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={cn(
                                "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-muted hover:text-foreground",
                                isActive ? "bg-secondary text-secondary-foreground" : "text-muted-foreground"
                            )}
                        >
                            <Icon className="h-4 w-4" />
                            {item.label}
                        </Link>
                    );
                })}
            </nav>
        </aside>
    );
}
