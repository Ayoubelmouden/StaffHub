import { useState, useEffect } from "react";
import { Plus, Check, X, ChevronLeft, ChevronRight, Clock, CheckCircle2, XCircle } from "lucide-react";
import { leaveAPI, employeeAPI, getErrorMessage } from "../services/api";
import { useToast } from "../context/ToastContext";
import Avatar from "../components/Avatar";
import Badge from "../components/Badge";
import Modal from "../components/Modal";
import Field from "../components/Field";
import StatCard from "../components/StatCard";
import { btnPrimary, btnSecondary, inputClass, iconBtn, cardClass, thClass } from "../components/ui";
import { formatDate, todayInput, MONTHS, LEAVE_TYPES, LEAVE_STATUS } from "../utils/format";

const emptyForm = { employee: "", type: "annual", startDate: todayInput(), endDate: todayInput(), reason: "" };

const DAY_NAMES = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];

const CHIP_COLORS = {
  pending: "bg-warning-container text-on-warning-container",
  approved: "bg-success-container text-on-success-container",
};

// Nombre de jours entre deux dates (inclus)
const countDays = (start, end) => {
  if (!start || !end) return 0;
  const diff = new Date(end) - new Date(start);
  if (diff < 0) return 0;
  return Math.round(diff / 86400000) + 1;
};

// "2026-12-05" à partir d'une année, d'un mois (0-11) et d'un jour
const dayKey = (year, month, day) => {
  const m = String(month + 1).padStart(2, "0");
  const d = String(day).padStart(2, "0");
  return year + "-" + m + "-" + d;
};

export default function Leaves() {
  const { showToast } = useToast();

  const [tab, setTab] = useState("all"); // all | mine | calendar
  const [leaves, setLeaves] = useState([]);
  const [myLeaves, setMyLeaves] = useState([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);

  // Calendrier
  const today = new Date();
  const [calYear, setCalYear] = useState(today.getFullYear());
  const [calMonth, setCalMonth] = useState(today.getMonth());

  // Formulaire de demande
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const loadAll = async () => {
    try {
      const allRes = await leaveAPI.getAll();
      setLeaves(allRes.data.data);
      const mineRes = await leaveAPI.getMine();
      setMyLeaves(mineRes.data.data);
    } catch (error) {
      showToast(getErrorMessage(error), "error");
    } finally {
      setLoading(false);
    }
  };

  const loadEmployees = async () => {
    try {
      const res = await employeeAPI.getOptions();
      setEmployees(res.data.data);
    } catch (error) {
      showToast(getErrorMessage(error), "error");
    }
  };

  useEffect(() => {
    loadAll();
    loadEmployees();
  }, []);

  // Compteurs calculés à partir de la liste
  const countByStatus = (status) => leaves.filter((l) => l.status === status).length;

  const handleApprove = async (leave) => {
    try {
      await leaveAPI.approve(leave._id);
      showToast("Demande approuvée.");
      loadAll();
    } catch (error) {
      showToast(getErrorMessage(error), "error");
    }
  };

  const handleReject = async (leave) => {
    const reason = window.prompt("Motif du refus (facultatif) :");
    if (reason === null) return; // l'utilisateur a annulé
    try {
      await leaveAPI.reject(leave._id, reason);
      showToast("Demande refusée.");
      loadAll();
    } catch (error) {
      showToast(getErrorMessage(error), "error");
    }
  };

  const handleCancel = async (leave) => {
    if (!window.confirm("Annuler cette demande ?")) return;
    try {
      await leaveAPI.remove(leave._id);
      showToast("Demande annulée.");
      loadAll();
    } catch (error) {
      showToast(getErrorMessage(error), "error");
    }
  };

  const openForm = () => {
    setForm(emptyForm);
    setFormError("");
    setFormOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError("");
    try {
      await leaveAPI.create(form);
      showToast("Demande de congé enregistrée.");
      setFormOpen(false);
      loadAll();
    } catch (error) {
      setFormError(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  /* ------------------------------- Calendrier ------------------------------ */

  const changeMonth = (step) => {
    let month = calMonth + step;
    let year = calYear;
    if (month < 0) {
      month = 11;
      year = year - 1;
    }
    if (month > 11) {
      month = 0;
      year = year + 1;
    }
    setCalMonth(month);
    setCalYear(year);
  };

  // Les congés (non refusés) qui touchent un jour donné
  const leavesOfDay = (key) => {
    return leaves.filter((l) => {
      if (l.status === "rejected") return false;
      const start = String(l.startDate).slice(0, 10);
      const end = String(l.endDate).slice(0, 10);
      return key >= start && key <= end;
    });
  };

  const buildCalendarCells = () => {
    const firstDay = new Date(calYear, calMonth, 1);
    const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
    // getDay() : 0 = dimanche. On veut lundi = 0.
    const offset = (firstDay.getDay() + 6) % 7;
    const cells = [];
    for (let i = 0; i < offset; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(d);
    while (cells.length % 7 !== 0) cells.push(null);
    return cells;
  };

  /* -------------------------------- Affichage ------------------------------- */

  const filteredLeaves = statusFilter ? leaves.filter((l) => l.status === statusFilter) : leaves;
  const tableLeaves = tab === "mine" ? myLeaves : filteredLeaves;

  const tabClass = (name) =>
    "px-md py-sm font-label text-label-lg border-b-2 transition-colors " +
    (tab === name
      ? "border-primary text-primary"
      : "border-transparent text-on-surface-variant hover:text-on-surface");

  return (
    <div className="flex flex-col gap-lg">
      <div className="flex flex-wrap items-end justify-between gap-md">
        <div>
          <h1 className="font-headline text-headline-lg text-on-surface">Congés</h1>
          <p className="font-body text-body-md text-on-surface-variant">Demandes, validation et planning de l'équipe</p>
        </div>
        <button type="button" onClick={openForm} className={btnPrimary}>
          <Plus size={18} />
          Nouvelle demande
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-lg">
        <StatCard label="En attente" value={countByStatus("pending")} icon={Clock} tone="warning" />
        <StatCard label="Approuvées" value={countByStatus("approved")} icon={CheckCircle2} tone="success" />
        <StatCard label="Refusées" value={countByStatus("rejected")} icon={XCircle} tone="error" />
      </div>

      <div className="flex border-b border-outline-variant">
        <button type="button" className={tabClass("all")} onClick={() => setTab("all")}>
          Toutes les demandes
        </button>
        <button type="button" className={tabClass("mine")} onClick={() => setTab("mine")}>
          Mes congés
        </button>
        <button type="button" className={tabClass("calendar")} onClick={() => setTab("calendar")}>
          Calendrier
        </button>
      </div>

      {tab !== "calendar" && (
        <section className={`${cardClass} overflow-hidden`}>
          {tab === "all" && (
            <div className="p-md border-b border-outline-variant flex items-center gap-sm">
              <label className="font-label text-label-md text-on-surface-variant" htmlFor="leave-status">
                Statut
              </label>
              <select
                id="leave-status"
                className={inputClass + " !w-auto"}
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="">Tous</option>
                <option value="pending">En attente</option>
                <option value="approved">Approuvé</option>
                <option value="rejected">Refusé</option>
              </select>
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-surface-subtle border-b border-outline-variant">
                <tr>
                  <th className={thClass}>Employé</th>
                  <th className={thClass}>Type</th>
                  <th className={thClass}>Période</th>
                  <th className={thClass}>Jours</th>
                  <th className={thClass}>Statut</th>
                  <th className={thClass + " text-right"}>Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="p-lg text-center font-body text-body-md text-on-surface-variant">
                      Chargement...
                    </td>
                  </tr>
                ) : tableLeaves.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-lg text-center font-body text-body-md text-on-surface-variant">
                      Aucune demande.
                    </td>
                  </tr>
                ) : (
                  tableLeaves.map((leave) => {
                    const st = LEAVE_STATUS[leave.status];
                    const name = leave.employee ? leave.employee.firstName + " " + leave.employee.lastName : "Employé supprimé";
                    return (
                      <tr key={leave._id} className="hover:bg-surface-subtle transition-colors">
                        <td className="py-3 px-md">
                          <div className="flex items-center gap-sm">
                            <Avatar name={name} size="sm" />
                            <div>
                              <p className="font-label text-label-lg text-on-surface">{name}</p>
                              <p className="font-body text-body-sm text-on-surface-variant">
                                {leave.employee ? leave.employee.position : ""}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-md font-body text-body-md text-on-surface">{LEAVE_TYPES[leave.type]}</td>
                        <td className="py-3 px-md font-body text-body-md text-on-surface whitespace-nowrap">
                          {formatDate(leave.startDate)} → {formatDate(leave.endDate)}
                        </td>
                        <td className="py-3 px-md font-body text-body-md text-on-surface tabular-nums">{leave.days}</td>
                        <td className="py-3 px-md">
                          <Badge tone={st.tone}>{st.label}</Badge>
                          {leave.status === "rejected" && leave.rejectReason && (
                            <p className="font-body text-body-sm text-on-surface-variant mt-1">{leave.rejectReason}</p>
                          )}
                        </td>
                        <td className="py-3 px-md">
                          <div className="flex justify-end">
                            {leave.status === "pending" && tab === "all" && (
                              <>
                                <button
                                  type="button"
                                  className={iconBtn + " !text-success"}
                                  onClick={() => handleApprove(leave)}
                                  aria-label="Approuver"
                                  title="Approuver"
                                >
                                  <Check size={18} />
                                </button>
                                <button
                                  type="button"
                                  className={iconBtn + " !text-error"}
                                  onClick={() => handleReject(leave)}
                                  aria-label="Refuser"
                                  title="Refuser"
                                >
                                  <X size={18} />
                                </button>
                              </>
                            )}
                            {leave.status === "pending" && tab === "mine" && (
                              <button
                                type="button"
                                className="font-label text-label-lg text-error hover:underline"
                                onClick={() => handleCancel(leave)}
                              >
                                Annuler
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {tab === "calendar" && (
        <section className={`${cardClass} p-lg flex flex-col gap-md`}>
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-headline-md text-on-surface">
              {MONTHS[calMonth]} {calYear}
            </h2>
            <div className="flex">
              <button type="button" className={iconBtn} onClick={() => changeMonth(-1)} aria-label="Mois précédent">
                <ChevronLeft size={18} />
              </button>
              <button type="button" className={iconBtn} onClick={() => changeMonth(1)} aria-label="Mois suivant">
                <ChevronRight size={18} />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 border-l border-t border-outline-variant">
            {DAY_NAMES.map((name) => (
              <div
                key={name}
                className="py-2 text-center bg-surface-subtle border-r border-b border-outline-variant font-label text-label-md text-on-surface-variant"
              >
                {name}
              </div>
            ))}
            {buildCalendarCells().map((day, index) => {
              if (day === null) {
                return <div key={index} className="min-h-[96px] bg-surface-subtle/50 border-r border-b border-outline-variant" />;
              }
              const dayLeaves = leavesOfDay(dayKey(calYear, calMonth, day));
              const isToday =
                day === today.getDate() && calMonth === today.getMonth() && calYear === today.getFullYear();
              return (
                <div key={index} className="min-h-[96px] p-1.5 border-r border-b border-outline-variant flex flex-col gap-1">
                  <span
                    className={
                      "font-label text-label-md w-6 h-6 inline-flex items-center justify-center rounded-full " +
                      (isToday ? "bg-primary text-on-primary" : "text-on-surface")
                    }
                  >
                    {day}
                  </span>
                  {dayLeaves.slice(0, 3).map((l) => (
                    <span
                      key={l._id}
                      className={`truncate rounded px-1.5 py-0.5 text-[11px] leading-4 ${CHIP_COLORS[l.status]}`}
                      title={l.employee ? l.employee.firstName + " " + l.employee.lastName : ""}
                    >
                      {l.employee ? l.employee.firstName + " " + l.employee.lastName.charAt(0) + "." : "—"}
                    </span>
                  ))}
                  {dayLeaves.length > 3 && (
                    <span className="text-[11px] text-on-surface-variant">+{dayLeaves.length - 3} autres</span>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex gap-md font-body text-body-sm text-on-surface-variant">
            <span className="inline-flex items-center gap-xs">
              <span className="w-3 h-3 rounded bg-success-container border border-success" /> Approuvé
            </span>
            <span className="inline-flex items-center gap-xs">
              <span className="w-3 h-3 rounded bg-warning-container border border-warning" /> En attente
            </span>
          </div>
        </section>
      )}

      {/* Nouvelle demande */}
      <Modal
        open={formOpen}
        title="Nouvelle demande de congé"
        onClose={() => setFormOpen(false)}
        footer={
          <>
            <button type="button" className={btnSecondary} onClick={() => setFormOpen(false)}>
              Annuler
            </button>
            <button type="submit" form="leave-form" className={btnPrimary} disabled={saving}>
              {saving ? "Envoi..." : "Envoyer la demande"}
            </button>
          </>
        }
      >
        <form id="leave-form" onSubmit={handleSubmit} className="flex flex-col gap-md">
          {formError && (
            <div className="rounded border border-error bg-error-container text-on-error-container px-md py-sm font-body text-body-sm">
              {formError}
            </div>
          )}
          <Field label="Employé *">
            <select
              className={inputClass}
              value={form.employee}
              onChange={(e) => setForm({ ...form, employee: e.target.value })}
              required
            >
              <option value="">— Choisir —</option>
              {employees.map((emp) => (
                <option key={emp._id} value={emp._id}>
                  {emp.firstName} {emp.lastName}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Type de congé *">
            <select className={inputClass} value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
              {Object.keys(LEAVE_TYPES).map((key) => (
                <option key={key} value={key}>
                  {LEAVE_TYPES[key]}
                </option>
              ))}
            </select>
          </Field>
          <div className="grid grid-cols-2 gap-md">
            <Field label="Du *">
              <input
                type="date"
                className={inputClass}
                value={form.startDate}
                onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                required
              />
            </Field>
            <Field label="Au *">
              <input
                type="date"
                className={inputClass}
                value={form.endDate}
                min={form.startDate}
                onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                required
              />
            </Field>
          </div>
          <p className="font-body text-body-sm text-on-surface-variant">
            Durée : <strong className="text-on-surface">{countDays(form.startDate, form.endDate)} jour(s)</strong>
          </p>
          <Field label="Motif">
            <textarea
              className={inputClass}
              rows={3}
              value={form.reason}
              onChange={(e) => setForm({ ...form, reason: e.target.value })}
            />
          </Field>
        </form>
      </Modal>
    </div>
  );
}
