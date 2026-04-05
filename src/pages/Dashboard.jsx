import { useState } from "react";
import { predictImage } from "../services/api";
import { addDoc, collection } from "firebase/firestore";
import { db, auth } from "../services/firebase";

export default function Dashboard() {
    const [file, setFile] = useState(null);
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);

    const handleUpload = async () => {
        if (!file) {
            alert("Please select an image first");
            return;
        }

        if (!auth.currentUser) {
            alert("Please login first");
            return;
        }

        try {
            setLoading(true);

            // 🔥 Call API
            const res = await predictImage(file);
            setResult(res);

            // 🔥 Save to Firestore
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

    return (
        <div className="p-6 max-w-2xl mx-auto py-12 relative z-10">
            <h1 className="text-4xl font-extrabold mb-10 text-center tracking-tight text-red-500 drop-shadow-[0_2px_10px_rgba(239,68,68,0.2)]">
                🧠 <span className="bg-clip-text text-transparent bg-gradient-to-r from-red-500 to-red-600">Synapse Intelligence</span>
            </h1>

            {/* Upload Section */}
            <div className="bg-white/40 backdrop-blur-2xl border border-white/50 p-8 rounded-3xl shadow-[0_8px_32px_rgba(0,0,0,0.04)] transition-all duration-500 hover:shadow-[0_8px_32px_rgba(239,68,68,0.08)] hover:-translate-y-1">
                <div className="mb-6 flex flex-col items-center justify-center border-2 border-dashed border-red-300 rounded-2xl p-8 bg-white/30 hover:bg-white/50 transition-colors">
                    <input
                        type="file"
                        className="block w-full text-sm text-gray-500 file:mr-4 file:py-3 file:px-6 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-red-50 file:text-red-500 hover:file:bg-red-100 transition-all cursor-pointer"
                        onChange={(e) => setFile(e.target.files[0])}
                    />
                </div>

                <button
                    onClick={handleUpload}
                    disabled={loading}
                    className={`w-full font-bold py-4 px-6 rounded-2xl transition-all duration-300 border backdrop-blur-md ${
                        loading 
                        ? "bg-gray-400 text-white border-gray-300 cursor-not-allowed" 
                        : "bg-red-500 hover:bg-red-500/90 text-white shadow-[0_0_15px_rgba(239,68,68,0.4)] hover:shadow-[0_0_25px_rgba(239,68,68,0.6)] hover:-translate-y-1 border-red-400/50"
                    }`}
                >
                    {loading ? (
                        <span className="flex items-center justify-center gap-2">
                            <svg className="animate-spin h-5 w-5 text-white" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            Analyzing Scan...
                        </span>
                    ) : "Process Intelligence"}
                </button>
            </div>

            {/* Result Section */}
            {result && (
                <div className="mt-8 bg-white/40 backdrop-blur-2xl border border-white/50 p-8 rounded-3xl shadow-[0_8px_32px_rgba(0,0,0,0.04)] animate-slideUp transition-all duration-500 hover:shadow-[0_8px_32px_rgba(239,68,68,0.08)] hover:-translate-y-1">
                    <h2 className="text-sm font-bold tracking-widest uppercase text-red-500 mb-6 drop-shadow-sm">Analysis Results</h2>
                    
                    <div className="grid grid-cols-2 gap-4">
                        <div className="bg-white/60 p-5 rounded-2xl border border-white/60 shadow-sm">
                            <p className="text-xs text-gray-500 uppercase tracking-wider mb-1 font-semibold">Classification</p>
                            <p className="text-xl font-bold text-gray-800 capitalize">{result.prediction.replace(/_/g, " ")}</p>
                        </div>
                        <div className="bg-white/60 p-5 rounded-2xl border border-white/60 shadow-sm relative overflow-hidden">
                            <div className="relative z-10">
                                <p className="text-xs text-gray-500 uppercase tracking-wider mb-1 font-semibold">Confidence Score</p>
                                <p className="text-xl font-bold text-gray-800">{result.confidence}%</p>
                            </div>
                            <div className="absolute inset-0 bg-red-50/50 -z-0"></div>
                            <div 
                                className="absolute bottom-0 left-0 h-1 bg-red-500 transition-all duration-1000" 
                                style={{ width: `${result.confidence}%` }}
                            ></div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}