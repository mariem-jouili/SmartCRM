import { useState } from "react";

const channels = [
    ["call", "Calls", "#2759d7"],
    ["email", "Emails", "#0d9488"],
    ["meeting", "Meetings", "#8454cf"],
    ["note", "Notes", "#e79a22"],
];
const label = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" });

function midnight(value) {
    const day = new Date(value);
    return day.setHours(0, 0, 0, 0);
}

export default function ActivityCharts({ interactions, updated }) {
    const [period, setPeriod] = useState(7);
    const days = new Map();
    for (let i = period - 1; i >= 0; i--) {
        const day = new Date(updated);
        day.setDate(day.getDate() - i);
        days.set(midnight(day), 0);
    }
    const counts = { call: 0, email: 0, meeting: 0, note: 0 };
    let total = 0;
    for (const item of interactions) {
        if (!item.date) continue;
        const day = midnight(item.date);
        if (!days.has(day)) continue;
        days.set(day, days.get(day) + 1);
        counts[item.type]++;
        total++;
    }
    const max = Math.max(1, ...days.values());
    let offset = 0;
    const stops = channels.map(([key, , color]) => {
        const start = offset;
        offset += counts[key] / (total || 1) * 100;
        return color + " " + start + "% " + offset + "%";
    });

    return (
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-semibold">Interaction activity</h2>
                <select aria-label="Activity period" className="rounded-lg border border-slate-200 px-3 text-sm"
                        value={period} onChange={event => setPeriod(Number(event.target.value))}>
                    <option value="7">Last 7 days</option>
                    <option value="14">Last 14 days</option>
                </select>
            </div>
            <div className="mt-5 grid items-center gap-6 xl:grid-cols-[3fr_2fr]">
                <figure className="min-w-0">
                    <div className="flex h-40 gap-1 border-b border-slate-200 bg-[linear-gradient(#edf1f7_1px,transparent_1px)] bg-size-[100%_25%] sm:gap-3">
                        {[...days].map(([day, count]) => (
                            <div key={day} className="flex min-w-0 flex-1 flex-col items-center justify-end"
                                 title={label.format(day) + " · " + count}>
                                <span className="sr-only">{label.format(day)}: </span>
                                <span className="pb-1 text-xs font-semibold text-slate-600">{count}</span>
                                <div className="w-4/5 max-w-12 rounded-t-md bg-blue-600 hover:bg-blue-700"
                                     style={{ height: count / max * 80 + "%" }} />
                            </div>
                        ))}
                    </div>
                    <figcaption className="mt-2 flex justify-between text-xs text-slate-500">
                        <span>{label.format(days.keys().next().value)}</span>
                        <span>{total ? "Daily interactions" : "No activity"}</span>
                        <span>Today</span>
                    </figcaption>
                </figure>
                <div className="flex flex-wrap items-center justify-center gap-5 sm:gap-8">
                    <div className="grid size-32 place-items-center rounded-full bg-slate-100 sm:size-36"
                         style={{ backgroundImage: total ? "conic-gradient(" + stops.join(",") + ")" : "none" }}>
                        <div className="flex size-3/4 flex-col items-center justify-center rounded-full bg-white">
                            <strong className="text-2xl">{total}</strong>
                            <span className="text-xs text-slate-500">Total</span>
                        </div>
                    </div>
                    <dl className="min-w-32 max-w-52 flex-1 space-y-3 text-sm">
                        {channels.map(([key, title, color]) => (
                            <div key={key} className="flex justify-between gap-3">
                                <dt className="flex items-center gap-2 text-slate-600">
                                    <span className="size-2.5 rounded-full" style={{ backgroundColor: color }} />{title}
                                </dt>
                                <dd className="font-semibold">{counts[key]}</dd>
                            </div>
                        ))}
                    </dl>
                </div>
            </div>
        </section>
    );
}
