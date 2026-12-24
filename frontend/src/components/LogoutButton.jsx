import { useNavigate } from "react-router-dom";
import { LogOut } from "lucide-react";
import { useDispatch } from "react-redux";
import { logout } from "../store/slices/authSlice";

function LogoutButton() {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const handleLogout = () => {
        dispatch(logout());
        navigate("/login", { replace: true });
    };

    return (
        <button
            type="button"
            onClick={handleLogout}
            aria-label="Logout" title="Logout" className="flex items-center gap-2 rounded-lg p-2.5 text-sm font-medium text-slate-600 hover:bg-red-50 hover:text-red-700"
        >
            <LogOut size={18} />
            <span className="hidden md:inline">Logout</span>
        </button>
    );
}

export default LogoutButton;
