// Date "jj/mm/aaaa" (timeZone UTC pour ne pas décaler d'un jour)
export const formatDate = (date) => {
  if (!date) return "—";
  return new Date(date).toLocaleDateString("fr-FR", { timeZone: "UTC" });
};

// Montant en euros : formatMoney(4500) → "4 500 €"
export const formatMoney = (amount, decimals = 0) => {
  return (
    Number(amount || 0).toLocaleString("fr-FR", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }) + " €"
  );
};

// Date pour un champ <input type="date"> : "2026-12-22"
export const toInputDate = (date) => (date ? String(date).slice(0, 10) : "");

export const todayInput = () => new Date().toISOString().slice(0, 10);

export const getInitials = (firstName, lastName) => {
  const first = firstName ? firstName.charAt(0) : "";
  const last = lastName ? lastName.charAt(0) : "";
  return (first + last).toUpperCase() || "?";
};

export const MONTHS = [
  "Janvier", "Février", "Mars", "Avril", "Mai", "Juin",
  "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre",
];

export const CONTRACTS = ["CDI", "CDD", "Alternance", "Stage"];

export const GENDERS = { homme: "Homme", femme: "Femme", autre: "Autre" };

export const ROLE_LABELS = { admin: "Administrateur", rh: "Responsable RH" };

// tone = couleur du badge (voir components/Badge.jsx)
export const EMPLOYEE_STATUS = {
  active: { label: "Actif", tone: "success" },
  pending: { label: "En attente", tone: "warning" },
  inactive: { label: "Inactif", tone: "error" },
};

export const LEAVE_TYPES = {
  annual: "Annuel",
  sick: "Maladie",
  maternity: "Maternité",
  unpaid: "Sans solde",
};

export const LEAVE_STATUS = {
  pending: { label: "En attente", tone: "warning" },
  approved: { label: "Approuvé", tone: "success" },
  rejected: { label: "Refusé", tone: "error" },
};
