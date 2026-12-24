
import { NavLink } from "react-router-dom";
import { useSelector } from "react-redux";
import {
    LayoutDashboard,
    Users,
    BriefcaseBusiness,
    MessageSquare,
    UserCircle,
    ShieldCheck,
} from "lucide-react";

function Sidebar() {
    const user = useSelector((state) => state.auth.user);

    const menuItems = [
        {
            label: "Dashboard",
            path: "/dashboard",
            icon: LayoutDashboard,
        },
        {
            label: "Clients",
            path: "/clients",
            icon: Users,
        },
        {
            label: "Opportunities",
            path: "/opportunities",
            icon: BriefcaseBusiness,
        },
        {
            label: "Interactions",
            path: "/interactions",
            icon: MessageSquare,
        },
        {
            label: "My Profile",
            path: "/profile",
            icon: UserCircle,
        },
    ];

    if (user?.role === "admin") {
        menuItems.push({
            label: "Users",
            path: "/users",
            icon: ShieldCheck,
        });
    }

    return (
        <aside className="w-64 shrink-0 bg-slate-900 text-white min-h-screen">

            <div className="flex items-center gap-3 p-6 border-b border-slate-700">
                <Users className="w-8 h-8 text-blue-400" />

                <h1 className="text-2xl font-bold">
                    SmartCRM
                </h1>
            </div>

            <nav className="p-4 space-y-2">
                {menuItems.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        className={({ isActive }) =>
                            `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                                isActive
                                    ? "bg-blue-600 text-white"
                                    : "text-slate-300 hover:bg-slate-800 hover:text-white"
                            }`
                        }
                    >
                        <item.icon className="w-5 h-5" />
                        <span>{item.label}</span>
                    </NavLink>
                ))}
            </nav>

        </aside>
    );
}

export default Sidebar;
