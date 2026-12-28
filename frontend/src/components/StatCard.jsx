import { cardClass } from "./ui";

// Carte d'indicateur : <StatCard label="Total employés" value="248" icon={Users} hint="actifs" />
const ICON_TONES = {
  primary: "bg-primary-container text-on-primary-container",
  warning: "bg-warning-container text-on-warning-container",
  success: "bg-success-container text-on-success-container",
  error: "bg-error-container text-on-error-container",
};

export default function StatCard({ label, value, icon: Icon, hint, tone = "primary" }) {
  return (
    <article className={`${cardClass} p-lg flex flex-col justify-between gap-md h-full`}>
      <div className="flex items-start justify-between gap-sm">
        <div className="flex flex-col gap-xs">
          <span className="font-label text-label-md text-on-surface-variant">{label}</span>
          <span className="font-headline text-headline-lg text-on-surface tabular-nums">{value}</span>
        </div>
        {Icon && (
          <div className={`w-10 h-10 shrink-0 rounded flex items-center justify-center ${ICON_TONES[tone]}`}>
            <Icon size={20} />
          </div>
        )}
      </div>
      {hint && <span className="font-body text-body-sm text-on-surface-variant">{hint}</span>}
    </article>
  );
}
