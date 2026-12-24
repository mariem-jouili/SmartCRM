
import { useEffect, useState } from "react";
import { Link, Outlet } from "react-router-dom";
import { ShieldAlert } from "lucide-react";
import authService from "../services/authService";

function RoleRoute({ allowedRoles }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    useEffect(() => {
        let active = true;

        const fetchUser = async () => {
            try {
                const data = await authService.getMe();

                if (active) {
                    setUser(data.user ?? data);
                }
            } catch {
                if (active) setError(true);
            } finally {
                if (active) setLoading(false);
            }
        };

        fetchUser();

        return () => {
            active = false;
        };
    }, []);

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center">
                Checking permissions...
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex min-h-screen items-center justify-center">
                Unable to verify permissions. Please refresh the page.
            </div>
        );
    }

    if (!user || !allowedRoles.includes(user.role)) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-slate-100 p-4">
                <div className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-lg">

                    <ShieldAlert
                        size={64}
                        className="mx-auto mb-4 text-red-500"
                    />

                    <h1 className="text-3xl font-bold text-slate-800">
                        403
                    </h1>

                    <h2 className="mt-2 text-xl font-semibold">
                        Access denied
                    </h2>

                    <p className="mt-3 text-slate-500">
                        You do not have permission to access this page.
                    </p>

                    <Link
                        to="/dashboard"
                        className="mt-6 inline-block rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
                    >
                        Back to Dashboard
                    </Link>

                </div>
            </div>
        );
    }

    return <Outlet />;
}

export default RoleRoute;
