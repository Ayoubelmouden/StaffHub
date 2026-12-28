import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Mail, Lock, Eye, EyeOff, CircleAlert, LayoutGrid, Users, CalendarCheck, Wallet } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { btnPrimary } from "../components/ui";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email.trim() || !email.includes("@")) {
      setError("Veuillez saisir une adresse e-mail valide.");
      return;
    }
    if (!password) {
      setError("Veuillez saisir votre mot de passe.");
      return;
    }

    setError("");
    setLoading(true);

    const result = await login(email.trim(), password, remember);
    setLoading(false);

    if (result.success) {
      // Retour vers la page demandée avant la connexion, sinon le dashboard
      const destination = location.state && location.state.from ? location.state.from.pathname : "/dashboard";
      navigate(destination, { replace: true });
    } else {
      setError(result.error);
    }
  };

  const features = [
    { icon: Users, text: "Dossiers employés et départements centralisés" },
    { icon: CalendarCheck, text: "Demandes de congés et validations en un clic" },
    { icon: Wallet, text: "Paie mensuelle et fiches de paie en PDF" },
  ];

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2">
      {/* Panneau gauche */}
      <section className="hidden lg:flex flex-col justify-between p-12 text-on-primary bg-gradient-to-br from-primary-deep via-primary to-primary-hover">
        <div className="flex items-center gap-sm">
          <div className="w-10 h-10 rounded bg-surface text-primary flex items-center justify-center shadow-sm">
            <LayoutGrid size={24} />
          </div>
          <span className="font-headline text-headline-md">StaffHub</span>
        </div>

        <div className="max-w-lg flex flex-col gap-lg">
          <div className="flex flex-col gap-sm">
            <h1 className="text-4xl font-bold tracking-tight">Gérez vos équipes simplement</h1>
            <p className="font-body text-body-md text-on-primary/90">
              Centralisez vos dossiers employés, le suivi des congés et la préparation de la paie dans une
              interface claire et unifiée.
            </p>
          </div>

          <ul className="flex flex-col gap-md">
            {features.map((item) => (
              <li key={item.text} className="flex items-center gap-md rounded-md border border-on-primary/20 bg-on-primary/10 p-md">
                <span className="w-10 h-10 rounded bg-on-primary/15 flex items-center justify-center shrink-0">
                  <item.icon size={20} />
                </span>
                <span className="font-body text-body-md">{item.text}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex justify-between font-body text-body-sm text-on-primary/80">
          <span>© {new Date().getFullYear()} StaffHub SIRH</span>
          <span>Plateforme sécurisée</span>
        </div>
      </section>

      {/* Panneau droit */}
      <main className="bg-background flex items-center justify-center p-lg lg:p-12">
        <div className="w-full max-w-md bg-surface rounded-md border border-outline-variant shadow-sm p-xl flex flex-col gap-lg">
          <header className="flex flex-col gap-xs">
            <h2 className="font-headline text-headline-lg text-on-surface">Connexion</h2>
            <p className="font-body text-body-md text-on-surface-variant">Accédez à votre espace d'administration RH.</p>
          </header>

          {error && (
            <div role="alert" className="flex items-start gap-sm p-md rounded bg-error-container text-on-error-container border border-error/20 font-body text-body-sm">
              <CircleAlert size={20} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-md">
            <label className="flex flex-col gap-xs">
              <span className="font-label text-label-md text-on-surface">Adresse e-mail</span>
              <div className="relative flex items-center">
                <Mail size={18} className="absolute left-3 text-on-surface-variant pointer-events-none" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="prenom.nom@staffhub.fr"
                  autoComplete="email"
                  className="w-full rounded border border-outline bg-surface pl-10 pr-md py-2.5 text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
            </label>

            <label className="flex flex-col gap-xs">
              <span className="font-label text-label-md text-on-surface">Mot de passe</span>
              <div className="relative flex items-center">
                <Lock size={18} className="absolute left-3 text-on-surface-variant pointer-events-none" />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  autoComplete="current-password"
                  className="w-full rounded border border-outline bg-surface pl-10 pr-11 py-2.5 text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
                  className="absolute right-2 w-8 h-8 rounded inline-flex items-center justify-center text-on-surface-variant hover:bg-surface-subtle hover:text-on-surface"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </label>

            <label className="flex items-center gap-sm cursor-pointer font-body text-body-sm text-on-surface-variant">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="rounded border-outline text-primary focus:ring-primary"
              />
              Se souvenir de moi
            </label>

            <button type="submit" disabled={loading} className={`${btnPrimary} w-full mt-sm`}>
              {loading ? "Connexion..." : "Se connecter"}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
