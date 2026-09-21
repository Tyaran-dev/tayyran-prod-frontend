"use client";

import { useEffect, useState } from "react";
import { useLocale } from "next-intl";
import api from "@/utils/axios";
import { ArrowUpRight, Users, BookOpen, ShieldCheck, Wallet } from "lucide-react";

export default function AdminOverviewPage() {
    const locale = useLocale();
    const isRTL = locale === "ar";
    const [data, setData] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const load = async () => {
            try {
                setLoading(true);
                const response = await api.get("/admin/overview");
                setData(response.data);
            } catch (err: any) {
                setError(err?.response?.data?.message || "Unable to load dashboard");
            } finally {
                setLoading(false);
            }
        };

        load();
    }, []);

    if (loading) {
        return <div className="rounded-xl border bg-white p-8 text-center text-slate-500">{isRTL ? "جار تحميل النظرة العامة..." : "Loading overview..."}</div>;
    }

    if (error) {
        return <div className="rounded-xl border border-red-200 bg-red-50 p-8 text-red-700">{error || (isRTL ? "تعذر تحميل لوحة التحكم" : "Unable to load dashboard")}</div>;
    }

    const stats = [
        { label: isRTL ? "إجمالي المستخدمين" : "Total users", value: data?.users?.total ?? 0, icon: Users, accent: "bg-brand-navy/10 text-brand-navy" },
        { label: isRTL ? "الأعضاء" : "Members", value: data?.users?.members ?? 0, icon: Users, accent: "bg-secondary/10 text-secondary" },
        { label: isRTL ? "المشرفون" : "Admins", value: data?.users?.admins ?? 0, icon: ShieldCheck, accent: "bg-brand-green/10 text-brand-green" },
        { label: isRTL ? "الإيرادات" : "Revenue", value: `$${Number(data?.bookings?.revenue || 0).toLocaleString()}`, icon: Wallet, accent: "bg-brand-amber/40 text-slate-800" },
    ];

    const labels = {
        overview: isRTL ? "نظرة عامة" : "Overview",
        sub: isRTL ? "آخر نشاط النظام وحالة الحجوزات" : "Latest system activity and booking status",
        recentBookings: isRTL ? "أحدث الحجوزات" : "Recent bookings",
        recentUsers: isRTL ? "أحدث المستخدمين" : "Recent users",
        verified: isRTL ? "موثق" : "verified",
        pending: isRTL ? "قيد الانتظار" : "pending",
        confirmed: isRTL ? "مؤكد" : "confirmed",
        failed: isRTL ? "فاشل" : "failed",
        admin: isRTL ? "مشرف" : "admin",
        member: isRTL ? "عضو" : "member",
        unknown: isRTL ? "غير متوفر" : "N/A",
    };

    const translateStatus = (status: string) => {
        if (!isRTL) return status;
        if (status === "CONFIRMED" || status === "confirmed") return labels.confirmed;
        if (status === "FAILED" || status === "failed") return labels.failed;
        return status || labels.unknown;
    };

    const translateRole = (role: string) => {
        if (!isRTL) return role;
        if (role === "admin") return labels.admin;
        if (role === "member") return labels.member;
        return role || labels.unknown;
    };

    return (
        <div className="space-y-6" dir={isRTL ? "rtl" : "ltr"}>
            <div className="flex items-center justify-between">
                <div className={isRTL ? "text-right" : "text-left"}>
                    <h1 className="text-2xl font-bold text-slate-900">{labels.overview}</h1>
                    <p className="text-sm text-slate-500">{labels.sub}</p>
                </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                {stats.map(({ label, value, icon: Icon, accent }) => (
                    <div key={label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_12px_30px_rgba(15,23,42,0.05)]">
                        <div className="flex items-center justify-between">
                            <div className={`rounded-xl p-3 ${accent}`}><Icon className="h-5 w-5" /></div>
                            <ArrowUpRight className="h-4 w-4 text-slate-400" />
                        </div>
                        <p className="mt-5 text-2xl font-bold text-slate-900">{value}</p>
                        <p className="mt-1 text-sm text-slate-500">{label}</p>
                    </div>
                ))}
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_12px_30px_rgba(15,23,42,0.05)]">
                    <h2 className="mb-4 text-lg font-semibold text-slate-900">{labels.recentBookings}</h2>
                    <div className="space-y-3">
                        {(data?.recentBookings || []).slice(0, 5).map((booking: any) => (
                            <div key={booking._id} className={`flex items-center justify-between border-b border-slate-100 pb-3 last:border-0 last:pb-0 ${isRTL ? "flex-row-reverse" : ""}`}>
                                <div className={isRTL ? "text-right" : "text-left"}>
                                    <p className="font-medium text-slate-800">{booking.invoiceId || labels.unknown}</p>
                                    <p className="text-xs text-slate-500">{translateStatus(booking.status)}</p>
                                </div>
                                <span className="text-sm font-semibold text-slate-700">${Number(booking.InvoiceValue || 0).toLocaleString()}</span>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_12px_30px_rgba(15,23,42,0.05)]">
                    <h2 className="mb-4 text-lg font-semibold text-slate-900">{labels.recentUsers}</h2>
                    <div className="space-y-3">
                        {(data?.recentUsers || []).slice(0, 5).map((user: any) => (
                            <div key={user._id} className={`flex items-center justify-between border-b border-slate-100 pb-3 last:border-0 last:pb-0 ${isRTL ? "flex-row-reverse" : ""}`}>
                                <div className={isRTL ? "text-right" : "text-left"}>
                                    <p className="font-medium text-slate-800">{user.name || user.email}</p>
                                    <p className="text-xs text-slate-500">{translateRole(user.role)}</p>
                                </div>
                                <span className="rounded-full bg-slate-100 px-2 py-1 text-xs text-slate-600">{user.emailVerified ? labels.verified : labels.pending}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
