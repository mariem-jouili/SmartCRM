import { useState } from "react";
import { ChevronLeft, ChevronRight, Inbox } from "lucide-react";

const pageSize = 10;

export default function DataTable({ columns, data = [], emptyMessage = "No data available" }) {
    const [page, setPage] = useState(0);
    const last = Math.max(0, Math.ceil(data.length / pageSize) - 1);
    const current = Math.min(page, last);
    const start = current * pageSize;

    if (!data.length) return (
        <div role="status" className="rounded-xl border border-dashed border-slate-300 bg-white px-4 py-12 text-center text-sm text-slate-600">
            <Inbox className="mx-auto mb-3 text-slate-400" size={30} /> {emptyMessage}
        </div>
    );

    return (
        <div className="records">
            <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-600">
                    <tr>{columns.map(column => (
                        <th key={column.key} scope="col" className="px-4 py-4 font-semibold">{column.label}</th>
                    ))}</tr>
                </thead>
                <tbody>
                    {data.slice(start, start + pageSize).map(row => (
                        <tr key={row._id} className="border-t border-slate-100 hover:bg-blue-50/40">
                            {columns.map(column => (
                                <td key={column.key} className="px-4 py-4 text-slate-700">
                                    <span aria-hidden="true" className="field-label">{column.label}</span>
                                    <div className="min-w-0">{column.render ? column.render(row) : row[column.key] ?? "—"}</div>
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
            <div className="flex items-center justify-between gap-2 border-t border-slate-200 px-4 py-2 text-sm text-slate-600">
                <span role="status">{start + 1}–{Math.min(start + pageSize, data.length)} of {data.length}</span>
                {last > 0 && <div className="flex gap-2">
                    <button aria-label="Previous page" disabled={!current} onClick={() => setPage(current - 1)}
                            className="rounded-lg border border-slate-200 p-2 hover:bg-slate-50 disabled:opacity-40"><ChevronLeft size={18} /></button>
                    <button aria-label="Next page" disabled={current === last} onClick={() => setPage(current + 1)}
                            className="rounded-lg border border-slate-200 p-2 hover:bg-slate-50 disabled:opacity-40"><ChevronRight size={18} /></button>
                </div>}
            </div>
        </div>
    );
}
