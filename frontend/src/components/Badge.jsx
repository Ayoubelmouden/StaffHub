const TONES = {
  success: "bg-success-container text-on-success-container",
  warning: "bg-warning-container text-on-warning-container",
  error: "bg-error-container text-on-error-container",
  primary: "bg-primary-container text-on-primary-container",
};

const DOTS = {
  success: "bg-success",
  warning: "bg-warning",
  error: "bg-error",
  primary: "bg-primary",
};

// Pastille de statut : <Badge tone="success">Actif</Badge>
export default function Badge({ tone = "primary", children }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-label text-label-md whitespace-nowrap ${TONES[tone]}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${DOTS[tone]}`} />
      {children}
    </span>
  );
}
