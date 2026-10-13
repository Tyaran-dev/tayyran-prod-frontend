"use client";

import React from "react";

type Column<T> = {
    key: string;
    header: string;
    render: (row: T) => React.ReactNode;
    className?: string;
};

type ResponsiveTableProps<T> = {
    columns: Column<T>[];
    rows: T[];
    getRowKey: (row: T, index: number) => string;
    actions?: (row: T) => React.ReactNode;
    emptyMessage?: string;
    dir?: "ltr" | "rtl";
    page?: number;
    totalPages?: number;
    onPageChange?: (page: number) => void;
    paginationLabel?: (page: number, totalPages: number) => string;
};

export function ResponsiveTable<T>({
    columns,
    rows,
    getRowKey,
    actions,
    emptyMessage = "No records found",
    dir = "ltr",
    page,
    totalPages,
    onPageChange,
    paginationLabel,
}: ResponsiveTableProps<T>) {
    const isRTL = dir === "rtl";
    const hasPagination = page !== undefined && totalPages !== undefined && totalPages > 1 && onPageChange;
    const firstVisiblePage = Math.max(1, Math.min(page! - 2, totalPages! - 4));
    const visiblePages = Array.from({ length: Math.min(5, totalPages || 0) }, (_, index) => firstVisiblePage + index);

    if (!rows.length) {
        return (
            <div className="rounded-2xl border border-slate-200 bg-white px-6 py-10 text-center text-sm text-slate-500 shadow-sm">
                {emptyMessage}
            </div>
        );
    }

    return (
        <div dir={dir}>
            <div className="hidden md:block overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_10px_30px_rgba(15,23,42,0.06)]">
                <table className={`min-w-full divide-y divide-slate-200 ${isRTL ? "text-right" : "text-left"}`}>
                    <thead className="bg-slate-50/90">
                        <tr>
                            {columns.map((column) => (
                                <th
                                    key={column.key}
                                    className={`px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-600 ${column.className || ""} ${isRTL ? "text-right" : "text-left"}`}
                                >
                                    {column.header}
                                </th>
                            ))}
                            {actions && (
                                <th className={`px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-600 ${isRTL ? "text-left" : "text-right"}`}>
                                    Actions
                                </th>
                            )}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 bg-white">
                        {rows.map((row, index) => (
                            <tr key={getRowKey(row, index)} className="transition-colors hover:bg-slate-50/80">
                                {columns.map((column) => (
                                    <td
                                        key={`${getRowKey(row, index)}-${column.key}`}
                                        className={`px-4 py-3 text-sm text-slate-700 ${column.className || ""} ${isRTL ? "text-right" : "text-left"}`}
                                    >
                                        {column.render(row)}
                                    </td>
                                ))}
                                {actions && (
                                    <td className={`px-4 py-3 ${isRTL ? "text-left" : "text-right"}`}>{actions(row)}</td>
                                )}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <div className="space-y-3 md:hidden">
                {rows.map((row, index) => (
                    <div key={getRowKey(row, index)} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_8px_24px_rgba(15,23,42,0.04)]">
                        {columns.map((column, colIndex) => (
                            <div
                                key={`${getRowKey(row, index)}-mobile-${column.key}`}
                                className={`flex items-start gap-4 border-b border-slate-100 py-2 last:border-b-0 ${isRTL ? "flex-row-reverse" : ""}`}
                            >
                                <span className="min-w-[110px] text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-500">
                                    {column.header}
                                </span>
                                <span className={`flex-1 text-sm text-slate-700 ${colIndex === 0 ? "font-semibold text-slate-900" : ""}`}>
                                    {column.render(row)}
                                </span>
                            </div>
                        ))}
                        {actions && <div className={`mt-3 flex flex-wrap gap-2 ${isRTL ? "justify-end" : "justify-start"}`}>{actions(row)}</div>}
                    </div>
                ))}
            </div>

            {hasPagination && (
                <div className={`mt-4 flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm ${isRTL ? "flex-row-reverse" : ""}`}>
                    <button
                        type="button"
                        onClick={() => onPageChange(Math.max(1, page - 1))}
                        disabled={page <= 1}
                        className="rounded-lg border border-brand-green px-3 py-2 text-sm font-semibold text-brand-green transition hover:bg-brand-green hover:text-white disabled:cursor-not-allowed disabled:border-slate-200 disabled:text-slate-300 disabled:hover:bg-transparent disabled:hover:text-slate-300"
                    >
                        {isRTL ? "السابق" : "Previous"}
                    </button>
                    <div className="flex items-center gap-1">
                        {visiblePages.map((pageNumber) => (
                            <button
                                key={pageNumber}
                                type="button"
                                onClick={() => onPageChange(pageNumber)}
                                aria-current={pageNumber === page ? "page" : undefined}
                                className={`h-9 min-w-9 rounded-lg px-2 text-sm font-semibold transition ${pageNumber === page ? "bg-brand-green text-white shadow-sm" : "text-slate-600 hover:bg-brand-green/10 hover:text-brand-green"}`}
                            >
                                {pageNumber}
                            </button>
                        ))}
                    </div>
                    <button
                        type="button"
                        onClick={() => onPageChange(Math.min(totalPages, page + 1))}
                        disabled={page >= totalPages}
                        className="rounded-lg border border-brand-green px-3 py-2 text-sm font-semibold text-brand-green transition hover:bg-brand-green hover:text-white disabled:cursor-not-allowed disabled:border-slate-200 disabled:text-slate-300 disabled:hover:bg-transparent disabled:hover:text-slate-300"
                    >
                        {isRTL ? "التالي" : "Next"}
                    </button>
                </div>
            )}
        </div>
    );
}
