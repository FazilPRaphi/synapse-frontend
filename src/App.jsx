import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";
import History from "./pages/History";
import Analytics from "./pages/Analytics";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import { AuthProvider, useAuth } from "./context/AuthContext";
import './index.css';

function AppRoutes() {
  const { user } = useAuth();
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-orange-50/30 to-slate-100 relative overflow-x-hidden font-sans">

      {/* Decorative Blobs */}
      <div className="fixed top-[-15%] left-[-8%] w-[45%] h-[45%] rounded-full bg-orange-400/8 blur-[140px] pointer-events-none animate-blob-float" />
      <div className="fixed bottom-[-15%] right-[-8%] w-[40%] h-[40%] rounded-full bg-orange-500/8 blur-[130px] pointer-events-none animate-blob-float-2" />
      <div className="fixed top-[40%] right-[5%] w-[20%] h-[20%] rounded-full bg-amber-300/5 blur-[100px] pointer-events-none" />

      {/* Navbar */}
      {user && <Navbar />}

      {/* Page Content */}
      <main className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Routes>
          <Route path="/login" element={user ? <Navigate to="/" replace /> : <Login />} />
          <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/history" element={<ProtectedRoute><History /></ProtectedRoute>} />
          <Route path="/analytics" element={<ProtectedRoute><Analytics /></ProtectedRoute>} />
        </Routes>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
      </Router>
    </AuthProvider>
  );
}