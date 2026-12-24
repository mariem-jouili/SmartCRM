import { useCallback, useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import {
    ArrowUpRight, BriefcaseBusiness, Mail, MessageSquare, Phone,
    RefreshCw, StickyNote, Trophy, Users,
} from "lucide-react";
import ActivityCharts from "../components/ActivityCharts";
import Alert from "../components/Alert";
import clientService from "../services/clientService";
import interactionService from "../services/interactionService";
import opportunityService from "../services/opportunityService";
import { summarize } from "./dashboardStats";

const stageColors = {
    new: "bg-blue-500", qualified: "bg-indigo-500", proposal: "bg-purple-500",
    negotiation: "bg-amber-500", won: "bg-emerald-500", lost: "bg-red-400",
};
const icons = { call: Phone, email: Mail, meeting: Users, note: StickyNote };
const amount = new Intl.NumberFormat("en", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const day = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeZone: "UTC" });
const time = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short" });
const panel = "min-w-0 rounded-xl border border-gray-200 bg-white p-5 shadow-sm";

function Metric({ to, icon: Icon, color, title, value, detail }) {
    return (
        <Link to={to} className={panel + " metric group hover:border-blue-300"}>
            <div className="flex items-center gap-2 text-sm font-medium text-gray-600">
                <span className={`rounded-lg p-2 ${color}`}><Icon size={18} /></span>
                {title}
                <ArrowUpRight size={16} className="ml-auto text-gray-400 group-hover:text-blue-600" />
            </div>
            <p className="mt-4 break-words text-2xl font-bold tabular-nums">{value}</p>
            <p className="mt-1 text-sm text-gray-500">{detail}</p>
        </Link>
    );
}

function Heading({ children, to }) {
    return (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-semibold">{children}</h2>
            <Link to={to} className="text-sm font-medium text-blue-700 hover:underline">
                View all<span className="sr-only"> {children}</span>
            </Link>
        </div>
    );
}

function Overview({ data, admin }) {
    const { clients, opportunities, interactions, updated } = data;
    const stats = summarize(opportunities);
    const today = new Date(updated.getTime() - updated.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    const largest = Math.max(1, ...Object.values(stats.stages));

    return (
        <>
            <div className="grid gap-4 min-[520px]:grid-cols-2 xl:grid-cols-4">
                <Metric to="/clients" icon={Users} color="bg-blue-50 text-blue-700" title="Clients"
                        value={clients.length} detail={admin
                            ? clients.filter(client => !client.salesAgents?.length).length + " unassigned"
                            : "Assigned to you"} />
                <Metric to="/opportunities" icon={BriefcaseBusiness} color="bg-indigo-50 text-indigo-700"
                        title="Open pipeline" value={amount.format(stats.openValue)}
                        detail={stats.openCount === 1 ? "1 open opportunity" : stats.openCount + " open opportunities"} />
                <Metric to="/opportunities" icon={Trophy} color="bg-emerald-50 text-emerald-700"
                        title="Won value" value={amount.format(stats.wonValue)}
                        detail={stats.winRate === null ? "No closed opportunities" :
                            `${stats.stages.won} won · ${stats.winRate}% of closed deals`} />
                <Metric to="/interactions" icon={MessageSquare} color="bg-purple-50 text-purple-700"
                        title="Interactions" value={interactions.length} detail="All recorded activity" />
            </div>

            <ActivityCharts interactions={interactions} updated={updated} />

            <div className="grid gap-5 xl:grid-cols-2">
                <section className={panel}>
                    <Heading to="/opportunities">Opportunities by stage</Heading>
                    <p className="mb-5 text-sm text-gray-500">{opportunities.length === 1 ? "1 opportunity" : opportunities.length + " opportunities"}</p>
                    <dl className="space-y-5">
                        {Object.entries(stats.stages).map(([stage, count]) => (
                            <div key={stage} className="flex items-center gap-3 text-sm">
                                <dt className="w-24 capitalize text-gray-600">{stage}</dt>
                                <dd className="flex flex-1 items-center gap-3">
                                    <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-gray-100">
                                        <div className={`h-full rounded-full ${stageColors[stage]}`}
                                             style={{ width: count / largest * 100 + "%" }} />
                                    </div>
                                    <span className="w-8 text-right font-semibold">{count}</span>
                                </dd>
                            </div>
                        ))}
                    </dl>
                </section>

                <section className={panel}>
                    <Heading to="/opportunities">Expected closing dates</Heading>
                    {!stats.deadlines.length && <p className="text-sm text-gray-500">No open opportunities with a closing date.</p>}
                    <ul className="divide-y divide-gray-100 text-sm">
                        {stats.deadlines.map(deal => {
                            const due = deal.expectedCloseDate.slice(0, 10);
                            return (
                                <li key={deal._id} className="flex items-center justify-between gap-3 py-3">
                                    <div className="min-w-0">
                                        <p className="truncate font-semibold" title={deal.title}>{deal.title}</p>
                                        <p className="truncate text-gray-500">{deal.client?.name} · {amount.format(deal.amount)}</p>
                                    </div>
                                    <time dateTime={due} className={due < today ? "text-right text-red-700" : "text-right text-gray-600"}>
                                        {due < today && <span className="block text-xs font-semibold">Overdue</span>}
                                        {due === today ? "Today" : day.format(new Date(due))}
                                    </time>
                                </li>
                            );
                        })}
                    </ul>
                </section>
            </div>

            <section className={panel}>
                <Heading to="/interactions">Recent interactions</Heading>
                {!interactions.length && <p className="text-sm text-gray-500">No interactions recorded yet.</p>}
                <ul className="divide-y divide-gray-100">
                    {interactions.slice(0, 5).map(item => {
                        const Icon = icons[item.type] || MessageSquare;
                        return (
                            <li key={item._id} className="flex items-center gap-3 py-3 text-sm">
                                <span className="rounded-full bg-blue-50 p-2 text-blue-700"><Icon size={17} /></span>
                                <div className="min-w-0 flex-1">
                                    <p className="font-semibold"><span className="capitalize">{item.type}</span> · {item.client?.name}</p>
                                    <p className="truncate text-gray-600" title={item.description}>{item.description}</p>
                                </div>
                                <div className="max-w-[42%] break-words text-right text-xs text-gray-500">
                                    {admin && <p className="font-medium text-gray-700">{item.user?.name}</p>}
                                    {item.date && <time dateTime={item.date}>{time.format(new Date(item.date))}</time>}
                                </div>
                            </li>
                        );
                    })}
                </ul>
            </section>
        </>
    );
}

function Workspace({ admin }) {
    const [data, setData] = useState(null);
    const [failed, setFailed] = useState(false);
    const [loading, setLoading] = useState(true);
    const pending = useRef(null);

    const refresh = useCallback(async () => {
        if (pending.current) return;
        const request = Promise.all([
            clientService.getClients(),
            opportunityService.getOpportunities(),
            interactionService.getInteractions(),
        ]);
        pending.current = request;
        setLoading(true);
        try {
            const [clients, opportunities, { interactions }] = await request;
            if (pending.current !== request) return;
            setData({ clients, opportunities, interactions, updated: new Date() });
            setFailed(false);
        } catch {
            if (pending.current === request) setFailed(true);
        } finally {
            if (pending.current === request) {
                pending.current = null;
                setLoading(false);
            }
        }
    }, []);

    useEffect(() => {
        const whenVisible = () => {
            if (!document.hidden) refresh();
        };
        whenVisible();
        const timer = setInterval(whenVisible, 60000);
        document.addEventListener("visibilitychange", whenVisible);
        return () => {
            pending.current = null;
            clearInterval(timer);
            document.removeEventListener("visibilitychange", whenVisible);
        };
    }, [refresh]);

    return (
        <div className="space-y-5 text-slate-900">
            <header className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-3xl font-bold">Dashboard</h1>
                    <p className="mt-1 text-sm text-gray-500">
                        {admin ? "Team overview" : "My sales activity"}
                        {data && " · Updated " + time.format(data.updated)}
                    </p>
                </div>
                <button onClick={refresh} disabled={loading}
                        className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60">
                    <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
                    {failed ? "Retry" : "Refresh"}
                </button>
            </header>
            {failed && <Alert type="error" message={data
                ? "Refresh failed. Showing the last available data."
                : "Could not load the dashboard. Please try again."} />}
            {loading && !data && <p role="status">Loading dashboard…</p>}
            {data && <Overview data={data} admin={admin} />}
        </div>
    );
}

export default function Dashboard() {
    const user = useSelector(state => state.auth.user);
    return user && <Workspace key={user.id ?? user._id ?? user.email} admin={user.role === "admin"} />;
}
