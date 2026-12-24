
import { useNavigate } from "react-router-dom";
import { LogOut } from "lucide-react";
import tokenService from "../services/tokenService";

function LogoutButton() {
    const navigate = useNavigate();

    const handleLogout = () => {
        tokenService.removeToken();
        navigate("/login", { replace: true });
    };

    return (
        <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 font-medium text-white hover:bg-red-700"
        >
            <LogOut size={18} />
            Logout
        </button>
    );
}

export default LogoutButton;
