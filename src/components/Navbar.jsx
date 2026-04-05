import { Link, useLocation } from "react-router-dom";
import { auth } from "../services/firebase";
import { useAuth } from "../context/AuthContext";
import { useState } from "react";

export default function Navbar() {
    const location = useLocation();
    const { user } = useAuth();
    const [menuOpen, setMenuOpen] = useState(false);

    const navLinks = [
        { path: "/",          label: "Dashboard", icon: "⚡" },
        { path: "/history",   label: "History",   icon: "🕑" },
        { path: "/analytics", label: "Analytics", icon: "📊" },
    ];

    const linkClass = (path) =>
        `relative flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200 ${
            location.pathname === path
                ? "text-white shadow-orange-glow"
                : "text-slate-600 hover:text-orange-600 hover:bg-orange-50"
        }`;

    return (
        <header className="sticky top-0 z-50">
            {/* Main nav bar */}
            <nav className="glass border-b border-white/40 shadow-sm">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16 gap-6">

                        {/* ── Logo ── */}
                        <Link to="/" className="flex items-center gap-2.5 flex-shrink-0 group">
                            <div className="w-9 h-9 rounded-xl bg-orange-gradient flex items-center justify-center shadow-orange-glow group-hover:shadow-orange-glow-lg transition-all duration-300 text-lg">
                                🧠
                            </div>
                            <span className="text-xl font-extrabold tracking-tight">
                                <span className="text-gradient-orange">Synapse</span>
                            </span>
                        </Link>

                        {/* ── Desktop Nav Links ── */}
                        <div className="hidden md:flex items-center gap-1 bg-white/50 backdrop-blur-sm border border-white/60 rounded-2xl px-2 py-2 shadow-sm">
                            {navLinks.map(({ path, label, icon }) => (
                                <Link key={path} to={path} className="relative">
                                    <span className={linkClass(path)}>
                                        {location.pathname === path && (
                                            <span className="absolute inset-0 rounded-xl bg-orange-gradient -z-10" />
                                        )}
                                        <span className="text-base leading-none">{icon}</span>
                                        {label}
                                    </span>
                                </Link>
                            ))}
                        </div>

                        {/* ── Right Side: User info + Logout ── */}
                        <div className="flex items-center gap-3">
                            {user && (
                                <>
                                    {/* User pill */}
                                    <div className="hidden sm:flex items-center gap-2 bg-white/60 border border-white/70 rounded-full pl-1.5 pr-4 py-1.5 shadow-sm">
                                        <div className="w-7 h-7 rounded-full bg-orange-gradient flex items-center justify-center text-white text-xs font-bold shadow-sm flex-shrink-0">
                                            {(user.displayName || user.email || "U")[0].toUpperCase()}
                                        </div>
                                        <span className="text-sm font-medium text-slate-600 truncate max-w-[140px]">
                                            {user.displayName || user.email}
                                        </span>
                                    </div>

                                    {/* Logout button */}
                                    <button
                                        onClick={() => auth.signOut()}
                                        className="flex items-center gap-2 bg-white/70 hover:bg-red-50 border border-white/70 hover:border-red-200 text-slate-600 hover:text-red-500 text-sm font-semibold px-4 py-2 rounded-xl transition-all duration-200 shadow-sm hover:shadow-md active:scale-95"
                                    >
                                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                                        </svg>
                                        <span className="hidden sm:inline">Logout</span>
                                    </button>

                                    {/* Mobile menu toggle */}
                                    <button
                                        className="md:hidden p-2 rounded-xl bg-white/60 border border-white/60 text-slate-600 hover:text-orange-600 hover:bg-orange-50 transition-all duration-200"
                                        onClick={() => setMenuOpen(!menuOpen)}
                                        aria-label="Toggle menu"
                                    >
                                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                            {menuOpen
                                                ? <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                                                : <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                                            }
                                        </svg>
                                    </button>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </nav>

            {/* ── Mobile Nav Dropdown ── */}
            {menuOpen && (
                <div className="md:hidden glass border-b border-white/40 shadow-md animate-slide-up">
                    <div className="px-4 py-3 space-y-1">
                        {navLinks.map(({ path, label, icon }) => (
                            <Link
                                key={path}
                                to={path}
                                onClick={() => setMenuOpen(false)}
                                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 w-full ${
                                    location.pathname === path
                                        ? "bg-orange-gradient text-white shadow-orange-glow"
                                        : "text-slate-600 hover:bg-orange-50 hover:text-orange-600"
                                }`}
                            >
                                <span className="text-base">{icon}</span>
                                {label}
                            </Link>
                        ))}
                    </div>
                </div>
            )}
        </header>
    );
}