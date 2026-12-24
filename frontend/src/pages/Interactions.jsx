import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { Mail, Phone, StickyNote, Users, Pencil, Plus, Search, Trash2 } from "lucide-react";
import DataTable from "../components/DataTable";
import Modal from "../components/Modal";
import ConfirmDialog from "../components/ConfirmDialog";
import clientService from "../services/clientService";
import interactionService from "../services/interactionService";

const types = {
    call: { label: "Call", icon: Phone, color: "bg-emerald-50 text-emerald-800" },
    email: { label: "Email", icon: Mail, color: "bg-blue-50 text-blue-800" },
    meeting: { label: "Meeting", icon: Users, color: "bg-purple-50 text-purple-800" },
    note: { label: "Note", icon: StickyNote, color: "bg-amber-50 text-amber-800" },
};
const typeOptions = Object.entries(types).map(([value, { label }]) => (
    <option key={value} value={value}>{label}</option>
));
const input = "block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-normal focus:outline-blue-600";
const primary = "flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50";
const dateTime = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short" });

function localTime(value) {
    const date = value ? new Date(value) : new Date();
    return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

function TypeBadge({ type }) {
    const { label, icon: Icon, color } = types[type];
    return (
        <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${color}`}>
            <Icon size={14} /> {label}
        </span>
    );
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
    { key: "type", label: "Type", render: row => <TypeBadge type={row.type} /> },
    { key: "date", label: "Date and time", render: row =>
        row.date ? <time dateTime={row.date}>{dateTime.format(new Date(row.date))}</time> : "—" },
    { key: "user", label: "Sales agent", render: row => <Contact person={row.user} /> },
];

function InteractionDialog({ mode, row, close, saved }) {
    const [clients, setClients] = useState(null);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const [initialTime] = useState(() => localTime(row?.date));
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
        data.description = data.description.trim();
        if (!data.description) {
            setError("Enter a description.");
            return;
        }
        if (row?.date && data.date === localTime(row.date)) {
            delete data.date;
        } else {
            data.date = new Date(data.date).toISOString();
        }
        setBusy(true);
        setError("");
        try {
            const result = creating
                ? await interactionService.createInteraction(data)
                : await interactionService.updateInteraction(row._id, data);
            saved(result.interaction);
        } catch (err) {
            setError(err.response?.data?.message || "Could not save the interaction. Try again.");
            setBusy(false);
        }
    }

    async function remove() {
        setBusy(true);
        try {
            await interactionService.deleteInteraction(row._id);
            saved(row);
        } catch (err) {
            setError(err.response?.data?.message || "Could not delete the interaction. Try again.");
            setBusy(false);
        }
    }

    if (mode === "delete") return (
        <ConfirmDialog isOpen title="Delete interaction" onClose={close} onConfirm={remove} loading={busy}
                       message={<>Delete this {row.type} for {row.client?.name || "this client"}? {error && <span role="alert" className="block text-red-700">{error}</span>}</>} />
    );

    if (mode === "view") return (
        <Modal isOpen title="Interaction details" onClose={close}>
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
        <Modal isOpen title={creating ? "Add interaction" : "Edit interaction"} onClose={() => !busy && close()}>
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
                <label className="block">Type *
                    <select className={input} name="type" required defaultValue={row?.type || "call"}>{typeOptions}</select>
                </label>
                <label className="block">Date and time *
                    <input className={input} type="datetime-local" name="date" required defaultValue={initialTime} />
                </label>
                <label className="block">Description *
                    <textarea className={input} name="description" rows={4} required defaultValue={row?.description}
                              placeholder="What did you discuss? Include any next steps." />
                </label>
                {error && <p role="alert" className="text-red-700">{error}</p>}
                <div className="flex justify-end gap-4">
                    <button type="button" disabled={busy} onClick={close}>Cancel</button>
                    <button className={primary} disabled={busy || (creating && !clients?.length)}>
                        {busy ? "Saving…" : creating ? "Add interaction" : "Save changes"}
                    </button>
                </div>
            </form>
        </Modal>
    );
}

export default function Interactions() {
    const user = useSelector(state => state.auth.user);
    return <InteractionList key={user?._id ?? user?.email} canManage={user?.role === "user"} />;
}

function InteractionList({ canManage }) {
    const [rows, setRows] = useState(null);
    const [failed, setFailed] = useState(false);
    const [query, setQuery] = useState("");
    const [type, setType] = useState("");
    const [dialog, setDialog] = useState(null);

    useEffect(() => {
        if (failed) return;
        let active = true;
        interactionService.getInteractions().then(data => {
            if (active) setRows(data.interactions);
        }).catch(() => {
            if (active) setFailed(true);
        });
        return () => { active = false; };
    }, [failed]);

    function saved(record) {
        if (dialog.mode === "add") {
            setRows([record, ...rows]);
            setQuery("");
            setType("");
        } else if (dialog.mode === "delete") {
            setRows(rows.filter(row => row._id !== record._id));
        } else {
            setRows(rows.map(row => row._id === record._id ? record : row));
        }
        setDialog(null);
    }

    if (failed) return (
        <div role="alert" className="space-y-3">
            <p>Could not load interactions.</p>
            <button className={primary} onClick={() => setFailed(false)}>Retry</button>
        </div>
    );
    if (!rows) return <p role="status">Loading interactions…</p>;

    const term = query.trim().toLowerCase();
    const visible = rows.filter(row => (!type || type === row.type) &&
        [row.description, row.client?.name, row.client?.company, row.user?.name]
            .some(value => value?.toLowerCase().includes(term)))
        .sort((a, b) => new Date(b.date) - new Date(a.date));

    const tableColumns = [
        { key: "description", label: "Description", render: row => (
            <button className="min-w-40 max-w-sm text-left font-medium text-blue-700 hover:underline"
                    onClick={() => setDialog({ mode: "view", row })}>
                <span className="line-clamp-2 [overflow-wrap:anywhere]">{row.description}</span>
            </button>
        ) },
        ...columns.filter(column => !canManage || column.key !== "user"),
    ];
    if (canManage) tableColumns.push({
        key: "actions", label: "Actions", render: row => (
            <div className="flex">
                <button title="Edit interaction" aria-label={`Edit ${row.description}`} className="rounded-lg p-2 hover:bg-blue-50 hover:text-blue-700"
                        onClick={() => setDialog({ mode: "edit", row })}><Pencil size={17} /></button>
                <button title="Delete interaction" aria-label={`Delete ${row.description}`} className="rounded-lg p-2 hover:bg-red-50 hover:text-red-700"
                        onClick={() => setDialog({ mode: "delete", row })}><Trash2 size={17} /></button>
            </div>
        )
    });

    return (
        <section className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="flex items-center gap-3 text-3xl font-bold text-slate-900">
                    Interactions <span className="rounded-full bg-blue-100 px-3 py-1 text-sm text-blue-800">{rows.length}</span>
                </h1>
                {canManage && <button className={primary} onClick={() => setDialog({ mode: "add" })}>
                    <Plus size={18} /> Add interaction
                </button>}
            </div>
            <div className="flex flex-wrap justify-between gap-3">
                <label className="relative w-full max-w-md">
                    <Search size={17} className="absolute left-3 top-3 text-gray-500" />
                    <input className={input + " pl-10"} type="search" aria-label="Search interactions"
                           placeholder="Search by description, client, company or agent"
                           value={query} onChange={event => setQuery(event.target.value)} />
                </label>
                <select className={input + " sm:w-auto"} aria-label="Filter by type"
                        value={type} onChange={event => setType(event.target.value)}>
                    <option value="">All types</option>
                    {typeOptions}
                </select>
            </div>
            <DataTable key={JSON.stringify([visible[0]?._id, query, type])} columns={tableColumns} data={visible}
                       emptyMessage={rows.length ? "No matching interactions." : "No interactions yet."} />
            {dialog && <InteractionDialog {...dialog} close={() => setDialog(null)} saved={saved} />}
        </section>
    );
}
