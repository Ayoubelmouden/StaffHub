import { useState, useEffect } from "react";
import { Trash2, UserPlus } from "lucide-react";
import { settingsAPI, getErrorMessage } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import Avatar from "../components/Avatar";
import Badge from "../components/Badge";
import Modal from "../components/Modal";
import Field from "../components/Field";
import { btnPrimary, btnSecondary, inputClass, iconBtn, cardClass, thClass } from "../components/ui";
import { ROLE_LABELS } from "../utils/format";

const emptyUser = { name: "", email: "", password: "", role: "rh" };

export default function Settings() {
  const { user, isAdmin, updateUser } = useAuth();
  const { showToast } = useToast();

  const [tab, setTab] = useState("profile"); // profile | security | company | users

  /* ---------------------------------- Profil --------------------------------- */
  const [profile, setProfile] = useState({ name: user.name, email: user.email });
  const [savingProfile, setSavingProfile] = useState(false);

  const handleProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await settingsAPI.updateProfile(profile);
      updateUser(res.data.data);
      showToast("Profil mis à jour.");
    } catch (error) {
      showToast(getErrorMessage(error), "error");
    } finally {
      setSavingProfile(false);
    }
  };

  /* -------------------------------- Sécurité --------------------------------- */
  const [passwords, setPasswords] = useState({ currentPassword: "", newPassword: "", confirm: "" });
  const [savingPassword, setSavingPassword] = useState(false);

  const handlePassword = async (e) => {
    e.preventDefault();
    if (passwords.newPassword.length < 6) {
      showToast("Le nouveau mot de passe doit contenir au moins 6 caractères.", "error");
      return;
    }
    if (passwords.newPassword !== passwords.confirm) {
      showToast("La confirmation ne correspond pas au nouveau mot de passe.", "error");
      return;
    }
    setSavingPassword(true);
    try {
      await settingsAPI.changePassword({
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
      });
      showToast("Mot de passe modifié avec succès.");
      setPasswords({ currentPassword: "", newPassword: "", confirm: "" });
    } catch (error) {
      showToast(getErrorMessage(error), "error");
    } finally {
      setSavingPassword(false);
    }
  };

  /* ------------------------------- Entreprise -------------------------------- */
  const [company, setCompany] = useState({
    companyName: "",
    address: "",
    siret: "",
    email: "",
    phone: "",
    deductionRate: 22,
  });
  const [savingCompany, setSavingCompany] = useState(false);

  useEffect(() => {
    const loadCompany = async () => {
      try {
        const res = await settingsAPI.getCompany();
        const c = res.data.data;
        setCompany({
          companyName: c.companyName || "",
          address: c.address || "",
          siret: c.siret || "",
          email: c.email || "",
          phone: c.phone || "",
          deductionRate: c.deductionRate,
        });
      } catch (error) {
        showToast(getErrorMessage(error), "error");
      }
    };
    loadCompany();
  }, []);

  const handleCompany = async (e) => {
    e.preventDefault();
    setSavingCompany(true);
    try {
      await settingsAPI.updateCompany({ ...company, deductionRate: Number(company.deductionRate) });
      showToast("Informations de l'entreprise enregistrées.");
    } catch (error) {
      showToast(getErrorMessage(error), "error");
    } finally {
      setSavingCompany(false);
    }
  };

  /* ------------------------------- Utilisateurs ------------------------------ */
  const [users, setUsers] = useState([]);
  const [userModal, setUserModal] = useState(false);
  const [newUser, setNewUser] = useState(emptyUser);
  const [userError, setUserError] = useState("");
  const [savingUser, setSavingUser] = useState(false);

  const loadUsers = async () => {
    try {
      const res = await settingsAPI.getUsers();
      setUsers(res.data.data);
    } catch (error) {
      showToast(getErrorMessage(error), "error");
    }
  };

  useEffect(() => {
    if (isAdmin && tab === "users") loadUsers();
  }, [tab]);

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setSavingUser(true);
    setUserError("");
    try {
      await settingsAPI.createUser(newUser);
      showToast("Utilisateur créé.");
      setUserModal(false);
      setNewUser(emptyUser);
      loadUsers();
    } catch (error) {
      setUserError(getErrorMessage(error));
    } finally {
      setSavingUser(false);
    }
  };

  const handleDeleteUser = async (u) => {
    if (!window.confirm("Supprimer l'utilisateur " + u.name + " ?")) return;
    try {
      await settingsAPI.deleteUser(u._id);
      showToast("Utilisateur supprimé.");
      loadUsers();
    } catch (error) {
      showToast(getErrorMessage(error), "error");
    }
  };

  /* -------------------------------- Affichage -------------------------------- */
  const tabs = [
    { key: "profile", label: "Profil" },
    { key: "security", label: "Sécurité" },
    { key: "company", label: "Entreprise" },
  ];
  if (isAdmin) tabs.push({ key: "users", label: "Utilisateurs" });

  const tabClass = (name) =>
    "px-md py-sm font-label text-label-lg border-b-2 transition-colors " +
    (tab === name
      ? "border-primary text-primary"
      : "border-transparent text-on-surface-variant hover:text-on-surface");

  return (
    <div className="flex flex-col gap-lg">
      <div>
        <h1 className="font-headline text-headline-lg text-on-surface">Paramètres</h1>
        <p className="font-body text-body-md text-on-surface-variant">Votre compte et les informations de l'entreprise</p>
      </div>

      <div className="flex border-b border-outline-variant overflow-x-auto">
        {tabs.map((t) => (
          <button key={t.key} type="button" className={tabClass(t.key)} onClick={() => setTab(t.key)}>
            {t.label}
          </button>
        ))}
      </div>

      {tab === "profile" && (
        <form onSubmit={handleProfile} className={`${cardClass} p-lg max-w-2xl flex flex-col gap-md`}>
          <div className="flex items-center gap-md">
            <Avatar name={user.name} size="lg" />
            <div>
              <p className="font-label text-label-lg text-on-surface">{user.name}</p>
              <Badge tone="primary">{ROLE_LABELS[user.role] || user.role}</Badge>
            </div>
          </div>
          <Field label="Nom complet">
            <input
              className={inputClass}
              value={profile.name}
              onChange={(e) => setProfile({ ...profile, name: e.target.value })}
              required
            />
          </Field>
          <Field label="E-mail">
            <input
              type="email"
              className={inputClass}
              value={profile.email}
              onChange={(e) => setProfile({ ...profile, email: e.target.value })}
              required
            />
          </Field>
          <div>
            <button type="submit" className={btnPrimary} disabled={savingProfile}>
              {savingProfile ? "Enregistrement..." : "Enregistrer"}
            </button>
          </div>
        </form>
      )}

      {tab === "security" && (
        <form onSubmit={handlePassword} className={`${cardClass} p-lg max-w-2xl flex flex-col gap-md`}>
          <Field label="Ancien mot de passe">
            <input
              type="password"
              className={inputClass}
              value={passwords.currentPassword}
              onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
              autoComplete="current-password"
              required
            />
          </Field>
          <Field label="Nouveau mot de passe (6 caractères minimum)">
            <input
              type="password"
              className={inputClass}
              value={passwords.newPassword}
              onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
              autoComplete="new-password"
              required
            />
          </Field>
          <Field label="Confirmer le nouveau mot de passe">
            <input
              type="password"
              className={inputClass}
              value={passwords.confirm}
              onChange={(e) => setPasswords({ ...passwords, confirm: e.target.value })}
              autoComplete="new-password"
              required
            />
          </Field>
          <div>
            <button type="submit" className={btnPrimary} disabled={savingPassword}>
              {savingPassword ? "Modification..." : "Changer le mot de passe"}
            </button>
          </div>
        </form>
      )}

      {tab === "company" && (
        <form onSubmit={handleCompany} className={`${cardClass} p-lg max-w-2xl flex flex-col gap-md`}>
          {!isAdmin && (
            <p className="font-body text-body-sm text-on-surface-variant">
              Seul un administrateur peut modifier ces informations.
            </p>
          )}
          <Field label="Nom de l'entreprise">
            <input
              className={inputClass}
              value={company.companyName}
              onChange={(e) => setCompany({ ...company, companyName: e.target.value })}
              disabled={!isAdmin}
            />
          </Field>
          <Field label="Adresse">
            <input
              className={inputClass}
              value={company.address}
              onChange={(e) => setCompany({ ...company, address: e.target.value })}
              disabled={!isAdmin}
            />
          </Field>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-md">
            <Field label="SIRET">
              <input
                className={inputClass}
                value={company.siret}
                onChange={(e) => setCompany({ ...company, siret: e.target.value })}
                disabled={!isAdmin}
              />
            </Field>
            <Field label="Téléphone">
              <input
                className={inputClass}
                value={company.phone}
                onChange={(e) => setCompany({ ...company, phone: e.target.value })}
                disabled={!isAdmin}
              />
            </Field>
          </div>
          <Field label="E-mail de contact">
            <input
              type="email"
              className={inputClass}
              value={company.email}
              onChange={(e) => setCompany({ ...company, email: e.target.value })}
              disabled={!isAdmin}
            />
          </Field>
          <Field label="Taux de retenues sur salaire brut (%)">
            <input
              type="number"
              min="0"
              max="100"
              className={inputClass}
              value={company.deductionRate}
              onChange={(e) => setCompany({ ...company, deductionRate: e.target.value })}
              disabled={!isAdmin}
            />
          </Field>
          {isAdmin && (
            <div>
              <button type="submit" className={btnPrimary} disabled={savingCompany}>
                {savingCompany ? "Enregistrement..." : "Enregistrer"}
              </button>
            </div>
          )}
        </form>
      )}

      {tab === "users" && isAdmin && (
        <section className={`${cardClass} overflow-hidden`}>
          <div className="p-md border-b border-outline-variant flex items-center justify-between">
            <h2 className="font-headline text-headline-md text-on-surface">Utilisateurs de l'application</h2>
            <button
              type="button"
              className={btnPrimary}
              onClick={() => {
                setNewUser(emptyUser);
                setUserError("");
                setUserModal(true);
              }}
            >
              <UserPlus size={18} />
              Ajouter
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-surface-subtle border-b border-outline-variant">
                <tr>
                  <th className={thClass}>Nom</th>
                  <th className={thClass}>E-mail</th>
                  <th className={thClass}>Rôle</th>
                  <th className={thClass + " text-right"}>Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {users.map((u) => (
                  <tr key={u._id} className="hover:bg-surface-subtle transition-colors">
                    <td className="py-3 px-md">
                      <div className="flex items-center gap-sm">
                        <Avatar name={u.name} size="sm" />
                        <span className="font-label text-label-lg text-on-surface">{u.name}</span>
                      </div>
                    </td>
                    <td className="py-3 px-md font-body text-body-md text-on-surface">{u.email}</td>
                    <td className="py-3 px-md">
                      <Badge tone={u.role === "admin" ? "primary" : "success"}>{ROLE_LABELS[u.role] || u.role}</Badge>
                    </td>
                    <td className="py-3 px-md">
                      <div className="flex justify-end">
                        {u._id !== (user.id || user._id) && (
                          <button type="button" className={iconBtn} onClick={() => handleDeleteUser(u)} aria-label="Supprimer">
                            <Trash2 size={18} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <Modal
        open={userModal}
        title="Nouvel utilisateur"
        onClose={() => setUserModal(false)}
        footer={
          <>
            <button type="button" className={btnSecondary} onClick={() => setUserModal(false)}>
              Annuler
            </button>
            <button type="submit" form="user-form" className={btnPrimary} disabled={savingUser}>
              {savingUser ? "Création..." : "Créer"}
            </button>
          </>
        }
      >
        <form id="user-form" onSubmit={handleCreateUser} className="flex flex-col gap-md">
          {userError && (
            <div className="rounded border border-error bg-error-container text-on-error-container px-md py-sm font-body text-body-sm">
              {userError}
            </div>
          )}
          <Field label="Nom complet *">
            <input
              className={inputClass}
              value={newUser.name}
              onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
              required
            />
          </Field>
          <Field label="E-mail *">
            <input
              type="email"
              className={inputClass}
              value={newUser.email}
              onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
              required
            />
          </Field>
          <Field label="Mot de passe * (6 caractères minimum)">
            <input
              type="password"
              minLength={6}
              className={inputClass}
              value={newUser.password}
              onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
              autoComplete="new-password"
              required
            />
          </Field>
          <Field label="Rôle">
            <select className={inputClass} value={newUser.role} onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}>
              <option value="rh">Responsable RH</option>
              <option value="admin">Administrateur</option>
            </select>
          </Field>
        </form>
      </Modal>
    </div>
  );
}
