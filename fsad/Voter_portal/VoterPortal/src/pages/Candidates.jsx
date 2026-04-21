import { useState, useMemo, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import CandidateCard from "../components/CandidateCard";
import { useAuth } from "../context/AuthContext";
import { apiGet, apiPost, apiPut, apiDelete } from "../utils/api";

const ALL_PARTIES = (list) => ["All", ...Array.from(new Set(list.map((c) => c.partyShort)))];
const ALL_STATES  = (list) => ["All", ...Array.from(new Set(list.map((c) => c.state)))];

const BG = { background: "radial-gradient(ellipse at 60% 40%, #1a0533 0%, #0d0121 60%, #060010 100%)" };
const GLASS = { background: "rgba(80, 20, 120, 0.45)", backdropFilter: "blur(18px)" };
const inputCls = "w-full rounded-lg bg-white px-3 py-2 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-400 transition";

const EMPTY_FORM = {
  name: "", age: "", gender: "Male", party: "", partyShort: "",
  partyColor: "#6366f1", constituency: "", state: "", education: "",
  symbol: "", bio: "", previousExperience: "",
};

export default function Candidates() {
  const { isAdmin, token } = useAuth();
  const [candidates, setCandidates] = useState([]);
  const [loadingData, setLoadingData] = useState(true);
  const [apiError, setApiError] = useState("");

  // Filters
  const [search, setSearch]       = useState("");
  const [partyFilter, setPartyFilter] = useState("All");
  const [genderFilter, setGenderFilter] = useState("All");
  const [stateFilter, setStateFilter] = useState("All");
  const [ageSort, setAgeSort]     = useState("none");

  // CRUD modal state
  const [modalOpen, setModalOpen]   = useState(false);
  const [editTarget, setEditTarget] = useState(null); // null = add, obj = edit
  const [formData, setFormData]     = useState(EMPTY_FORM);
  const [saving, setSaving]         = useState(false);
  const [formError, setFormError]   = useState("");

  // Delete confirm
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchCandidates = useCallback(async () => {
    try {
      const data = await apiGet("/candidates");
      setCandidates(data);
    } catch {
      setApiError("Failed to load candidates. Make sure the backend is running on port 5000.");
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => { fetchCandidates(); }, [fetchCandidates]);

  const filtered = useMemo(() => {
    let list = [...candidates];
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter((c) =>
        c.name.toLowerCase().includes(q) ||
        c.constituency.toLowerCase().includes(q) ||
        c.party.toLowerCase().includes(q)
      );
    }
    if (partyFilter !== "All") list = list.filter((c) => c.partyShort === partyFilter);
    if (genderFilter !== "All") list = list.filter((c) => c.gender === genderFilter);
    if (stateFilter !== "All") list = list.filter((c) => c.state === stateFilter);
    if (ageSort === "asc") list.sort((a, b) => a.age - b.age);
    if (ageSort === "desc") list.sort((a, b) => b.age - a.age);
    return list;
  }, [candidates, search, partyFilter, genderFilter, stateFilter, ageSort]);

  // ── Admin modal helpers ────────────────────────────────────────────────────
  function openAdd() {
    setEditTarget(null);
    setFormData(EMPTY_FORM);
    setFormError("");
    setModalOpen(true);
  }
  function openEdit(candidate) {
    setEditTarget(candidate);
    setFormData({
      ...candidate,
      previousExperience: Array.isArray(candidate.previousExperience)
        ? candidate.previousExperience.join("\n")
        : candidate.previousExperience || "",
    });
    setFormError("");
    setModalOpen(true);
  }
  function openDelete(candidate) { setDeleteTarget(candidate); }

  async function handleSave(e) {
    e.preventDefault();
    setFormError("");
    setSaving(true);
    try {
      const payload = {
        ...formData,
        age: Number(formData.age),
        previousExperience: formData.previousExperience
          .split("\n").map((s) => s.trim()).filter(Boolean),
      };
      if (editTarget) {
        await apiPut(`/candidates/${editTarget.id}`, payload, token);
      } else {
        await apiPost("/candidates", payload, token);
      }
      await fetchCandidates();
      setModalOpen(false);
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await apiDelete(`/candidates/${deleteTarget.id}`, token);
      await fetchCandidates();
      setDeleteTarget(null);
    } catch (err) {
      alert(err.message);
    } finally {
      setDeleting(false);
    }
  }

  const setF = (field) => (e) => setFormData((f) => ({ ...f, [field]: e.target.value }));

  return (
    <div className="relative min-h-screen overflow-hidden" style={BG}>
      {/* Dots */}
      <div className="absolute inset-0 z-0 opacity-30 pointer-events-none"
        style={{ backgroundImage: "radial-gradient(circle, #6b21a8 1px, transparent 1px)", backgroundSize: "28px 28px" }} />
      {/* Blobs */}
      <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full blur-3xl opacity-50 z-0 pointer-events-none"
        style={{ background: "radial-gradient(circle at 40% 40%, #00e5cc, #0096ff)" }} />
      <div className="absolute bottom-0 -right-20 w-96 h-125 rounded-full blur-3xl opacity-40 z-0 pointer-events-none"
        style={{ background: "radial-gradient(circle at 50% 40%, #f06292, #9089fc 80%)" }} />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">

        {/* Header row */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <img src="/images/voter_logo.png" alt="Voter Portal" className="h-10 w-auto"
                onError={(e) => { e.target.style.display = "none"; }} />
              <h1 className="text-3xl font-bold text-white tracking-tight">Candidates</h1>
              {isAdmin && (
                <span className="rounded-full bg-yellow-400/20 border border-yellow-400/40 px-2.5 py-0.5 text-xs font-semibold text-yellow-300">
                  Admin
                </span>
              )}
            </div>
            <p className="text-purple-200/60 text-sm">
              {filtered.length} candidate{filtered.length !== 1 ? "s" : ""} found
            </p>
          </div>

          <div className="flex gap-3 flex-wrap">
            {isAdmin && (
              <button onClick={openAdd}
                className="rounded-lg bg-yellow-400 hover:bg-yellow-300 px-4 py-2 text-sm font-bold text-gray-900 shadow transition-colors">
                + Add Candidate
              </button>
            )}
            <Link to="/"
              className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-purple-100 hover:bg-white/10 transition-colors backdrop-blur-sm">
              ← Back to Home
            </Link>
          </div>
        </div>

        {apiError && (
          <div className="rounded-xl bg-red-500/20 border border-red-500/40 px-4 py-3 mb-6 text-sm text-red-300">
            {apiError}
          </div>
        )}

        {/* Filter bar */}
        <div className="rounded-2xl border border-white/10 p-4 mb-8 flex flex-wrap gap-3 items-end" style={GLASS}>
          <div className="flex-1 min-w-48">
            <label className="block text-xs font-medium text-purple-200 mb-1.5 uppercase tracking-wider">Search</label>
            <input type="text" value={search} onChange={(e) => setSearch(e.target.value)}
              placeholder="Name, party or constituency…"
              className="w-full rounded-lg bg-white px-3 py-2 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-400" />
          </div>
          {[
            { label: "Party",   value: partyFilter,  set: setPartyFilter,  opts: ALL_PARTIES(candidates) },
            { label: "Gender",  value: genderFilter, set: setGenderFilter, opts: ["All","Male","Female"] },
            { label: "State",   value: stateFilter,  set: setStateFilter,  opts: ALL_STATES(candidates) },
          ].map(({ label, value, set, opts }) => (
            <div key={label} className="min-w-32">
              <label className="block text-xs font-medium text-purple-200 mb-1.5 uppercase tracking-wider">{label}</label>
              <select value={value} onChange={(e) => set(e.target.value)}
                className="w-full rounded-lg bg-white px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-purple-400 appearance-none cursor-pointer">
                {opts.map((o) => <option key={o}>{o}</option>)}
              </select>
            </div>
          ))}
          <div className="min-w-36">
            <label className="block text-xs font-medium text-purple-200 mb-1.5 uppercase tracking-wider">Sort by Age</label>
            <select value={ageSort} onChange={(e) => setAgeSort(e.target.value)}
              className="w-full rounded-lg bg-white px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-purple-400 appearance-none cursor-pointer">
              <option value="none">Default</option>
              <option value="asc">Youngest first</option>
              <option value="desc">Oldest first</option>
            </select>
          </div>
          <button onClick={() => { setSearch(""); setPartyFilter("All"); setGenderFilter("All"); setStateFilter("All"); setAgeSort("none"); }}
            className="rounded-lg border border-white/20 bg-white/10 px-4 py-2 text-sm font-medium text-white hover:bg-white/20 transition-colors self-end">
            Clear
          </button>
        </div>

        {/* Grid */}
        {loadingData ? (
          <div className="text-center py-24 text-purple-200/50">
            <p className="text-lg">Loading candidates…</p>
          </div>
        ) : filtered.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filtered.map((c) => (
              <CandidateCard key={c.id} candidate={c} isAdmin={isAdmin}
                onEdit={openEdit} onDelete={openDelete} />
            ))}
          </div>
        ) : (
          <div className="text-center py-24 text-purple-200/50">
            <p className="text-5xl mb-4">🔍</p>
            <p className="text-lg font-medium">No candidates match your filters.</p>
            <p className="text-sm mt-1">Try adjusting the search or filters above.</p>
          </div>
        )}
      </div>

      {/* ── Add / Edit Modal ──────────────────────────────────────────────── */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,0.7)" }}>
          <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl border border-white/10 shadow-2xl" style={GLASS}>
            <div className="px-6 pt-6 pb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-white">{editTarget ? "Edit Candidate" : "Add New Candidate"}</h2>
              <button onClick={() => setModalOpen(false)} className="text-white/50 hover:text-white text-xl font-bold transition-colors">✕</button>
            </div>

            <form onSubmit={handleSave} className="px-6 pb-6 space-y-3">
              {formError && <p className="rounded-lg bg-red-500/20 border border-red-500/40 px-3 py-2 text-sm text-red-300">{formError}</p>}

              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <label className="block text-xs font-medium text-purple-100 mb-1 uppercase tracking-wider">Full Name *</label>
                  <input type="text" required value={formData.name} onChange={setF("name")} className={inputCls} />
                </div>
                <div>
                  <label className="block text-xs font-medium text-purple-100 mb-1 uppercase tracking-wider">Age *</label>
                  <input type="number" required min={25} max={100} value={formData.age} onChange={setF("age")} className={inputCls} />
                </div>
                <div>
                  <label className="block text-xs font-medium text-purple-100 mb-1 uppercase tracking-wider">Gender *</label>
                  <select required value={formData.gender} onChange={setF("gender")}
                    className="w-full rounded-lg bg-white px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-purple-400 appearance-none">
                    <option>Male</option><option>Female</option><option>Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-purple-100 mb-1 uppercase tracking-wider">Party Full Name *</label>
                  <input type="text" required value={formData.party} onChange={setF("party")} className={inputCls} />
                </div>
                <div>
                  <label className="block text-xs font-medium text-purple-100 mb-1 uppercase tracking-wider">Party Short *</label>
                  <input type="text" required value={formData.partyShort} onChange={setF("partyShort")} className={inputCls} />
                </div>
                <div>
                  <label className="block text-xs font-medium text-purple-100 mb-1 uppercase tracking-wider">Party Colour *</label>
                  <input type="color" value={formData.partyColor} onChange={setF("partyColor")}
                    className="w-full h-10 rounded-lg border-0 cursor-pointer" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-purple-100 mb-1 uppercase tracking-wider">Election Symbol</label>
                  <input type="text" value={formData.symbol} onChange={setF("symbol")} className={inputCls} />
                </div>
                <div>
                  <label className="block text-xs font-medium text-purple-100 mb-1 uppercase tracking-wider">Constituency *</label>
                  <input type="text" required value={formData.constituency} onChange={setF("constituency")} className={inputCls} />
                </div>
                <div>
                  <label className="block text-xs font-medium text-purple-100 mb-1 uppercase tracking-wider">State *</label>
                  <input type="text" required value={formData.state} onChange={setF("state")} className={inputCls} />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-medium text-purple-100 mb-1 uppercase tracking-wider">Education</label>
                  <input type="text" value={formData.education} onChange={setF("education")} className={inputCls} />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-medium text-purple-100 mb-1 uppercase tracking-wider">Bio</label>
                  <textarea rows={2} value={formData.bio} onChange={setF("bio")}
                    className="w-full rounded-lg bg-white px-3 py-2 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-400 resize-none" />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-medium text-purple-100 mb-1 uppercase tracking-wider">
                    Previous Experience <span className="normal-case text-purple-300/60">(one per line)</span>
                  </label>
                  <textarea rows={4} value={formData.previousExperience} onChange={setF("previousExperience")}
                    placeholder="MLA – Constituency (2019-2024)&#10;Minister of X (2020-2022)"
                    className="w-full rounded-lg bg-white px-3 py-2 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-400 resize-none" />
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button type="submit" disabled={saving}
                  className="flex-1 rounded-lg bg-yellow-400 hover:bg-yellow-300 disabled:opacity-60 py-2.5 text-sm font-bold text-gray-900 transition-all">
                  {saving ? "Saving…" : editTarget ? "Save Changes" : "Add Candidate"}
                </button>
                <button type="button" onClick={() => setModalOpen(false)}
                  className="rounded-lg border border-white/20 bg-white/10 hover:bg-white/20 px-5 py-2.5 text-sm font-medium text-white transition-colors">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Delete Confirm ─────────────────────────────────────────────────── */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,0.7)" }}>
          <div className="w-full max-w-sm rounded-2xl border border-white/10 shadow-2xl p-6" style={GLASS}>
            <h2 className="text-lg font-bold text-white mb-2">Delete Candidate?</h2>
            <p className="text-sm text-purple-200/80 mb-5">
              Are you sure you want to delete <span className="font-semibold text-white">{deleteTarget.name}</span>?
              This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button onClick={handleDelete} disabled={deleting}
                className="flex-1 rounded-lg bg-red-500 hover:bg-red-400 disabled:opacity-60 py-2.5 text-sm font-bold text-white transition-colors">
                {deleting ? "Deleting…" : "Yes, Delete"}
              </button>
              <button onClick={() => setDeleteTarget(null)}
                className="flex-1 rounded-lg border border-white/20 bg-white/10 hover:bg-white/20 py-2.5 text-sm font-medium text-white transition-colors">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
