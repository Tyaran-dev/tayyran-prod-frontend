"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useLocale } from "next-intl";
import { useAuthContext } from "@/context/AuthContext";
import api from "@/utils/axios";
import { ShieldCheck, Loader2, Send, CheckCircle2 } from "lucide-react";

export default function AdminVerifyPage() {
    const router = useRouter();
    const locale = useLocale();
    const isRTL = locale === "ar";
    const { user, adminOtpVerified, setAdminOtpVerified, fetchAdminOtpStatus } = useAuthContext();
    const [otp, setOtp] = useState(Array(6).fill(""));
    const [isLoading, setIsLoading] = useState(false);
    const [isSending, setIsSending] = useState(false);
    const [error, setError] = useState("");
    const [cooldown, setCooldown] = useState(0);
    const hasAutoRequested = useRef(false);

    // Redirect if already verified
    useEffect(() => {
        if (user && user.role === "admin" && adminOtpVerified) {
            router.replace(`/${locale}/admin`);
        }
    }, [user, adminOtpVerified, locale, router]);

    // Auto-request OTP once when user is first available
    useEffect(() => {
        if (user && user.role === "admin" && !adminOtpVerified && !hasAutoRequested.current) {
            hasAutoRequested.current = true;
            handleCodeRequest();
        }
    }, [user]);

    useEffect(() => {
        if (cooldown <= 0) return;
        const timer = setTimeout(() => setCooldown((value) => value - 1), 1000);
        return () => clearTimeout(timer);
    }, [cooldown]);

    const handleCodeRequest = async () => {
        setError("");
        setIsSending(true);

        try {
            await api.post("/admin/auth/otp/request");
            setCooldown(30);
        } catch (err: any) {
            setError(err?.response?.data?.message || "Unable to send verification code");
        } finally {
            setIsSending(false);
        }
    };

    const handleOtpChange = (index: number, value: string) => {
        if (!/^\d?$/.test(value)) return;
        const nextOtp = [...otp];
        nextOtp[index] = value.slice(-1);
        setOtp(nextOtp);

        if (value && index < 5) {
            const input = document.getElementById(`otp-${index + 1}`) as HTMLInputElement | null;
            input?.focus();
        }
    };

    const handleOtpPaste = (event: React.ClipboardEvent<HTMLInputElement>) => {
        event.preventDefault();
        const pastedCode = event.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
        if (!pastedCode) return;

        const nextOtp = Array(6).fill("");
        pastedCode.split("").forEach((digit, index) => {
            nextOtp[index] = digit;
        });
        setOtp(nextOtp);
        document.getElementById(`otp-${Math.min(pastedCode.length, 6) - 1}`)?.focus();
    };

    const handleSubmit = async (event: React.FormEvent) => {
        event.preventDefault();
        const code = otp.join("");
        if (code.length !== 6) {
            setError("Please enter the 6-digit code");
            return;
        }

        setIsLoading(true);
        setError("");

        try {
            await api.post("/admin/auth/otp/verify", { otp: code });
            const verified = await fetchAdminOtpStatus();
            setAdminOtpVerified(verified);
            if (verified) {
                router.replace(`/${locale}/admin`);
            } else {
                setError("Verification did not complete. Please try again.");
            }
        } catch (err: any) {
            setError(err?.response?.data?.message || "Invalid or expired code");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex min-h-[70vh] items-center justify-center bg-gradient-to-br from-slate-50 via-white to-indigo-50 px-4 py-10" dir={isRTL ? "rtl" : "ltr"}>
            <div className="w-full max-w-md rounded-[28px] border border-slate-200 bg-white p-6 shadow-[0_20px_70px_rgba(15,23,42,0.08)]">
                <div className={`mb-6 flex items-center justify-center gap-3 text-indigo-600 ${isRTL ? "flex-row-reverse" : ""}`}>
                    <ShieldCheck className="h-8 w-8 text-brand-navy" />
                    <h1 className="text-2xl font-bold text-brand-navy">{isRTL ? "تحقق الإدارة" : "Admin verification"}</h1>
                </div>

                <p className={`mb-6 text-center text-sm text-brand-navy ${isRTL ? "text-right" : "text-left"}`}>
                    {isRTL
                        ? "أدخل رمز التحقق المكوّن من 6 أرقام المرسل إلى بريدك الإلكتروني لاستمرار الوصول إلى لوحة الإدارة."
                        : "Enter the 6-digit code sent to your admin email to continue to the dashboard."}
                </p>

                <button
                    type="button"
                    onClick={handleCodeRequest}
                    disabled={isSending || cooldown > 0}
                    className="mb-5 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-brand-navy px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/20 transition hover:scale-[1.01] hover:shadow-xl disabled:cursor-not-allowed disabled:from-slate-300 disabled:to-slate-300"
                >
                    {isSending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                    {cooldown > 0 ? (isRTL ? `إعادة الإرسال (${cooldown}s)` : `Send code again (${cooldown}s)`) : isRTL ? "إرسال الرمز" : "Send code"}
                </button>

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="flex justify-center gap-2">
                        {otp.map((digit, index) => (
                            <input
                                key={index}
                                id={`otp-${index}`}
                                type="text"
                                inputMode="numeric"
                                dir="ltr"
                                maxLength={1}
                                value={digit}
                                onChange={(event) => handleOtpChange(index, event.target.value)}
                                onPaste={handleOtpPaste}
                                autoComplete={index === 0 ? "one-time-code" : "off"}
                                className="h-12 w-12 rounded-xl border border-slate-300 bg-slate-50 text-center text-lg font-semibold outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-100"
                            />
                        ))}
                    </div>

                    {error && (
                        <div className="rounded-2xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                            {error}
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={isLoading}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-greenGradient px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-300"
                    >
                        {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
                        {isRTL ? "تأكيد الرمز" : "Verify code"}
                    </button>
                </form>
            </div>
        </div>
    );
}

