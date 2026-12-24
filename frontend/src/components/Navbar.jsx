import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { Menu, PanelsTopLeft } from "lucide-react";
import LogoutButton from "./LogoutButton";

export default function Navbar({ open }) {
    const user = useSelector(state => state.auth.user);
    return (
        <header className="sticky top-0 z-20 flex h-16 items-center gap-2 border-b border-slate-200 bg-white/95 px-3 backdrop-blur sm:gap-4 sm:px-6 lg:h-18 xl:px-8">
            <button aria-label="Open menu" aria-haspopup="dialog" aria-controls="navigation"
                    className="rounded-lg p-2 hover:bg-slate-100 lg:hidden" onClick={open}>
                <Menu size={22} />
            </button>
            <span className="font-bold text-slate-900 lg:hidden">SmartCRM</span>
            <span className="hidden items-center gap-2 text-sm font-medium text-slate-600 lg:flex">
                <PanelsTopLeft size={18} /> Workspace
            </span>
            <Link to="/profile" aria-label="My profile" className="ml-auto flex min-w-0 items-center gap-3 rounded-lg p-1 hover:bg-slate-50">
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-blue-100 text-sm font-bold text-blue-800">
                    {user?.name?.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join("").toUpperCase()}
                </span>
                <div className="hidden min-w-0 sm:block">
                    <p className="max-w-52 truncate text-sm font-semibold">{user?.name}</p>
                    <p className="text-xs text-slate-500">{user?.role === "admin" ? "Administrator" : "Commercial"}</p>
                </div>
            </Link>
            <LogoutButton />
        </header>
    );
}
