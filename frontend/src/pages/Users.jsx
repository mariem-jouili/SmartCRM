import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { Plus, Search, ShieldCheck, Trash2, UserRound } from "lucide-react";
import Alert from "../components/Alert";
import ConfirmDialog from "../components/ConfirmDialog";
import DataTable from "../components/DataTable";
import Modal from "../components/Modal";
import authService from "../services/authService";
import userService from "../services/userService";

const roles = { admin: "Administrator", user: "Commercial" };
const input = "block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-normal focus:outline-blue-600";
const primary = "inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50";
const date = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium" });

function RoleBadge({ role }) {
    const admin = role === "admin";
    const Icon = admin ? ShieldCheck : UserRound;
    const color = admin ? "bg-indigo-50 text-indigo-800" : "bg-blue-50 text-blue-800";
    return (
        <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${color}`}>
            <Icon size={15} /> {roles[role]}
        </span>
    );
}

function UserDialog({ mode, user, close, saved }) {
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const nextRole = user?.role === "admin" ? "user" : "admin";

    async function submit(event) {
        event?.preventDefault();
        setBusy(true);
        setError("");
        try {
            if (mode === "delete") {
                await userService.deleteUser(user._id);
                saved(user, "Account deleted.");
            } else if (mode === "role") {
                const result = await userService.updateUserRole(user._id, nextRole);
                saved(result.user, "Role updated.");
            } else {
                const fields = Object.fromEntries(new FormData(event.currentTarget));
                const result = await authService.register(fields);
                saved(result.user, "Commercial account created.");
            }
        } catch (err) {
            setError(mode === "delete" && err.response?.status === 409
                ? "This account is linked to a profile, client, opportunity or interaction and cannot be deleted."
                : err.response?.data?.message || "Could not save changes. Please try again.");
            setBusy(false);
        }
    }

    if (mode === "delete") return (
        <ConfirmDialog isOpen title="Delete account" loading={busy} onClose={close} onConfirm={() => submit()}
                       message={<>Delete the account of <strong>{user.name}</strong> ({user.email})?
                           {error && <span role="alert" className="mt-2 block text-red-700">{error}</span>}
                       </>} />
    );

    if (mode === "view") return (
        <Modal isOpen title="User details" onClose={close}>
            <h3 className="break-words text-lg font-semibold">{user.name}</h3>
            <p className="mb-4 break-all text-sm text-gray-600">{user.email}</p>
            <RoleBadge role={user.role} />
            <dl className="mt-5 grid grid-cols-2 gap-4 text-sm">
                <div><dt className="text-gray-500">Joined</dt><dd>{date.format(new Date(user.createdAt))}</dd></div>
                <div><dt className="text-gray-500">Last updated</dt><dd>{date.format(new Date(user.updatedAt))}</dd></div>
            </dl>
        </Modal>
    );

    return (
        <Modal isOpen title={mode === "add" ? "Add user" : "Change role"} onClose={() => !busy && close()}>
            <form className="space-y-5 text-sm text-gray-700" onSubmit={submit}>
                {mode === "add" ? (
                    <div className="space-y-4 font-medium">
                        <label className="block">Full name
                            <input name="name" className={input} required pattern=".*\S.*" autoComplete="off" />
                        </label>
                        <label className="block">Email
                            <input name="email" type="email" className={input} required autoComplete="off" />
                        </label>
                        <label className="block">Password
                            <input name="password" type="password" className={input} required minLength={8}
                                   autoComplete="new-password" placeholder="At least 8 characters" />
                        </label>
                        <p className="font-normal">New users start as Commercial. You can change their role after creation.</p>
                    </div>
                ) : (
                    <>
                        <p>Change the role of <strong>{user.name}</strong> ({user.email}) from {roles[user.role]} to <strong>{roles[nextRole]}</strong>?</p>
                        <p>{nextRole === "admin"
                            ? "This grants access to all clients, opportunities and interactions, as well as user management."
                            : "This removes administrator access and limits the account to assigned clients and its own sales activity."}</p>
                    </>
                )}
                <Alert type="error" message={error} />
                <div className="flex justify-end gap-4">
                    <button type="button" disabled={busy} onClick={close}>Cancel</button>
                    <button className={primary} disabled={busy}>
                        {busy ? "Saving…" : mode === "add" ? "Create user" : "Change role"}
                    </button>
                </div>
            </form>
        </Modal>
    );
}

export default function Users() {
    const currentId = useSelector(state => state.auth.user?.id ?? state.auth.user?._id);
    const [users, setUsers] = useState([]);
    const [status, setStatus] = useState("loading");
    const [query, setQuery] = useState("");
    const [role, setRole] = useState("");
    const [dialog, setDialog] = useState(null);
    const [notice, setNotice] = useState("");

    useEffect(() => {
        if (status !== "loading") return;
        let active = true;
        userService.getUsers().then(data => {
            if (!active) return;
            setUsers(data);
            setStatus("ready");
        }).catch(() => {
            if (active) setStatus("failed");
        });
        return () => { active = false; };
    }, [status]);

    function saved(record, message) {
        if (dialog.mode === "add") {
            // Registration returns an id without the account timestamps.
            setStatus("loading");
            setQuery("");
            setRole("");
        } else if (dialog.mode === "delete") {
            setUsers(users.filter(user => user._id !== record._id));
        } else {
            setUsers(users.map(user => user._id === record._id ? record : user));
        }
        setNotice(message);
        setDialog(null);
    }

    const term = query.trim().toLowerCase();
    const visible = users.filter(user => (!role || user.role === role) &&
        [user.name, user.email].some(value => value.toLowerCase().includes(term)));

    const columns = [
        { key: "name", label: "User", render: user => (
            <button className="flex items-center gap-3 text-left hover:text-blue-600"
                    onClick={() => setDialog({ mode: "view", user })}>
                <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-full bg-blue-100 font-semibold text-blue-800">
                    {user.name.split(/\s+/).slice(0, 2).map(part => part[0]).join("").toUpperCase()}
                </span>
                <span className="font-semibold">{user.name}
                    <span className="block font-normal text-gray-500">{user.email}</span>
                </span>
            </button>
        ) },
        { key: "role", label: "Role", render: user => <RoleBadge role={user.role} /> },
        { key: "createdAt", label: "Joined", render: user => date.format(new Date(user.createdAt)) },
        { key: "actions", label: "Actions", render: user => user._id === currentId
            ? <span className="text-gray-500">Your account</span>
            : (
                <div className="flex items-center gap-3">
                    <button className="whitespace-nowrap font-medium text-blue-700 hover:underline"
                            onClick={() => setDialog({ mode: "role", user })}>Change role</button>
                    <button className="rounded-lg p-2 hover:bg-red-50 hover:text-red-700"
                            title="Delete account" aria-label={`Delete account for ${user.name}`}
                            onClick={() => setDialog({ mode: "delete", user })}><Trash2 size={17} /></button>
                </div>
            ) },
    ];

    return (
        <section className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="flex items-center gap-3 text-3xl font-bold text-slate-900">
                    Users
                    {status === "ready" && <span className="rounded-full bg-blue-100 px-3 py-1 text-sm text-blue-800">{users.length}</span>}
                </h1>
                <button className={primary} disabled={status !== "ready"} onClick={() => setDialog({ mode: "add" })}>
                    <Plus size={18} /> Add user
                </button>
            </div>
            <Alert type="success" message={notice} onClose={() => setNotice("")} />
            {status === "loading" ? <p role="status">Loading users…</p> : status === "failed" ? (
                <div className="space-y-3">
                    <Alert type="error" message="Could not load the user list." />
                    <button className={primary} onClick={() => setStatus("loading")}>Retry</button>
                </div>
            ) : (
                <>
                    <div className="flex flex-wrap justify-between gap-3">
                        <label className="relative w-full max-w-md">
                            <Search size={17} className="absolute left-3 top-3 text-gray-500" />
                            <input className={input + " pl-10"} type="search" aria-label="Search users"
                                   placeholder="Search by name or email" value={query} onChange={e => setQuery(e.target.value)} />
                        </label>
                        <select className={input + " sm:w-auto"} aria-label="Filter by role" value={role} onChange={e => setRole(e.target.value)}>
                            <option value="">All roles</option>
                            {Object.entries(roles).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
                        </select>
                    </div>
                    <DataTable key={JSON.stringify([visible[0]?._id, query, role])} columns={columns} data={visible} emptyMessage={users.length ? "No matching users." : "No users yet."} />
                </>
            )}
            {dialog && <UserDialog {...dialog} close={() => setDialog(null)} saved={saved} />}
        </section>
    );
}
