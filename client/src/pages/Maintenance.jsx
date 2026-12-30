import { useState } from 'react';
import { useHotelData } from '../context/HotelDataContext';
import { PageHeader } from '../components/ui/PageHeader';
import { MetricCard } from '../components/ui/MetricCard';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Icon } from '../components/ui/Icon';
import { addMaintenanceRequest, updateMaintenanceRequest } from '../lib/localStore';

export default function Maintenance() {
  const { data, updateData } = useHotelData();
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ roomId: '', title: '', description: '', priority: 'Normal', assignee: 'Eli Turner', takeOffline: false });
  const requests = data.maintenanceRequests || [];
  const roomFor = (id) => data.rooms.find((room) => room.id === id);
  const save = (event) => {
    event.preventDefault();
    setError('');
    try {
      updateData((current) => addMaintenanceRequest(current, form));
      setForm({ roomId: '', title: '', description: '', priority: 'Normal', assignee: 'Eli Turner', takeOffline: false });
      setCreating(false);
    } catch (actionError) {
      setError(actionError.message);
    }
  };
  const statusChange = (request, status) => {
    setError('');
    try {
      updateData((current) => updateMaintenanceRequest(current, request.id, status));
    } catch (actionError) {
      setError(actionError.message);
    }
  };

  return (
    <div>
      <PageHeader title="Maintenance & engineering" subtitle="Keep small repairs visible and rooms operating safely." actions={<Button onClick={() => setCreating((value) => !value)}><Icon name="Plus" size={16} /> {creating ? 'Close request' : 'New work request'}</Button>} />
      <div className="grid gap-3 sm:grid-cols-3">
        <MetricCard label="Open requests" value={requests.filter((request) => request.status === 'Open').length} note="Awaiting an engineer" icon="Wrench" tone="sand" />
        <MetricCard label="In progress" value={requests.filter((request) => request.status === 'In progress').length} note="Being attended to" icon="Activity" tone="blue" />
        <MetricCard label="Rooms offline" value={data.rooms.filter((room) => ['maintenance', 'out_of_order'].includes(room.status)).length} note="Unavailable for booking" icon="DoorOpen" tone="rose" />
      </div>
      {error && <p role="alert" className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800">{error}</p>}
      {creating && <form onSubmit={save} className="panel mt-5">
        <div className="panel-header"><div><h2 className="text-base font-semibold">Log a work request</h2><p className="text-xs text-slate-500">Describe the issue and decide whether the room should be taken offline.</p></div></div>
        <div className="grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-3">
          <div><label className="field-label" htmlFor="maint-room">Room</label><select required className="select-field" id="maint-room" value={form.roomId} onChange={(event) => setForm({ ...form, roomId: event.target.value })}><option value="">Select room</option>{data.rooms.map((room) => <option key={room.id} value={room.id}>{room.roomNumber} · {room.roomType}</option>)}</select></div>
          <Input label="Issue title" required value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} />
          <div><label className="field-label" htmlFor="maint-priority">Priority</label><select className="select-field" id="maint-priority" value={form.priority} onChange={(event) => setForm({ ...form, priority: event.target.value })}>{['Low', 'Normal', 'High', 'Urgent'].map((priority) => <option key={priority}>{priority}</option>)}</select></div>
          <div className="sm:col-span-2 lg:col-span-3"><label className="field-label" htmlFor="maint-description">Description</label><textarea id="maint-description" rows="2" className="select-field resize-y" placeholder="What needs attention?" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} /></div>
          <label className="flex items-start gap-2 text-xs text-slate-600 sm:col-span-2 lg:col-span-3"><input type="checkbox" checked={form.takeOffline} onChange={(event) => setForm({ ...form, takeOffline: event.target.checked })} className="mt-0.5 accent-emerald-800" />Mark the selected room unavailable while the work is in progress</label>
          <div className="flex gap-2 sm:col-span-2 lg:col-span-3"><Button type="submit">Create request</Button><Button variant="secondary" onClick={() => setCreating(false)}>Cancel</Button></div>
        </div>
      </form>}
      <section className="panel mt-5 overflow-hidden">
        <div className="panel-header"><div><h2 className="text-base font-semibold">Work order board</h2><p className="text-xs text-slate-500">{requests.length} tracked requests</p></div><Icon name="Wrench" className="text-slate-400" /></div>
        <div className="divide-y divide-slate-100">
          {requests.map((request) => {
            const room = roomFor(request.roomId);
            return <article key={request.id} className="flex flex-col gap-4 px-5 py-4 sm:flex-row sm:items-center">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-slate-100 text-slate-600"><Icon name="Wrench" size={17} /></span>
              <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h3 className="text-sm font-semibold text-slate-900">{request.title}</h3><Badge status={request.priority}>{request.priority}</Badge></div><p className="mt-1 text-xs text-slate-500">{room ? `Room ${room.roomNumber} · ${room.roomType}` : 'Property'} · {request.createdAt} · {request.assignee}</p>{request.description && <p className="mt-1 text-xs text-slate-600">{request.description}</p>}</div>
              <div className="flex items-center gap-2"><Badge status={request.status}>{request.status}</Badge>{request.status === 'Open' && <Button size="sm" variant="secondary" onClick={() => statusChange(request, 'In progress')}>Start</Button>}{request.status === 'In progress' && <Button size="sm" onClick={() => statusChange(request, 'Complete')}><Icon name="Check" size={13} /> Resolve</Button>}</div>
            </article>;
          })}
          {!requests.length && <p className="px-5 py-12 text-center text-sm text-slate-500">No work requests. Add one when something needs attention.</p>}
        </div>
      </section>
    </div>
  );
}
