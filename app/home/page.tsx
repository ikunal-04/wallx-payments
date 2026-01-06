'use client';

import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/store/auth";
import Login from "@/components/login";

export default function Home() {
    const { isAuthenticated, logout } = useAuthStore();

    if (!isAuthenticated) {
        return <Login />;
    }

    return (
        <div>
            <h1>Home</h1>
            <Button onClick={() => logout()}>Logout</Button>
        </div>
    );
}