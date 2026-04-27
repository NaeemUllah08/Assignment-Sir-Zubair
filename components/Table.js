export default function Table({ columns, data, onEdit, onDelete, emptyMessage = 'No records found' }) {
  if (!data.length) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-slate-400">
        <svg className="w-16 h-16 mb-4 opacity-30" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
        </svg>
        <p className="text-sm font-medium">{emptyMessage}</p>
        <p className="text-xs text-slate-300 mt-1">Add a new record to get started</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-slate-100">
            {columns.map(col => (
              <th key={col.key} className="text-left text-xs font-semibold text-slate-400 uppercase tracking-wider px-4 py-3 first:pl-0">
                {col.label}
              </th>
            ))}
            <th className="text-right text-xs font-semibold text-slate-400 uppercase tracking-wider px-4 py-3 pr-0">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-50">
          {data.map((row) => (
            <tr key={row.id} className="group hover:bg-indigo-50/50 transition-colors">
              {columns.map(col => (
                <td key={col.key} className="px-4 py-3.5 text-slate-700 first:pl-0">
                  {col.render ? col.render(row[col.key], row) : (
                    <span className="truncate max-w-[200px] block">{row[col.key] ?? '-'}</span>
                  )}
                </td>
              ))}
              <td className="px-4 py-3.5 pr-0">
                <div className="flex items-center justify-end gap-2">
                  <button
                    onClick={() => onEdit(row)}
                    className="p-1.5 rounded-lg text-indigo-400 hover:bg-indigo-100 hover:text-indigo-700 transition-all opacity-0 group-hover:opacity-100"
                    title="Edit"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                  </button>
                  <button
                    onClick={() => onDelete(row.id)}
                    className="p-1.5 rounded-lg text-rose-400 hover:bg-rose-100 hover:text-rose-700 transition-all opacity-0 group-hover:opacity-100"
                    title="Delete"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
