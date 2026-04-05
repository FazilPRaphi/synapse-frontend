import { useEffect, useState, useMemo } from "react";
import { collection, query, where, getDocs } from "firebase/firestore";
import { auth, db } from "../services/firebase";
import {
    PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
    BarChart, Bar, XAxis, YAxis, CartesianGrid,
} from "recharts";

/* ─────────────────────────────────────────────────────────────
   CONSTANTS  (unchanged)
───────────────────────────────────────────────────────────── */
const CLASS_META = {
    notumor:          { label: "No Tumor",   color: "#10b981" },
    no_tumor:         { label: "No Tumor",   color: "#10b981" },
    glioma:           { label: "Glioma",     color: "#ef4444" },
    glioma_tumor:     { label: "Glioma",     color: "#ef4444" },
    meningioma:       { label: "Meningioma", color: "#f59e0b" },
    meningioma_tumor: { label: "Meningioma", color: "#f59e0b" },
    pituitary:        { label: "Pituitary",  color: "#8b5cf6" },
    pituitary_tumor:  { label: "Pituitary",  color: "#8b5cf6" },
};

const FALLBACK_COLORS = [
    "#FF5A1F", "#06b6d4", "#f97316", "#ec4899", "#84cc16", "#6366f1",
];
const getFallbackColor = (i) => FALLBACK_COLORS[i % FALLBACK_COLORS.length];

/* ─────────────────────────────────────────────────────────────
   PURE AGGREGATION UTILITIES  (unchanged — fully testable)
───────────────────────────────────────────────────────────── */
export const normaliseClass = (raw = "") =>
    raw.toLowerCase().replace(/\s+/g, "_").trim();

export const resolveClassMeta = (key, fallbackIndex = 0) =>
    CLASS_META[key] ?? {
        label: key.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
        color: getFallbackColor(fallbackIndex),
    };

export const computeMetrics = (docs) => {
    if (!docs.length) return { totalCount: 0, avgConfidence: 0, distribution: [] };
    const totalCount = docs.length;
    const avgConfidence = Math.round(
        docs.reduce((sum, d) => sum + (d.confidence ?? 0), 0) / totalCount
    );
    const tally = {};
    docs.forEach((d) => {
        const key = normaliseClass(d.prediction);
        tally[key] = (tally[key] ?? 0) + 1;
    });
    const distribution = Object.entries(tally)
        .sort((a, b) => b[1] - a[1])
        .map(([key, count], idx) => {
            const meta = resolveClassMeta(key, idx);
            return { key, label: meta.label, color: meta.color, count,
                percentage: Math.round((count / totalCount) * 100) };
        });
    return { totalCount, avgConfidence, distribution };
};

/* ─────────────────────────────────────────────────────────────
   CUSTOM TOOLTIPS  (unchanged logic, restyled)
───────────────────────────────────────────────────────────── */
const PieCenterLabel = ({ cx, cy, total }) => (
    <>
        <text x={cx} y={cy - 8} textAnchor="middle" dominantBaseline="middle"
            style={{ fontSize: 28, fontWeight: 800, fill: "#1e293b", fontFamily: "Inter, sans-serif" }}>
            {total}
        </text>
        <text x={cx} y={cy + 14} textAnchor="middle" dominantBaseline="middle"
            style={{ fontSize: 10, fill: "#94a3b8", fontFamily: "Inter, sans-serif", fontWeight: 600, letterSpacing: "0.1em" }}>
            TOTAL
        </text>
    </>
);

const CustomPieTooltip = ({ active, payload }) => {
    if (!active || !payload?.length) return null;
    const { label, count, percentage, color } = payload[0].payload;
    return (
        <div className="bg-white/90 backdrop-blur-md border border-white/80 shadow-xl rounded-2xl px-4 py-3 text-sm">
            <div className="flex items-center gap-2 mb-1">
                <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: color }} />
                <span className="font-bold text-slate-800">{label}</span>
            </div>
            <p className="text-slate-500 text-xs pl-4">
                {count} scan{count !== 1 ? "s" : ""} &nbsp;·&nbsp;
                <strong className="text-slate-700">{percentage}%</strong>
            </p>
        </div>
    );
};

const CustomBarTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
        <div className="bg-white/90 backdrop-blur-md border border-white/80 shadow-xl rounded-2xl px-4 py-3 text-sm">
            <p className="font-bold text-slate-800 mb-0.5">{label}</p>
            <p className="text-slate-500 text-xs">
                {payload[0].value} scan{payload[0].value !== 1 ? "s" : ""}
            </p>
        </div>
    );
};

/* ─────────────────────────────────────────────────────────────
   UI PRIMITIVES
───────────────────────────────────────────────────────────── */
function Spinner() {
    return (
        <div className="flex flex-col items-center justify-center py-32 gap-5">
            <div className="relative w-14 h-14">
                <div className="absolute inset-0 rounded-full border-4 border-orange-100" />
                <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-orange-500 animate-spin" />
            </div>
            <p className="text-sm text-orange-400 font-semibold animate-pulse tracking-wide">
                Crunching the numbers…
            </p>
        </div>
    );
}

function EmptyState() {
    return (
        <div className="flex flex-col items-center justify-center py-32 gap-5 text-center">
            <div className="w-20 h-20 rounded-2xl bg-orange-50 border border-orange-100 flex items-center justify-center text-4xl shadow-sm">
                📊
            </div>
            <div>
                <p className="font-bold text-slate-700 text-lg">No data yet</p>
                <p className="text-slate-400 text-sm mt-1 max-w-xs">
                    Run your first scan and analytics will appear here automatically.
                </p>
            </div>
        </div>
    );
}

function ErrorBanner({ message }) {
    return (
        <div className="rounded-2xl bg-red-50 border border-red-200 text-red-600 px-5 py-4 text-sm font-medium flex items-center gap-3">
            <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
            </svg>
            {message}
        </div>
    );
}

/* ─────────────────────────────────────────────────────────────
   METRIC CARD  (restyled, same props)
───────────────────────────────────────────────────────────── */
function MetricCard({ label, value, sub, accent, index, icon }) {
    return (
        <div
            className="glass rounded-2xl shadow-card px-6 py-5 hover:shadow-card-hover hover:-translate-y-0.5 transition-all duration-300 opacity-0 animate-slide-up"
            style={{ animationDelay: `${index * 80}ms`, animationFillMode: "forwards" }}
        >
            <div className="flex items-center justify-between mb-3">
                <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">{label}</p>
                {icon && <span className="text-xl opacity-50">{icon}</span>}
            </div>
            <p className={`text-3xl font-extrabold tabular-nums ${accent}`}>{value}</p>
            {sub && <p className="text-xs text-slate-400 mt-1.5">{sub}</p>}
        </div>
    );
}

/* ─────────────────────────────────────────────────────────────
   LEGEND ROW  (same props, restyled)
───────────────────────────────────────────────────────────── */
function LegendRow({ item, index }) {
    return (
        <div
            className="flex items-center justify-between py-2.5 border-b border-slate-50 last:border-0 opacity-0 animate-slide-up"
            style={{ animationDelay: `${300 + index * 60}ms`, animationFillMode: "forwards" }}
        >
            <div className="flex items-center gap-2.5">
                <span className="w-3 h-3 rounded-sm flex-shrink-0" style={{ background: item.color }} />
                <span className="text-sm font-semibold text-slate-700">{item.label}</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
                <span className="text-slate-400 tabular-nums">{item.count}</span>
                <span className="text-xs font-bold px-2 py-0.5 rounded-full"
                    style={{ background: `${item.color}18`, color: item.color }}>
                    {item.percentage}%
                </span>
            </div>
        </div>
    );
}

/* ─────────────────────────────────────────────────────────────
   CHART PANELS  (same props, glass wrappers)
───────────────────────────────────────────────────────────── */
function PiePanel({ distribution, totalCount }) {
    return (
        <div className="glass rounded-2xl shadow-card p-6 flex flex-col gap-6">
            <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-orange-gradient flex items-center justify-center text-sm shadow-orange-glow">🥧</div>
                <div>
                    <h2 className="font-bold text-slate-800 text-sm">Class Distribution</h2>
                    <p className="text-xs text-slate-400">Proportion of each tumour type</p>
                </div>
            </div>
            <div className="flex flex-col lg:flex-row gap-6 items-center">
                <div className="w-full lg:w-1/2 h-56">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie data={distribution} cx="50%" cy="50%"
                                innerRadius={65} outerRadius={95} paddingAngle={3}
                                dataKey="count" nameKey="label"
                                animationBegin={100} animationDuration={700}>
                                {distribution.map((entry) => (
                                    <Cell key={entry.key} fill={entry.color} stroke="transparent" />
                                ))}
                                <PieCenterLabel cx="50%" cy="50%" total={totalCount} />
                            </Pie>
                            <Tooltip content={<CustomPieTooltip />} />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
                <div className="w-full lg:w-1/2 divide-y divide-slate-50">
                    {distribution.map((item, i) => (
                        <LegendRow key={item.key} item={item} index={i} />
                    ))}
                </div>
            </div>
        </div>
    );
}

function BarPanel({ distribution }) {
    const data = distribution.map((d) => ({ name: d.label, count: d.count, color: d.color }));
    return (
        <div className="glass rounded-2xl shadow-card p-6 flex flex-col gap-6">
            <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-orange-gradient flex items-center justify-center text-sm shadow-orange-glow">📊</div>
                <div>
                    <h2 className="font-bold text-slate-800 text-sm">Scan Count by Class</h2>
                    <p className="text-xs text-slate-400">Absolute number of predictions per class</p>
                </div>
            </div>
            <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data} barCategoryGap="35%" margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
                        <CartesianGrid vertical={false} strokeDasharray="4 4" stroke="#f1f5f9" />
                        <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#94a3b8", fontWeight: 500 }}
                            axisLine={false} tickLine={false} />
                        <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#94a3b8" }}
                            axisLine={false} tickLine={false} />
                        <Tooltip content={<CustomBarTooltip />} cursor={{ fill: "rgba(255,90,31,0.04)" }} />
                        <Bar dataKey="count" radius={[6, 6, 0, 0]} animationDuration={700}>
                            {data.map((entry, i) => (
                                <Cell key={i} fill={entry.color} />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}

/* ─────────────────────────────────────────────────────────────
   MAIN PAGE  (fetch logic fully unchanged)
───────────────────────────────────────────────────────────── */
export default function Analytics() {
    const [docs, setDocs]     = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError]   = useState(null);

    useEffect(() => {
        let cancelled = false;
        const fetchData = async () => {
            try {
                const currentUser = auth.currentUser;
                if (!currentUser) {
                    setError("You must be logged in to view analytics.");
                    setLoading(false);
                    return;
                }
                const q = query(collection(db, "predictions"), where("user", "==", currentUser.email));
                const snapshot = await getDocs(q);
                if (!cancelled) {
                    setDocs(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
                    setLoading(false);
                }
            } catch (err) {
                if (!cancelled) {
                    console.error("Analytics fetch error:", err);
                    setError("Failed to load analytics. Please try again.");
                    setLoading(false);
                }
            }
        };
        fetchData();
        return () => { cancelled = true; };
    }, []);

    const { totalCount, avgConfidence, distribution } = useMemo(
        () => computeMetrics(docs), [docs]
    );

    const hasData = !loading && !error && totalCount > 0;
    const isEmpty = !loading && !error && totalCount === 0;

    return (
        <div className="py-10 max-w-6xl mx-auto">

            {/* ── Page header ── */}
            <div className="mb-10 animate-slide-up">
                <div className="inline-flex items-center gap-2 bg-orange-50 border border-orange-200/60 text-orange-600 text-xs font-bold px-4 py-1.5 rounded-full mb-4 uppercase tracking-widest">
                    <span className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-pulse" />
                    Your Workspace
                </div>
                <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">
                    Analytics <span className="text-gradient-orange">Overview</span>
                </h1>
                <p className="text-sm text-slate-400 mt-2">
                    Aggregated insights from all scans run by{" "}
                    <span className="font-semibold text-slate-600">
                        {auth.currentUser?.email ?? "your account"}
                    </span>
                </p>
            </div>

            {loading && <Spinner />}
            {error   && <ErrorBanner message={error} />}
            {isEmpty && <EmptyState />}

            {hasData && (
                <div className="flex flex-col gap-6">

                    {/* ── Metric cards ── */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                        <MetricCard index={0} icon="🔬" label="Total Scans"
                            value={totalCount} accent="text-slate-800" />
                        <MetricCard index={1} icon="🎯" label="Avg Confidence"
                            value={`${avgConfidence}%`} accent="text-orange-500"
                            sub="across all predictions" />
                        <MetricCard index={2} icon="🧬" label="Classes Detected"
                            value={distribution.length} accent="text-violet-600" />
                        <MetricCard index={3} icon="🏆" label="Top Class"
                            value={distribution[0]?.label ?? "—"} accent="text-slate-800"
                            sub={`${distribution[0]?.percentage ?? 0}% of scans`} />
                    </div>

                    {/* ── Charts ── */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <PiePanel distribution={distribution} totalCount={totalCount} />
                        <BarPanel distribution={distribution} />
                    </div>

                    {/* ── Breakdown table ── */}
                    <div
                        className="glass rounded-2xl shadow-card overflow-hidden opacity-0 animate-slide-up"
                        style={{ animationDelay: "200ms", animationFillMode: "forwards" }}
                    >
                        <div className="px-6 py-5 border-b border-slate-100/80 flex items-center gap-3">
                            <div className="w-8 h-8 rounded-xl bg-orange-gradient flex items-center justify-center text-sm shadow-orange-glow">📋</div>
                            <div>
                                <h2 className="font-bold text-slate-800 text-sm">Breakdown Table</h2>
                                <p className="text-xs text-slate-400">Per-class statistics</p>
                            </div>
                        </div>
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="bg-slate-50/70">
                                    {["Class", "Count", "Share", "Bar"].map((h, i) => (
                                        <th key={h} className={`py-3 px-6 text-[10px] font-bold text-slate-400 uppercase tracking-wider ${i > 0 ? "text-right" : "text-left"}`}>
                                            {h !== "Bar" ? h : ""}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {distribution.map((item) => (
                                    <tr key={item.key} className="hover:bg-orange-50/30 transition-colors duration-150 group">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2.5">
                                                <span className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                                                    style={{ background: item.color }} />
                                                <span className="font-semibold text-slate-700">{item.label}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-right tabular-nums font-bold text-slate-800">
                                            {item.count}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <span className="text-xs font-bold px-2.5 py-1 rounded-full"
                                                style={{ background: `${item.color}18`, color: item.color }}>
                                                {item.percentage}%
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="h-1.5 w-24 bg-slate-100 rounded-full overflow-hidden ml-auto">
                                                <div
                                                    className="h-full rounded-full transition-all duration-700"
                                                    style={{ width: `${item.percentage}%`, background: item.color }}
                                                />
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                </div>
            )}
        </div>
    );
}
