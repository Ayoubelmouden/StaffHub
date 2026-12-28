import { X } from "lucide-react";

// Fenêtre modale (au centre) ou panneau latéral (side) :
// <Modal open={ouvert} title="Titre" onClose={fermer} footer={<boutons />}> contenu </Modal>
// size : "sm" | "md" | "lg"
export default function Modal({ open, title, subtitle, onClose, children, footer, size = "md", side = false }) {
  if (!open) return null;

  const widths = { sm: "max-w-md", md: "max-w-lg", lg: "max-w-2xl" };

  const containerClass = side
    ? "w-full max-w-lg h-full bg-surface border-l border-outline-variant shadow-xl flex flex-col"
    : `w-full ${widths[size]} max-h-[90vh] bg-surface rounded-md border border-outline-variant shadow-xl flex flex-col overflow-hidden`;

  return (
    <div
      className={`fixed inset-0 z-50 flex bg-on-surface/40 ${side ? "justify-end" : "items-center justify-center p-md"}`}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className={containerClass}>
        <header className="p-lg border-b border-outline-variant flex items-start justify-between gap-sm">
          <div>
            <h2 className="font-headline text-headline-md text-on-surface">{title}</h2>
            {subtitle && <p className="font-body text-body-sm text-on-surface-variant">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="w-9 h-9 shrink-0 rounded inline-flex items-center justify-center text-on-surface-variant hover:bg-surface-subtle hover:text-on-surface"
          >
            <X size={20} />
          </button>
        </header>

        <div className="p-lg overflow-y-auto flex-1">{children}</div>

        {footer && (
          <footer className="p-lg border-t border-outline-variant flex items-center justify-end gap-sm">
            {footer}
          </footer>
        )}
      </div>
    </div>
  );
}
