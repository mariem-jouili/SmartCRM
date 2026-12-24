import { NavLink } from "react-router-dom";
import { useSelector } from "react-redux";
import { LayoutDashboard, Users, BriefcaseBusiness, MessageSquare, UserCircle, ShieldCheck, X } from "lucide-react";

const workspace = [
    ["Dashboard", "/dashboard", LayoutDashboard],
    ["Clients", "/clients", Users],
    ["Opportunities", "/opportunities", BriefcaseBusiness],
    ["Interactions", "/interactions", MessageSquare],
];

function NavigationGroup({ title, links, close }) {
    return (
        <nav aria-label={title} className="space-y-1 px-4 pt-7">
            <p className="mb-3 px-3 text-[11px] font-semibold uppercase tracking-[0.15em] text-slate-400">{title}</p>
            {links.map(([label, path, Icon]) => (
                <NavLink key={path} to={path} onClick={close}
                         className={({ isActive }) => "flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-colors " +
                             (isActive ? "bg-blue-600 text-white shadow-sm" : "text-slate-300 hover:bg-slate-800 hover:text-white")}>
                    <Icon size={19} />{label}
                </NavLink>
            ))}
        </nav>
    );
}

export default function Sidebar({ close }) {
    const admin = useSelector(state => state.auth.user?.role === "admin");
    const account = [["My Profile", "/profile", UserCircle]];
    if (admin) account.push(["Users", "/users", ShieldCheck]);

    return (
        <div className="h-full overflow-y-auto bg-slate-900 pb-6 text-white">
            <div className="flex h-18 items-center gap-3 border-b border-white/10 px-6">
                <span className="rounded-xl bg-blue-600 p-2"><Users size={21} /></span>
                <span className="text-xl font-bold tracking-tight">SmartCRM</span>
                {close && <button onClick={close} aria-label="Close menu" className="ml-auto p-2"><X size={20} /></button>}
            </div>
            <NavigationGroup title="Workspace" links={workspace} close={close} />
            <NavigationGroup title="Account" links={account} close={close} />
        </div>
    );
}
