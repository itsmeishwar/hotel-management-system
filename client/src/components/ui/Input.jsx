export function Input({ label, error, className = '', id, ...props }) {
  const inputId = id || label?.toLowerCase().replace(/\s+/g, '-');

  return (
    <div className={className}>
      {label && (
        <label htmlFor={inputId} className="block text-sm text-ink-muted mb-1">
          {label}
        </label>
      )}
      <input
        id={inputId}
        className={`w-full px-3.5 py-2.5 text-sm bg-white border rounded-lg transition-colors
          ${error ? 'border-rose-500' : 'border-slate-200 focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/10'}
          placeholder:text-slate-400`}
        {...props}
      />
      {error && <p className="mt-1 text-xs text-rose-700">{error}</p>}
    </div>
  );
}
