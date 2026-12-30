const variants = {
  default: 'bg-slate-100 text-slate-600',
  arriving: 'bg-sky-50 text-sky-800',
  inhouse: 'bg-emerald-50 text-emerald-800',
  departing: 'bg-amber-50 text-amber-800',
  confirmed: 'bg-sky-50 text-sky-800',
  checked_in: 'bg-emerald-50 text-emerald-800',
  checked_out: 'bg-slate-100 text-slate-500',
  cancelled: 'bg-rose-50 text-rose-800',
  pending: 'bg-amber-50 text-amber-800',
  'in progress': 'bg-sky-50 text-sky-800',
  in_progress: 'bg-sky-50 text-sky-800',
  completed: 'bg-emerald-50 text-emerald-800',
  paid: 'bg-emerald-50 text-emerald-800',
  partial: 'bg-amber-50 text-amber-800',
  overdue: 'bg-rose-50 text-rose-800',
  available: 'bg-emerald-50 text-emerald-800',
  occupied: 'bg-sky-50 text-sky-800',
  cleaning: 'bg-amber-50 text-amber-800',
  dirty: 'bg-rose-50 text-rose-800',
  clean: 'bg-emerald-50 text-emerald-800',
  ready: 'bg-emerald-50 text-emerald-800',
  new: 'bg-sky-50 text-sky-800',
  preparing: 'bg-amber-50 text-amber-800',
  served: 'bg-violet-50 text-violet-800',
  seated: 'bg-sky-50 text-sky-800',
  reserved: 'bg-violet-50 text-violet-800',
  urgent: 'bg-rose-50 text-rose-800',
  high: 'bg-amber-50 text-amber-800',
  normal: 'bg-slate-100 text-slate-600'
};

const labels = {
  checked_in: 'In house',
  checked_out: 'Departed',
  in_progress: 'In progress',
  walk_in: 'Walk-in'
};

export function Badge({ status, children, className = '' }) {
  const key = status?.toLowerCase?.() || 'default';
  const style = variants[key] || variants.default;
  const text = children || labels[key] || status?.replace(/_/g, ' ') || '—';

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] leading-none font-semibold rounded-full capitalize ${style} ${className}`}
    >
      {text}
    </span>
  );
}
