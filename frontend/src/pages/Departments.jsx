import { useState, useEffect } from "react";
import { Plus, Pencil, Trash2, Building2, Users, UserCog } from "lucide-react";
import { departmentAPI, employeeAPI, getErrorMessage } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import Avatar from "../components/Avatar";
import Badge from "../components/Badge";
import Modal from "../components/Modal";
import Field from "../components/Field";
import { btnPrimary, btnSecondary, inputClass, iconBtn, cardClass } from "../components/ui";
import { EMPLOYEE_STATUS } from "../utils/format";

const emptyForm = { name: "", description: "", head: "" };

export default function Departments() {
  const { isAdmin } = useAuth();
  const { showToast } = useToast();

  const [departments, setDepartments] = useState([]);
  const [options, setOptions] = useState([]); // employés proposés comme responsable
  const [loading, setLoading] = useState(true);

  // Formulaire d'ajout / modification
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  // Liste des employés d'un département
  const [selected, setSelected] = useState(null);
  const [members, setMembers] = useState([]);
  const [membersLoading, setMembersLoading] = useState(false);

  const loadDepartments = async () => {
    try {
      const res = await departmentAPI.getAll();
      setDepartments(res.data.data);
    } catch (error) {
      showToast(getErrorMessage(error), "error");
    } finally {
      setLoading(false);
    }
  };

  const loadOptions = async () => {
    try {
      const res = await employeeAPI.getOptions();
      setOptions(res.data.data);
    } catch (error) {
      showToast(getErrorMessage(error), "error");
    }
  };

  useEffect(() => {
    loadDepartments();
    loadOptions();
  }, []);

  const openAdd = () => {
    setEditing(null);
    setForm(emptyForm);
    setFormError("");
    setFormOpen(true);
  };

  const openEdit = (dept) => {
    setEditing(dept);
    setForm({
      name: dept.name,
      description: dept.description || "",
      head: dept.head ? dept.head._id : "",
    });
    setFormError("");
    setFormOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError("");
    try {
      if (editing) {
        await departmentAPI.update(editing._id, form);
        showToast("Département modifié avec succès.");
      } else {
        await departmentAPI.create(form);
        showToast("Département créé avec succès.");
      }
      setFormOpen(false);
      loadDepartments();
    } catch (error) {
      setFormError(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (dept) => {
    if (!window.confirm('Supprimer le département "' + dept.name + '" ?')) return;
    try {
      await departmentAPI.remove(dept._id);
      showToast("Département supprimé.");
      loadDepartments();
    } catch (error) {
      showToast(getErrorMessage(error), "error");
    }
  };

  const openMembers = async (dept) => {
    setSelected(dept);
    setMembers([]);
    setMembersLoading(true);
    try {
      const res = await departmentAPI.getEmployees(dept._id);
      setMembers(res.data.data);
    } catch (error) {
      showToast(getErrorMessage(error), "error");
    } finally {
      setMembersLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-lg">
      <div className="flex flex-wrap items-end justify-between gap-md">
        <div>
          <h1 className="font-headline text-headline-lg text-on-surface">Départements</h1>
          <p className="font-body text-body-md text-on-surface-variant">
            {departments.length} département{departments.length > 1 ? "s" : ""} dans l'entreprise
          </p>
        </div>
        <button type="button" onClick={openAdd} className={btnPrimary}>
          <Plus size={18} />
          Nouveau département
        </button>
      </div>

      {loading ? (
        <p className="font-body text-body-md text-on-surface-variant">Chargement...</p>
      ) : departments.length === 0 ? (
        <div className={`${cardClass} p-xl text-center`}>
          <Building2 size={32} className="mx-auto text-on-surface-variant mb-sm" />
          <p className="font-body text-body-md text-on-surface-variant">Aucun département pour le moment.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-lg">
          {departments.map((dept) => (
            <article key={dept._id} className={`${cardClass} p-lg flex flex-col gap-md`}>
              <div className="flex items-start justify-between gap-sm">
                <div className="flex items-center gap-sm min-w-0">
                  <div className="w-10 h-10 shrink-0 rounded bg-primary-container text-on-primary-container flex items-center justify-center">
                    <Building2 size={20} />
                  </div>
                  <h2 className="font-headline text-headline-md text-on-surface truncate">{dept.name}</h2>
                </div>
                <div className="flex shrink-0">
                  <button type="button" className={iconBtn} onClick={() => openEdit(dept)} aria-label="Modifier">
                    <Pencil size={16} />
                  </button>
                  {isAdmin && (
                    <button type="button" className={iconBtn} onClick={() => handleDelete(dept)} aria-label="Supprimer">
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
              </div>

              <p className="font-body text-body-sm text-on-surface-variant min-h-[40px]">
                {dept.description || "Aucune description."}
              </p>

              <div className="flex items-center gap-sm font-body text-body-sm text-on-surface-variant">
                <UserCog size={16} />
                <span>
                  Responsable :{" "}
                  <span className="text-on-surface">
                    {dept.head ? dept.head.firstName + " " + dept.head.lastName : "Non défini"}
                  </span>
                </span>
              </div>

              <div className="pt-md border-t border-outline-variant flex items-center justify-between">
                <span className="inline-flex items-center gap-xs font-label text-label-lg text-on-surface">
                  <Users size={16} className="text-on-surface-variant" />
                  {dept.employeeCount} employé{dept.employeeCount > 1 ? "s" : ""}
                </span>
                <button
                  type="button"
                  onClick={() => openMembers(dept)}
                  className="font-label text-label-lg text-primary hover:underline"
                >
                  Voir l'équipe
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Ajout / modification */}
      <Modal
        open={formOpen}
        title={editing ? "Modifier le département" : "Nouveau département"}
        onClose={() => setFormOpen(false)}
        footer={
          <>
            <button type="button" className={btnSecondary} onClick={() => setFormOpen(false)}>
              Annuler
            </button>
            <button type="submit" form="department-form" className={btnPrimary} disabled={saving}>
              {saving ? "Enregistrement..." : "Enregistrer"}
            </button>
          </>
        }
      >
        <form id="department-form" onSubmit={handleSubmit} className="flex flex-col gap-md">
          {formError && (
            <div className="rounded border border-error bg-error-container text-on-error-container px-md py-sm font-body text-body-sm">
              {formError}
            </div>
          )}
          <Field label="Nom *">
            <input
              className={inputClass}
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </Field>
          <Field label="Description">
            <textarea
              className={inputClass}
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </Field>
          <Field label="Responsable">
            <select
              className={inputClass}
              value={form.head}
              onChange={(e) => setForm({ ...form, head: e.target.value })}
            >
              <option value="">— Aucun —</option>
              {options.map((emp) => (
                <option key={emp._id} value={emp._id}>
                  {emp.firstName} {emp.lastName}
                </option>
              ))}
            </select>
          </Field>
        </form>
      </Modal>

      {/* Équipe du département */}
      <Modal
        open={!!selected}
        title={selected ? "Équipe — " + selected.name : ""}
        onClose={() => setSelected(null)}
        footer={
          <button type="button" className={btnSecondary} onClick={() => setSelected(null)}>
            Fermer
          </button>
        }
      >
        {membersLoading ? (
          <p className="font-body text-body-md text-on-surface-variant">Chargement...</p>
        ) : members.length === 0 ? (
          <p className="font-body text-body-md text-on-surface-variant">Aucun employé dans ce département.</p>
        ) : (
          <ul className="flex flex-col divide-y divide-outline-variant">
            {members.map((emp) => {
              const st = EMPLOYEE_STATUS[emp.status] || EMPLOYEE_STATUS.active;
              return (
                <li key={emp._id} className="py-sm flex items-center justify-between gap-sm">
                  <div className="flex items-center gap-sm min-w-0">
                    <Avatar name={emp.firstName + " " + emp.lastName} size="sm" />
                    <div className="min-w-0">
                      <p className="font-label text-label-lg text-on-surface truncate">
                        {emp.firstName} {emp.lastName}
                      </p>
                      <p className="font-body text-body-sm text-on-surface-variant truncate">{emp.position}</p>
                    </div>
                  </div>
                  <Badge tone={st.tone}>{st.label}</Badge>
                </li>
              );
            })}
          </ul>
        )}
      </Modal>
    </div>
  );
}
