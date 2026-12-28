import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Search, Bell, Menu } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { leaveAPI } from "../services/api";
import Avatar from "./Avatar";
import { ROLE_LABELS } from "../utils/format";

export default function TopBar({ onMenuClick }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [search, setSearch] = useState("");
  const [pending, setPending] = useState(0);

  // Nombre de congés en attente (pastille de la cloche), mis à jour à chaque changement de page
  useEffect(() => {
    const loadPending = async () => {
      try {
        const res = await leaveAPI.getSummary();
        setPending(res.data.data.pending);
      } catch (error) {
        setPending(0);
      }
    };
    loadPending();
  }, [location.pathname]);

  // La recherche globale ouvre la liste des employés filtrée
  const handleSearch = (e) => {
    e.preventDefault();
    navigate("/employees?search=" + encodeURIComponent(search.trim()));
  };

  return (
    <header className="sticky top-0 z-20 h-16 bg-surface border-b border-outline-variant px-lg flex items-center justify-between gap-md">
      <div className="flex items-center gap-md flex-1 max-w-md">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Ouvrir le menu"
          className="lg:hidden w-9 h-9 rounded inline-flex items-center justify-center text-on-surface-variant hover:bg-surface-subtle"
        >
          <Menu size={22} />
        </button>

        <form onSubmit={handleSearch} className="relative flex items-center w-full">
          <Search size={18} className="text-on-surface-variant absolute left-3 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher un employé..."
            aria-label="Recherche globale"
            className="w-full rounded border border-outline bg-background pl-10 pr-md py-2 text-body-sm text-on-surface placeholder:text-on-surface-variant focus:bg-surface focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </form>
      </div>

      <div className="flex items-center gap-md">
        <Link
          to="/leaves"
          aria-label={`Congés en attente : ${pending}`}
          className="relative w-10 h-10 rounded-full inline-flex items-center justify-center text-on-surface-variant hover:bg-surface-subtle hover:text-on-surface transition-colors duration-state-change"
        >
          <Bell size={22} />
          {pending > 0 && (
            <span className="absolute top-1 right-1 min-w-4 h-4 px-1 rounded-full bg-primary text-on-primary font-label text-label-sm inline-flex items-center justify-center tabular-nums">
              {pending}
            </span>
          )}
        </Link>

        <div className="h-6 w-px bg-outline-variant" />

        <div className="flex items-center gap-sm">
          <Avatar name={user ? user.name : ""} size="sm" />
          <div className="hidden sm:flex flex-col">
            <span className="font-label text-label-lg text-on-surface leading-tight">{user ? user.name : ""}</span>
            <span className="font-body text-body-sm text-on-surface-variant leading-tight">
              {user ? ROLE_LABELS[user.role] : ""}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
