import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Users, Building2, Clock, Wallet } from "lucide-react";
import { dashboardAPI, leaveAPI, getErrorMessage } from "../services/api";
import { useToast } from "../context/ToastContext";
import StatCard from "../components/StatCard";
import Badge from "../components/Badge";
import Avatar from "../components/Avatar";
import { cardClass, thClass } from "../components/ui";
import { formatDate, formatMoney, MONTHS, EMPLOYEE_STATUS, LEAVE_TYPES, LEAVE_STATUS } from "../utils/format";

// Barre de progression : <Bar percent={40} />
function Bar({ percent }) {
  return (
    <div className="h-2 rounded-full bg-surface-subtle overflow-hidden">
      <div className="h-2 rounded-full bg-primary" style={{ width: percent + "%" }} />
    </div>
  );
}

export default function Dashboard() {
  const { showToast } = useToast();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadStats = async () => {
    try {
      const res = await dashboardAPI.getStats();
      setStats(res.data.data);
    } catch (error) {
      showToast(getErrorMessage(error), "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStats();
  }, []);

  // Approuver ou refuser une demande depuis le dashboard
  const handleLeave = async (id, action) => {
    try {
      if (action === "approve") {
        await leaveAPI.approve(id);
        showToast("Demande approuvée.");
      } else {
        await leaveAPI.reject(id);
        showToast("Demande refusée.");
      }
      loadStats();
    } catch (error) {
      showToast(getErrorMessage(error), "error");
    }
  };

  if (loading) {
    return <p className="text-on-surface-variant">Chargement du tableau de bord...</p>;
  }
  if (!stats) {
    return <p className="text-on-error-container">Impossible de charger les données.</p>;
  }

  const now = new Date();
  const payroll = stats.payroll;

  const payrollItems = [
    { label: "Masse salariale mensuelle", value: formatMoney(payroll.total) },
    { label: "Salaire moyen brut", value: formatMoney(payroll.average) },
    { label: "Salaire le plus élevé", value: formatMoney(payroll.highest) },
    { label: "Estimation annuelle", value: formatMoney(payroll.yearly) },
  ];

  return (
    <>
      <div>
        <h1 className="font-headline text-headline-lg text-on-surface">Tableau de bord</h1>
        <p className="font-body text-body-md text-on-surface-variant">
          Vue d'ensemble des effectifs, congés et masse salariale — {MONTHS[now.getMonth()]} {now.getFullYear()}
        </p>
      </div>

      {/* Cartes indicateurs */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-lg items-stretch">
        <StatCard label="Total employés" value={stats.totalEmployees} icon={Users} hint={stats.activeEmployees + " actifs"} />
        <StatCard label="Départements" value={stats.totalDepartments} icon={Building2} hint="structures de l'entreprise" />
        <StatCard label="Congés en attente" value={stats.pendingLeaves} icon={Clock} tone="warning" hint="à valider" />
        <StatCard label="Masse salariale du mois" value={formatMoney(payroll.total)} icon={Wallet} hint="employés actifs, brut" />
      </section>

      {/* Ligne 1 : départements + masse salariale */}
      <section className="grid grid-cols-1 xl:grid-cols-2 gap-lg">
        <article className={`${cardClass} p-lg flex flex-col gap-md`}>
          <div>
            <h2 className="font-title text-title-md text-on-surface">Employés par département</h2>
            <p className="font-body text-body-sm text-on-surface-variant">Répartition des {stats.totalEmployees} collaborateurs</p>
          </div>

          {stats.byDepartment.length === 0 && (
            <p className="font-body text-body-sm text-on-surface-variant">Aucun département pour le moment.</p>
          )}

          <div className="flex flex-col gap-md">
            {stats.byDepartment.map((dept) => (
              <div key={dept.name} className="flex flex-col gap-xs">
                <div className="flex items-center justify-between font-body text-body-sm">
                  <span className="text-on-surface">{dept.name}</span>
                  <span className="text-on-surface-variant tabular-nums">
                    <strong className="text-on-surface">{dept.count}</strong> ({String(dept.percent).replace(".", ",")} %)
                  </span>
                </div>
                <Bar percent={dept.percent} />
              </div>
            ))}
          </div>
        </article>

        <article className={`${cardClass} p-lg flex flex-col gap-md`}>
          <div>
            <h2 className="font-title text-title-md text-on-surface">Statistiques de masse salariale</h2>
            <p className="font-body text-body-sm text-on-surface-variant">Calculées sur les employés actifs</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-sm">
            {payrollItems.map((item) => (
              <div key={item.label} className="flex flex-col gap-xs p-md rounded bg-background border border-outline-variant">
                <span className="font-body text-body-sm text-on-surface-variant">{item.label}</span>
                <span className="font-headline text-headline-md text-on-surface tabular-nums">{item.value}</span>
              </div>
            ))}
          </div>
        </article>
      </section>

      {/* Ligne 2 : contrats + congés récents */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-lg">
        <article className={`${cardClass} p-lg flex flex-col gap-md xl:col-span-5`}>
          <div>
            <h2 className="font-title text-title-md text-on-surface">Types de contrat et parité</h2>
            <p className="font-body text-body-sm text-on-surface-variant">Contrats et répartition hommes / femmes</p>
          </div>

          <div className="flex flex-col gap-md">
            {stats.byContract.map((contract) => (
              <div key={contract.type} className="flex flex-col gap-xs">
                <div className="flex items-center justify-between font-body text-body-sm">
                  <span className="text-on-surface">{contract.type}</span>
                  <span className="text-on-surface-variant tabular-nums">
                    {contract.count} employé(s) · {String(contract.percent).replace(".", ",")} %
                  </span>
                </div>
                <Bar percent={contract.percent} />
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between p-md rounded bg-background border border-outline-variant">
            <span className="font-body text-body-sm text-on-surface-variant">Parité hommes / femmes</span>
            <span className="font-label text-label-lg text-on-surface tabular-nums">
              {String(stats.gender.men).replace(".", ",")} % / {String(stats.gender.women).replace(".", ",")} %
            </span>
          </div>
        </article>

        <article className={`${cardClass} p-lg flex flex-col gap-md xl:col-span-7`}>
          <div className="flex items-center justify-between gap-sm">
            <div>
              <h2 className="font-title text-title-md text-on-surface">Demandes de congés récentes</h2>
              <p className="font-body text-body-sm text-on-surface-variant">Actions rapides de validation RH</p>
            </div>
            <Link to="/leaves" className="font-label text-label-md text-primary hover:text-primary-hover">
              Voir tout
            </Link>
          </div>

          {stats.recentLeaves.length === 0 && (
            <p className="font-body text-body-sm text-on-surface-variant">Aucune demande de congé.</p>
          )}

          <div className="flex flex-col divide-y divide-outline-variant">
            {stats.recentLeaves.map((leave) => {
              const name = leave.employee ? leave.employee.firstName + " " + leave.employee.lastName : "Employé supprimé";
              const status = LEAVE_STATUS[leave.status];
              return (
                <div key={leave._id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-sm">
                  <div className="flex items-center gap-sm">
                    <Avatar name={name} />
                    <div>
                      <p className="font-label text-label-lg text-on-surface">{name}</p>
                      <p className="font-body text-body-sm text-on-surface-variant tabular-nums">
                        {LEAVE_TYPES[leave.type]} · {formatDate(leave.startDate)} – {formatDate(leave.endDate)} ({leave.days} j)
                      </p>
                    </div>
                  </div>

                  {leave.status === "pending" ? (
                    <div className="flex items-center gap-sm">
                      <button
                        type="button"
                        onClick={() => handleLeave(leave._id, "approve")}
                        className="px-2.5 py-1 rounded bg-success-container text-on-success-container font-label text-label-md hover:opacity-90"
                      >
                        Approuver
                      </button>
                      <button
                        type="button"
                        onClick={() => handleLeave(leave._id, "reject")}
                        className="px-2.5 py-1 rounded bg-error-container text-on-error-container font-label text-label-md hover:opacity-90"
                      >
                        Refuser
                      </button>
                    </div>
                  ) : (
                    <Badge tone={status.tone}>{status.label}</Badge>
                  )}
                </div>
              );
            })}
          </div>
        </article>
      </section>

      {/* Derniers employés */}
      <section className={`${cardClass} overflow-hidden`}>
        <div className="p-lg border-b border-outline-variant flex items-center justify-between gap-sm">
          <div>
            <h2 className="font-title text-title-md text-on-surface">Derniers employés ajoutés</h2>
            <p className="font-body text-body-sm text-on-surface-variant">Nouvelles intégrations</p>
          </div>
          <Link to="/employees" className="font-label text-label-md text-primary hover:text-primary-hover">
            Voir l'annuaire
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-outline-variant bg-background">
                <th className={thClass}>Employé</th>
                <th className={thClass}>Département</th>
                <th className={thClass}>Date d'embauche</th>
                <th className={thClass}>Statut</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {stats.recentEmployees.length === 0 && (
                <tr>
                  <td colSpan={4} className="py-6 px-md text-center font-body text-body-sm text-on-surface-variant">
                    Aucun employé pour le moment.
                  </td>
                </tr>
              )}
              {stats.recentEmployees.map((emp) => {
                const status = EMPLOYEE_STATUS[emp.status];
                return (
                  <tr key={emp._id} className="hover:bg-background transition-colors duration-state-change">
                    <td className="py-3.5 px-md">
                      <div className="flex items-center gap-sm">
                        <Avatar name={emp.firstName + " " + emp.lastName} size="sm" />
                        <div>
                          <p className="font-label text-label-lg text-on-surface">
                            {emp.firstName} {emp.lastName}
                          </p>
                          <p className="font-body text-body-sm text-on-surface-variant">{emp.position}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-md font-body text-body-sm text-on-surface-variant">
                      {emp.department ? emp.department.name : "—"}
                    </td>
                    <td className="py-3.5 px-md font-body text-body-sm text-on-surface-variant tabular-nums">
                      {formatDate(emp.hireDate)}
                    </td>
                    <td className="py-3.5 px-md">
                      <Badge tone={status.tone}>{status.label}</Badge>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
