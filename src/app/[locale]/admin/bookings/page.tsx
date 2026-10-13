"use client";

import { useEffect, useState } from "react";
import { useLocale } from "next-intl";
import api from "@/utils/axios";
import { ResponsiveTable } from "@/components/admin/ResponsiveTable";

export default function AdminBookingsPage() {
    const locale = useLocale();
    const isRTL = locale === "ar";
    const [bookings, setBookings] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [bookingType, setBookingType] = useState("");
    const [status, setStatus] = useState("");
    const [totalBookings, setTotalBookings] = useState(0);

    useEffect(() => {
        const load = async () => {
            try {
                setLoading(true);
                const res = await api.get("/admin/bookings", {
                    params: { page, limit: 20, bookingType: bookingType || undefined, status: status || undefined },
                });
                setBookings(res.data.bookings || []);
                setTotalPages(res.data.meta?.totalPages || 1);
                setTotalBookings(res.data.meta?.total || 0);
            } catch (err: any) {
                setError(err?.response?.data?.message || "Unable to load bookings");
            } finally {
                setLoading(false);
            }
        };

        load();
    }, [page, bookingType, status]);

    const updateFilter = (setter: (value: string) => void, value: string) => {
        setter(value);
        setPage(1);
    };

    if (loading) return <div className="rounded-xl border bg-white p-8 text-center text-slate-500">Loading bookings...</div>;
    if (error) return <div className="rounded-xl border border-red-200 bg-red-50 p-8 text-red-700">{error}</div>;

    const columns = [
        { key: "invoiceId", header: isRTL ? "الفاتورة" : "Invoice", render: (row: any) => row.invoiceId || "—" },
        { key: "status", header: isRTL ? "الحالة" : "Status", render: (row: any) => <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${row.status === "CONFIRMED" ? "bg-brand-green/10 text-brand-green" : "bg-red-100 text-red-700"}`}>{row.status || "—"}</span> },
        { key: "bookingType", header: isRTL ? "النوع" : "Type", render: (row: any) => <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${row.bookingType === "flight" ? "bg-brand-navy/10 text-brand-navy" : "bg-brand-amber/30 text-slate-800"}`}>{row.bookingType === "flight" ? (isRTL ? "رحلة" : "Flight") : row.bookingType === "hotel" ? (isRTL ? "فندق" : "Hotel") : row.bookingType || "—"}</span> },
        { key: "amount", header: isRTL ? "القيمة" : "Value", render: (row: any) => `$${Number(row.InvoiceValue || 0).toLocaleString()}` },
    ];

    return (
        <div className="space-y-4" dir={isRTL ? "rtl" : "ltr"}>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_12px_30px_rgba(15,23,42,0.05)]">
                <div className={`flex items-center justify-between ${isRTL ? "flex-row-reverse" : ""}`}>
                    <h1 className="text-2xl font-bold text-brand-navy">{isRTL ? "الحجوزات" : "Bookings"}</h1>
                    <span className="rounded-full bg-brand-navy/10 px-3 py-1 text-sm font-semibold text-brand-navy">
                        {isRTL ? `${totalBookings} حجز` : `${totalBookings} bookings`}
                    </span>
                </div>
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                    <label className="text-sm font-medium text-slate-600">
                        {isRTL ? "نوع الحجز" : "Booking type"}
                        <select value={bookingType} onChange={(event) => updateFilter(setBookingType, event.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-brand-green focus:ring-2 focus:ring-brand-green/20">
                            <option value="">{isRTL ? "كل الأنواع" : "All types"}</option>
                            <option value="flight">{isRTL ? "رحلات" : "Flights"}</option>
                            <option value="hotel">{isRTL ? "فنادق" : "Hotels"}</option>
                        </select>
                    </label>
                    <label className="text-sm font-medium text-slate-600">
                        {isRTL ? "حالة الحجز" : "Booking status"}
                        <select value={status} onChange={(event) => updateFilter(setStatus, event.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-brand-green focus:ring-2 focus:ring-brand-green/20">
                            <option value="">{isRTL ? "كل الحالات" : "All statuses"}</option>
                            <option value="CONFIRMED">{isRTL ? "مؤكد" : "Confirmed"}</option>
                            <option value="FAILED">{isRTL ? "فاشل" : "Failed"}</option>
                        </select>
                    </label>
                </div>
            </div>
            <ResponsiveTable
                columns={columns}
                rows={bookings}
                getRowKey={(row) => String(row._id || row.invoiceId || Math.random())}
                emptyMessage={isRTL ? "لا توجد حجوزات" : "No bookings found"}
                dir={isRTL ? "rtl" : "ltr"}
                page={page}
                totalPages={totalPages}
                onPageChange={setPage}
                paginationLabel={(current, total) => isRTL ? `صفحة ${current} من ${total}` : `Page ${current} of ${total}`}
            />
        </div>
    );
}
