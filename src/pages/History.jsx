import { useEffect, useState } from "react";
import { collection, query, where, getDocs } from "firebase/firestore";
import { auth, db } from "../services/firebase";

/* ─────────────────────────────────────────────
   Helpers
───────────────────────────────────────────── */

/**
 * Safely format a date value that may be:
 *  - a Firestore Timestamp  → has .toDate()
 *  - an ISO string          → "2026-04-05T04:44:19.91OZ"
 *  - null / undefined
 */
const formatDate = (value) => {
    if (!value) return "Unknown";

    let date;
    if (typeof value === "object" && typeof value.toDate === "function") {
        date = value.toDate();
    } else if (typeof value === "string" || typeof value === "number") {
        date = new Date(value);
    } else {
        return "Unknown";
    }

    if (isNaN(date.getTime())) return "Unknown";

    return new Intl.DateTimeFormat("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    }).format(date);
};

/**
 * Parse a date value to a JS timestamp number for client-side sorting.
 */
const toSortKey = (value) => {
    if (!value) return 0;
    if (typeof value === "object" && typeof value.toDate === "function") {
        return value.toDate().getTime();
    }
    const d = new Date(value);
    return isNaN(d.getTime()) ? 0 : d.getTime();
};

const getTumorMeta = (prediction = "") => {
    const lower = prediction.toLowerCase().trim();
    if (lower === "notumor" || lower === "no_tumor" || lower === "no tumor") {
        return {
            label: "No Tumor",
            badge: "bg-emerald-50 text-emerald-600 border border-emerald-200/50",
            bar: "bg-emerald-500",
            icon: "✓",
            iconBg: "bg-emerald-500",
        };
    }
    return {
        label: prediction.replace(/_/g, " "),
        badge: "bg-red-50 text-red-600 border border-red-200/50",
        bar: "bg-red-500",
        icon: "⚠",
        iconBg: "bg-red-500 text-white shadow-[0_0_10px_rgba(239,68,68,0.5)]",
    };
};

const getConfidenceColor = (pct) => {
    if (pct >= 85) return "text-emerald-600";
    if (pct >= 60) return "text-amber-500";
    return "text-red-500";
};

/* ─────────────────────────────────────────────
   Sub-components
───────────────────────────────────────────── */

function Spinner() {
    return (
        <div className="flex flex-col items-center justify-center py-24 gap-4">
            <div className="relative w-14 h-14">
                <div className="absolute inset-0 rounded-full border-4 border-red-100" />
                <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-red-500 animate-spin" />
            </div>
            <p className="text-sm text-red-400 font-medium tracking-wide animate-pulse">
                Loading predictions…
            </p>
        </div>
    );
}

function EmptyState() {
    return (
        <div className="flex flex-col items-center justify-center py-28 gap-5 text-center bg-white/30 backdrop-blur-xl border border-white/40 rounded-3xl shadow-sm">
            <div className="w-20 h-20 rounded-full bg-red-50 border border-red-100 flex items-center justify-center text-4xl select-none shadow-[0_0_15px_rgba(239,68,68,0.1)]">
                🔬
            </div>
            <div>
                <h3 className="text-lg font-bold text-gray-800 mb-1">No predictions yet</h3>
                <p className="text-sm text-gray-500 max-w-xs">
                    Run your first scan to see results appear here.
                </p>
            </div>
        </div>
    );
}

function PredictionCard({ doc, index }) {
    const meta = getTumorMeta(doc.prediction);
    // confidence is stored as a plain percentage (e.g. 99.48), not 0–1
    const confidencePct = Math.round(doc.confidence ?? 0);
    const confColor = getConfidenceColor(confidencePct);

    return (
        <div
            className="group relative bg-white/40 backdrop-blur-2xl rounded-3xl border border-white/50 p-6
                 shadow-[0_8px_32px_rgba(0,0,0,0.03)] hover:shadow-[0_8px_32px_rgba(239,68,68,0.1)]
                 transition-all duration-500 ease-out hover:-translate-y-1
                 opacity-0 animate-fadeIn"
            style={{ animationDelay: `${index * 60}ms`, animationFillMode: "forwards" }}
        >
            {/* Top row */}
            <div className="flex items-start justify-between gap-3 mb-5">
                <div className="flex items-center gap-3 min-w-0">
                    <div
                        className={`flex-shrink-0 w-10 h-10 rounded-xl ${meta.iconBg}
                        flex items-center justify-center text-sm font-bold`}
                    >
                        {meta.icon}
                    </div>
                    <div className="min-w-0">
                        <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-0.5">
                            Prediction
                        </p>
                        <p className="font-extrabold text-gray-800 text-lg leading-tight capitalize truncate">
                            {meta.label}
                        </p>
                    </div>
                </div>
                <span className={`flex-shrink-0 text-xs font-bold px-3 py-1.5 rounded-full capitalize ${meta.badge}`}>
                    {meta.label}
                </span>
            </div>

            {/* Confidence bar */}
            <div className="mb-5 bg-white/30 p-3 rounded-2xl border border-white/40">
                <div className="flex justify-between items-center mb-2">
                    <span className="text-xs text-gray-500 font-bold uppercase tracking-wider">Confidence</span>
                    <span className={`text-sm font-extrabold tabular-nums ${confColor}`}>
                        {confidencePct}%
                    </span>
                </div>
                <div className="h-1.5 w-full bg-red-100/50 rounded-full overflow-hidden">
                    <div
                        className={`h-full rounded-full ${meta.bar} transition-all duration-1000 ease-out`}
                        style={{ width: `${confidencePct}%` }}
                    />
                </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between pt-4 border-t border-gray-200/50">
                <div className="flex items-center gap-1.5 text-xs font-medium text-gray-400">
                    <svg className="w-4 h-4 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round"
                            d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <span>{formatDate(doc.date)}</span>
                </div>
                <div className="flex items-center gap-1.5 text-xs font-medium text-gray-400 truncate max-w-[140px]">
                    <svg className="w-4 h-4 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round"
                            d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                    <span className="truncate">{doc.user}</span>
                </div>
            </div>
        </div>
    );
}

/* ─────────────────────────────────────────────
   Main Page
───────────────────────────────────────────── */

export default function History() {
    const [predictions, setPredictions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        let cancelled = false;

        const fetchPredictions = async () => {
            try {
                const currentUser = auth.currentUser;
                if (!currentUser) {
                    setError("You must be logged in to view your history.");
                    setLoading(false);
                    return;
                }

                // ✅ No orderBy — avoids the composite index requirement.
                //    Sorting is done client-side (see .sort() below).
                const q = query(
                    collection(db, "predictions"),
                    where("user", "==", currentUser.email)
                );

                const snapshot = await getDocs(q);

                if (!cancelled) {
                    const docs = snapshot.docs
                        .map((d) => ({ id: d.id, ...d.data() }))
                        // ✅ Sort newest-first in JS — works for ISO strings & Timestamps
                        .sort((a, b) => toSortKey(b.date) - toSortKey(a.date));

                    setPredictions(docs);
                    setLoading(false);
                }
            } catch (err) {
                if (!cancelled) {
                    console.error("Failed to fetch predictions:", err);
                    setError("Failed to load predictions. Please try again.");
                    setLoading(false);
                }
            }
        };

        fetchPredictions();
        return () => { cancelled = true; };
    }, []);

    /* Stats */
    const totalScans = predictions.length;
    const tumorDetected = predictions.filter(
        (p) => !["notumor", "no_tumor", "no tumor"].includes((p.prediction ?? "").toLowerCase().trim())
    ).length;
    const avgConfidence =
        predictions.length > 0
            ? Math.round(predictions.reduce((sum, p) => sum + (p.confidence ?? 0), 0) / predictions.length)
            : 0;

    return (
        <>
            <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(15px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeIn { animation: fadeIn 0.5s cubic-bezier(0.4, 0, 0.2, 1); }
      `}</style>

            <div className="relative z-10">
                <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">

                    {/* Header */}
                    <div className="mb-10 text-center sm:text-left">
                        <span className="text-xs font-bold tracking-widest text-red-500 uppercase">Dashboard</span>
                        <h1 className="text-4xl font-extrabold text-red-500 tracking-tight drop-shadow-sm mt-1">
                            Prediction History
                        </h1>
                        <p className="mt-2 text-gray-500 text-sm font-medium">
                            All scans run under{" "}
                            <span className="font-bold text-gray-700">{auth.currentUser?.email ?? "your account"}</span>
                        </p>
                    </div>

                    {/* Stats strip */}
                    {!loading && !error && predictions.length > 0 && (
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
                            {[
                                { label: "Total Scans", value: totalScans, color: "text-gray-800", icon: "📊" },
                                { label: "Tumor Detected", value: tumorDetected, color: tumorDetected > 0 ? "text-red-500" : "text-emerald-500", icon: "⚠" },
                                { label: "Avg Confidence", value: `${avgConfidence}%`, color: "text-red-600", icon: "🎯" },
                            ].map(({ label, value, color, icon }) => (
                                <div
                                    key={label}
                                    className="bg-white/40 backdrop-blur-2xl rounded-3xl border border-white/50
                             shadow-[0_4px_20px_rgba(0,0,0,0.03)] px-6 py-5
                             flex items-center justify-between
                             transition-all duration-300 hover:shadow-[0_4px_20px_rgba(239,68,68,0.05)] hover:-translate-y-0.5"
                                >
                                    <div>
                                        <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">{label}</p>
                                        <p className={`text-3xl font-extrabold tabular-nums ${color}`}>{value}</p>
                                    </div>
                                    <div className="text-3xl opacity-50">{icon}</div>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* States */}
                    {loading && <Spinner />}

                    {!loading && error && (
                        <div className="rounded-2xl bg-red-50/80 backdrop-blur-md border border-red-200 text-red-600 px-6 py-5 text-sm font-bold shadow-sm text-center">
                            {error}
                        </div>
                    )}

                    {!loading && !error && predictions.length === 0 && <EmptyState />}

                    {!loading && !error && predictions.length > 0 && (
                        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                            {predictions.map((doc, i) => (
                                <PredictionCard key={doc.id} doc={doc} index={i} />
                            ))}
                        </div>
                    )}

                </div>
            </div>
        </>
    );
}
