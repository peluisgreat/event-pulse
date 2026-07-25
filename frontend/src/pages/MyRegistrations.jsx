import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/api";

const statusColors = {
  registered: "bg-brand-500/15 text-brand-300",
  checked_in: "bg-pulse-500/15 text-pulse-400",
  cancelled: "bg-slate-500/15 text-slate-400",
  no_show: "bg-coral-400/15 text-coral-400",
};

export default function MyRegistrations() {
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/registrations/me").then(({ data }) => {
      setRegistrations(data.data);
      setLoading(false);
    });
  }, []);

  return (
    <div className="mx-auto max-w-4xl px-6 py-10">
      <h1 className="font-display text-3xl font-bold text-white">My Registrations</h1>
      <p className="mt-1 text-sm text-slate-400">Events you've signed up for.</p>

      {loading ? (
        <p className="mt-10 text-center text-slate-500">Loading...</p>
      ) : registrations.length === 0 ? (
        <div className="card mt-8 text-center text-slate-500">
          You haven't registered for any events yet.{" "}
          <Link to="/events" className="text-brand-400 hover:text-brand-300">Browse events</Link>
        </div>
      ) : (
        <div className="mt-8 space-y-4">
          {registrations.map((r) => (
            <div key={r._id} className="card flex items-center justify-between">
              <div>
                <Link to={`/events/${r.event._id}`} className="font-display font-semibold text-white hover:text-brand-300">
                  {r.event.title}
                </Link>
                <p className="mt-1 text-sm text-slate-400">
                  {new Date(r.event.startDate).toLocaleString("en-KE")}
                </p>
              </div>
              <span className={`badge capitalize ${statusColors[r.status]}`}>{r.status.replace("_", " ")}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
