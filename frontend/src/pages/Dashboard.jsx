import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from "recharts";
import api from "../api/api";
import StatCard from "../components/StatCard";

const COLORS = ["#4C7DFF", "#1FCBB0", "#F5B84C"];

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [events, setEvents] = useState([]);

  useEffect(() => {
    api.get("/dashboard/summary").then(({ data }) => setSummary(data.data));
    api.get("/events", { params: { mine: true } }).then(({ data }) => setEvents(data.data));
  }, []);

  if (!summary) return <div className="py-24 text-center text-slate-500">Loading dashboard...</div>;

  const chartData = events.map((e) => ({
    name: e.title.slice(0, 12),
    registered: e.stats.totalRegistered,
    predicted: e.stats.predictedAttendance,
  }));

  return (
    <div className="mx-auto max-w-7xl px-6 py-10">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-white">Organizer Dashboard</h1>
          <p className="mt-1 text-sm text-slate-400">Real-time overview of your events.</p>
        </div>
        <Link to="/events/create" className="btn-primary">+ New Event</Link>
      </div>

      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Events" value={summary.totalEvents} accent="brand" />
        <StatCard label="Total Registrations" value={summary.totalRegistrations} accent="pulse" />
        <StatCard
          label="Actual Attendance Rate"
          value={`${Math.round(summary.overallAttendanceRate * 100)}%`}
          accent="amber"
        />
        <StatCard
          label="Avg. Predicted Rate"
          value={`${Math.round(summary.avgPredictedAttendanceRate * 100)}%`}
          sub="across all events"
          accent="coral"
        />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <div className="card lg:col-span-2">
          <h3 className="font-display font-semibold text-white">Registered vs. Predicted Attendance</h3>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2A3346" />
                <XAxis dataKey="name" stroke="#8895AD" fontSize={12} />
                <YAxis stroke="#8895AD" fontSize={12} />
                <Tooltip contentStyle={{ background: "#1B2333", border: "1px solid #2A3346", borderRadius: 8 }} />
                <Bar dataKey="registered" fill="#4C7DFF" radius={[4, 4, 0, 0]} />
                <Bar dataKey="predicted" fill="#1FCBB0" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <h3 className="font-display font-semibold text-white">Upcoming Events</h3>
          <div className="mt-4 space-y-3">
            {summary.upcomingEvents.length === 0 && (
              <p className="text-sm text-slate-500">No upcoming events.</p>
            )}
            {summary.upcomingEvents.map((e) => (
              <Link
                key={e._id}
                to={`/events/${e._id}`}
                className="block rounded-lg border border-line px-3 py-2.5 text-sm transition hover:border-brand-500/50"
              >
                <p className="font-medium text-slate-200">{e.title}</p>
                <p className="text-xs text-slate-500">
                  {new Date(e.startDate).toLocaleDateString("en-KE", { day: "numeric", month: "short" })}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
