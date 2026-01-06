'use client';

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { User as PrivyUser, useLogin, useLogout } from "@privy-io/react-auth";
import { toast } from "sonner";
import { useEffect, useState } from "react";

// 1. The Internal Zustand Store for State Management
interface AuthState {
    user: PrivyUser | null;
    isAuthenticated: boolean;
    hasHydrated: boolean;
    setUser: (user: PrivyUser | null) => void;
    setIsAuthenticated: (val: boolean) => void;
    setHasHydrated: (val: boolean) => void;
    reset: () => void;
}

const useAuthBase = create<AuthState>()(
    persist(
        (set) => ({
            user: null,
            isAuthenticated: false,
            hasHydrated: false,
            setUser: (user) => set({ user }),
            setIsAuthenticated: (isAuthenticated) => set({ isAuthenticated }),
            setHasHydrated: (val) => set({ hasHydrated: val }),
            reset: () => set({ user: null, isAuthenticated: false }),
        }),
        {
            name: "auth-storage",
            storage: createJSONStorage(() => localStorage),
            onRehydrateStorage: () => (state) => {
                state?.setHasHydrated(true);
            },
        }
    )
);

export const useAuthStore = () => {
    const store = useAuthBase();

    const { login: privyLogin } = useLogin({
        onComplete: async ({ user }) => {
            try {
                store.setUser(user);
                store.setIsAuthenticated(true);

                toast.success(`Login successful \n Welcome back ${user.phone?.number || ""}!`);

                // Check for redirect URL
                const redirectUrl = localStorage.getItem('redirectAfterLogin');
                if (redirectUrl) {
                    localStorage.removeItem('redirectAfterLogin');
                    window.location.href = redirectUrl;
                }
            } catch (err: any) {
                console.error("Auth sync error:", err);
                toast.error("Authentication Error", err.message || "Unable to sync login");
            }
        },
        onError: (error) => {
            console.log("Privy login error:", error);
            if(error === "exited_auth_flow") {
                return;
            }
            toast.error("Login failed \n Failed to authenticate");
        }
    });

    const { logout: privyLogout } = useLogout({
        onSuccess: () => {
            store.reset();
            toast.success("Logged out \n You have been successfully logged out");
        }
    });

    const verifyCode = async (_code: string): Promise<boolean> => {
        // Placeholder verification logic as requested
        // In a real Privy flow, verification is often handled within the login modal
        toast.success("Verification successful \n You are now logged in");
        return true;
    };

    const login = async () => {
        // Wrapper to handle async expectation
        privyLogin();
    };

    const logout = async () => {
        // Wrapper to handle async expectation
        await privyLogout();
        // store.reset() is called in onSuccess of useLogout
    };

    // Derived loading state
    const isLoading = !store.hasHydrated;

    return {
        user: store.user,
        isAuthenticated: store.isAuthenticated,
        isLoading,
        login,
        logout,
        verifyCode,
        setUser: store.setUser, // Expose internal setters if needed
    };
};

// Export the base store if direct state access without actions is needed elsewhere
export const useAuthState = useAuthBase;