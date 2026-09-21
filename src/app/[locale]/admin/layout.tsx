"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { useLocale } from "next-intl";
import { useAuthContext } from "@/context/AuthContext";
import { Users, BookOpenText, ShieldCheck, LayoutDashboard, LogOut } from "lucide-react";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    const router = useRouter();
    const pathname = usePathname();
    const locale = useLocale();
    const isRTL = locale === "ar";
    const { user, logout, adminOtpVerified, isAdminOtpChecking, fetchAdminOtpStatus } = useAuthContext();
    const [isChecking, setIsChecking] = useState(true);

    useEffect(() => {
        if (user === null) {
            setIsChecking(true);
            return;
        }
        setIsChecking(false);
    }, [user]);

    useEffect(() => {
        if (!user || user === false) return;

        if (user.role !== "admin") {
            router.replace(`/${locale}`);
            return;
        }

        if (pathname === `/${locale}/admin/verify`) return;

        if (!adminOtpVerified && !isAdminOtpChecking) {
            router.replace(`/${locale}/admin/verify`);
        }
    }, [user, adminOtpVerified, isAdminOtpChecking, pathname, locale, router]);

    useEffect(() => {
        if (!user || user === false || user.role !== "admin") return;
        if (pathname === `/${locale}/admin/verify`) return;

        const handleAdminCallFailure = async () => {
            const verified = await fetchAdminOtpStatus();
            if (!verified) {
                router.replace(`/${locale}/admin/verify`);
            }
        };

        handleAdminCallFailure();
    }, [pathname, user, locale, router, fetchAdminOtpStatus]);

    if (user === null || isChecking) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center bg-slate-50">
                <div className="text-sm font-medium text-slate-500">Loading admin dashboard...</div>
            </div>
        );
    }

    if (!user || user === false) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center bg-slate-50">
                <div className="text-sm font-medium text-slate-500">Redirecting to login...</div>
            </div>
        );
    }

    if (user.role !== "admin") {
        return (
            <div className="flex min-h-[60vh] items-center justify-center bg-slate-50">
                <div className="text-sm font-medium text-slate-500">Access denied.</div>
            </div>
        );
    }

    const navigation = [
        { href: `/${locale}/admin`, label: isRTL ? "نظرة عامة" : "Overview", icon: LayoutDashboard },
        { href: `/${locale}/admin/users`, label: isRTL ? "المستخدمون" : "Users", icon: Users },
        { href: `/${locale}/admin/bookings`, label: isRTL ? "الحجوزات" : "Bookings", icon: BookOpenText },
    ];

    return (
        <div className="min-h-screen bg-slate-100 text-slate-900" dir={isRTL ? "rtl" : "ltr"}>
            <aside className="border-b border-slate-200 bg-white shadow-sm">
                <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4">
                    <div className={`flex items-center gap-3 ${isRTL ? "flex-row-reverse" : ""}`}>
                        <ShieldCheck className="h-6 w-6 text-indigo-600" />
                        <div className={isRTL ? "text-right" : "text-left"}>
                            <p className="text-sm font-semibold text-slate-900">{isRTL ? "لوحة الإدارة" : "Admin Dashboard"}</p>
                            <p className="text-xs text-slate-500">{user.email}</p>
                        </div>
                    </div>

                    <nav className={`order-3 flex w-full flex-wrap items-center gap-2 border-t border-slate-100 pt-3 md:order-none md:w-auto md:border-0 md:pt-0 ${isRTL ? "flex-row-reverse" : ""}`}>
                        {navigation.map(({ href, label, icon: Icon }) => {
                            const active = pathname === href || (href !== `/${locale}/admin` && pathname.startsWith(href));
                            return (
                                <Link
                                    key={href}
                                    href={href}
                                    className={`inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-medium transition ${active ? "bg-indigo-600 text-white" : "text-slate-600 hover:bg-slate-100"}`}
                                >
                                    <Icon className="h-4 w-4" />
                                    {label}
                                </Link>
                            );
                        })}
                    </nav>

                    <button
                        type="button"
                        onClick={() => logout()}
                        className={`inline-flex items-center gap-2 rounded-full border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 ${isRTL ? "flex-row-reverse" : ""}`}
                    >
                        <LogOut className="h-4 w-4" />
                        {isRTL ? "تسجيل الخروج" : "Logout"}
                    </button>
                </div>
            </aside>

            <main className="mx-auto max-w-7xl px-4 py-6">{children}</main>
        </div>
    );
}
