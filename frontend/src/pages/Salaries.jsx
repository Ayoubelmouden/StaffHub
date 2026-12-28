import { useState, useEffect } from "react";
import { Eye, Download, Wallet, TrendingDown, Banknote, CheckCircle2, Sparkles } from "lucide-react";
import { salaryAPI, settingsAPI, getErrorMessage, downloadFile } from "../services/api";
import { useToast } from "../context/ToastContext";
import Avatar from "../components/Avatar";
import Badge from "../components/Badge";
import Modal from "../components/Modal";
import StatCard from "../components/StatCard";
import { btnPrimary, btnSecondary, inputClass, iconBtn, cardClass, thClass } from "../components/ui";
import { formatMoney, formatDate, MONTHS } from "../utils/format";

// Les 12 derniers mois, du plus récent au plus ancien : [{ value: "2026-12", month, year, label }]
const buildPeriods = () => {
  const list = [];
  const now = new Date();
  for (let i = 0; i < 12; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const month = d.getMonth() + 1;
    const year = d.getFullYear();
    list.push({ value: year + "-" + month, month: month, year: year, label: MONTHS[month - 1] + " " + year });
  }
  return list;
};

const periods = buildPeriods();

export default function Salaries() {
  const { showToast } = useToast();

  const [periodValue, setPeriodValue] = useState(periods[0].value);
  const [salaries, setSalaries] = useState([]);
  const [summary, setSummary] = useState({ totalGross: 0, totalDeductions: 0, totalNet: 0, paidCount: 0, totalCount: 0 });
  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  // Fiche de paie ouverte
  const [selected, setSelected] = useState(null);
  const [bonuses, setBonuses] = useState(0);
  const [deductions, setDeductions] = useState(0);
  const [saving, setSaving] = useState(false);

  const period = periods.find((p) => p.value === periodValue);

  const loadData = async () => {
    setLoading(true);
    try {
      const params = { month: period.month, year: period.year };
      const listRes = await salaryAPI.getAll(params);
      setSalaries(listRes.data.data);
      const sumRes = await salaryAPI.getSummary(params);
      setSummary(sumRes.data.data);
    } catch (error) {
      showToast(getErrorMessage(error), "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [periodValue]);

  useEffect(() => {
    const loadCompany = async () => {
      try {
        const res = await settingsAPI.getCompany();
        setCompany(res.data.data);
      } catch (error) {
        showToast(getErrorMessage(error), "error");
      }
    };
    loadCompany();
  }, []);

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      const res = await salaryAPI.generate({ month: period.month, year: period.year });
      showToast(res.data.message || "Paie générée.");
      loadData();
    } catch (error) {
      showToast(getErrorMessage(error), "error");
    } finally {
      setGenerating(false);
    }
  };

  const openPayslip = (salary) => {
    setSelected(salary);
    setBonuses(salary.bonuses);
    setDeductions(salary.deductions);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await salaryAPI.update(selected._id, { bonuses: Number(bonuses), deductions: Number(deductions) });
      showToast("Fiche de paie modifiée.");
      // On garde les infos de l'employé (la réponse ne les contient pas)
      setSelected({ ...selected, ...res.data.data, employee: selected.employee });
      loadData();
    } catch (error) {
      showToast(getErrorMessage(error), "error");
    } finally {
      setSaving(false);
    }
  };

  const handlePay = async () => {
    if (!window.confirm("Marquer cette fiche comme payée ? Elle ne sera plus modifiable.")) return;
    try {
      await salaryAPI.markAsPaid(selected._id);
      showToast("Fiche marquée comme payée.");
      setSelected(null);
      loadData();
    } catch (error) {
      showToast(getErrorMessage(error), "error");
    }
  };

  const handleDownload = async (salary) => {
    try {
      const res = await salaryAPI.downloadPayslip(salary._id);
      const emp = salary.employee;
      const name = emp ? emp.lastName + "-" + emp.firstName : "employe";
      downloadFile(res.data, "bulletin-" + name + "-" + salary.month + "-" + salary.year + ".pdf");
    } catch (error) {
      showToast("Impossible de télécharger le bulletin.", "error");
    }
  };

  const employeeName = (salary) => (salary.employee ? salary.employee.firstName + " " + salary.employee.lastName : "Employé supprimé");

  const isPending = selected && selected.status === "pending";
  const liveNet = selected ? selected.baseSalary + Number(bonuses || 0) - Number(deductions || 0) : 0;

  return (
    <div className="flex flex-col gap-lg">
      <div className="flex flex-wrap items-end justify-between gap-md">
        <div>
          <h1 className="font-headline text-headline-lg text-on-surface">Salaires</h1>
          <p className="font-body text-body-md text-on-surface-variant">Paie mensuelle et bulletins de salaire</p>
        </div>
        <div className="flex flex-wrap items-center gap-sm">
          <select
            className={inputClass + " !w-auto"}
            value={periodValue}
            onChange={(e) => setPeriodValue(e.target.value)}
            aria-label="Période"
          >
            {periods.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </select>
          <button type="button" className={btnPrimary} onClick={handleGenerate} disabled={generating}>
            <Sparkles size={18} />
            {generating ? "Génération..." : "Générer la paie"}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-lg">
        <StatCard label="Masse salariale brute" value={formatMoney(summary.totalGross)} icon={Wallet} />
        <StatCard label="Total retenues" value={formatMoney(summary.totalDeductions)} icon={TrendingDown} tone="warning" />
        <StatCard label="Total net à payer" value={formatMoney(summary.totalNet)} icon={Banknote} tone="success" />
        <StatCard
          label="Fiches payées"
          value={summary.paidCount + " / " + summary.totalCount}
          icon={CheckCircle2}
          hint={period.label}
        />
      </div>

      <section className={`${cardClass} overflow-hidden`}>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-surface-subtle border-b border-outline-variant">
              <tr>
                <th className={thClass}>Employé</th>
                <th className={thClass + " text-right"}>Salaire de base</th>
                <th className={thClass + " text-right"}>Primes</th>
                <th className={thClass + " text-right"}>Retenues</th>
                <th className={thClass + " text-right"}>Net</th>
                <th className={thClass}>Statut</th>
                <th className={thClass + " text-right"}>Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {loading ? (
                <tr>
                  <td colSpan={7} className="p-lg text-center font-body text-body-md text-on-surface-variant">
                    Chargement...
                  </td>
                </tr>
              ) : salaries.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-lg text-center font-body text-body-md text-on-surface-variant">
                    Aucune fiche pour {period.label}. Cliquez sur « Générer la paie ».
                  </td>
                </tr>
              ) : (
                salaries.map((salary) => (
                  <tr key={salary._id} className="hover:bg-surface-subtle transition-colors">
                    <td className="py-3 px-md">
                      <div className="flex items-center gap-sm">
                        <Avatar name={employeeName(salary)} size="sm" />
                        <div>
                          <p className="font-label text-label-lg text-on-surface">{employeeName(salary)}</p>
                          <p className="font-body text-body-sm text-on-surface-variant">
                            {salary.employee ? salary.employee.position : ""}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-md text-right font-body text-body-md tabular-nums">{formatMoney(salary.baseSalary)}</td>
                    <td className="py-3 px-md text-right font-body text-body-md tabular-nums">{formatMoney(salary.bonuses)}</td>
                    <td className="py-3 px-md text-right font-body text-body-md tabular-nums">{formatMoney(salary.deductions)}</td>
                    <td className="py-3 px-md text-right font-label text-label-lg tabular-nums text-on-surface">
                      {formatMoney(salary.netSalary)}
                    </td>
                    <td className="py-3 px-md">
                      {salary.status === "paid" ? <Badge tone="success">Payé</Badge> : <Badge tone="warning">En attente</Badge>}
                    </td>
                    <td className="py-3 px-md">
                      <div className="flex justify-end">
                        <button type="button" className={iconBtn} onClick={() => openPayslip(salary)} aria-label="Voir la fiche" title="Voir la fiche">
                          <Eye size={18} />
                        </button>
                        <button type="button" className={iconBtn} onClick={() => handleDownload(salary)} aria-label="Télécharger le PDF" title="Télécharger le PDF">
                          <Download size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Bulletin de paie */}
      <Modal
        open={!!selected}
        size="lg"
        title="Bulletin de paie"
        subtitle={selected ? MONTHS[selected.month - 1] + " " + selected.year : ""}
        onClose={() => setSelected(null)}
        footer={
          selected && (
            <>
              <button type="button" className={btnSecondary} onClick={() => handleDownload(selected)}>
                <Download size={18} />
                PDF
              </button>
              {isPending && (
                <>
                  <button type="button" className={btnSecondary} onClick={handleSave} disabled={saving}>
                    {saving ? "Enregistrement..." : "Enregistrer"}
                  </button>
                  <button type="button" className={btnPrimary} onClick={handlePay}>
                    Marquer payé
                  </button>
                </>
              )}
            </>
          )
        }
      >
        {selected && (
          <div className="flex flex-col gap-lg">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-md">
              <div className="rounded border border-outline-variant p-md">
                <p className="font-label text-label-md text-on-surface-variant uppercase tracking-wider mb-xs">Employeur</p>
                <p className="font-label text-label-lg text-on-surface">{company ? company.companyName : "—"}</p>
                {company && company.address && <p className="font-body text-body-sm text-on-surface-variant">{company.address}</p>}
                {company && company.siret && <p className="font-body text-body-sm text-on-surface-variant">SIRET : {company.siret}</p>}
              </div>
              <div className="rounded border border-outline-variant p-md">
                <p className="font-label text-label-md text-on-surface-variant uppercase tracking-wider mb-xs">Salarié</p>
                <p className="font-label text-label-lg text-on-surface">{employeeName(selected)}</p>
                <p className="font-body text-body-sm text-on-surface-variant">{selected.employee ? selected.employee.position : ""}</p>
                {selected.paidAt && (
                  <p className="font-body text-body-sm text-on-surface-variant">Payé le {formatDate(selected.paidAt)}</p>
                )}
              </div>
            </div>

            <table className="w-full text-left">
              <tbody className="divide-y divide-outline-variant">
                <tr>
                  <td className="py-sm font-body text-body-md text-on-surface">Salaire de base</td>
                  <td className="py-sm text-right font-body text-body-md tabular-nums">{formatMoney(selected.baseSalary, 2)}</td>
                </tr>
                <tr>
                  <td className="py-sm font-body text-body-md text-on-surface">Primes</td>
                  <td className="py-sm text-right">
                    {isPending ? (
                      <input
                        type="number"
                        min="0"
                        className={inputClass + " !w-32 text-right ml-auto"}
                        value={bonuses}
                        onChange={(e) => setBonuses(e.target.value)}
                        aria-label="Primes"
                      />
                    ) : (
                      <span className="font-body text-body-md tabular-nums">{formatMoney(selected.bonuses, 2)}</span>
                    )}
                  </td>
                </tr>
                <tr>
                  <td className="py-sm font-body text-body-md text-on-surface">Retenues (cotisations)</td>
                  <td className="py-sm text-right">
                    {isPending ? (
                      <input
                        type="number"
                        min="0"
                        className={inputClass + " !w-32 text-right ml-auto"}
                        value={deductions}
                        onChange={(e) => setDeductions(e.target.value)}
                        aria-label="Retenues"
                      />
                    ) : (
                      <span className="font-body text-body-md tabular-nums">- {formatMoney(selected.deductions, 2)}</span>
                    )}
                  </td>
                </tr>
                <tr className="bg-surface-subtle">
                  <td className="py-sm px-sm font-label text-label-lg text-on-surface">Net à payer</td>
                  <td className="py-sm px-sm text-right font-headline text-headline-md text-primary tabular-nums">
                    {formatMoney(isPending ? liveNet : selected.netSalary, 2)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </Modal>
    </div>
  );
}
