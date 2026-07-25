import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/api";

const initial = {
  title: "",
  description: "",
  category: "conference",
  venue: { name: "", address: "", capacity: 100 },
  startDate: "",
  endDate: "",
};

export default function CreateEvent() {
  const navigate = useNavigate();
  const [form, setForm] = useState(initial);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const update = (path, value) => {
    setForm((prev) => {
      const next = { ...prev };
      if (path.startsWith("venue.")) {
        next.venue = { ...next.venue, [path.split(".")[1]]: value };
      } else {
        next[path] = value;
      }
      return next;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { data } = await api.post("/events", form);
      navigate(`/events/${data.data._id}`);
    } catch (err) {
      setError(err.response?.data?.message || "Could not create event");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-6 py-10">
      <h1 className="font-display text-3xl font-bold text-white">Create an event</h1>
      <p className="mt-1 text-sm text-slate-400">Fill in the details below to publish your event.</p>

      {error && (
        <div className="mt-4 rounded-lg border border-coral-400/30 bg-coral-400/10 px-3 py-2 text-sm text-coral-400">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="card mt-6 space-y-5">
        <div>
          <label className="label">Title</label>
          <input required className="input-field" value={form.title} onChange={(e) => update("title", e.target.value)} />
        </div>
        <div>
          <label className="label">Description</label>
          <textarea required rows={4} className="input-field" value={form.description} onChange={(e) => update("description", e.target.value)} />
        </div>
        <div>
          <label className="label">Category</label>
          <select className="input-field" value={form.category} onChange={(e) => update("category", e.target.value)}>
            {["concert", "conference", "university", "religious", "exhibition", "other"].map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label">Venue name</label>
            <input required className="input-field" value={form.venue.name} onChange={(e) => update("venue.name", e.target.value)} />
          </div>
          <div>
            <label className="label">Capacity</label>
            <input required type="number" min={1} className="input-field" value={form.venue.capacity} onChange={(e) => update("venue.capacity", Number(e.target.value))} />
          </div>
        </div>
        <div>
          <label className="label">Venue address</label>
          <input className="input-field" value={form.venue.address} onChange={(e) => update("venue.address", e.target.value)} />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label">Start date &amp; time</label>
            <input required type="datetime-local" className="input-field" value={form.startDate} onChange={(e) => update("startDate", e.target.value)} />
          </div>
          <div>
            <label className="label">End date &amp; time</label>
            <input required type="datetime-local" className="input-field" value={form.endDate} onChange={(e) => update("endDate", e.target.value)} />
          </div>
        </div>

        <button disabled={loading} className="btn-primary w-full">
          {loading ? "Publishing..." : "Publish event"}
        </button>
      </form>
    </div>
  );
}
