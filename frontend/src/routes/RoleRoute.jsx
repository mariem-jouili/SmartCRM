import { useSelector } from "react-redux";
import { Link, Outlet } from "react-router-dom";
import { ShieldAlert } from "lucide-react";

function RoleRoute({ allowedRoles }) {
    const user = useSelector(
        (state) => state.auth.user
    );

    if (!user || !allowedRoles.includes(user.role)) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-100">
                <div className="bg-white p-8 rounded-xl shadow-lg text-center">

                    <ShieldAlert className="w-16 h-16 text-red-500 mx-auto mb-4" />

                    <h1 className="text-4xl font-bold text-gray-800 mb-2">
                        403
                    </h1>

                    <h2 className="text-xl font-semibold mb-2">
                        Access denied
                    </h2>

                    <p className="text-gray-500 mb-6">
                        You do not have permission to access this page.
                    </p>

                    <Link
                        to="/dashboard"
                        className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700"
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
