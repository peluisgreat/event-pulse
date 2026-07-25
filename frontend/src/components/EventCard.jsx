import { Link } from "react-router-dom";

const categoryColors = {
  concert: "bg-coral-400/15 text-coral-400",
  conference: "bg-brand-500/15 text-brand-300",
  university: "bg-amber-400/15 text-amber-400",
  religious: "bg-pulse-500/15 text-pulse-400",
  exhibition: "bg-violet-400/15 text-violet-300",
  other: "bg-slate-500/15 text-slate-300",
};

export default function EventCard({ event }) {
  const utilization = event.venue.capacity
    ? Math.min(100, Math.round((event.stats.totalRegistered / event.venue.capacity) * 100))
    : 0;

  return (
    <Link
      to={`/events/${event._id}`}
      className="card group flex flex-col gap-4 transition hover:-translate-y-1 hover:border-brand-500/50"
    >
      <div className="flex items-center justify-between">
        <span className={`badge ${categoryColors[event.category] || categoryColors.other}`}>
          {event.category}
        </span>
        <span className="text-xs text-slate-500">
          {new Date(event.startDate).toLocaleDateString("en-KE", { day: "numeric", month: "short" })}
        </span>
      </div>

      <div>
        <h3 className="font-display text-lg font-semibold text-white group-hover:text-brand-300">
          {event.title}
        </h3>
        <p className="mt-1 line-clamp-2 text-sm text-slate-400">{event.description}</p>
      </div>

      <div className="mt-auto space-y-2 text-sm text-slate-400">
        <div className="flex items-center gap-2">
          <span>📍</span>
          <span>{event.venue.name}</span>
        </div>
        <div className="flex items-center justify-between">
          <span>{event.stats.totalRegistered} / {event.venue.capacity} registered</span>
          <span className="font-semibold text-pulse-400">{utilization}%</span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-line">
          <div
            className="h-full rounded-full bg-gradient-to-r from-brand-500 to-pulse-500"
            style={{ width: `${utilization}%` }}
          />
        </div>
      </div>
    </Link>
  );
}
