import { useEffect, useState } from "react";
import { collection, query, where, getDocs } from "firebase/firestore";
import { auth, db } from "../services/firebase";

/* ─────────────────────────────────────────────
   Helpers  (logic unchanged)
───────────────────────────────────────────── */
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
        year: "numeric", month: "short", day: "numeric",
        hour: "2-digit", minute: "2-digit",
    }).format(date);
};

const toSortKey = (value) => {
    if (!value) return 0;
    if (typeof value === "object" && typeof value.toDate === "function")
        return value.toDate().getTime();
    const d = new Date(value);
    return isNaN(d.getTime()) ? 0 : d.getTime();
};

const getTumorMeta = (prediction = "") => {
    const lower = prediction.toLowerCase().trim();
    if (lower === "notumor" || lower === "no_tumor" || lower === "no tumor") {
        return {
            label: "No Tumor",
            badge: "bg-emerald-50 text-emerald-600 border border-emerald-200",
            bar:   "bg-gradient-to-r from-emerald-400 to-emerald-500",
            icon:  "✓",
            iconBg: "bg-emerald-100 text-emerald-600",
            isNormal: true,
        };
    }
    return {
        label:  prediction.replace(/_/g, " "),
        badge:  "bg-red-50 text-red-500 border border-red-200",
        bar:    "progress-bar-orange",
        icon:   "⚠",
        iconBg: "bg-orange-gradient text-white shadow-orange-glow",
        isNormal: false,
    };
};

const getConfidenceColor = (pct) =>
    pct >= 85 ? "text-emerald-600" : pct >= 60 ? "text-amber-500" : "text-red-500";

/* ─────────────────────────────────────────────
   Sub-components
───────────────────────────────────────────── */
function Spinner() {
    return (
        <div className="flex flex-col items-center justify-center py-24 gap-5">
            <div className="relative w-14 h-14">
                <div className="absolute inset-0 rounded-full border-4 border-orange-100" />
                <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-orange-500 animate-spin" />
            </div>
            <p className="text-sm text-orange-400 font-semibold animate-pulse tracking-wide">
                Loading predictions…
            </p>
        </div>
    );
}

function EmptyState() {
    return (
        <div className="flex flex-col items-center justify-center py-28 gap-5 text-center glass rounded-3xl border border-white/50 shadow-card">
            <div className="w-20 h-20 rounded-2xl bg-orange-50 border border-orange-100 flex items-center justify-center text-4xl select-none">
                🔬
            </div>
            <div>
                <h3 className="text-lg font-bold text-slate-800 mb-1">No predictions yet</h3>
                <p className="text-sm text-slate-400 max-w-xs">
                    Run your first scan on the Dashboard to see results appear here.
                </p>
            </div>
        </div>
    );
}

/* Individual prediction card */
function PredictionCard({ doc, index }) {
    const meta = getTumorMeta(doc.prediction);
    const confidencePct = Math.round(doc.confidence ?? 0);
    const confColor = getConfidenceColor(confidencePct);

    return (
        <div
            className="group glass rounded-2xl border border-white/50 p-5 shadow-card hover:shadow-card-hover hover:-translate-y-1 transition-all duration-300 opacity-0 animate-slide-up"
            style={{ animationDelay: `${index * 55}ms`, animationFillMode: "forwards" }}
        >
            {/* ── Top row ── */}
            <div className="flex items-start justify-between gap-3 mb-4">
                <div className="flex items-center gap-3 min-w-0">
                    <div className={`flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold ${meta.iconBg}`}>
                        {meta.icon}
                    </div>
                    <div className="min-w-0">
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">
                            Prediction
                        </p>
                        <p className="font-extrabold text-slate-800 text-base leading-tight capitalize truncate">
                            {meta.label}
                        </p>
                    </div>
                </div>
                <span className={`flex-shrink-0 text-xs font-bold px-3 py-1.5 rounded-full capitalize ${meta.badge}`}>
                    {meta.isNormal ? "Clear" : "Detected"}
                </span>
            </div>

            {/* ── Confidence bar ── */}
            <div className="bg-white/50 border border-white/70 rounded-xl px-4 py-3 mb-4 shadow-sm">
                <div className="flex justify-between items-center mb-2">
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Confidence</span>
                    <span className={`text-sm font-extrabold tabular-nums ${confColor}`}>
                        {confidencePct}%
                    </span>
                </div>
                <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div
                        className={`h-full rounded-full transition-all duration-1000 ease-out ${meta.bar}`}
                        style={{ width: `${confidencePct}%` }}
                    />
                </div>
            </div>

            {/* ── Footer ── */}
            <div className="flex items-center justify-between pt-3 border-t border-slate-100/80 text-xs text-slate-400 font-medium">
                <div className="flex items-center gap-1.5">
                    <svg className="w-3.5 h-3.5 text-orange-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <span>{formatDate(doc.date)}</span>
                </div>
                <div className="flex items-center gap-1.5 truncate max-w-[130px]">
                    <svg className="w-3.5 h-3.5 text-orange-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                    <span className="truncate">{doc.user}</span>
                </div>
            </div>
        </div>
    );
}

/* ─────────────────────────────────────────────
   Main Page  (fetch logic 100% unchanged)
───────────────────────────────────────────── */
export default function History() {
    const [predictions, setPredictions] = useState([]);
    const [loading, setLoading]         = useState(true);
    const [error, setError]             = useState(null);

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
                const q = query(
                    collection(db, "predictions"),
                    where("user", "==", currentUser.email)
                );
                const snapshot = await getDocs(q);
                if (!cancelled) {
                    const docs = snapshot.docs
                        .map((d) => ({ id: d.id, ...d.data() }))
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

    /* ── Derived stats (unchanged) ── */
    const totalScans     = predictions.length;
    const tumorDetected  = predictions.filter(
        (p) => !["notumor", "no_tumor", "no tumor"].includes((p.prediction ?? "").toLowerCase().trim())
    ).length;
    const avgConfidence  = predictions.length > 0
        ? Math.round(predictions.reduce((s, p) => s + (p.confidence ?? 0), 0) / predictions.length)
        : 0;

    return (
        <div className="py-10 max-w-5xl mx-auto">

            {/* ── Header ── */}
            <div className="mb-10 animate-slide-up">
                <div className="inline-flex items-center gap-2 bg-orange-50 border border-orange-200/60 text-orange-600 text-xs font-bold px-4 py-1.5 rounded-full mb-4 uppercase tracking-widest">
                    <span className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-pulse" />
                    Your Workspace
                </div>
                <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">
                    Prediction <span className="text-gradient-orange">History</span>
                </h1>
                <p className="mt-2 text-sm text-slate-400 font-medium">
                    All scans run under{" "}
                    <span className="font-semibold text-slate-600">
                        {auth.currentUser?.email ?? "your account"}
                    </span>
                </p>
            </div>

            {/* ── Stats strip ── */}
            {!loading && !error && predictions.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8 animate-slide-up delay-75">
                    {[
                        {
                            label: "Total Scans",
                            value: totalScans,
                            color: "text-slate-800",
                            icon: "📊",
                            bg: "bg-slate-50",
                        },
                        {
                            label: "Tumor Detected",
                            value: tumorDetected,
                            color: tumorDetected > 0 ? "text-red-500" : "text-emerald-500",
                            icon: "⚠",
                            bg: tumorDetected > 0 ? "bg-red-50" : "bg-emerald-50",
                        },
                        {
                            label: "Avg Confidence",
                            value: `${avgConfidence}%`,
                            color: "text-orange-500",
                            icon: "🎯",
                            bg: "bg-orange-50",
                        },
                    ].map(({ label, value, color, icon, bg }) => (
                        <div
                            key={label}
                            className="glass rounded-2xl border border-white/50 shadow-card px-6 py-5 flex items-center justify-between hover:shadow-card-hover hover:-translate-y-0.5 transition-all duration-300"
                        >
                            <div>
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">
                                    {label}
                                </p>
                                <p className={`text-3xl font-extrabold tabular-nums ${color}`}>{value}</p>
                            </div>
                            <div className={`w-12 h-12 rounded-2xl ${bg} flex items-center justify-center text-2xl opacity-80`}>
                                {icon}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* ── States ── */}
            {loading && <Spinner />}

            {!loading && error && (
                <div className="rounded-2xl bg-red-50 border border-red-200 text-red-600 px-6 py-5 text-sm font-semibold flex items-center gap-3 shadow-sm">
                    <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
                    </svg>
                    {error}
                </div>
            )}

            {!loading && !error && predictions.length === 0 && <EmptyState />}

            {/* ── Card Grid ── */}
            {!loading && !error && predictions.length > 0 && (
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {predictions.map((doc, i) => (
                        <PredictionCard key={doc.id} doc={doc} index={i} />
                    ))}
                </div>
            )}
        </div>
    );
}
