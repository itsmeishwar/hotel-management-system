import { useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useHotelData } from '../context/HotelDataContext';
import { PageHeader } from '../components/ui/PageHeader';
import { MetricCard } from '../components/ui/MetricCard';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Icon } from '../components/ui/Icon';
import { setTaskStatus } from '../lib/localStore';

export default function Housekeeping() {
  const { user, canAccess } = useAuth();
  const { data, updateData } = useHotelData();
  const [filter, setFilter] = useState('All');
  const [error, setError] = useState('');
  const tasks = useMemo(() => {
    const assigned = user.role === 'housekeeping' ? data.roomTasks.filter((task) => task.assignedTo === `${user.firstName} ${user.lastName}` || task.assignedTo === 'Unassigned') : data.roomTasks;
    return filter === 'All' ? assigned : assigned.filter((task) => task.status === filter);
  }, [data.roomTasks, filter, user]);
  const changeStatus = (task, status) => {
    setError('');
    try {
      updateData((current) => setTaskStatus(current, task.id, status));
    } catch (actionError) {
      setError(actionError.message);
    }
  };
  const roomFor = (id) => data.rooms.find((room) => room.id === id);
  const ready = data.roomTasks.filter((task) => task.status === 'Ready').length;
  const inProgress = data.roomTasks.filter((task) => task.status === 'In progress').length;
  const completed = data.roomTasks.filter((task) => task.status === 'Complete').length;

  return (
    <div>
      <PageHeader title={user.role === 'housekeeping' ? 'My housekeeping board' : 'Housekeeping'} subtitle="Give every room the care and attention that make a stay memorable." actions={canAccess('team') ? <Button variant="secondary" onClick={() => {
        const available = data.rooms.find((room) => room.housekeepingStatus !== 'clean');
        if (!available) return setError('All rooms are currently marked clean.');
        updateData((current) => ({ ...current, roomTasks: [{ id: `task-${Date.now()}`, roomId: available.id, type: 'Departure clean', priority: 'Normal', status: 'Ready', due: 'Today', assignedTo: 'Unassigned' }, ...current.roomTasks] }));
      }}><Icon name="Plus" size={15} /> Add room task</Button> : null} />
      <div className="grid gap-3 sm:grid-cols-3">
        <MetricCard label="Ready to begin" value={ready} note="Prioritized on the board" icon="ClipboardCheck" tone="sand" />
        <MetricCard label="In progress" value={inProgress} note="Currently being serviced" icon="Sparkles" tone="blue" />
        <MetricCard label="Completed today" value={completed} note="Rooms returned to service" icon="CheckCircle2" />
      </div>
      {error && <p role="alert" className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800">{error}</p>}
      <section className="panel mt-5 overflow-hidden">
        <div className="panel-header flex-wrap">
          <div><h2 className="text-base font-semibold">Service queue</h2><p className="text-xs text-slate-500">{tasks.length} tasks assigned to this view</p></div>
          <div className="flex gap-1">{['All', 'Ready', 'In progress', 'Complete'].map((option) => <button key={option} type="button" onClick={() => setFilter(option)} className={`rounded-lg px-3 py-2 text-[11px] font-semibold ${filter === option ? 'bg-emerald-50 text-emerald-900' : 'text-slate-500 hover:bg-slate-50'}`}>{option}</button>)}</div>
        </div>
        <div className="grid gap-3 p-4 sm:grid-cols-2 xl:grid-cols-3">
          {tasks.map((task) => {
            const room = roomFor(task.roomId);
            return <article key={task.id} className="rounded-xl border border-slate-200 p-4 transition-shadow hover:shadow-sm">
              <div className="flex items-start justify-between"><div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-50 text-emerald-800"><Icon name="BedDouble" /></span><div><p className="text-sm font-semibold text-slate-900">Room {room?.roomNumber || '—'}</p><p className="text-[11px] text-slate-500">{room?.roomType}</p></div></div><Badge status={task.priority}>{task.priority}</Badge></div>
              <div className="mt-4 flex items-center justify-between"><p className="text-xs font-medium text-slate-700">{task.type}</p><Badge status={task.status}>{task.status}</Badge></div>
              <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3"><span className="text-[10px] text-slate-500">{task.assignedTo} · {task.due}</span>{task.status === 'Ready' && <Button size="sm" variant="secondary" onClick={() => changeStatus(task, 'In progress')}>Start</Button>}{task.status === 'In progress' && <Button size="sm" onClick={() => changeStatus(task, 'Complete')}><Icon name="Check" size={14} /> Complete</Button>}</div>
            </article>;
          })}
          {!tasks.length && <div className="col-span-full py-10 text-center"><Icon name="Sparkles" size={25} className="mx-auto text-slate-300" /><p className="mt-3 text-sm font-semibold">A clear service queue</p><p className="mt-1 text-xs text-slate-500">No housekeeping tasks match this filter.</p></div>}
        </div>
      </section>
      <div className="mt-4 flex items-start gap-2 rounded-xl border border-sky-100 bg-sky-50/60 p-4 text-xs leading-5 text-sky-900"><Icon name="Activity" size={15} className="mt-0.5 shrink-0" /><p>Completing a departure clean automatically returns a cleaning room to available status.</p></div>
    </div>
  );
}
