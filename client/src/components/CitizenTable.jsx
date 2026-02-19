function formatDate(value) {
  if (!value) return '-';

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '-';

  return date.toLocaleDateString('en-US', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function getStatusBadge(status) {
  if (status === 'deceased') {
    return 'bg-rose-100 text-rose-700';
  }

  if (status === 'migrated_out') {
    return 'bg-amber-100 text-amber-700';
  }

  return 'bg-emerald-100 text-emerald-700';
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="mb-5 grid h-16 w-16 place-items-center rounded-2xl bg-slate-100 text-slate-400">
        <svg viewBox="0 0 24 24" className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M3 7.5A1.5 1.5 0 0 1 4.5 6h15A1.5 1.5 0 0 1 21 7.5v9A1.5 1.5 0 0 1 19.5 18h-15A1.5 1.5 0 0 1 3 16.5v-9Z" />
          <path d="M3 10h18" />
          <path d="M8 14h4" />
        </svg>
      </div>
      <h3 className="text-lg font-bold text-slate-800">No citizens found</h3>
      <p className="mt-1 max-w-sm text-sm text-slate-500">
        Try changing search or filter options, or add a new citizen to start building your registry.
      </p>
    </div>
  );
}

function CitizenTable({ citizens, loading, onDelete }) {
  return (
    <article className="surface-card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[920px]">
          <thead className="bg-slate-50">
            <tr>
              {['NIK', 'Full Name', 'Gender', 'Status', 'Created Date', 'Actions'].map((column) => (
                <th
                  key={column}
                  className="whitespace-nowrap border-b border-slate-200 px-4 py-3 text-left text-xs font-bold uppercase tracking-wide text-slate-500"
                >
                  {column}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {loading ? (
              Array.from({ length: 7 }).map((_, index) => (
                <tr key={`skeleton-${index}`} className="border-b border-slate-100">
                  <td className="px-4 py-4" colSpan={6}>
                    <div className="h-8 animate-pulse rounded-lg bg-slate-100" />
                  </td>
                </tr>
              ))
            ) : citizens.length === 0 ? (
              <tr>
                <td colSpan={6}>
                  <EmptyState />
                </td>
              </tr>
            ) : (
              citizens.map((citizen) => (
                <tr key={citizen.id} className="border-b border-slate-100 transition hover:bg-slate-50">
                  <td className="whitespace-nowrap px-4 py-4 text-sm font-semibold text-slate-700">{citizen.nik}</td>
                  <td className="whitespace-nowrap px-4 py-4 text-sm font-semibold text-slate-900">{citizen.full_name}</td>
                  <td className="whitespace-nowrap px-4 py-4 text-sm text-slate-600">{citizen.gender || '-'}</td>
                  <td className="whitespace-nowrap px-4 py-4">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${getStatusBadge(citizen.status)}`}
                    >
                      {citizen.status}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-4 text-sm text-slate-600">{formatDate(citizen.created_at)}</td>
                  <td className="whitespace-nowrap px-4 py-4">
                    <button
                      type="button"
                      onClick={() => onDelete(citizen)}
                      className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-100"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </article>
  );
}

export default CitizenTable;
