import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children }) {
    const { user, loading } = useAuth();

    if (loading) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center gap-5">
                {/* Spinner */}
                <div className="relative w-14 h-14">
                    <div className="absolute inset-0 rounded-full border-4 border-orange-100" />
                    <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-orange-500 animate-spin" />
                    <div className="absolute inset-[6px] rounded-full bg-orange-gradient opacity-10" />
                </div>
                <div className="text-center">
                    <p className="text-sm font-bold text-gradient-orange animate-pulse">Synapse</p>
                    <p className="text-xs text-slate-400 mt-0.5">Authenticating…</p>
                </div>
            </div>
        );
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    return children;
}
