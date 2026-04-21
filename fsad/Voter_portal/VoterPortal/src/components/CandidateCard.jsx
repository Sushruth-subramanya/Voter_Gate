export default function CandidateCard({ candidate, isAdmin, onEdit, onDelete }) {
  const { name, age, gender, party, partyShort, partyColor, constituency, state,
    education, symbol, bio } = candidate;
  const previousExperience = Array.isArray(candidate.previousExperience)
    ? candidate.previousExperience : [];

  const safeName = name || "Unknown";
  const initials = safeName.split(" ").slice(0, 2).map((w) => w[0]).join("");

  return (
    <div
      className="relative flex flex-col rounded-2xl border border-white/10 shadow-xl overflow-hidden transition-transform duration-200 hover:-translate-y-1 hover:shadow-2xl"
      style={{ background: "rgba(80, 20, 120, 0.40)", backdropFilter: "blur(16px)" }}
    >
      {/* Party colour strip */}
      <div className="h-1.5 w-full" style={{ background: partyColor }} />

      {/* Admin actions */}
      {isAdmin && (
        <div className="absolute top-4 right-3 flex gap-1.5 z-10">
          <button onClick={() => onEdit(candidate)}
            className="rounded-lg bg-blue-500/80 hover:bg-blue-400 px-2.5 py-1 text-xs font-semibold text-white transition-colors shadow">
            Edit
          </button>
          <button onClick={() => onDelete(candidate)}
            className="rounded-lg bg-red-500/80 hover:bg-red-400 px-2.5 py-1 text-xs font-semibold text-white transition-colors shadow">
            Delete
          </button>
        </div>
      )}

      {/* Avatar + name */}
      <div className="flex items-center gap-4 px-5 pt-5 pb-4">
        <div
          className="shrink-0 h-16 w-16 rounded-full flex items-center justify-center text-xl font-bold text-white shadow-lg ring-2 ring-white/20"
          style={{ background: `linear-gradient(135deg, ${partyColor}99, ${partyColor}44)` }}
        >
          {initials}
        </div>
        <div className="min-w-0">
          <h3 className="text-base font-bold text-white leading-snug truncate">{name}</h3>
          <span className="inline-block mt-1 rounded-full px-2.5 py-0.5 text-xs font-semibold text-white"
            style={{ background: partyColor }}>
            {partyShort}
          </span>
          <p className="text-xs text-purple-200/60 mt-0.5 truncate">{party}</p>
        </div>
      </div>

      <div className="mx-5 border-t border-white/10" />

      {/* Details grid */}
      <div className="grid grid-cols-2 gap-x-4 gap-y-2 px-5 py-4 text-xs">
        <Detail label="Age" value={`${age} yrs`} />
        <Detail label="Gender" value={gender} />
        <Detail label="Constituency" value={constituency} />
        <Detail label="State" value={state} />
        <Detail label="Symbol" value={symbol} />
        <Detail label="Education" value={education} className="col-span-2" truncate />
      </div>

      <div className="mx-5 border-t border-white/10" />

      <p className="px-5 py-3 text-xs text-purple-100/70 leading-relaxed line-clamp-2">{bio}</p>

      <div className="mx-5 border-t border-white/10" />

      <div className="px-5 py-4">
        <p className="text-xs font-semibold text-purple-200 uppercase tracking-wider mb-2">Previous Experience</p>
        <ul className="space-y-1.5">
          {previousExperience.map((exp, i) => (
            <li key={i} className="flex items-start gap-2 text-xs text-purple-100/80">
              <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-yellow-400" />
              {exp}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function Detail({ label, value, className = "", truncate = false }) {
  return (
    <div className={className}>
      <p className="text-purple-300/60 uppercase tracking-wider text-[10px] font-medium">{label}</p>
      <p className={`text-white/90 font-medium mt-0.5 ${truncate ? "truncate" : ""}`}>{value}</p>
    </div>
  );
}
