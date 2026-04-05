import { useState } from "react";
import { predictImage } from "../services/api";
import { addDoc, collection } from "firebase/firestore";
import { db, auth } from "../services/firebase";

export default function Dashboard() {
    const [file, setFile]       = useState(null);
    const [preview, setPreview] = useState(null);
    const [result, setResult]   = useState(null);
    const [loading, setLoading] = useState(false);
    const [dragOver, setDragOver] = useState(false);

    /* ── Handlers — business logic unchanged ── */
    const handleFileChange = (e) => {
        const f = e.target.files[0];
        if (!f) return;
        setFile(f);
        setResult(null);
        const url = URL.createObjectURL(f);
        setPreview(url);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setDragOver(false);
        const f = e.dataTransfer.files[0];
        if (!f) return;
        setFile(f);
        setResult(null);
        setPreview(URL.createObjectURL(f));
    };

    const handleUpload = async () => {
        if (!file) { alert("Please select an image first"); return; }
        if (!auth.currentUser) { alert("Please login first"); return; }
        try {
            setLoading(true);
            const res = await predictImage(file);
            setResult(res);
            await addDoc(collection(db, "predictions"), {
                prediction: res.prediction,
                confidence: res.confidence,
                user: auth.currentUser.email,
                date: new Date(),
            });
        } catch (err) {
            console.error(err);
            alert("Something went wrong");
        } finally {
            setLoading(false);
        }
    };

    const isNormal = result && (result.prediction || "").toLowerCase().replace(/[\s_]/g, "") === "notumor";
    const confidencePct = result ? Math.round(result.confidence ?? 0) : 0;

    return (
        <div className="py-10 max-w-4xl mx-auto">

            {/* ── Page Header ── */}
            <div className="mb-10 text-center animate-slide-up">
                <div className="inline-flex items-center gap-2 bg-orange-50 border border-orange-200/60 text-orange-600 text-xs font-bold px-4 py-1.5 rounded-full mb-4 uppercase tracking-widest">
                    <span className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-pulse" />
                    Deep Learning · Image Analysis
                </div>
                <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-800">
                    Synapse{" "}
                    <span className="text-gradient-orange">Intelligence</span>
                </h1>
                <p className="mt-3 text-slate-500 text-base max-w-lg mx-auto leading-relaxed">
                    Upload a brain MRI scan and let our model classify it in seconds.
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                {/* ── Upload Card ── */}
                <div className="card p-6 animate-slide-up delay-75">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="w-9 h-9 rounded-xl bg-orange-gradient flex items-center justify-center shadow-orange-glow text-base">
                            🔬
                        </div>
                        <div>
                            <h2 className="text-sm font-bold text-slate-800">Upload Scan</h2>
                            <p className="text-xs text-slate-400">JPG, PNG or WEBP · max 10 MB</p>
                        </div>
                    </div>

                    {/* Drop zone */}
                    <div
                        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                        onDragLeave={() => setDragOver(false)}
                        onDrop={handleDrop}
                        onClick={() => document.getElementById("dash-file-input").click()}
                        className={`relative flex flex-col items-center justify-center gap-4 border-2 border-dashed rounded-2xl p-8 cursor-pointer transition-all duration-300 mb-5 ${
                            dragOver
                                ? "drop-zone-active"
                                : file
                                    ? "border-orange-300 bg-orange-50/30"
                                    : "border-slate-200 bg-white/30 hover:border-orange-300 hover:bg-orange-50/20"
                        }`}
                        style={{ minHeight: "180px" }}
                    >
                        <input
                            id="dash-file-input"
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={handleFileChange}
                        />

                        {preview ? (
                            /* Image preview */
                            <div className="flex flex-col items-center gap-3 w-full">
                                <div className="relative">
                                    <img
                                        src={preview}
                                        alt="MRI preview"
                                        className="w-28 h-28 object-cover rounded-2xl shadow-md border-2 border-white"
                                    />
                                    <div className="absolute -top-2 -right-2 w-6 h-6 bg-orange-gradient rounded-full flex items-center justify-center shadow-orange-glow">
                                        <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                        </svg>
                                    </div>
                                </div>
                                <p className="text-xs font-semibold text-slate-600 truncate max-w-[200px]">{file?.name}</p>
                                <p className="text-[11px] text-slate-400">Click to change image</p>
                            </div>
                        ) : (
                            /* Placeholder */
                            <>
                                <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center">
                                    <svg className="w-7 h-7 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
                                    </svg>
                                </div>
                                <div className="text-center">
                                    <p className="text-sm font-semibold text-slate-700">
                                        Drop MRI scan here, or{" "}
                                        <span className="text-orange-500 underline underline-offset-2">browse</span>
                                    </p>
                                    <p className="text-xs text-slate-400 mt-1">Supports JPG, PNG, WEBP</p>
                                </div>
                            </>
                        )}

                        {dragOver && (
                            <div className="absolute inset-0 rounded-2xl flex items-center justify-center pointer-events-none bg-orange-50/50">
                                <span className="text-sm font-bold text-orange-500 animate-pulse">Release to upload ✦</span>
                            </div>
                        )}
                    </div>

                    {/* Analyse button */}
                    <button
                        id="analyse-btn"
                        onClick={handleUpload}
                        disabled={loading || !file}
                        className={`w-full flex items-center justify-center gap-2.5 font-bold py-4 px-6 rounded-2xl transition-all duration-300 border ${
                            loading || !file
                                ? "bg-slate-200 text-slate-400 border-slate-200 cursor-not-allowed"
                                : "bg-orange-gradient text-white border-orange-400/30 shadow-orange-glow hover:shadow-orange-glow-lg hover:-translate-y-0.5 active:scale-[0.98]"
                        }`}
                    >
                        {loading ? (
                            <>
                                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                </svg>
                                Analysing Scan…
                            </>
                        ) : (
                            <>
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" />
                                </svg>
                                Run Analysis
                            </>
                        )}
                    </button>
                </div>

                {/* ── Result Panel ── */}
                <div className="flex flex-col gap-4">
                    {result ? (
                        <div className="card p-6 animate-scale-in">
                            {/* Header */}
                            <div className="flex items-center gap-3 mb-6">
                                <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-base font-bold ${
                                    isNormal ? "bg-emerald-100 text-emerald-600" : "bg-orange-gradient text-white shadow-orange-glow"
                                }`}>
                                    {isNormal ? "✓" : "⚠"}
                                </div>
                                <div>
                                    <h2 className="text-sm font-bold text-slate-800">Analysis Result</h2>
                                    <p className="text-xs text-slate-400">AI classification complete</p>
                                </div>
                                <span className={`ml-auto text-xs font-bold px-3 py-1.5 rounded-full ${
                                    isNormal
                                        ? "bg-emerald-50 text-emerald-600 border border-emerald-200"
                                        : "bg-red-50 text-red-500 border border-red-200"
                                }`}>
                                    {isNormal ? "Clear" : "Detected"}
                                </span>
                            </div>

                            {/* Classification */}
                            <div className="bg-white/60 border border-white/80 rounded-2xl p-5 mb-4 shadow-sm">
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Classification</p>
                                <p className="text-2xl font-extrabold text-slate-800 capitalize">
                                    {(result.prediction || "").replace(/_/g, " ")}
                                </p>
                            </div>

                            {/* Confidence */}
                            <div className="bg-white/50 border border-white/70 rounded-2xl p-5 shadow-sm">
                                <div className="flex items-center justify-between mb-3">
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Confidence Score</p>
                                    <span className={`text-lg font-extrabold tabular-nums ${
                                        confidencePct >= 85 ? "text-emerald-600" :
                                        confidencePct >= 60 ? "text-amber-500" : "text-red-500"
                                    }`}>
                                        {confidencePct}%
                                    </span>
                                </div>
                                <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
                                    <div
                                        className={`h-full rounded-full transition-all duration-1000 ease-out ${
                                            isNormal
                                                ? "bg-gradient-to-r from-emerald-400 to-emerald-500"
                                                : "progress-bar-orange"
                                        }`}
                                        style={{ width: `${confidencePct}%` }}
                                    />
                                </div>
                                <p className="text-xs text-slate-400 mt-2">
                                    {confidencePct >= 85
                                        ? "High confidence prediction"
                                        : confidencePct >= 60
                                            ? "Moderate confidence — consider re-scan"
                                            : "Low confidence — further review recommended"}
                                </p>
                            </div>

                            {/* Saved notice */}
                            <div className="flex items-center gap-2 mt-4 text-xs text-slate-400 font-medium">
                                <svg className="w-4 h-4 text-orange-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                Saved to your prediction history
                            </div>
                        </div>
                    ) : (
                        /* Empty state */
                        <div className="card p-8 flex flex-col items-center justify-center text-center gap-5 animate-slide-up delay-150" style={{ minHeight: "300px" }}>
                            <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center text-3xl">
                                🧬
                            </div>
                            <div>
                                <h3 className="text-sm font-bold text-slate-700 mb-1">No result yet</h3>
                                <p className="text-xs text-slate-400 leading-relaxed max-w-[200px]">
                                    Upload a scan and click Run Analysis to get your prediction.
                                </p>
                            </div>
                        </div>
                    )}

                    {/* Quick stats card */}
                    <div className="card p-5 animate-slide-up delay-225">
                        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Supported Classes</h3>
                        <div className="grid grid-cols-2 gap-2">
                            {[
                                { label: "Glioma",      color: "bg-red-100 text-red-600"     },
                                { label: "Meningioma",  color: "bg-amber-100 text-amber-600"  },
                                { label: "Pituitary",   color: "bg-violet-100 text-violet-600"},
                                { label: "No Tumor",    color: "bg-emerald-100 text-emerald-600"},
                            ].map(({ label, color }) => (
                                <div key={label} className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold ${color}`}>
                                    <span className="w-1.5 h-1.5 rounded-full bg-current opacity-70 flex-shrink-0" />
                                    {label}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}