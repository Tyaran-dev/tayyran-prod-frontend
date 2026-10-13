"use client";
import { createContext, useContext, useEffect, useState } from "react";
import { getUserData } from "@/utils/auth";
import { getAccessToken } from "@/utils/token";
import { useRouter } from "next/navigation";
import api from "@/utils/axios";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null); // null = loading, false = not logged in
    const [adminOtpVerified, setAdminOtpVerified] = useState(false);
    const [isAdminOtpChecking, setIsAdminOtpChecking] = useState(false);
    const router = useRouter();

    const fetchAdminOtpStatus = async () => {
        if (typeof window === "undefined") return false;
        const token = getAccessToken();
        if (!token) return false;

        try {
            setIsAdminOtpChecking(true);
            const response = await api.get("/admin/auth/otp/status", { withCredentials: true });
            const verified = !!response?.data?.verified;
            setAdminOtpVerified(verified);
            return verified;
        } catch (error) {
            setAdminOtpVerified(false);
            return false;
        } finally {
            setIsAdminOtpChecking(false);
        }
    };

    useEffect(() => {
        const fetchUser = async () => {
            const token = getAccessToken();
            if (!token) {
                setUser(false);
                setAdminOtpVerified(false);
                return;
            }

            const userData = await getUserData();

            if (!userData) {
                setUser(false);
                setAdminOtpVerified(false);
            } else {
                setUser(userData);
                if (userData?.role === "admin") {
                    await fetchAdminOtpStatus();
                } else {
                    setAdminOtpVerified(false);
                }
            }
        };

        fetchUser();
    }, []);

    const logout = async () => {
        try {
            await api.post("/auth/logout", {}, { withCredentials: true });
        } catch (error) {
            console.error("Logout API failed:", error);
        } finally {
            localStorage.removeItem("accessToken");
            localStorage.removeItem("userData");
            setUser(false);
            setAdminOtpVerified(false);
            router.replace("/");
        }
    };

    return (
        <AuthContext.Provider value={{ user, setUser, logout, adminOtpVerified, setAdminOtpVerified, isAdminOtpChecking, fetchAdminOtpStatus }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuthContext = () => useContext(AuthContext);
