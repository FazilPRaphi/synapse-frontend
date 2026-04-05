import { useEffect, useState, useMemo } from "react";
import { collection, query, where, getDocs } from "firebase/firestore";
import { auth, db } from "../services/firebase"; // ← adjust to your firebase config path
import {
    PieChart,
    Pie,
    Cell,
    Tooltip,
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Legend,
} from "recharts";

/* ─────────────────────────────────────────────────────────────
   CONSTANTS
───────────────────────────────────────────────────────────── */

/** Maps each known prediction class to a display name + palette color. */
const CLASS_META = {
    notumor: { label: "No Tumor", color: "#10b981" },
    no_tumor: { label: "No Tumor", color: "#10b981" },
    glioma: { label: "Glioma", color: "#ef4444" },
    glioma_tumor: { label: "Glioma", color: "#ef4444" },
    meningioma: { label: "Meningioma", color: "#f59e0b" },
    meningioma_tumor: { label: "Meningioma", color: "#f59e0b" },
    pituitary: { label: "Pituitary", color: "#8b5cf6" },
    pituitary_tumor: { label: "Pituitary", color: "#8b5cf6" },
};

const FALLBACK_COLORS = [
    "#06b6d4", "#f97316", "#ec4899", "#84cc16", "#6366f1", "#14b8a6",
];

const getFallbackColor = (index) => FALLBACK_COLORS[index % FALLBACK_COLORS.length];

/* ─────────────────────────────────────────────────────────────
   PURE AGGREGATION UTILITIES  (no side-effects, fully testable)
───────────────────────────────────────────────────────────── */

/**
 * Normalise a raw prediction string into a stable lookup key.
 * e.g. "Glioma Tumor" → "glioma_tumor"
 */
export const normaliseClass = (raw = "") =>
    raw.toLowerCase().replace(/\s+/g, "_").trim();

/**
 * Resolve display metadata for a prediction class key.
 * Falls back gracefully for unseen classes.
 */
export const resolveClassMeta = (key, fallbackIndex = 0) =>
    CLASS_META[key] ?? {
        label: key.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
        color: getFallbackColor(fallbackIndex),
    };

/**
 * Compute all derived metrics from a flat array of Firestore docs.
 * Returns:
 *   totalCount       – number of predictions
 *   avgConfidence    – 0–100 rounded
 *   distribution     – [{key, label, color, count, percentage}] sorted desc
 */
export const computeMetrics = (docs) => {
    if (!docs.length)
        return { totalCount: 0, avgConfidence: 0, distribution: [] };

    const totalCount = docs.length;

    // confidence is stored as a plain % (e.g. 99.48), NOT as 0–1 → no ×100
    const avgConfidence = Math.round(
        docs.reduce((sum, d) => sum + (d.confidence ?? 0), 0) / totalCount
    );

    /* Tally counts per normalised class */
    const tally = {};
    docs.forEach((d) => {
        const key = normaliseClass(d.prediction);
        tally[key] = (tally[key] ?? 0) + 1;
    });

    const distribution = Object.entries(tally)
        .sort((a, b) => b[1] - a[1])
        .map(([key, count], idx) => {
            const meta = resolveClassMeta(key, idx);
            return {
                key,
                label: meta.label,
                color: meta.color,
                count,
                percentage: Math.round((count / totalCount) * 100),
            };
        });

    return { totalCount, avgConfidence, distribution };
};

/* ─────────────────────────────────────────────────────────────
   CUSTOM RECHARTS COMPONENTS
───────────────────────────────────────────────────────────── */

/** Pie chart centre label rendered via foreignObject-less approach */
const PieCenterLabel = ({ cx, cy, total }) => (
    <>
        <text
            x={cx}
            y={cy - 8}
            textAnchor="middle"
            dominantBaseline="middle"
            className="fill-slate-800"
            style={{ fontSize: 28, fontWeight: 800, fontFamily: "inherit" }}
        >
            {total}
        </text>
        <text
            x={cx}
            y={cy + 16}
            textAnchor="middle"
            dominantBaseline="middle"
            style={{ fontSize: 11, fill: "#94a3b8", fontFamily: "inherit", fontWeight: 500 }}
        >
            TOTAL
        </text>
    </>
);

const CustomPieTooltip = ({ active, payload }) => {
    if (!active || !payload?.length) return null;
    const { label, count, percentage, color } = payload[0].payload;
    return (
        <div className="bg-white border border-slate-100 shadow-xl rounded-xl px-4 py-3 text-sm">
            <div className="flex items-center gap-2 mb-1">
                <span
                    className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                    style={{ background: color }}
                />
                <span className="font-semibold text-slate-800">{label}</span>
            </div>
            <p className="text-slate-500 pl-4.5">
                {count} scan{count !== 1 ? "s" : ""} &nbsp;·&nbsp;
                <strong className="text-slate-700">{percentage}%</strong>
            </p>
        </div>
    );
};

const CustomBarTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
        <div className="bg-white border border-slate-100 shadow-xl rounded-xl px-4 py-3 text-sm">
            <p className="font-semibold text-slate-800 mb-1">{label}</p>
            <p className="text-slate-500">
                {payload[0].value} scan{payload[0].value !== 1 ? "s" : ""}
            </p>
        </div>
    );
};

/* ─────────────────────────────────────────────────────────────
   SMALL UI PRIMITIVES
───────────────────────────────────────────────────────────── */

function Spinner() {
    return (
        <div className="flex flex-col items-center justify-center py-32 gap-4">
            <div className="relative w-12 h-12">
                <div className="absolute inset-0 rounded-full border-4 border-slate-200" />
                <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-teal-500 animate-spin" />
            </div>
            <p className="text-sm text-slate-400 font-medium animate-pulse tracking-wide">
                Crunching the numbers…
            </p>
        </div>
    );
}

function EmptyState() {
    return (
        <div className="flex flex-col items-center justify-center py-32 gap-4 text-center">
            <div className="w-20 h-20 rounded-2xl bg-slate-100 flex items-center justify-center text-4xl">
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
        <div className="rounded-xl bg-red-50 border border-red-200 text-red-700 px-5 py-4 text-sm font-medium">
            {message}
        </div>
    );
}

/* ─────────────────────────────────────────────────────────────
   METRIC CARD
───────────────────────────────────────────────────────────── */

function MetricCard({ label, value, sub, accent, index }) {
    return (
        <div
            className="bg-white rounded-2xl border border-slate-100 shadow-sm px-6 py-5
                 opacity-0 animate-slideUp hover:shadow-md transition-shadow duration-300"
            style={{ animationDelay: `${index * 80}ms`, animationFillMode: "forwards" }}
        >
            <p className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-2">
                {label}
            </p>
            <p className={`text-4xl font-extrabold tabular-nums ${accent}`}>{value}</p>
            {sub && <p className="text-xs text-slate-400 mt-1">{sub}</p>}
        </div>
    );
}

/* ─────────────────────────────────────────────────────────────
   LEGEND ITEM
───────────────────────────────────────────────────────────── */

function LegendRow({ item, index }) {
    return (
        <div
            className="flex items-center justify-between py-2 border-b border-slate-50 last:border-0
                 opacity-0 animate-slideUp"
            style={{ animationDelay: `${300 + index * 60}ms`, animationFillMode: "forwards" }}
        >
            <div className="flex items-center gap-2.5">
                <span
                    className="w-3 h-3 rounded-sm flex-shrink-0"
                    style={{ background: item.color }}
                />
                <span className="text-sm font-medium text-slate-700">{item.label}</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
                <span className="text-slate-400 tabular-nums">{item.count}</span>
                <span
                    className="text-xs font-bold px-2 py-0.5 rounded-full"
                    style={{ background: `${item.color}18`, color: item.color }}
                >
                    {item.percentage}%
                </span>
            </div>
        </div>
    );
}

/* ─────────────────────────────────────────────────────────────
   CHART PANELS
───────────────────────────────────────────────────────────── */

function PiePanel({ distribution, totalCount }) {
    return (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 flex flex-col gap-6">
            <div>
                <h2 className="font-bold text-slate-800 text-base">Class Distribution</h2>
                <p className="text-xs text-slate-400 mt-0.5">Proportion of each tumor type</p>
            </div>

            <div className="flex flex-col lg:flex-row gap-6 items-center">
                {/* Pie */}
                <div className="w-full lg:w-1/2 h-56">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={distribution}
                                cx="50%"
                                cy="50%"
                                innerRadius={65}
                                outerRadius={95}
                                paddingAngle={3}
                                dataKey="count"
                                nameKey="label"
                                animationBegin={100}
                                animationDuration={700}
                            >
                                {distribution.map((entry) => (
                                    <Cell key={entry.key} fill={entry.color} stroke="transparent" />
                                ))}
                                <PieCenterLabel cx="50%" cy="50%" total={totalCount} />
                            </Pie>
                            <Tooltip content={<CustomPieTooltip />} />
                        </PieChart>
                    </ResponsiveContainer>
                </div>

                {/* Legend */}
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
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 flex flex-col gap-6">
            <div>
                <h2 className="font-bold text-slate-800 text-base">Scan Count by Class</h2>
                <p className="text-xs text-slate-400 mt-0.5">Absolute number of predictions per class</p>
            </div>

            <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data} barCategoryGap="35%" margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
                        <CartesianGrid vertical={false} strokeDasharray="4 4" stroke="#f1f5f9" />
                        <XAxis
                            dataKey="name"
                            tick={{ fontSize: 11, fill: "#94a3b8", fontWeight: 500 }}
                            axisLine={false}
                            tickLine={false}
                        />
                        <YAxis
                            allowDecimals={false}
                            tick={{ fontSize: 11, fill: "#94a3b8" }}
                            axisLine={false}
                            tickLine={false}
                        />
                        <Tooltip content={<CustomBarTooltip />} cursor={{ fill: "#f8fafc" }} />
                        <Bar dataKey="count" radius={[6, 6, 0, 0]} animationDuration={700}>
                            {data.map((entry, index) => (
                                <Cell key={index} fill={entry.color} />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}

/* ─────────────────────────────────────────────────────────────
   MAIN PAGE
───────────────────────────────────────────────────────────── */

export default function Analytics() {
    const [docs, setDocs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    /* ── Fetch ── */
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

                const q = query(
                    collection(db, "predictions"),
                    where("user", "==", currentUser.email)
                );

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

    /* ── Derived metrics (memoised) ── */
    const { totalCount, avgConfidence, distribution } = useMemo(
        () => computeMetrics(docs),
        [docs]
    );

    const hasData = !loading && !error && totalCount > 0;
    const isEmpty = !loading && !error && totalCount === 0;

    /* ── Render ── */
    return (
        <>
            <style>{`
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(14px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .animate-slideUp { animation: slideUp 0.45s cubic-bezier(.22,1,.36,1); }
      `}</style>

            <div className="min-h-screen bg-slate-50">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">

                    {/* ── Page header ── */}
                    <div className="mb-10">
                        <p className="text-xs font-semibold tracking-widest text-teal-500 uppercase mb-1">
                            Dashboard
                        </p>
                        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
                            Analytics
                        </h1>
                        <p className="text-sm text-slate-400 mt-1">
                            Aggregated insights from all scans run by{" "}
                            <span className="font-medium text-slate-600">
                                {auth.currentUser?.email ?? "your account"}
                            </span>
                        </p>
                    </div>

                    {/* ── Loading / Error ── */}
                    {loading && <Spinner />}
                    {error && <ErrorBanner message={error} />}
                    {isEmpty && <EmptyState />}

                    {/* ── Dashboard ── */}
                    {hasData && (
                        <div className="flex flex-col gap-6">

                            {/* Metric cards */}
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                                <MetricCard
                                    index={0}
                                    label="Total Scans"
                                    value={totalCount}
                                    accent="text-slate-900"
                                />
                                <MetricCard
                                    index={1}
                                    label="Avg Confidence"
                                    value={`${avgConfidence}%`}
                                    accent="text-teal-600"
                                    sub="across all predictions"
                                />
                                <MetricCard
                                    index={2}
                                    label="Classes Detected"
                                    value={distribution.length}
                                    accent="text-violet-600"
                                />
                                <MetricCard
                                    index={3}
                                    label="Top Class"
                                    value={distribution[0]?.label ?? "—"}
                                    accent="text-slate-800"
                                    sub={`${distribution[0]?.percentage ?? 0}% of scans`}
                                />
                            </div>

                            {/* Charts */}
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                <PiePanel distribution={distribution} totalCount={totalCount} />
                                <BarPanel distribution={distribution} />
                            </div>

                            {/* Class detail table */}
                            <div
                                className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden
                           opacity-0 animate-slideUp"
                                style={{ animationDelay: "200ms", animationFillMode: "forwards" }}
                            >
                                <div className="px-6 py-5 border-b border-slate-50">
                                    <h2 className="font-bold text-slate-800 text-base">Breakdown Table</h2>
                                    <p className="text-xs text-slate-400 mt-0.5">Per-class statistics</p>
                                </div>
                                <table className="w-full text-sm">
                                    <thead>
                                        <tr className="bg-slate-50">
                                            <th className="text-left px-6 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                                                Class
                                            </th>
                                            <th className="text-right px-6 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                                                Count
                                            </th>
                                            <th className="text-right px-6 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                                                Share
                                            </th>
                                            <th className="px-6 py-3" />
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-50">
                                        {distribution.map((item) => (
                                            <tr key={item.key} className="hover:bg-slate-50/60 transition-colors">
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-2.5">
                                                        <span
                                                            className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                                                            style={{ background: item.color }}
                                                        />
                                                        <span className="font-medium text-slate-700">{item.label}</span>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 text-right tabular-nums font-semibold text-slate-800">
                                                    {item.count}
                                                </td>
                                                <td className="px-6 py-4 text-right">
                                                    <span
                                                        className="text-xs font-bold px-2.5 py-1 rounded-full"
                                                        style={{ background: `${item.color}18`, color: item.color }}
                                                    >
                                                        {item.percentage}%
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="h-1.5 w-24 bg-slate-100 rounded-full overflow-hidden ml-auto">
                                                        <div
                                                            className="h-full rounded-full transition-all duration-700"
                                                            style={{
                                                                width: `${item.percentage}%`,
                                                                background: item.color,
                                                            }}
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
            </div>
        </>
    );
}
