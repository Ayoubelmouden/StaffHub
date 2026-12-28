import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutGrid,
  LayoutDashboard,
  Users,
  Building2,
  CalendarCheck,
  Wallet,
  Settings,
  LogOut,
  X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

// Pour ajouter une page au menu, il suffit d'ajouter une ligne ici
const MENU = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/employees", label: "Employés", icon: Users },
  { to: "/departments", label: "Départements", icon: Building2 },
  { to: "/leaves", label: "Congés", icon: CalendarCheck },
  { to: "/salaries", label: "Salaires", icon: Wallet },
  { to: "/settings", label: "Paramètres", icon: Settings },
];

export default function Sidebar({ open, onClose }) {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  const linkBase =
    "flex items-center gap-sm px-3 py-2.5 rounded font-label text-label-lg transition-colors duration-state-change";

  return (
    <aside
      className={`fixed inset-y-0 left-0 z-40 w-64 bg-surface border-r border-outline-variant flex flex-col justify-between transition-transform duration-surface-enter ${
        open ? "translate-x-0" : "-translate-x-full"
      } lg:translate-x-0`}
    >
      <div className="flex flex-col gap-lg p-md">
        <div className="flex items-center justify-between px-sm py-xs">
          <NavLink to="/dashboard" className="flex items-center gap-sm">
            <div className="w-9 h-9 rounded bg-primary text-on-primary flex items-center justify-center shadow-sm">
              <LayoutGrid size={20} />
            </div>
            <span className="font-headline text-headline-md text-on-surface">StaffHub</span>
          </NavLink>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer le menu"
            className="lg:hidden w-8 h-8 rounded inline-flex items-center justify-center text-on-surface-variant hover:bg-surface-subtle"
          >
            <X size={20} />
          </button>
        </div>

        <nav aria-label="Navigation principale" className="flex flex-col gap-xs">
          {MENU.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `${linkBase} ${
                  isActive
                    ? "bg-primary-container text-on-primary-container"
                    : "text-on-surface-variant hover:bg-surface-subtle hover:text-on-surface"
                }`
              }
            >
              <item.icon size={20} />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="p-md border-t border-outline-variant">
        <button
          type="button"
          onClick={handleLogout}
          className={`${linkBase} w-full text-on-surface-variant hover:bg-error-container hover:text-on-error-container`}
        >
          <LogOut size={20} />
          <span>Déconnexion</span>
        </button>
      </div>
    </aside>
  );
}
