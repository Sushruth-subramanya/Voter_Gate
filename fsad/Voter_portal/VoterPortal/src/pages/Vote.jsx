import { useState, useEffect, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { apiGet, apiPost } from "../utils/api";

const BG = { background: "radial-gradient(ellipse at 60% 40%, #1a0533 0%, #0d0121 60%, #060010 100%)" };
const GLASS = { background: "rgba(80, 20, 120, 0.45)", backdropFilter: "blur(18px)" };

function ThankYouScreen({ candidateName, user }) {
  return (
    <div className="rounded-2xl border border-white/10 p-10 flex flex-col items-center gap-6 text-center" style={GLASS}>
      <div className="h-24 w-24 rounded-full bg-green-500/20 border-2 border-green-400 flex items-center justify-center">
        <svg className="h-12 w-12 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
        </svg>
      </div>

      <div className="space-y-2">
        <p className="text-2xl font-bold text-white">Dear Voter,</p>
        <p className="text-3xl font-extrabold text-yellow-400 tracking-tight">Thank you for voting!!</p>
        <p className="text-purple-200/70 text-sm mt-3">
          Your vote for{" "}
          <span className="font-semibold text-white">{candidateName}</span>{" "}
          has been securely recorded.
        </p>
        <p className="text-purple-300/50 text-xs mt-1 font-mono">
          Voter ID: {user?.voterId}
        </p>
      </div>

      <div className="rounded-xl bg-white/5 border border-white/10 px-6 py-4 text-sm text-purple-200/60 max-w-xs">
        Your vote is final and cannot be changed. The results will be announced after the election concludes.
      </div>

      <Link to="/"
        className="rounded-lg bg-yellow-400 hover:bg-yellow-300 px-8 py-3 text-sm font-bold text-gray-900 transition-all shadow-lg">
        Back to Home
      </Link>
    </div>
  );
}

export default function Vote() {
  const { isLoggedIn, user, token } = useAuth();
  const navigate = useNavigate();

  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [hasVoted, setHasVoted] = useState(false);
  const [votedForName, setVotedForName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const init = useCallback(async () => {
    try {
      const [cands, status] = await Promise.all([
        apiGet("/candidates"),
        apiGet("/vote/status", token),
      ]);
      setCandidates(cands);
      if (status.hasVoted) {
        setHasVoted(true);
        const voted = cands.find((c) => String(c.id) === String(status.candidateId));
        setVotedForName(voted?.name || status.candidateId);
      }
    } catch {
      setError("Failed to load. Make sure the backend is running on port 5000.");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (!isLoggedIn) { navigate("/login"); return; }
    init();
  }, [isLoggedIn, navigate, init]);

  async function handleVote() {
    if (!selected) return;
    setSubmitting(true);
    setError("");
    try {
      const res = await apiPost("/vote", { candidateId: selected }, token);
      setVotedForName(res.candidateName);
      setHasVoted(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (!isLoggedIn) return null;

  return (
    <div className="relative min-h-screen overflow-hidden" style={BG}>
      <div className="absolute inset-0 z-0 opacity-30 pointer-events-none"
        style={{ backgroundImage: "radial-gradient(circle, #6b21a8 1px, transparent 1px)", backgroundSize: "28px 28px" }} />
      <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full blur-3xl opacity-50 z-0"
        style={{ background: "radial-gradient(circle at 40% 40%, #00e5cc, #0096ff)" }} />
      <div className="absolute bottom-0 -right-20 w-96 h-96 rounded-full blur-3xl opacity-40 z-0"
        style={{ background: "radial-gradient(circle at 50% 40%, #f06292, #9089fc 80%)" }} />

      <div className="relative z-10 max-w-3xl mx-auto px-4 sm:px-6 py-10">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white tracking-tight">Cast Your Vote</h1>
            <p className="text-purple-200/60 text-sm mt-1">
              Voting as{" "}
              <span className="text-yellow-400 font-semibold">{user?.name}</span>{" "}
              <span className="text-gray-500 text-xs">({user?.voterId})</span>
            </p>
          </div>
          <Link to="/"
            className="rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-purple-100 hover:bg-white/10 transition-colors">
            ← Home
          </Link>
        </div>

        {loading ? (
          <div className="text-center py-24 text-purple-200/50">
            <p className="text-lg">Loading…</p>
          </div>
        ) : hasVoted ? (
          <ThankYouScreen candidateName={votedForName} user={user} />
        ) : (
          <>
            {error && (
              <div className="rounded-xl bg-red-500/20 border border-red-500/40 px-4 py-3 mb-6 text-sm text-red-300">{error}</div>
            )}

            <p className="text-purple-200/60 text-sm mb-4">Select one candidate to cast your vote. This action is permanent.</p>

            <div className="space-y-3 mb-8">
              {candidates.map((c) => (
                <button key={c.id} type="button" onClick={() => setSelected(c.id)}
                  className={`w-full text-left rounded-xl border px-5 py-4 flex items-center gap-4 transition-all ${
                    selected === c.id
                      ? "border-yellow-400 bg-yellow-400/10 shadow-lg"
                      : "border-white/10 bg-white/5 hover:bg-white/10"
                  }`}>
                  <div className="h-10 w-10 shrink-0 rounded-full flex items-center justify-center text-sm font-bold text-white ring-2 ring-white/20"
                    style={{ background: `linear-gradient(135deg, ${c.partyColor}99, ${c.partyColor}44)` }}>
                    {(c.name || "").split(" ").slice(0, 2).map((w) => w[0]).join("")}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-white font-semibold text-sm truncate">{c.name}</p>
                    <p className="text-purple-200/60 text-xs truncate">{c.party} · {c.constituency}</p>
                  </div>
                  <span className="shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold text-white"
                    style={{ background: c.partyColor }}>{c.partyShort}</span>
                  {selected === c.id && (
                    <svg className="shrink-0 h-5 w-5 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                  )}
                </button>
              ))}
            </div>

            <button onClick={handleVote} disabled={!selected || submitting}
              className="w-full rounded-lg bg-yellow-400 hover:bg-yellow-300 disabled:opacity-40 disabled:cursor-not-allowed px-4 py-3 text-sm font-bold text-gray-900 tracking-wide shadow-lg transition-all">
              {submitting ? "Submitting…" : selected ? "🗳 Submit My Vote" : "Select a candidate above"}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
