export function FormField({ label, error, children, required }) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-700 mb-1.5">
        {label} {required && <span className="text-rose-500">*</span>}
      </label>
      {children}
      {error && <p className="mt-1 text-xs text-rose-500">{error}</p>}
    </div>
  );
}

const inputClass = (error) =>
  `w-full px-3.5 py-2.5 rounded-xl border text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 transition-all ${
    error
      ? 'border-rose-300 focus:ring-rose-200 bg-rose-50'
      : 'border-slate-200 focus:ring-indigo-200 focus:border-indigo-400 bg-white'
  }`;

export function Input({ label, error, required, ...props }) {
  return (
    <FormField label={label} error={error} required={required}>
      <input className={inputClass(error)} {...props} />
    </FormField>
  );
}

export function Select({ label, error, required, options, placeholder, ...props }) {
  return (
    <FormField label={label} error={error} required={required}>
      <select className={inputClass(error)} {...props}>
        {placeholder && <option value="">{placeholder}</option>}
        {options.map(opt => (
          <option key={typeof opt === 'string' ? opt : opt.value} value={typeof opt === 'string' ? opt : opt.value}>
            {typeof opt === 'string' ? opt : opt.label}
          </option>
        ))}
      </select>
    </FormField>
  );
}

export function Textarea({ label, error, required, ...props }) {
  return (
    <FormField label={label} error={error} required={required}>
      <textarea className={`${inputClass(error)} resize-none`} rows={3} {...props} />
    </FormField>
  );
}

export function FormGrid({ children, cols = 2 }) {
  return (
    <div className={`grid grid-cols-1 ${cols === 2 ? 'sm:grid-cols-2' : ''} gap-4`}>
      {children}
    </div>
  );
}

export function FormActions({ onCancel, submitLabel = 'Save', loading }) {
  return (
    <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
      <button
        type="button"
        onClick={onCancel}
        className="px-4 py-2 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100 transition-colors"
      >
        Cancel
      </button>
      <button
        type="submit"
        disabled={loading}
        className="px-5 py-2 rounded-xl text-sm font-semibold bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-60 transition-colors shadow-md shadow-indigo-200 flex items-center gap-2"
      >
        {loading && (
          <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
          </svg>
        )}
        {submitLabel}
      </button>
    </div>
  );
}
