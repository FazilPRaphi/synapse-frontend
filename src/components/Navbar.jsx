import { Link, useLocation } from "react-router-dom";
import { auth } from "../services/firebase";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
    const location = useLocation();
    const { user } = useAuth();

    const linkClass = (path) =>
        `px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-300 ${
            location.pathname === path
                ? "bg-red-50 text-red-500 shadow-[inset_0_0_10px_rgba(239,68,68,0.1)] border border-red-100"
                : "text-gray-500 hover:text-red-500 hover:bg-white/50 border border-transparent"
        }`;

    return (
        <div className="flex justify-between items-center px-8 py-4 bg-white/40 backdrop-blur-xl border-b border-white/40 sticky top-0 z-50 shadow-[0_4px_30px_rgba(0,0,0,0.03)]">

            {/* Logo */}
            <h1 className="text-2xl font-extrabold flex items-center gap-2 tracking-tight text-red-500 drop-shadow-[0_0_4px_rgba(239,68,68,0.4)]">
                🧠 <span className="bg-clip-text text-transparent bg-gradient-to-r from-red-500 to-red-600">Synapse</span>
            </h1>

            {/* Nav Links */}
            <div className="flex gap-2 bg-white/30 p-1.5 rounded-2xl border border-white/40 shadow-sm backdrop-blur-md">
                <Link to="/" className={linkClass("/")}>Dashboard</Link>
                <Link to="/history" className={linkClass("/history")}>History</Link>
                <Link to="/analytics" className={linkClass("/analytics")}>Analytics</Link>
            </div>

            {/* User Section */}
            <div className="flex items-center gap-4">
                {user && (
                    <>
                        <span className="text-sm font-medium text-gray-600 bg-white/50 px-3 py-1.5 rounded-full border border-white/60 shadow-sm">
                            {user.email || user.displayName}
                        </span>
                        <button
                            onClick={() => auth.signOut()}
                            className="bg-red-500/90 hover:bg-red-500 text-white text-sm font-semibold px-5 py-2 rounded-xl transition-all duration-300 shadow-[0_0_15px_rgba(239,68,68,0.3)] hover:shadow-[0_0_25px_rgba(239,68,68,0.5)] hover:-translate-y-0.5 border border-red-400/50 backdrop-blur-md"
                        >
                            Logout
                        </button>
                    </>
                )}
            </div>
        </div>
    );
}