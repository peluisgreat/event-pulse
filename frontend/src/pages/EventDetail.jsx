import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../api/api";
import { useAuth } from "../context/AuthContext";

export default function EventDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [event, setEvent] = useState(null);
  const [registering, setRegistering] = useState(false);
  const [message, setMessage] = useState("");

  const loadEvent = async () => {
    const { data } = await api.get(`/events/${id}`);
    setEvent(data.data);
  };

  useEffect(() => { loadEvent(); }, [id]);

  const handleRegister = async () => {
    setRegistering(true);
    setMessage("");
    try {
      await api.post(`/registrations/${id}`);
      setMessage("You're registered! 🎉");
      loadEvent();
    } catch (err) {
      setMessage(err.response?.data?.message || "Registration failed");
    } finally {
      setRegistering(false);
    }
  };

  if (!event) return <div className="py-24 text-center text-slate-500">Loading...</div>;

  const utilization = Math.min(100, Math.round((event.stats.totalRegistered / event.venue.capacity) * 100));

  return (
    <div className="mx-auto max-w-4xl px-6 py-10">
      <span className="badge bg-brand-500/15 text-brand-300 capitalize">{event.category}</span>
      <h1 className="mt-3 font-display text-3xl font-bold text-white">{event.title}</h1>
      <p className="mt-2 text-slate-400">{event.description}</p>

      <div className="mt-8 grid gap-6 sm:grid-cols-2">
        <div className="card space-y-3">
          <h3 className="font-display font-semibold text-white">Details</h3>
          <p className="text-sm text-slate-400">📍 {event.venue.name} — {event.venue.address}</p>
          <p className="text-sm text-slate-400">
            🗓️ {new Date(event.startDate).toLocaleString("en-KE")}
          </p>
          <p className="text-sm text-slate-400">👥 Capacity: {event.venue.capacity}</p>
          <p className="text-sm text-slate-400">🏢 Organized by {event.organizer?.name}</p>
        </div>

        <div className="card space-y-4">
          <h3 className="font-display font-semibold text-white">Registration</h3>
          <div className="flex justify-between text-sm text-slate-400">
            <span>{event.stats.totalRegistered} registered</span>
            <span className="font-semibold text-pulse-400">{utilization}% full</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-line">
            <div className="h-full rounded-full bg-gradient-to-r from-brand-500 to-pulse-500" style={{ width: `${utilization}%` }} />
          </div>

          {message && <p className="text-sm text-pulse-400">{message}</p>}

          {user ? (
            <button onClick={handleRegister} disabled={registering} className="btn-primary w-full">
              {registering ? "Registering..." : "Register for this event"}
            </button>
          ) : (
            <p className="text-sm text-slate-500">Log in to register for this event.</p>
          )}
        </div>
      </div>
    </div>
  );
}
