import { Link } from "react-router-dom";

export default function Home() {
  return (
    <div className="mx-auto max-w-7xl px-6">
      <section className="flex flex-col items-center gap-6 py-24 text-center">
        <span className="badge border border-brand-500/30 bg-brand-500/10 text-brand-300">
          Built for Kenya's small &amp; medium event organizers
        </span>
        <h1 className="max-w-3xl font-display text-4xl font-bold leading-tight text-white sm:text-5xl">
          Stop guessing who'll show up.{" "}
          <span className="bg-gradient-to-r from-brand-400 to-pulse-400 bg-clip-text text-transparent">
            Predict it.
          </span>
        </h1>
        <p className="max-w-xl text-slate-400">
          EventPulse combines event registration with an attendance-prediction engine, so
          organizers can plan staffing, seating and catering around who's actually likely
          to attend — not just who registered.
        </p>
        <div className="flex gap-4">
          <Link to="/events" className="btn-primary">Explore Events</Link>
          <Link to="/register" className="btn-secondary">Start Organizing</Link>
        </div>
      </section>

      <section className="grid gap-6 pb-24 sm:grid-cols-3">
        {[
          { title: "Predictive Analytics", desc: "A transparent scoring engine forecasts attendance using engagement signals — not guesswork.", icon: "📊" },
          { title: "Live Dashboards", desc: "Track registrations, check-ins and forecast accuracy in real time.", icon: "⚡" },
          { title: "Built for Local Events", desc: "Designed around the realities of concerts, conferences, campus and church events in Kenya.", icon: "🇰🇪" },
        ].map((f) => (
          <div key={f.title} className="card">
            <div className="mb-4 text-3xl">{f.icon}</div>
            <h3 className="font-display text-lg font-semibold text-white">{f.title}</h3>
            <p className="mt-2 text-sm text-slate-400">{f.desc}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
