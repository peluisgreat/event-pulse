import { useEffect, useState } from "react";
import api from "../api/api";
import EventCard from "../components/EventCard";

const CATEGORIES = ["all", "concert", "conference", "university", "religious", "exhibition", "other"];

export default function EventList() {
  const [events, setEvents] = useState([]);
  const [category, setCategory] = useState("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEvents = async () => {
      setLoading(true);
      try {
        const params = {};
        if (category !== "all") params.category = category;
        if (search) params.search = search;
        const { data } = await api.get("/events", { params });
        setEvents(data.data);
      } catch {
        setEvents([]);
      } finally {
        setLoading(false);
      }
    };
    const timeout = setTimeout(fetchEvents, 300);
    return () => clearTimeout(timeout);
  }, [category, search]);

  return (
    <div className="mx-auto max-w-7xl px-6 py-10">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-white">Explore Events</h1>
          <p className="mt-1 text-sm text-slate-400">Find events happening near you.</p>
        </div>
        <input
          placeholder="Search events..."
          className="input-field sm:w-72"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            onClick={() => setCategory(c)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium capitalize transition ${
              category === c
                ? "bg-brand-500 text-white"
                : "bg-card text-slate-400 hover:text-white"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="mt-16 text-center text-slate-500">Loading events...</div>
      ) : events.length === 0 ? (
        <div className="mt-16 text-center text-slate-500">No events found.</div>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => (
            <EventCard key={event._id} event={event} />
          ))}
        </div>
      )}
    </div>
  );
}
