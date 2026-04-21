import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiPost } from "../utils/api";
import { useAuth } from "../context/AuthContext";

const BG = {
  background: "radial-gradient(ellipse at 60% 40%, #1a0533 0%, #0d0121 60%, #060010 100%)",
};
const GLASS = { background: "rgba(80, 20, 120, 0.45)", backdropFilter: "blur(18px)" };

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({ voterId: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const set = (f) => (e) => setForm((prev) => ({ ...prev, [f]: e.target.value }));

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await apiPost("/auth/login", {
        voterId: form.voterId.trim().toUpperCase(),
        password: form.password,
      });
      login(res.token, res.user);
      navigate("/");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative min-h-screen flex flex-col justify-center overflow-hidden" style={BG}>
      {/* Blobs */}
      <div className="absolute inset-0 z-0 opacity-30 pointer-events-none"
        style={{ backgroundImage: "radial-gradient(circle, #6b21a8 1px, transparent 1px)", backgroundSize: "28px 28px" }} />
      <div className="absolute -top-40 -left-24 w-144 h-96 rounded-full blur-3xl opacity-40 z-0"
        style={{ background: "radial-gradient(circle at 40% 40%, #00e5cc, #9089fc)" }} />
      <div className="absolute bottom-0 -right-20 w-96 h-125 rounded-full blur-3xl opacity-40 z-0"
        style={{ background: "radial-gradient(circle at 50% 40%, #f06292, #9089fc 80%)" }} />

      <div className="relative z-10 sm:mx-auto sm:w-full sm:max-w-sm mx-4">
        {/* Logo + title */}
        <div className="flex flex-col items-center mb-6">
          <img src="/images/voter_logo.png" alt="Voter Portal" className="h-16 w-auto mb-4"
            onError={(e) => { e.target.style.display = "none"; }} />
          <h2 className="text-2xl font-bold text-white tracking-tight">Sign in to your account</h2>
          <p className="mt-1 text-sm text-purple-200/60">Use your Voter ID to access the portal</p>
        </div>

        {/* Card */}
        <div className="rounded-2xl border border-white/10 px-8 py-10 shadow-2xl" style={GLASS}>
          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <p className="rounded-lg bg-red-500/20 border border-red-500/40 px-3 py-2 text-sm text-red-300">{error}</p>
            )}

            <div>
              <label className="block text-xs font-medium text-purple-100 mb-1.5 uppercase tracking-wider">Voter ID</label>
              <input
                type="text" required
                placeholder="e.g. VTRKA2024123456"
                value={form.voterId}
                onChange={set("voterId")}
                className="w-full rounded-lg bg-white px-3 py-2.5 text-sm text-gray-800 placeholder:text-gray-400 uppercase tracking-widest focus:outline-none focus:ring-2 focus:ring-purple-400 transition"
              />
              <p className="mt-1 text-[11px] text-purple-300/60">Admin: use ADMIN001</p>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-medium text-purple-100 uppercase tracking-wider">Password</label>
                <a href="#" className="text-xs text-yellow-400 hover:text-yellow-300 transition-colors">Forgot password?</a>
              </div>
              <input
                type="password" required
                placeholder="••••••••"
                value={form.password}
                onChange={set("password")}
                autoComplete="current-password"
                className="w-full rounded-lg bg-white px-3 py-2.5 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-400 transition"
              />
            </div>

            <button type="submit" disabled={loading}
              className="w-full rounded-lg bg-yellow-400 hover:bg-yellow-300 disabled:opacity-60 px-4 py-3 text-sm font-bold text-gray-900 tracking-wide shadow-lg transition-all">
              {loading ? "Signing in…" : "Sign In"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-purple-200/70">
            Not registered?{" "}
            <Link to="/register" className="font-semibold text-yellow-400 hover:text-yellow-300 transition-colors">
              Register as a new voter
            </Link>
          </p>
        </div>

        <p className="mt-5 text-center text-sm text-purple-400/50">
          <Link to="/" className="hover:text-purple-200 transition-colors">← Back to home</Link>
        </p>
      </div>
    </div>
  );
}
