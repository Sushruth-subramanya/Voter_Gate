import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiPost } from "../utils/api";
import { useAuth } from "../context/AuthContext";
import { STATES, CITIES_BY_STATE } from "../data/india";

const BG = {
  background: "radial-gradient(ellipse at 60% 40%, #1a0533 0%, #0d0121 60%, #060010 100%)",
};
const DOTS = {
  backgroundImage: "radial-gradient(circle, #6b21a8 1px, transparent 1px)",
  backgroundSize: "28px 28px",
};
const GLASS = {
  background: "rgba(80, 20, 120, 0.45)",
  backdropFilter: "blur(18px)",
};

const inputCls =
  "w-full rounded-lg bg-white px-3 py-2.5 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-400 transition";

export default function Register() {
  const navigate = useNavigate();
  const { login } = useAuth();

  // "form" | "otp" | "success"
  const [step, setStep] = useState("form");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [devOtp, setDevOtp] = useState("");   // shown in dev mode
  const [voterId, setVoterId] = useState("");

  const [form, setForm] = useState({
    fullname: "", dob: "", aadhar: "", contact: "",
    address1: "", address2: "", state: "", city: "",
    password: "", confirmPassword: "",
  });
  const [otp, setOtp] = useState("");

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  // Step 1 — submit registration
  async function handleRegister(e) {
    e.preventDefault();
    setError("");
    if (form.password !== form.confirmPassword)
      return setError("Passwords do not match.");
    setLoading(true);
    try {
      const res = await apiPost("/auth/register", {
        fullname: form.fullname, dob: form.dob, aadhar: form.aadhar,
        contact: form.contact, address1: form.address1, address2: form.address2,
        state: form.state, city: form.city, password: form.password,
      });
      if (res.devOtp) setDevOtp(res.devOtp);
      setStep("otp");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  // Step 2 — verify OTP
  async function handleVerifyOtp(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await apiPost("/auth/verify-otp", { contact: form.contact, otp });
      login(res.token, res.user);
      setVoterId(res.voterId);
      setStep("success");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const cities = CITIES_BY_STATE[form.state] || [];

  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden" style={BG}>
      <div className="absolute inset-0 z-0 opacity-30 pointer-events-none" style={DOTS} />
      <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full blur-3xl opacity-60 z-0"
        style={{ background: "radial-gradient(circle at 40% 40%, #00e5cc, #0096ff)" }} />
      <div className="absolute bottom-0 -left-16 w-80 h-96 rounded-full blur-3xl opacity-50 z-0"
        style={{ background: "radial-gradient(circle at 50% 60%, #e040fb, #f06292)" }} />
      <div className="absolute top-10 -right-20 w-80 h-125 rounded-full blur-3xl opacity-50 z-0"
        style={{ background: "radial-gradient(circle at 50% 40%, #f06292, #00e5cc 80%)" }} />

      <div className="relative z-10 w-full max-w-2xl mx-4 my-8 rounded-2xl border border-white/10 shadow-2xl overflow-hidden"
        style={GLASS}>

        {/* Header */}
        <div className="px-8 pt-8 pb-4 flex flex-col items-center gap-2">
          <img src="/images/voter_logo.png" alt="Voter Portal" className="h-14 w-auto"
            onError={(e) => { e.target.style.display = "none"; }} />
          <h1 className="text-2xl font-bold text-white tracking-wide">
            {step === "success" ? "Registration Complete!" : "Sign Up"}
          </h1>
          <p className="text-sm text-purple-200/70">
            {step === "form" && "Register as a new voter"}
            {step === "otp" && `Enter the OTP sent to +91 ${form.contact}`}
            {step === "success" && "Your voter account has been created"}
          </p>

          {/* Step indicator */}
          {step !== "success" && (
            <div className="flex items-center gap-2 mt-2">
              {["form", "otp"].map((s, i) => (
                <div key={s} className="flex items-center gap-2">
                  <div className={`h-2 w-2 rounded-full transition-colors ${step === s || (s === "form" && step === "otp") ? "bg-yellow-400" : "bg-white/20"}`} />
                  {i === 0 && <div className={`h-0.5 w-10 ${step === "otp" ? "bg-yellow-400" : "bg-white/20"}`} />}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ── STEP 1: Registration Form ── */}
        {step === "form" && (
          <form onSubmit={handleRegister} className="px-8 pb-8 pt-2 space-y-4">
            {error && <p className="rounded-lg bg-red-500/20 border border-red-500/40 px-3 py-2 text-sm text-red-300">{error}</p>}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-purple-100 mb-1.5 uppercase tracking-wider">Full Name *</label>
                <input type="text" required placeholder="e.g. Ramesh Kumar" value={form.fullname} onChange={set("fullname")} className={inputCls} />
              </div>
              <div>
                <label className="block text-xs font-medium text-purple-100 mb-1.5 uppercase tracking-wider">Date of Birth *</label>
                <input type="date" required value={form.dob} onChange={set("dob")} className={inputCls} />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-purple-100 mb-1.5 uppercase tracking-wider">Aadhaar Number *</label>
              <input type="text" required inputMode="numeric" maxLength={12} pattern="\d{12}"
                placeholder="12-digit Aadhaar number" value={form.aadhar} onChange={set("aadhar")} className={inputCls} />
            </div>

            <div>
              <label className="block text-xs font-medium text-purple-100 mb-1.5 uppercase tracking-wider">Address Line 1 *</label>
              <input type="text" required placeholder="House / Flat No., Street" value={form.address1} onChange={set("address1")} className={inputCls} />
            </div>

            <div>
              <label className="block text-xs font-medium text-purple-100 mb-1.5 uppercase tracking-wider">Address Line 2</label>
              <input type="text" placeholder="Locality, Landmark (optional)" value={form.address2} onChange={set("address2")} className={inputCls} />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-purple-100 mb-1.5 uppercase tracking-wider">State *</label>
                <select required value={form.state} onChange={set("state")}
                  className="w-full rounded-lg bg-white px-3 py-2.5 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-purple-400 appearance-none cursor-pointer">
                  <option value="">Select a state</option>
                  {STATES.map((s) => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-purple-100 mb-1.5 uppercase tracking-wider">City *</label>
                <select required value={form.city} onChange={set("city")} disabled={!form.state}
                  className="w-full rounded-lg bg-white px-3 py-2.5 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-purple-400 appearance-none cursor-pointer disabled:opacity-50">
                  <option value="">Select a city</option>
                  {cities.map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-purple-100 mb-1.5 uppercase tracking-wider">Contact Number * (OTP will be sent here)</label>
              <input type="tel" required inputMode="numeric" maxLength={10} pattern="\d{10}"
                placeholder="10-digit mobile number" value={form.contact} onChange={set("contact")} className={inputCls} />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-purple-100 mb-1.5 uppercase tracking-wider">Password *</label>
                <input type="password" required minLength={6} placeholder="Min. 6 characters"
                  value={form.password} onChange={set("password")} className={inputCls} />
              </div>
              <div>
                <label className="block text-xs font-medium text-purple-100 mb-1.5 uppercase tracking-wider">Confirm Password *</label>
                <input type="password" required placeholder="Re-enter password"
                  value={form.confirmPassword} onChange={set("confirmPassword")} className={inputCls} />
              </div>
            </div>

            <div className="pt-2">
              <button type="submit" disabled={loading}
                className="w-full rounded-lg bg-yellow-400 hover:bg-yellow-300 disabled:opacity-60 px-4 py-3 text-sm font-bold text-gray-900 tracking-wide shadow-lg transition-all">
                {loading ? "Sending OTP…" : "Register & Get OTP"}
              </button>
            </div>

            <p className="text-center text-sm text-purple-200/70">
              Already registered?{" "}
              <Link to="/login" className="font-semibold text-yellow-400 hover:text-yellow-300 transition-colors">Login here</Link>
            </p>
          </form>
        )}

        {/* ── STEP 2: OTP Verification ── */}
        {step === "otp" && (
          <form onSubmit={handleVerifyOtp} className="px-8 pb-8 pt-4 space-y-5">
            {error && <p className="rounded-lg bg-red-500/20 border border-red-500/40 px-3 py-2 text-sm text-red-300">{error}</p>}

            {devOtp && (
              <div className="rounded-lg bg-yellow-400/10 border border-yellow-400/30 px-4 py-3">
                <p className="text-xs text-yellow-300 font-medium uppercase tracking-wider mb-0.5">Dev Mode — OTP (check server console)</p>
                <p className="text-2xl font-bold text-yellow-400 tracking-widest">{devOtp}</p>
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-purple-100 mb-1.5 uppercase tracking-wider">Enter 6-digit OTP</label>
              <input
                type="text" required inputMode="numeric" maxLength={6} pattern="\d{6}"
                placeholder="● ● ● ● ● ●"
                value={otp} onChange={(e) => setOtp(e.target.value)}
                className="w-full rounded-lg bg-white px-4 py-3 text-xl font-bold text-center text-gray-800 tracking-[0.5em] placeholder:text-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-400 transition"
              />
            </div>

            <button type="submit" disabled={loading}
              className="w-full rounded-lg bg-yellow-400 hover:bg-yellow-300 disabled:opacity-60 px-4 py-3 text-sm font-bold text-gray-900 tracking-wide shadow-lg transition-all">
              {loading ? "Verifying…" : "Verify OTP"}
            </button>

            <button type="button" onClick={() => { setStep("form"); setError(""); setOtp(""); }}
              className="w-full text-sm text-purple-300 hover:text-white transition-colors">
              ← Go back and edit details
            </button>
          </form>
        )}

        {/* ── STEP 3: Success ── */}
        {step === "success" && (
          <div className="px-8 pb-8 pt-4 flex flex-col items-center gap-5 text-center">
            <div className="h-16 w-16 rounded-full bg-green-500/20 border-2 border-green-400 flex items-center justify-center">
              <svg className="h-8 w-8 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            </div>

            <div>
              <p className="text-purple-100/80 text-sm mb-1">Your Voter ID has been generated</p>
              <div className="bg-white/10 border border-white/20 rounded-xl px-6 py-4 inline-block">
                <p className="text-xs text-purple-200/60 uppercase tracking-widest mb-1">Voter ID</p>
                <p className="text-2xl font-bold text-yellow-400 tracking-widest">{voterId}</p>
              </div>
              <p className="mt-3 text-xs text-red-300/80">⚠ Please save this Voter ID — you will need it to log in.</p>
            </div>

            <button onClick={() => navigate("/")}
              className="w-full rounded-lg bg-yellow-400 hover:bg-yellow-300 px-4 py-3 text-sm font-bold text-gray-900 tracking-wide shadow-lg transition-all">
              Go to Home
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
