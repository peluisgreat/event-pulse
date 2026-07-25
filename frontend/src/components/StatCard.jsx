export default function StatCard({ label, value, sub, accent = "brand" }) {
  const accents = {
    brand: "from-brand-500 to-brand-600",
    pulse: "from-pulse-400 to-pulse-500",
    amber: "from-amber-400 to-amber-400/70",
    coral: "from-coral-400 to-coral-400/70",
  };

  return (
    <div className="card relative overflow-hidden">
      <div
        className={`absolute -right-6 -top-6 h-24 w-24 rounded-full bg-gradient-to-br opacity-20 blur-2xl ${accents[accent]}`}
      />
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{label}</p>
      <p className="mt-2 font-display text-3xl font-bold text-white">{value}</p>
      {sub && <p className="mt-1 text-xs text-slate-500">{sub}</p>}
    </div>
  );
}
