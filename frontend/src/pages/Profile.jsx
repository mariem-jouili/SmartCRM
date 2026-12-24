import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { BriefcaseBusiness, Mail, Pencil, Phone, Trash2 } from "lucide-react";
import Alert from "../components/Alert";
import ConfirmDialog from "../components/ConfirmDialog";
import profileService from "../services/profileService";

const primary = "inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50";
const input = "mt-2 block w-full rounded-lg border border-gray-300 px-3 py-2 font-normal focus:outline-blue-600";

export default function Profile() {
    const user = useSelector(state => state.auth.user);
    return user && <MyProfile key={user._id ?? user.email} user={user} />;
}

function MyProfile({ user }) {
    const [profile, setProfile] = useState(null);
    const [mode, setMode] = useState("loading");
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");

    useEffect(() => {
        if (mode !== "loading") return;
        let active = true;
        profileService.getMyProfile().then(data => {
            if (!active) return;
            setProfile(data);
            setMode(data ? "view" : "create");
        }).catch(() => {
            if (active) setMode("failed");
        });
        return () => { active = false; };
    }, [mode]);

    function changeMode(next) {
        setError("");
        setNotice("");
        setMode(next);
    }

    async function save(event) {
        event.preventDefault();
        const fields = Object.fromEntries(new FormData(event.currentTarget));
        for (const key of Object.keys(fields)) fields[key] = fields[key].trim();
        setBusy(true);
        setError("");
        setNotice("");
        try {
            const saved = profile
                ? await profileService.updateMyProfile(fields)
                : await profileService.createProfile(fields);
            setProfile(saved);
            setMode("view");
            setNotice(profile ? "Profile updated." : "Profile created.");
        } catch (err) {
            setError(err.response?.data?.message || "Could not save your profile. Please try again.");
        } finally {
            setBusy(false);
        }
    }

    async function remove() {
        setBusy(true);
        setError("");
        try {
            await profileService.deleteMyProfile();
            setProfile(null);
            setMode("create");
            setNotice("Profile deleted. Your account is still active.");
        } catch (err) {
            setError(err.response?.data?.message || "Could not delete your profile. Please try again.");
        } finally {
            setBusy(false);
        }
    }

    const initials = user.name.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join("").toUpperCase();

    return (
        <section className="max-w-4xl space-y-5 text-slate-900">
            <h1 className="text-3xl font-bold">My Profile</h1>
            <div className="flex flex-wrap items-center gap-5 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                <span aria-hidden="true" className="grid size-16 shrink-0 place-items-center rounded-full bg-blue-100 text-xl font-bold text-blue-800">
                    {initials}
                </span>
                <div className="min-w-0 flex-1">
                    <h2 className="break-words text-xl font-semibold">{user.name}</h2>
                    <p className="mt-1 flex items-center gap-2 text-sm text-gray-600">
                        <Mail size={16} className="shrink-0" />
                        <span className="break-all">{user.email}</span>
                    </p>
                </div>
                <span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-medium text-blue-800">
                    {user.role === "admin" ? "Administrator" : "Commercial"}
                </span>
            </div>

            <Alert type="success" message={notice} onClose={() => setNotice("")} />
            {mode === "loading" && <p role="status">Loading profile…</p>}
            {mode === "failed" && (
                <div className="space-y-3">
                    <Alert type="error" message="Could not load your profile." />
                    <button className={primary} onClick={() => changeMode("loading")}>Retry</button>
                </div>
            )}
            {(mode === "view" || mode === "delete") && (
                <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 px-6 py-4">
                        <h2 className="text-lg font-semibold">Professional details</h2>
                        <button className={primary} onClick={() => changeMode("edit")}>
                            <Pencil size={16} /> Edit profile
                        </button>
                    </div>
                    <dl className="grid gap-6 break-words p-6 text-sm sm:grid-cols-2">
                        <div>
                            <dt className="mb-2 flex items-center gap-2 text-gray-500"><BriefcaseBusiness size={16} /> Job title</dt>
                            <dd>{profile.position || "Not provided"}</dd>
                        </div>
                        <div>
                            <dt className="mb-2 flex items-center gap-2 text-gray-500"><Phone size={16} /> Phone</dt>
                            <dd>{profile.phone || "Not provided"}</dd>
                        </div>
                        <div className="sm:col-span-2">
                            <dt className="mb-2 text-gray-500">Bio</dt>
                            <dd className="whitespace-pre-wrap leading-relaxed">{profile.bio || "Not provided"}</dd>
                        </div>
                    </dl>
                    <div className="border-t border-gray-200 px-6 py-4">
                        <button className="flex items-center gap-2 text-sm font-medium text-red-700 hover:underline"
                                onClick={() => changeMode("delete")}>
                            <Trash2 size={16} /> Delete profile
                        </button>
                    </div>
                </div>
            )}
            {(mode === "create" || mode === "edit") && (
                <form onSubmit={save} className="space-y-5 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                    <h2 className="text-lg font-semibold">{profile ? "Edit profile" : "Create your profile"}</h2>
                    <fieldset disabled={busy} className="grid gap-5 text-sm font-medium text-gray-700 sm:grid-cols-2">
                        <label>Job title
                            <input name="position" autoComplete="organization-title" className={input}
                                   defaultValue={profile?.position} placeholder="e.g. Account manager" />
                        </label>
                        <label>Phone
                            <input type="tel" name="phone" autoComplete="tel" className={input}
                                   defaultValue={profile?.phone} placeholder="Work phone number" />
                        </label>
                        <label className="sm:col-span-2">Bio
                            <textarea name="bio" rows={5} className={input} defaultValue={profile?.bio}
                                      placeholder="Describe your role and areas of expertise." />
                        </label>
                    </fieldset>
                    <Alert type="error" message={error} />
                    <div className="flex justify-end gap-4">
                        {profile && <button type="button" className="text-sm" disabled={busy}
                                            onClick={() => changeMode("view")}>Cancel</button>}
                        <button className={primary} disabled={busy}>
                            {busy ? "Saving…" : profile ? "Save changes" : "Create profile"}
                        </button>
                    </div>
                </form>
            )}
            {mode === "delete" && (
                <ConfirmDialog isOpen title="Delete profile" loading={busy} onConfirm={remove}
                               onClose={() => changeMode("view")}
                               message={<>Delete your phone number, job title and bio? Your account will remain active.
                                   {error && <span className="mt-2 block text-red-700" role="alert">{error}</span>}
                               </>} />
            )}
        </section>
    );
}
