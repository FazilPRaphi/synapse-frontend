export default function PredictionCard({ result }) {
    if (!result) return null;

    const confidencePct = typeof result.confidence === "number"
        ? Math.round(result.confidence)
        : parseInt(result.confidence, 10) || 0;

    const isNormal =
        (result.prediction || "").toLowerCase().replace(/[\s_]/g, "") === "notumor";

    const badgeClass = isNormal
        ? "bg-emerald-50 text-emerald-600 border border-emerald-200"
        : "bg-red-50 text-red-500 border border-red-200";

    const barClass = isNormal ? "bg-gradient-to-r from-emerald-400 to-emerald-500" : "progress-bar-orange";

    const confidenceColor =
        confidencePct >= 85 ? "text-emerald-600" :
        confidencePct >= 60 ? "text-amber-500" :
        "text-red-500";

    const label = (result.prediction || "").replace(/_/g, " ");

    return (
        <div className="card p-6 animate-scale-in">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg font-bold ${
                        isNormal
                            ? "bg-emerald-100 text-emerald-600"
                            : "bg-orange-gradient text-white shadow-orange-glow"
                    }`}>
                        {isNormal ? "✓" : "⚠"}
                    </div>
                    <div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">
                            Analysis Result
                        </p>
                        <h3 className="text-lg font-extrabold text-slate-800 capitalize leading-tight">
                            {label || "Unknown"}
                        </h3>
                    </div>
                </div>
                <span className={`text-xs font-bold px-3 py-1.5 rounded-full capitalize ${badgeClass}`}>
                    {isNormal ? "Clear" : "Detected"}
                </span>
            </div>

            {/* Classification tile */}
            <div className="bg-white/60 border border-white/80 rounded-xl px-4 py-3 mb-4 shadow-sm">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Classification</p>
                <p className="text-base font-bold text-slate-800 capitalize">{label}</p>
            </div>

            {/* Confidence bar */}
            <div className="bg-white/50 border border-white/70 rounded-xl px-4 py-3 shadow-sm">
                <div className="flex items-center justify-between mb-2">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Confidence Score</p>
                    <span className={`text-sm font-extrabold tabular-nums ${confidenceColor}`}>
                        {confidencePct}%
                    </span>
                </div>
                <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div
                        className={`h-full rounded-full transition-all duration-1000 ease-out ${barClass}`}
                        style={{ width: `${confidencePct}%` }}
                    />
                </div>
            </div>
        </div>
    );
}