import { useState } from "react";
import {
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    GoogleAuthProvider,
    signInWithPopup,
} from "firebase/auth";
import { auth } from "../services/firebase";

export default function Login() {
    const [email, setEmail]       = useState("");
    const [password, setPassword] = useState("");
    const [isLogin, setIsLogin]   = useState(true);
    const [isLoading, setIsLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    /* ── Auth handlers — unchanged logic ── */
    const handleAuth = async () => {
        setIsLoading(true);
        try {
            if (isLogin) {
                await signInWithEmailAndPassword(auth, email, password);
            } else {
                await createUserWithEmailAndPassword(auth, email, password);
            }
        } catch (err) {
            alert(err.message);
        } finally {
            setIsLoading(false);
        }
    };

    const handleGoogleLogin = async () => {
        const provider = new GoogleAuthProvider();
        try {
            await signInWithPopup(auth, provider);
        } catch (err) {
            alert(err.message);
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === "Enter") handleAuth();
    };

    return (
        <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center py-12 px-4">

            {/* Background accent blobs */}
            <div className="absolute top-1/4 left-1/4 w-80 h-80 rounded-full bg-orange-400/8 blur-[120px] pointer-events-none" />
            <div className="absolute bottom-1/4 right-1/4 w-72 h-72 rounded-full bg-amber-300/8 blur-[100px] pointer-events-none" />

            <div className="relative w-full max-w-md animate-scale-in">

                {/* Card */}
                <div className="glass rounded-3xl shadow-card p-8 sm:p-10 border border-white/50">

                    {/* Brand mark */}
                    <div className="flex flex-col items-center mb-8">
                        <div className="w-14 h-14 rounded-2xl bg-orange-gradient flex items-center justify-center text-2xl shadow-orange-glow mb-4 animate-pulse-glow">
                            🧠
                        </div>
                        <h1 className="text-2xl font-extrabold text-slate-800 tracking-tight">
                            {isLogin ? "Welcome back" : "Create account"}
                        </h1>
                        <p className="text-sm text-slate-400 mt-1.5">
                            {isLogin
                                ? "Sign in to your Synapse workspace"
                                : "Start your deep learning journey today"
                            }
                        </p>
                    </div>

                    {/* ── Form fields ── */}
                    <div className="space-y-4">

                        {/* Email */}
                        <div className="relative">
                            <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                                <svg className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
                                </svg>
                            </div>
                            <input
                                id="login-email"
                                className="input-soft pl-10"
                                type="email"
                                placeholder="Email address"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                onKeyDown={handleKeyDown}
                                autoComplete="email"
                            />
                        </div>

                        {/* Password */}
                        <div className="relative">
                            <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                                <svg className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
                                </svg>
                            </div>
                            <input
                                id="login-password"
                                className="input-soft pl-10 pr-11"
                                type={showPassword ? "text" : "password"}
                                placeholder="Password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                onKeyDown={handleKeyDown}
                                autoComplete={isLogin ? "current-password" : "new-password"}
                            />
                            <button
                                type="button"
                                tabIndex={-1}
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-orange-500 transition-colors"
                            >
                                {showPassword ? (
                                    <svg className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
                                    </svg>
                                ) : (
                                    <svg className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                    </svg>
                                )}
                            </button>
                        </div>
                    </div>

                    {/* ── Primary CTA ── */}
                    <button
                        id="auth-submit-btn"
                        onClick={handleAuth}
                        disabled={isLoading || !email || !password}
                        className={`mt-6 btn-primary flex items-center justify-center gap-2.5 ${
                            (isLoading || !email || !password) ? "opacity-60 cursor-not-allowed hover:translate-y-0 hover:shadow-none" : ""
                        }`}
                    >
                        {isLoading ? (
                            <>
                                <svg className="animate-spin h-4.5 w-4.5 text-white" viewBox="0 0 24 24" fill="none">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                </svg>
                                {isLogin ? "Signing in…" : "Creating account…"}
                            </>
                        ) : (
                            <>
                                {isLogin ? "Sign In" : "Create Account"}
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                                </svg>
                            </>
                        )}
                    </button>

                    {/* ── Divider ── */}
                    <div className="flex items-center my-6 gap-3">
                        <div className="flex-grow h-px bg-slate-200/80" />
                        <span className="text-xs text-slate-400 font-semibold tracking-widest uppercase">or</span>
                        <div className="flex-grow h-px bg-slate-200/80" />
                    </div>

                    {/* ── Google OAuth ── */}
                    <button
                        id="google-login-btn"
                        onClick={handleGoogleLogin}
                        className="flex items-center justify-center gap-3 w-full bg-white/70 hover:bg-white border border-white/80 hover:border-slate-200 text-slate-700 font-semibold py-3.5 px-4 rounded-2xl transition-all duration-200 shadow-sm hover:shadow-md hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98]"
                    >
                        <svg className="w-5 h-5 flex-shrink-0" viewBox="0 0 24 24">
                            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                            <path fill="#FBBC05" d="M5.84 14.1c-.22-.66-.35-1.36-.35-2.1s.13-1.44.35-2.1V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l3.66-2.84z" />
                            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                        </svg>
                        Continue with Google
                    </button>

                    {/* ── Toggle mode ── */}
                    <p className="mt-7 text-sm text-center text-slate-500 font-medium">
                        {isLogin ? "Don't have an account? " : "Already have an account? "}
                        <button
                            id="toggle-auth-mode"
                            onClick={() => setIsLogin(!isLogin)}
                            className="text-orange-500 font-bold hover:text-orange-600 transition-colors underline underline-offset-2"
                        >
                            {isLogin ? "Sign up free" : "Log in"}
                        </button>
                    </p>
                </div>

                {/* Bottom tagline */}
                <p className="text-center text-xs text-slate-400 mt-5 font-medium">
                    🔒 Secured by Firebase Authentication
                </p>
            </div>
        </div>
    );
}