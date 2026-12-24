import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { Pencil, Plus, Search, Trash2, UserPlus } from "lucide-react";
import DataTable from "../components/DataTable";
import Modal from "../components/Modal";
import clientService from "../services/clientService";
import userService from "../services/userService";

const fields = [
    ["name", "Full name", "text", true],
    ["email", "Email", "email", true],
    ["phone", "Phone", "tel"],
    ["company", "Company", "text"],
    ["address", "Address", "text"],
];
const titles = { view: "Client details", add: "Add client", edit: "Edit client",
    assign: "Assign sales agents", remove: "Delete client" };
const input = "w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-blue-600";
const primary = "flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50";

function Agents({ client }) {
    return client.salesAgents?.length ? (
        <div className="flex flex-wrap gap-1">
            {client.salesAgents.map(agent => (
                <span key={agent._id} title={agent.email}
                      className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-800">
                    {agent.name}
                </span>
            ))}
        </div>
    ) : <span className="text-gray-500">Unassigned</span>;
}

function ClientDialog({ mode, client, onClose, onSaved }) {
    const [agents, setAgents] = useState(null);
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (mode !== "assign") return;
        let active = true;
        userService.getUsers().then(users => {
            if (active) setAgents(users.filter(user => user.role === "user"));
        }).catch(() => {
            if (active) setError("Could not load sales agents. Close and try again.");
        });
        return () => { active = false; };
    }, [mode]);

    async function submit(event) {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        setSaving(true);
        setError("");
        try {
            if (mode === "remove") {
                await clientService.deleteClient(client._id);
                onSaved(client);
            } else if (mode === "assign") {
                const result = await clientService.assignSalesAgents(client._id, form.getAll("agent"));
                onSaved(result.client);
            } else {
                const data = Object.fromEntries(fields.map(([key]) => [key, form.get(key).trim()]));
                const result = mode === "add"
                    ? await clientService.createClient(data)
                    : await clientService.updateClient(client._id, data);
                onSaved(result.client);
            }
        } catch (err) {
            setError(err.response?.data?.message || "Could not save changes. Please try again.");
            setSaving(false);
        }
    }

    return (
        <Modal isOpen title={titles[mode]} onClose={() => !saving && onClose()}>
            {mode === "view" ? (
                <dl className="space-y-4 text-sm">
                    {fields.map(([key, label]) => (
                        <div key={key}>
                            <dt className="text-gray-500">{label}</dt>
                            <dd className="break-words font-medium">{client[key] || "—"}</dd>
                        </div>
                    ))}
                    <dt className="mb-1 text-gray-500">Sales agents</dt>
                    <dd><Agents client={client} /></dd>
                </dl>
            ) : (
                <form onSubmit={submit} className="space-y-4 text-sm">
                    {mode === "remove" ? (
                        <p>Delete <strong>{client.name}</strong>? This action cannot be undone.</p>
                    ) : mode === "assign" ? (
                        <fieldset className="max-h-72 space-y-3 overflow-auto">
                            <legend className="mb-3 font-semibold">{client.name}</legend>
                            {!agents && !error && "Loading sales agents…"}
                            {agents?.length === 0 && "No sales agents available."}
                            {agents?.map(agent => (
                                <label key={agent._id} className="flex items-center gap-3">
                                    <input type="checkbox" name="agent" value={agent._id}
                                           defaultChecked={client.salesAgents.some(a => a._id === agent._id)} />
                                    <span>{agent.name}<span className="block text-gray-500">{agent.email}</span></span>
                                </label>
                            ))}
                        </fieldset>
                    ) : fields.map(([key, label, type, required]) => (
                        <label key={key} className="block font-medium text-gray-700">
                            {label}{required && " *"}
                            <input className={input + " mt-1 font-normal"} name={key} type={type}
                                   required={required} pattern={key === "name" ? ".*\\S.*" : undefined}
                                   defaultValue={client?.[key] ?? ""} />
                        </label>
                    ))}
                    {error && <p role="alert" className="text-red-700">{error}</p>}
                    <div className="flex justify-end gap-4 pt-2">
                        <button type="button" disabled={saving} onClick={onClose}>Cancel</button>
                        <button disabled={saving || (mode === "assign" && !agents)}
                                className={mode === "remove" ? "rounded-lg bg-red-600 px-4 py-2 text-white" : primary}>
                            {saving ? "Saving…" : mode === "remove" ? "Delete" : mode === "add" ? "Add client" : "Save changes"}
                        </button>
                    </div>
                </form>
            )}
        </Modal>
    );
}

export default function Clients() {
    const user = useSelector(state => state.auth.user);
    return <Directory key={user?._id ?? user?.email} admin={user?.role === "admin"} />;
}

function Directory({ admin }) {
    const [clients, setClients] = useState(null);
    const [failed, setFailed] = useState(false);
    const [attempt, setAttempt] = useState(0);
    const [query, setQuery] = useState("");
    const [filter, setFilter] = useState("all");
    const [dialog, setDialog] = useState(null);

    useEffect(() => {
        let active = true;
        clientService.getClients().then(data => {
            if (active) setClients(data);
        }).catch(() => {
            if (active) setFailed(true);
        });
        return () => { active = false; };
    }, [attempt]);

    function saved(record) {
        if (dialog.mode === "add") {
            setClients([record, ...clients]);
            setQuery("");
            setFilter("all");
        } else if (dialog.mode === "remove") {
            setClients(clients.filter(c => c._id !== record._id));
        } else {
            setClients(clients.map(c => c._id === record._id ? record : c));
        }
        setDialog(null);
    }

    if (failed) return (
        <div role="alert" className="space-y-3">
            <p>Could not load clients.</p>
            <button className={primary} onClick={() => { setFailed(false); setAttempt(attempt + 1); }}>Retry</button>
        </div>
    );
    if (!clients) return <p role="status">Loading clients…</p>;

    const term = query.trim().toLowerCase();
    const visible = clients.filter(client => {
        const assigned = client.salesAgents?.length ? "assigned" : "unassigned";
        return (filter === "all" || filter === assigned) &&
            [...fields.map(([key]) => client[key]), ...client.salesAgents.map(a => a.name)]
                .some(value => value?.toLowerCase().includes(term));
    });

    const columns = [
        { key: "name", label: "Client", render: client => (
            <button onClick={() => setDialog({ mode: "view", client })}
                    className="flex items-center gap-3 text-left hover:text-blue-600">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-blue-100 font-semibold text-blue-800" aria-hidden>
                    {client.name.split(/\s+/).slice(0, 2).map(part => part[0]).join("").toUpperCase()}
                </span>
                <span className="font-semibold">{client.name}
                    <span className="block font-normal text-gray-500">{client.email}</span>
                </span>
            </button>
        ) },
        { key: "company", label: "Company", render: c => c.company || "—" },
        { key: "phone", label: "Phone", render: c => c.phone ? <a className="break-all hover:underline" href={"tel:" + c.phone}>{c.phone}</a> : "—" },
        { key: "salesAgents", label: "Sales agents", render: c => <Agents client={c} /> },
    ];
    if (admin) columns.push({
        key: "actions", label: "Actions", render: client => (
            <div className="flex">
                {Object.entries({ assign: UserPlus, edit: Pencil, remove: Trash2 }).map(([mode, Icon]) => (
                    <button key={mode} title={titles[mode]} aria-label={titles[mode] + " — " + client.name}
                            onClick={() => setDialog({ mode, client })}
                            className={"rounded-lg p-2 hover:bg-gray-100 " + (mode === "remove" ? "hover:text-red-600" : "hover:text-blue-600")}>
                        <Icon size={17} />
                    </button>
                ))}
            </div>
        )
    });

    return (
        <section className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="flex items-center gap-3 text-3xl font-bold text-slate-900">
                    Clients <span className="rounded-full bg-blue-100 px-3 py-1 text-sm text-blue-800">{clients.length}</span>
                </h1>
                {admin && <button className={primary} onClick={() => setDialog({ mode: "add" })}>
                    <Plus size={18} /> Add client
                </button>}
            </div>
            <div className="flex flex-wrap justify-between gap-3">
                <label className="relative w-full max-w-md">
                    <Search size={17} className="absolute left-3 top-3 text-gray-500" />
                    <input className={input + " pl-10"} type="search" aria-label="Search clients"
                           placeholder="Search by name, email, company or phone"
                           value={query} onChange={e => setQuery(e.target.value)} />
                </label>
                {admin && <select aria-label="Filter by assignment" className={input + " sm:w-auto"}
                                  value={filter} onChange={e => setFilter(e.target.value)}>
                    <option value="all">All clients</option>
                    <option value="assigned">Assigned</option>
                    <option value="unassigned">Unassigned</option>
                </select>}
            </div>
            <DataTable key={JSON.stringify([visible[0]?._id, query, filter])} columns={columns} data={visible}
                       emptyMessage={clients.length ? "No matching clients." : admin ? "Add your first client to get started." : "No clients assigned to you."} />
            {dialog && <ClientDialog {...dialog} onClose={() => setDialog(null)} onSaved={saved} />}
        </section>
    );
}
