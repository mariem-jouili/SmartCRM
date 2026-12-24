
import { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import tokenService from "../services/tokenService";
import authService from "../services/authService";

function ProtectedRoute() {
    const [status, setStatus] = useState("loading");

    useEffect(() => {
        let active = true;

        const checkAuth = async () => {
            const token = tokenService.getToken();

            if (!token) {
                if (active) setStatus("unauthenticated");
                return;
            }

            try {
                await authService.getMe();

                if (active) setStatus("authenticated");
            } catch (error) {
                if (active) {
                    setStatus(
                        error.response?.status === 401
                            ? "unauthenticated"
                            : "error"
                    );
                }
            }
        };

        checkAuth();

        return () => {
            active = false;
        };
    }, []);

    if (status === "loading") {
        return (
            <div className="flex min-h-screen items-center justify-center">
                Checking authentication...
            </div>
        );
    }

    if (status === "error") {
        return (
            <div className="flex min-h-screen items-center justify-center">
                Unable to verify your session. Please refresh the page.
            </div>
        );
    }

    if (status === "unauthenticated") {
        return <Navigate to="/login" replace />;
    }

    return <Outlet />;
}

export default ProtectedRoute;
