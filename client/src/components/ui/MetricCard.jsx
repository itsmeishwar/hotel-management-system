import { Icon } from './Icon';

export function MetricCard({ label, value, note, icon = 'Activity', trend, tone = 'pine' }) {
  const toneStyles = {
    pine: 'bg-emerald-50 text-emerald-800',
    sand: 'bg-amber-50 text-amber-800',
    blue: 'bg-sky-50 text-sky-800',
    rose: 'bg-rose-50 text-rose-800'
  };
  return (
    <section className="panel metric-card">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-slate-500">{label}</p>
          <p className="mt-2 text-[28px] leading-none tracking-tight font-semibold text-slate-900 tabular-nums">{value}</p>
        </div>
        <span className={`metric-icon ${toneStyles[tone] || toneStyles.pine}`}><Icon name={icon} size={19} /></span>
      </div>
      {(note || trend) && (
        <div className="mt-4 flex items-center gap-2 text-xs">
          {trend && <span className="inline-flex items-center gap-1 font-semibold text-emerald-700"><Icon name="ArrowUpRight" size={14} />{trend}</span>}
          {note && <span className="text-slate-500">{note}</span>}
        </div>
      )}
    </section>
  );
}
