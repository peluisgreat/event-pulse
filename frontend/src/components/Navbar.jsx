import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-30 border-b border-line/70 bg-ink/80 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <Link to="/" className="flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-brand-500 to-pulse-500 font-display text-sm font-bold text-white">
            EP
          </span>
          <span className="font-display text-lg font-semibold text-white">EventPulse</span>
        </Link>

        <nav className="hidden items-center gap-8 text-sm font-medium text-slate-300 md:flex">
          <Link to="/events" className="hover:text-white">Explore Events</Link>
          {user?.role === "organizer" && (
            <>
              <Link to="/dashboard" className="hover:text-white">Dashboard</Link>
              <Link to="/events/create" className="hover:text-white">Create Event</Link>
            </>
          )}
          {user && <Link to="/my-registrations" className="hover:text-white">My Registrations</Link>}
        </nav>

        <div className="flex items-center gap-3">
          {user ? (
            <>
              <span className="hidden text-sm text-slate-400 sm:inline">Hi, {user.name.split(" ")[0]}</span>
              <button
                onClick={() => { logout(); navigate("/"); }}
                className="btn-secondary !px-4 !py-2"
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-secondary !px-4 !py-2">Log in</Link>
              <Link to="/register" className="btn-primary !px-4 !py-2">Sign up</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
