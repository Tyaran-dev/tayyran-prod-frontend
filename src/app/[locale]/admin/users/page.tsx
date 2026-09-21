"use client";

import { useEffect, useState } from "react";
import { useLocale } from "next-intl";
import api from "@/utils/axios";
import { ResponsiveTable } from "@/components/admin/ResponsiveTable";

export default function AdminUsersPage() {
    const locale = useLocale();
    const isRTL = locale === "ar";
    const [users, setUsers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalUsers, setTotalUsers] = useState(0);

    useEffect(() => {
        const load = async () => {
            try {
                setLoading(true);
                const res = await api.get("/admin/getusers", { params: { page, limit: 20 } });
                setUsers(res.data.users || []);
                setTotalPages(res.data.meta?.totalPages || 1);
                setTotalUsers(res.data.meta?.total || 0);
            } catch (err: any) {
                setError(err?.response?.data?.message || "Unable to load users");
            } finally {
                setLoading(false);
            }
        };

        load();
    }, [page]);

    if (loading) return <div className="rounded-xl border bg-white p-8 text-center text-slate-500">Loading users...</div>;
    if (error) return <div className="rounded-xl border border-red-200 bg-red-50 p-8 text-red-700">{error}</div>;

    const columns = [
        { key: "name", header: isRTL ? "الاسم" : "Name", render: (row: any) => row.name || row.email || "—" },
        { key: "email", header: isRTL ? "البريد" : "Email", render: (row: any) => row.email || "—" },
        { key: "role", header: isRTL ? "الدور" : "Role", render: (row: any) => row.role || "member" },
        {
            key: "verified",
            header: isRTL ? "البريد الإلكتروني" : "Email status",
            render: (row: any) => (
                <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${row.emailVerified ? "bg-brand-green/10 text-brand-green" : "bg-brand-amber/30 text-slate-800"}`}>
                    {row.emailVerified ? (isRTL ? "موثق" : "Verified") : (isRTL ? "غير موثق" : "Unverified")}
                </span>
            ),
        },
        { key: "status", header: isRTL ? "العضوية" : "Membership", render: (row: any) => row.membershipStatus || (isRTL ? "قيد الانتظار" : "Pending") },
    ];

    return (
        <div className="space-y-4" dir={isRTL ? "rtl" : "ltr"}>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_12px_30px_rgba(15,23,42,0.05)]">
                <div className={`flex items-center justify-between ${isRTL ? "flex-row-reverse" : ""}`}>
                    <h1 className="text-2xl font-bold text-brand-navy">{isRTL ? "المستخدمون" : "Users"}</h1>
                    <span className="rounded-full bg-brand-green/10 px-3 py-1 text-sm font-semibold text-brand-green">
                        {isRTL ? `${totalUsers} مستخدم` : `${totalUsers} users`}
                    </span>
                </div>
            </div>
            <ResponsiveTable
                columns={columns}
                rows={users}
                getRowKey={(row) => String(row._id || row.email || Math.random())}
                emptyMessage={isRTL ? "لا توجد مستخدمين" : "No users found"}
                dir={isRTL ? "rtl" : "ltr"}
                page={page}
                totalPages={totalPages}
                onPageChange={setPage}
                paginationLabel={(current, total) => isRTL ? `صفحة ${current} من ${total}` : `Page ${current} of ${total}`}
            />
        </div>
    );
}
