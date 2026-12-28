import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, Plus, Download, Eye, Pencil, Trash2, Table2, LayoutGrid } from "lucide-react";
import { employeeAPI, departmentAPI, getErrorMessage, downloadFile } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import Avatar from "../components/Avatar";
import Badge from "../components/Badge";
import Modal from "../components/Modal";
import Field from "../components/Field";
import Pagination from "../components/Pagination";
import { btnPrimary, btnSecondary, inputClass, iconBtn, cardClass, thClass } from "../components/ui";
import { formatDate, formatMoney, toInputDate, todayInput, CONTRACTS, GENDERS, EMPLOYEE_STATUS } from "../utils/format";

const emptyForm = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  birthDate: "",
  gender: "autre",
  position: "",
  department: "",
  contractType: "CDI",
  salary: "",
  hireDate: todayInput(),
  status: "active",
};

export default function Employees() {
  const { isAdmin } = useAuth();
  const { showToast } = useToast();
  const [params] = useSearchParams();

  // Liste et filtres
  const [employees, setEmployees] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1, limit: 10 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(params.get("search") || "");
  const [department, setDepartment] = useState("");
  const [status, setStatus] = useState("");
  const [position, setPosition] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [view, setView] = useState("table");

  // Données pour les menus déroulants
  const [departments, setDepartments] = useState([]);
  const [positions, setPositions] = useState([]);

  // Formulaire (ajout / modification) et fiche détail
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [details, setDetails] = useState(null);

  // La recherche de la barre du haut met à jour le filtre
  useEffect(() => {
    setSearch(params.get("search") || "");
    setPage(1);
  }, [params]);

  const loadFilters = async () => {
    try {
      const deptRes = await departmentAPI.getAll();
      setDepartments(deptRes.data.data);
      const posRes = await employeeAPI.getPositions();
      setPositions(posRes.data.data);
    } catch (error) {
      showToast(getErrorMessage(error), "error");
    }
  };

  const loadEmployees = async () => {
    setLoading(true);
    try {
      const res = await employeeAPI.getAll({ page, limit, search, department, status, position });
      setEmployees(res.data.data);
      setPagination(res.data.pagination);
    } catch (error) {
      showToast(getErrorMessage(error), "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFilters();
  }, []);

  // On attend 300 ms après la dernière frappe avant de lancer la recherche
  useEffect(() => {
    const timer = setTimeout(loadEmployees, 300);
    return () => clearTimeout(timer);
  }, [search, department, status, position, page, limit]);

  // Quand un filtre change, on revient à la première page
  const changeFilter = (setter, value) => {
    setter(value);
    setPage(1);
  };

  const openAdd = () => {
    setEditing(null);
    setForm(emptyForm);
    setFormError("");
    setDrawerOpen(true);
  };

  const openEdit = (emp) => {
    setEditing(emp);
    setForm({
      firstName: emp.firstName,
      lastName: emp.lastName,
      email: emp.email,
      phone: emp.phone || "",
      birthDate: toInputDate(emp.birthDate),
      gender: emp.gender,
      position: emp.position,
      department: emp.department ? emp.department._id : "",
      contractType: emp.contractType,
      salary: emp.salary,
      hireDate: toInputDate(emp.hireDate),
      status: emp.status,
    });
    setFormError("");
    setDrawerOpen(true);
  };

  const handleChange = (field, value) => {
    setForm({ ...form, [field]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError("");
    try {
      if (editing) {
        await employeeAPI.update(editing._id, form);
        showToast("Employé modifié avec succès.");
      } else {
        await employeeAPI.create(form);
        showToast("Employé ajouté avec succès.");
      }
      setDrawerOpen(false);
      loadEmployees();
      loadFilters();
    } catch (error) {
      setFormError(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (emp) => {
    const ok = window.confirm("Supprimer " + emp.firstName + " " + emp.lastName + " ? Ses congés et fiches de paie seront aussi supprimés.");
    if (!ok) return;
    try {
      await employeeAPI.remove(emp._id);
      showToast("Employé supprimé.");
      loadEmployees();
      loadFilters();
    } catch (error) {
      showToast(getErrorMessage(error), "error");
    }
  };

  const handleExport = async () => {
    try {
      const res = await employeeAPI.exportCSV({ search, department, status, position });
      downloadFile(res.data, "employes.csv");
    } catch (error) {
      showToast(getErrorMessage(error), "error");
    }
  };

  const viewBtn = (active) =>
    `inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm font-label text-label-md ${
      active ? "bg-surface text-on-surface shadow-sm" : "text-on-surface-variant hover:text-on-surface"
    }`;

  return (
    <>
      {/* En-tête */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-md">
        <div>
          <h1 className="font-headline text-headline-lg text-on-surface">Employés</h1>
          <p className="font-body text-body-md text-on-surface-variant">
            {pagination.total} collaborateur(s) correspondant à votre recherche
          </p>
        </div>
        <div className="flex items-center gap-sm">
          <button type="button" onClick={handleExport} className={btnSecondary}>
            <Download size={18} /> Exporter
          </button>
          <button type="button" onClick={openAdd} className={btnPrimary}>
            <Plus size={18} /> Ajouter un employé
          </button>
        </div>
      </div>

      {/* Barre d'outils */}
      <section className={`${cardClass} p-md flex flex-col lg:flex-row lg:items-center justify-between gap-md`}>
        <div className="flex flex-wrap items-center gap-sm flex-1">
          <div className="relative flex items-center min-w-[220px] flex-1 max-w-xs">
            <Search size={18} className="text-on-surface-variant absolute left-3 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => changeFilter(setSearch, e.target.value)}
              placeholder="Filtrer par nom ou e-mail..."
              aria-label="Filtrer les employés"
              className={`${inputClass} pl-10 !py-2 text-body-sm`}
            />
          </div>

          <select
            value={department}
            onChange={(e) => changeFilter(setDepartment, e.target.value)}
            aria-label="Filtrer par département"
            className={`${inputClass} !w-auto !py-2 pr-9 text-body-sm`}
          >
            <option value="">Département : Tous</option>
            {departments.map((d) => (
              <option key={d._id} value={d._id}>{d.name}</option>
            ))}
          </select>

          <select
            value={status}
            onChange={(e) => changeFilter(setStatus, e.target.value)}
            aria-label="Filtrer par statut"
            className={`${inputClass} !w-auto !py-2 pr-9 text-body-sm`}
          >
            <option value="">Statut : Tous</option>
            <option value="active">Actif</option>
            <option value="pending">En attente</option>
            <option value="inactive">Inactif</option>
          </select>

          <select
            value={position}
            onChange={(e) => changeFilter(setPosition, e.target.value)}
            aria-label="Filtrer par poste"
            className={`${inputClass} !w-auto !py-2 pr-9 text-body-sm max-w-[200px]`}
          >
            <option value="">Poste : Tous</option>
            {positions.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-xs bg-surface-subtle p-1 rounded self-start lg:self-auto" role="group" aria-label="Mode d'affichage">
          <button type="button" onClick={() => setView("table")} aria-pressed={view === "table"} className={viewBtn(view === "table")}>
            <Table2 size={16} /> Tableau
          </button>
          <button type="button" onClick={() => setView("grid")} aria-pressed={view === "grid"} className={viewBtn(view === "grid")}>
            <LayoutGrid size={16} /> Grille
          </button>
        </div>
      </section>

      {/* Vue tableau */}
      {view === "table" && (
        <section className={`${cardClass} overflow-hidden`}>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-outline-variant bg-background">
                  <th className={thClass}>Employé</th>
                  <th className={thClass}>E-mail</th>
                  <th className={thClass}>Poste</th>
                  <th className={thClass}>Département</th>
                  <th className={thClass}>Téléphone</th>
                  <th className={thClass}>Embauche</th>
                  <th className={thClass}>Statut</th>
                  <th className={`${thClass} text-right`}>Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {loading && employees.length === 0 && (
                  <tr><td colSpan={8} className="py-8 text-center text-on-surface-variant">Chargement...</td></tr>
                )}
                {!loading && employees.length === 0 && (
                  <tr><td colSpan={8} className="py-8 text-center text-on-surface-variant">Aucun employé trouvé.</td></tr>
                )}
                {employees.map((emp) => {
                  const st = EMPLOYEE_STATUS[emp.status];
                  const fullName = emp.firstName + " " + emp.lastName;
                  return (
                    <tr key={emp._id} className="hover:bg-background transition-colors duration-state-change">
                      <td className="py-3.5 px-md">
                        <div className="flex items-center gap-sm">
                          <Avatar name={fullName} size="sm" />
                          <span className="font-label text-label-lg text-on-surface whitespace-nowrap">{fullName}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-md font-body text-body-sm text-on-surface-variant">{emp.email}</td>
                      <td className="py-3.5 px-md font-body text-body-sm text-on-surface">{emp.position}</td>
                      <td className="py-3.5 px-md font-body text-body-sm text-on-surface-variant">{emp.department ? emp.department.name : "—"}</td>
                      <td className="py-3.5 px-md font-body text-body-sm text-on-surface-variant tabular-nums whitespace-nowrap">{emp.phone || "—"}</td>
                      <td className="py-3.5 px-md font-body text-body-sm text-on-surface-variant tabular-nums">{formatDate(emp.hireDate)}</td>
                      <td className="py-3.5 px-md"><Badge tone={st.tone}>{st.label}</Badge></td>
                      <td className="py-3.5 px-md text-right">
                        <div className="inline-flex items-center gap-xs">
                          <button type="button" onClick={() => setDetails(emp)} aria-label={"Voir " + fullName} className={iconBtn}>
                            <Eye size={18} />
                          </button>
                          <button type="button" onClick={() => openEdit(emp)} aria-label={"Modifier " + fullName} className={`${iconBtn} hover:!text-primary`}>
                            <Pencil size={18} />
                          </button>
                          {isAdmin && (
                            <button type="button" onClick={() => handleDelete(emp)} aria-label={"Supprimer " + fullName} className={`${iconBtn} hover:!bg-error-container hover:!text-on-error-container`}>
                              <Trash2 size={18} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <Pagination page={pagination.page} pages={pagination.pages} total={pagination.total} limit={limit} onPage={setPage} onLimit={(value) => changeFilter(setLimit, value)} />
        </section>
      )}

      {/* Vue grille */}
      {view === "grid" && (
        <>
          {!loading && employees.length === 0 && (
            <p className="text-center text-on-surface-variant py-lg">Aucun employé trouvé.</p>
          )}
          <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-lg">
            {employees.map((emp) => {
              const st = EMPLOYEE_STATUS[emp.status];
              const fullName = emp.firstName + " " + emp.lastName;
              return (
                <article key={emp._id} className={`${cardClass} p-lg flex flex-col gap-md`}>
                  <div className="flex items-start justify-between gap-sm">
                    <div className="flex items-center gap-sm">
                      <Avatar name={fullName} size="lg" />
                      <div>
                        <h3 className="font-title text-title-md text-on-surface">{fullName}</h3>
                        <p className="font-body text-body-sm text-on-surface-variant">{emp.position}</p>
                      </div>
                    </div>
                    <Badge tone={st.tone}>{st.label}</Badge>
                  </div>
                  <div className="flex flex-col gap-xs font-body text-body-sm text-on-surface-variant">
                    <span>{emp.department ? emp.department.name : "Sans département"} · {formatDate(emp.hireDate)}</span>
                    <span>{emp.email}</span>
                  </div>
                  <div className="flex items-center justify-end gap-xs border-t border-outline-variant pt-sm">
                    <button type="button" onClick={() => setDetails(emp)} aria-label={"Voir " + fullName} className={iconBtn}><Eye size={18} /></button>
                    <button type="button" onClick={() => openEdit(emp)} aria-label={"Modifier " + fullName} className={`${iconBtn} hover:!text-primary`}><Pencil size={18} /></button>
                    {isAdmin && (
                      <button type="button" onClick={() => handleDelete(emp)} aria-label={"Supprimer " + fullName} className={`${iconBtn} hover:!bg-error-container hover:!text-on-error-container`}><Trash2 size={18} /></button>
                    )}
                  </div>
                </article>
              );
            })}
          </section>
          <div className={`${cardClass} overflow-hidden`}>
            <Pagination page={pagination.page} pages={pagination.pages} total={pagination.total} limit={limit} onPage={setPage} onLimit={(value) => changeFilter(setLimit, value)} />
          </div>
        </>
      )}

      {/* Panneau latéral : ajout / modification */}
      <Modal
        side
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={editing ? "Modifier l'employé" : "Ajouter un employé"}
        subtitle="Renseignez les informations du collaborateur."
        footer={
          <>
            <button type="button" onClick={() => setDrawerOpen(false)} className={btnSecondary}>Annuler</button>
            <button type="submit" form="employee-form" disabled={saving} className={btnPrimary}>
              {saving ? "Enregistrement..." : "Enregistrer l'employé"}
            </button>
          </>
        }
      >
        <form id="employee-form" onSubmit={handleSubmit} className="flex flex-col gap-md">
          {formError && (
            <div role="alert" className="p-md rounded bg-error-container text-on-error-container font-body text-body-sm">{formError}</div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-md">
            <Field label="Prénom">
              <input type="text" required value={form.firstName} onChange={(e) => handleChange("firstName", e.target.value)} placeholder="Ex. Chloé" className={inputClass} />
            </Field>
            <Field label="Nom">
              <input type="text" required value={form.lastName} onChange={(e) => handleChange("lastName", e.target.value)} placeholder="Ex. Bernard" className={inputClass} />
            </Field>
          </div>

          <Field label="Adresse e-mail">
            <input type="email" required value={form.email} onChange={(e) => handleChange("email", e.target.value)} placeholder="c.bernard@staffhub.fr" className={inputClass} />
          </Field>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-md">
            <Field label="Téléphone">
              <input type="tel" value={form.phone} onChange={(e) => handleChange("phone", e.target.value)} placeholder="06 00 00 00 00" className={inputClass} />
            </Field>
            <Field label="Date de naissance">
              <input type="date" value={form.birthDate} onChange={(e) => handleChange("birthDate", e.target.value)} className={inputClass} />
            </Field>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-md">
            <Field label="Poste">
              <input type="text" required value={form.position} onChange={(e) => handleChange("position", e.target.value)} placeholder="Ex. Chef de projet" className={inputClass} />
            </Field>
            <Field label="Département">
              <select value={form.department} onChange={(e) => handleChange("department", e.target.value)} className={inputClass}>
                <option value="">Aucun département</option>
                {departments.map((d) => (
                  <option key={d._id} value={d._id}>{d.name}</option>
                ))}
              </select>
            </Field>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-md">
            <Field label="Contrat">
              <select value={form.contractType} onChange={(e) => handleChange("contractType", e.target.value)} className={inputClass}>
                {CONTRACTS.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </Field>
            <Field label="Genre">
              <select value={form.gender} onChange={(e) => handleChange("gender", e.target.value)} className={inputClass}>
                {Object.keys(GENDERS).map((g) => (
                  <option key={g} value={g}>{GENDERS[g]}</option>
                ))}
              </select>
            </Field>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-md">
            <Field label="Salaire brut mensuel (€)">
              <input type="number" min="0" value={form.salary} onChange={(e) => handleChange("salary", e.target.value)} placeholder="4200" className={`${inputClass} tabular-nums`} />
            </Field>
            <Field label="Date d'embauche">
              <input type="date" value={form.hireDate} onChange={(e) => handleChange("hireDate", e.target.value)} className={inputClass} />
            </Field>
            <Field label="Statut">
              <select value={form.status} onChange={(e) => handleChange("status", e.target.value)} className={inputClass}>
                <option value="active">Actif</option>
                <option value="pending">En attente</option>
                <option value="inactive">Inactif</option>
              </select>
            </Field>
          </div>
        </form>
      </Modal>

      {/* Fiche détail */}
      <Modal
        open={!!details}
        onClose={() => setDetails(null)}
        title={details ? details.firstName + " " + details.lastName : ""}
        subtitle={details ? details.position : ""}
        footer={<button type="button" onClick={() => setDetails(null)} className={btnSecondary}>Fermer</button>}
      >
        {details && (
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-md font-body text-body-md">
            {[
              ["E-mail", details.email],
              ["Téléphone", details.phone || "—"],
              ["Département", details.department ? details.department.name : "—"],
              ["Contrat", details.contractType],
              ["Salaire brut mensuel", formatMoney(details.salary)],
              ["Date d'embauche", formatDate(details.hireDate)],
              ["Date de naissance", formatDate(details.birthDate)],
              ["Genre", GENDERS[details.gender]],
            ].map((item) => (
              <div key={item[0]} className="flex flex-col gap-xs">
                <dt className="font-label text-label-md text-on-surface-variant">{item[0]}</dt>
                <dd className="text-on-surface">{item[1]}</dd>
              </div>
            ))}
            <div className="flex flex-col gap-xs">
              <dt className="font-label text-label-md text-on-surface-variant">Statut</dt>
              <dd><Badge tone={EMPLOYEE_STATUS[details.status].tone}>{EMPLOYEE_STATUS[details.status].label}</Badge></dd>
            </div>
          </dl>
        )}
      </Modal>
    </>
  );
}
