import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import DataTable from "../components/DataTable";
import Modal from "../components/Modal";
import ConfirmDialog from "../components/ConfirmDialog";
import clientService from "../services/clientService";
import opportunityService from "../services/opportunityService";

const stages = {
    new: "bg-blue-50 text-blue-800",
    qualified: "bg-indigo-50 text-indigo-800",
    proposal: "bg-purple-50 text-purple-800",
    negotiation: "bg-amber-50 text-amber-800",
    won: "bg-emerald-50 text-emerald-800",
    lost: "bg-red-50 text-red-800",
};
const stageOptions = Object.keys(stages).map(stage => (
    <option key={stage} value={stage}>{stage[0].toUpperCase() + stage.slice(1)}</option>
));
const input = "block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-normal focus:outline-blue-600";
const primary = "flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50";
const amount = new Intl.NumberFormat("en", { minimumFractionDigits: 2, maximumFractionDigits: 20 });
const date = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeZone: "UTC" });

function Stage({ status }) {
    return <span className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${stages[status]}`}>{status}</span>;
}

function Contact({ person }) {
    return (
        <div>
            {person?.name || "—"}
            <span className="block text-xs text-gray-500">{person?.company || person?.email}</span>
        </div>
    );
}

const columns = [
    { key: "client", label: "Client", render: row => <Contact person={row.client} /> },
    { key: "amount", label: "Amount", render: row => <span className="font-semibold tabular-nums">{amount.format(row.amount)}</span> },
    { key: "status", label: "Stage", render: row => <Stage status={row.status} /> },
    { key: "expectedCloseDate", label: "Expected close", render: row =>
        row.expectedCloseDate ? date.format(new Date(row.expectedCloseDate)) : "—" },
    { key: "assignedTo", label: "Sales agent", render: row => <Contact person={row.assignedTo} /> },
];

function OpportunityDialog({ mode, row, close, saved }) {
    const [clients, setClients] = useState(null);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const creating = mode === "add";

    useEffect(() => {
        if (!creating) return;
        let active = true;
        clientService.getClients().then(data => {
            if (active) setClients(data);
        }).catch(() => {
            if (active) setError("Could not load clients. Close and try again.");
        });
        return () => { active = false; };
    }, [creating]);

    async function submit(event) {
        event.preventDefault();
        const data = Object.fromEntries(new FormData(event.currentTarget));
        data.title = data.title.trim();
        data.amount = Number(data.amount);
        data.expectedCloseDate ||= null;
        setBusy(true);
        setError("");
        try {
            const result = creating
                ? await opportunityService.createOpportunity(data)
                : await opportunityService.updateOpportunity(row._id, data);
            saved(result.opportunity);
        } catch (err) {
            setError(err.response?.data?.message || "Could not save the opportunity. Try again.");
            setBusy(false);
        }
    }

    async function remove() {
        setBusy(true);
        try {
            await opportunityService.deleteOpportunity(row._id);
            saved(row);
        } catch (err) {
            setError(err.response?.data?.message || "Could not delete the opportunity. Try again.");
            setBusy(false);
        }
    }

    if (mode === "delete") return (
        <ConfirmDialog isOpen title="Delete opportunity" onClose={close} onConfirm={remove} loading={busy}
                       message={<>Delete “{row.title}”? {error && <span role="alert" className="block text-red-700">{error}</span>}</>} />
    );

    if (mode === "view") return (
        <Modal isOpen title="Opportunity details" onClose={close}>
            <h3 className="mb-5 break-words text-lg font-semibold">{row.title}</h3>
            <dl className="grid grid-cols-2 gap-5 break-words text-sm">
                {columns.map(column => (
                    <div key={column.key}>
                        <dt className="mb-1 text-gray-500">{column.label}</dt>
                        <dd>{column.render(row)}</dd>
                    </div>
                ))}
                <div className="col-span-2">
                    <dt className="mb-1 text-gray-500">Description</dt>
                    <dd className="whitespace-pre-wrap">{row.description || "—"}</dd>
                </div>
            </dl>
        </Modal>
    );

    return (
        <Modal isOpen title={creating ? "Add opportunity" : "Edit opportunity"} onClose={() => !busy && close()}>
            <form onSubmit={submit} className="space-y-4 text-sm font-medium text-gray-700">
                {creating ? (
                    <label className="block">Client *
                        <select name="client" className={input} required defaultValue="" disabled={!clients?.length}>
                            <option value="" disabled>
                                {clients?.length ? "Select a client" : clients ? "No assigned clients" : error ? "Clients unavailable" : "Loading clients…"}
                            </option>
                            {clients?.map(c => <option key={c._id} value={c._id}>{c.name} · {c.company || c.email}</option>)}
                        </select>
                    </label>
                ) : <Contact person={row.client} />}
                {clients?.length === 0 && <p role="status">Ask an administrator to assign you a client first.</p>}
                <label className="block">Title *
                    <input className={input} name="title" required pattern=".*\S.*" defaultValue={row?.title} />
                </label>
                <div className="grid gap-4 sm:grid-cols-2">
                    <label>Amount *
                        <input className={input} name="amount" type="number" min="0" step="any" required defaultValue={row?.amount} />
                    </label>
                    <label>Stage
                        <select className={input} name="status" defaultValue={row?.status || "new"}>{stageOptions}</select>
                    </label>
                </div>
                <label className="block">Expected close date
                    <input className={input} type="date" name="expectedCloseDate" defaultValue={row?.expectedCloseDate?.slice(0, 10)} />
                </label>
                <label className="block">Description
                    <textarea className={input} name="description" rows={3} defaultValue={row?.description} />
                </label>
                {error && <p role="alert" className="text-red-700">{error}</p>}
                <div className="flex justify-end gap-4">
                    <button type="button" disabled={busy} onClick={close}>Cancel</button>
                    <button className={primary} disabled={busy || (creating && !clients?.length)}>
                        {busy ? "Saving…" : creating ? "Add opportunity" : "Save changes"}
                    </button>
                </div>
            </form>
        </Modal>
    );
}

export default function Opportunities() {
    const user = useSelector(state => state.auth.user);
    return <OpportunityList key={user?._id ?? user?.email} canManage={user?.role === "user"} />;
}

function OpportunityList({ canManage }) {
    const [rows, setRows] = useState(null);
    const [failed, setFailed] = useState(false);
    const [query, setQuery] = useState("");
    const [stage, setStage] = useState("");
    const [dialog, setDialog] = useState(null);

    useEffect(() => {
        if (failed) return;
        let active = true;
        opportunityService.getOpportunities().then(data => {
            if (active) setRows(data);
        }).catch(() => {
            if (active) setFailed(true);
        });
        return () => { active = false; };
    }, [failed]);

    function saved(record) {
        if (dialog.mode === "add") {
            setRows([record, ...rows]);
            setQuery("");
            setStage("");
        } else if (dialog.mode === "delete") {
            setRows(rows.filter(row => row._id !== record._id));
        } else {
            setRows(rows.map(row => row._id === record._id ? record : row));
        }
        setDialog(null);
    }

    if (failed) return (
        <div role="alert" className="space-y-3">
            <p>Could not load opportunities.</p>
            <button className={primary} onClick={() => setFailed(false)}>Retry</button>
        </div>
    );
    if (!rows) return <p role="status">Loading opportunities…</p>;

    const term = query.trim().toLowerCase();
    const visible = rows.filter(row => (!stage || stage === row.status) &&
        [row.title, row.client?.name, row.client?.company, row.assignedTo?.name]
            .some(value => value?.toLowerCase().includes(term)));

    const tableColumns = [
        { key: "title", label: "Opportunity", render: row => (
            <button className="text-left font-semibold text-blue-700 hover:underline [overflow-wrap:anywhere]"
                    onClick={() => setDialog({ mode: "view", row })}>{row.title}</button>
        ) },
        ...columns.filter(column => !canManage || column.key !== "assignedTo"),
    ];
    if (canManage) tableColumns.push({
        key: "actions", label: "Actions", render: row => (
            <div className="flex">
                <button title="Edit opportunity" aria-label={`Edit ${row.title}`} className="rounded-lg p-2 hover:bg-blue-50 hover:text-blue-700"
                        onClick={() => setDialog({ mode: "edit", row })}><Pencil size={17} /></button>
                <button title="Delete opportunity" aria-label={`Delete ${row.title}`} className="rounded-lg p-2 hover:bg-red-50 hover:text-red-700"
                        onClick={() => setDialog({ mode: "delete", row })}><Trash2 size={17} /></button>
            </div>
        )
    });

    return (
        <section className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="flex items-center gap-3 text-3xl font-bold text-slate-900">
                    Opportunities <span className="rounded-full bg-blue-100 px-3 py-1 text-sm text-blue-800">{rows.length}</span>
                </h1>
                {canManage && <button className={primary} onClick={() => setDialog({ mode: "add" })}>
                    <Plus size={18} /> Add opportunity
                </button>}
            </div>
            <div className="flex flex-wrap justify-between gap-3">
                <label className="relative w-full max-w-md">
                    <Search size={17} className="absolute left-3 top-3 text-gray-500" />
                    <input className={input + " pl-10"} type="search" aria-label="Search opportunities"
                           placeholder="Search by title, client, company or agent"
                           value={query} onChange={event => setQuery(event.target.value)} />
                </label>
                <select className={input + " sm:w-auto"} aria-label="Filter by stage"
                        value={stage} onChange={event => setStage(event.target.value)}>
                    <option value="">All stages</option>
                    {stageOptions}
                </select>
            </div>
            <DataTable key={JSON.stringify([visible[0]?._id, query, stage])} columns={tableColumns} data={visible}
                       emptyMessage={rows.length ? "No matching opportunities." : "No opportunities yet."} />
            {dialog && <OpportunityDialog {...dialog} close={() => setDialog(null)} saved={saved} />}
        </section>
    );
}
