// Pied de tableau : nombre de lignes par page + boutons de pagination
export default function Pagination({ page, pages, total, limit, onPage, onLimit }) {
  // On affiche au maximum 5 numéros autour de la page courante
  const first = Math.max(1, page - 2);
  const last = Math.min(pages, page + 2);
  const numbers = [];
  for (let n = first; n <= last; n++) {
    numbers.push(n);
  }

  const small = "w-8 h-8 rounded border font-label text-label-md tabular-nums";

  return (
    <footer className="px-lg py-md border-t border-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-md">
      <div className="flex items-center gap-sm">
        <span className="font-body text-body-sm text-on-surface-variant">Afficher</span>
        <select
          value={limit}
          onChange={(e) => onLimit(Number(e.target.value))}
          aria-label="Lignes par page"
          className="rounded border border-outline bg-surface px-2.5 py-1 pr-8 text-body-sm text-on-surface focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
        >
          <option value={5}>5</option>
          <option value={10}>10</option>
          <option value={25}>25</option>
          <option value={50}>50</option>
        </select>
        <span className="font-body text-body-sm text-on-surface-variant tabular-nums">sur {total} employé(s)</span>
      </div>

      <nav aria-label="Pagination" className="flex items-center gap-xs">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPage(page - 1)}
          className="px-2.5 py-1.5 rounded border border-outline-variant text-on-surface hover:bg-surface-subtle font-label text-label-md disabled:text-on-surface-variant/50 disabled:cursor-not-allowed disabled:hover:bg-transparent"
        >
          Précédent
        </button>

        {numbers.map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => onPage(n)}
            aria-current={n === page ? "page" : undefined}
            className={
              n === page
                ? `${small} bg-primary text-on-primary border-primary`
                : `${small} border-outline-variant text-on-surface hover:bg-surface-subtle`
            }
          >
            {n}
          </button>
        ))}

        <button
          type="button"
          disabled={page >= pages}
          onClick={() => onPage(page + 1)}
          className="px-2.5 py-1.5 rounded border border-outline-variant text-on-surface hover:bg-surface-subtle font-label text-label-md disabled:text-on-surface-variant/50 disabled:cursor-not-allowed disabled:hover:bg-transparent"
        >
          Suivant
        </button>
      </nav>
    </footer>
  );
}
