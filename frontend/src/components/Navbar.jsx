
import { useSelector } from "react-redux";
import { UserCircle } from "lucide-react";
import LogoutButton from "./LogoutButton";

function Navbar() {
    const user = useSelector((state) => state.auth.user);

    return (
        <header className="flex items-center justify-between gap-4 bg-white shadow-sm px-6 py-4">

            <h2 className="text-xl font-semibold text-gray-800">
                SmartCRM Workspace
            </h2>

            <div className="flex items-center gap-6">

                <div className="flex items-center gap-3">

                    <UserCircle className="w-10 h-10 text-blue-600" />

                    <div>
                        <p className="font-semibold text-gray-800">
                            {user?.name}
                        </p>

                        <p className="text-sm text-gray-500 capitalize">
                            {user?.role === "admin"
                                ? "Administrator"
                                : "Commercial"}
                        </p>
                    </div>

                </div>

                <LogoutButton />

            </div>

        </header>
    );
}

export default Navbar;
