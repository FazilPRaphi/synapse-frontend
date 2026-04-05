import { useState } from "react";
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { auth } from "../services/firebase";

export default function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [isLogin, setIsLogin] = useState(true);

    const handleAuth = async () => {
        try {
            if (isLogin) {
                await signInWithEmailAndPassword(auth, email, password);
            } else {
                await createUserWithEmailAndPassword(auth, email, password);
            }
        } catch (err) {
            alert(err.message);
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

    return (
        <div className="min-h-[calc(100vh-120px)] flex items-center justify-center relative z-10">
            <div className="p-8 shadow-[0_8px_32px_rgba(0,0,0,0.04)] rounded-3xl w-96 bg-white/40 backdrop-blur-2xl border border-white/50 transition-all duration-500 hover:shadow-[0_8px_32px_rgba(239,68,68,0.08)]">
                <h2 className="text-3xl font-extrabold mb-8 text-center text-red-500 drop-shadow-[0_2px_10px_rgba(239,68,68,0.2)] tracking-tight">
                    {isLogin ? "Welcome Back" : "Create Account"}
                </h2>

                <div className="space-y-4">
                    <input
                        className="bg-white/60 border border-white/60 p-3.5 w-full rounded-2xl text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-red-400 focus:bg-white transition-all shadow-inner"
                        type="email"
                        placeholder="Email Address"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />

                    <input
                        className="bg-white/60 border border-white/60 p-3.5 w-full rounded-2xl text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-red-400 focus:bg-white transition-all shadow-inner"
                        type="password"
                        placeholder="Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />
                </div>

                <button
                    onClick={handleAuth}
                    className="mt-6 bg-red-500 hover:bg-red-500/90 text-white font-bold py-3.5 px-4 w-full rounded-2xl transition-all duration-300 shadow-[0_0_15px_rgba(239,68,68,0.4)] hover:shadow-[0_0_25px_rgba(239,68,68,0.6)] hover:-translate-y-1 border border-red-400/50"
                >
                    {isLogin ? "Sign In" : "Sign Up"}
                </button>

                <div className="flex items-center my-6 opacity-70">
                    <div className="flex-grow border-t border-gray-300/50"></div>
                    <span className="px-4 text-gray-400 text-sm font-semibold tracking-wider">OR</span>
                    <div className="flex-grow border-t border-gray-300/50"></div>
                </div>

                <button
                    onClick={handleGoogleLogin}
                    className="flex items-center justify-center gap-3 w-full bg-white/50 border border-white/60 hover:bg-white hover:border-red-200 hover:shadow-[0_0_15px_rgba(239,68,68,0.1)] text-gray-700 font-semibold py-3.5 px-4 rounded-2xl transition-all duration-300 hover:-translate-y-0.5"
                >
                    <svg className="w-5 h-5 drop-shadow-sm" viewBox="0 0 24 24">
                        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                        <path fill="#FBBC05" d="M5.84 14.1c-.22-.66-.35-1.36-.35-2.1s.13-1.44.35-2.1V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l3.66-2.84z" />
                        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                    </svg>
                    Continue with Google
                </button>

                <p className="mt-8 text-sm text-center text-gray-500 font-medium">
                    {isLogin ? "Don't have an account? " : "Already have an account? "}
                    <span 
                        className="text-red-500 font-bold cursor-pointer hover:text-red-600 hover:drop-shadow-[0_0_5px_rgba(239,68,68,0.4)] transition-all"
                        onClick={() => setIsLogin(!isLogin)}
                    >
                        {isLogin ? "Sign up" : "Log in"}
                    </span>
                </p>
            </div>
        </div>
    );
}