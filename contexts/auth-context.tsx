"use client";

import type React from "react";
import { createContext, useContext, useEffect, useState } from "react";
import type { User, AuthState } from "@/lib/types";
import { storage } from "@/lib/storage";

interface AuthContextType extends AuthState {
    login: (email: string, password: string) => Promise<boolean>;
    signup: (
        email: string,
        password: string,
        name: string,
        interests: string[]
    ) => Promise<boolean>;
    logout: () => void;
    updateProfile: (updates: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [authState, setAuthState] = useState<AuthState>({
        user: null,
        isAuthenticated: false,
        isLoading: true,
    });

    useEffect(() => {
        const user = storage.getUser();
        setAuthState({
            user,
            isAuthenticated: !!user,
            isLoading: false,
        });
    }, []);

    const signup = async (
        email: string,
        password: string,
        name: string,
        interests: string[]
    ): Promise<boolean> => {
        try {
            // Simulate API call delay
            await new Promise((resolve) => setTimeout(resolve, 1000));

            // Create a simulated user
            const newUser: User = {
                id: "user-" + Date.now(),
                email,
                name,
                interests,
                createdAt: new Date().toISOString(),
            };

            storage.setUser(newUser);
            setAuthState({
                user: newUser,
                isAuthenticated: true,
                isLoading: false,
            });

            return true;
        } catch (error) {
            console.error("Signup error:", error);
            return false;
        }
    };

    const login = async (email: string, password: string): Promise<boolean> => {
        try {
            // Simulate API call delay
            await new Promise((resolve) => setTimeout(resolve, 1000));

            // In a real app, you'd validate credentials against an API
            // For demo, just create a user object with the email
            const user: User = {
                id: "user-" + Date.now(),
                email,
                name: email.split("@")[0],
                interests: [],
                createdAt: new Date().toISOString(),
            };

            storage.setUser(user);
            setAuthState({
                user,
                isAuthenticated: true,
                isLoading: false,
            });

            return true;
        } catch (error) {
            console.error("Login error:", error);
            return false;
        }
    };

    const logout = () => {
        storage.removeUser();
        setAuthState({
            user: null,
            isAuthenticated: false,
            isLoading: false,
        });
    };

    const updateProfile = (updates: Partial<User>) => {
        const updatedUser = storage.updateUser(updates);
        if (updatedUser) {
            setAuthState((prev) => ({
                ...prev,
                user: updatedUser,
            }));
        }
    };

    return (
        <AuthContext.Provider
            value={{
                ...authState,
                login,
                signup,
                logout,
                updateProfile,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
}
