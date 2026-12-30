import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useHotelData } from '../context/HotelDataContext';
import { PageHeader } from '../components/ui/PageHeader';
import { MetricCard } from '../components/ui/MetricCard';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { PhotoImage } from '../components/ui/PhotoImage';
import { Icon } from '../components/ui/Icon';
import { setRoomStatus } from '../lib/localStore';
import { money } from '../lib/formatters';

const ROOM_STYLES = {
  available: 'border-emerald-200 bg-emerald-50/60 text-emerald-900',
  occupied: 'border-sky-200 bg-sky-50 text-sky-900',
  reserved: 'border-violet-200 bg-violet-50 text-violet-900',
  cleaning: 'border-amber-200 bg-amber-50 text-amber-900',
  maintenance: 'border-rose-200 bg-rose-50 text-rose-900',
  out_of_order: 'border-slate-300 bg-slate-100 text-slate-700'
};
const labels = { available: 'Available', occupied: 'Occupied', reserved: 'Reserved', cleaning: 'Cleaning', maintenance: 'Maintenance', out_of_order: 'Out of order' };

export default function Rooms() {
  const { data, updateData } = useHotelData();
  const [floor, setFloor] = useState('All');
  const [status, setStatus] = useState('All');
  const [selectedId, setSelectedId] = useState(null);
  const [error, setError] = useState('');
  const filtered = useMemo(() => data.rooms.filter((room) => (floor === 'All' || room.floor === Number(floor)) && (status === 'All' || room.status === status)), [data.rooms, floor, status]);
  const selected = data.rooms.find((room) => room.id === selectedId);
  const count = (value) => data.rooms.filter((room) => room.status === value).length;
  const setStatusForRoom = (room, nextStatus) => {
    setError('');
    try {
      updateData((current) => setRoomStatus(current, room.id, nextStatus));
    } catch (actionError) {
      setError(actionError.message);
    }
  };

  return (
    <div>
      <PageHeader title="Rooms & suites" subtitle="See room readiness at a glance and keep each floor moving smoothly." actions={<Link className="btn-primary" to="/maintenance"><Icon name="Wrench" size={16} /> Maintenance</Link>} />
      <section className="relative mb-5 h-36 overflow-hidden rounded-2xl bg-emerald-950 sm:h-44">
        <PhotoImage src="https://images.unsplash.com/photo-1500534623283-312aade485b7?auto=format&fit=crop&w=1600&q=90" alt="A mountain view above a quiet alpine valley" className="absolute inset-0 h-full w-full opacity-55" />
        <div className="absolute inset-0 bg-gradient-to-r from-emerald-950/85 via-emerald-950/35 to-transparent" />
        <div className="relative flex h-full max-w-xl flex-col justify-center px-6 text-white sm:px-8">
          <p className="text-[10px] font-bold uppercase tracking-[0.17em] text-emerald-100">Stay ready</p>
          <h2 className="mt-1 font-serif text-2xl font-semibold text-white sm:text-3xl">Every room, in view.</h2>
          <p className="mt-1 text-xs text-white/75">24 thoughtfully appointed rooms across three floors.</p>
        </div>
      </section>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Rooms in inventory" value={data.rooms.length} note="Across all floors" icon="BedDouble" />
        <MetricCard label="Ready to sell" value={count('available')} note="Clean and available" icon="CheckCircle2" />
        <MetricCard label="Occupied" value={count('occupied')} note="Guests currently staying" icon="UsersRound" tone="blue" />
        <MetricCard label="Needs attention" value={count('cleaning') + count('maintenance') + count('out_of_order')} note="Cleaning or maintenance" icon="Wrench" tone="sand" />
      </div>

      {error && <p role="alert" className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800">{error}</p>}

      <section className="panel mt-5 overflow-hidden">
        <div className="panel-header flex-wrap">
          <div><h2 className="text-base font-semibold">Room board</h2><p className="text-xs text-slate-500">Choose a room to inspect or update its status.</p></div>
          <div className="flex items-center gap-2">
            <label htmlFor="floor-filter" className="sr-only">Filter by floor</label>
            <select id="floor-filter" className="select-field w-32 py-2 text-xs" value={floor} onChange={(event) => setFloor(event.target.value)}><option>All</option>{[...new Set(data.rooms.map((room) => room.floor))].sort().map((item) => <option key={item} value={item}>Floor {item}</option>)}</select>
            <label htmlFor="room-status-filter" className="sr-only">Filter by room status</label>
            <select id="room-status-filter" className="select-field w-36 py-2 text-xs" value={status} onChange={(event) => setStatus(event.target.value)}><option>All</option>{Object.entries(labels).map(([key, value]) => <option key={key} value={key}>{value}</option>)}</select>
          </div>
        </div>
        <div className="flex flex-wrap gap-3 border-b border-slate-100 px-5 py-3">
          {Object.entries(labels).filter(([key]) => count(key) > 0).map(([key, label]) => <span key={key} className="flex items-center gap-1.5 text-[10px] text-slate-500"><span className={`h-2.5 w-2.5 rounded-full ${key === 'available' ? 'bg-emerald-500' : key === 'occupied' ? 'bg-sky-500' : key === 'reserved' ? 'bg-violet-500' : key === 'cleaning' ? 'bg-amber-500' : 'bg-rose-500'}`} />{label} {count(key)}</span>)}
        </div>
        <div className="grid gap-5 p-5">
          {[...new Set(filtered.map((room) => room.floor))].sort().map((floorNumber) => (
            <div key={floorNumber}>
              <div className="mb-3 flex items-center justify-between"><h3 className="text-sm font-semibold">Floor {floorNumber}</h3><span className="text-[11px] text-slate-400">{filtered.filter((room) => room.floor === floorNumber).length} rooms</span></div>
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6 xl:grid-cols-8">
                {filtered.filter((room) => room.floor === floorNumber).map((room) => (
                  <button type="button" key={room.id} onClick={() => setSelectedId(room.id)} className={`room-tile ${ROOM_STYLES[room.status] || ROOM_STYLES.available} ${selectedId === room.id ? 'ring-2 ring-emerald-800 ring-offset-2' : ''}`} aria-label={`Room ${room.roomNumber}, ${labels[room.status]}`}>
                    <span className="font-semibold">{room.roomNumber}</span>
                    <span className="text-[9px] opacity-70">{room.roomType.split(' ')[0]}</span>
                  </button>
                ))}
              </div>
            </div>
          ))}
          {!filtered.length && <p className="py-8 text-center text-sm text-slate-500">No rooms match those filters.</p>}
        </div>
      </section>

      {selected && (
        <section className="panel mt-5 overflow-hidden">
          <div className="panel-header">
            <div><p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Room details</p><h2 className="mt-1 text-lg font-semibold">Room {selected.roomNumber} <span className="font-normal text-slate-400">· {selected.roomType}</span></h2></div>
            <div className="flex items-center gap-2"><Badge status={selected.status}>{labels[selected.status]}</Badge><button type="button" className="icon-button" aria-label="Close room details" onClick={() => setSelectedId(null)}><Icon name="X" size={15} /></button></div>
          </div>
          <div className="grid gap-5 p-5 md:grid-cols-[1fr_1.2fr]">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-slate-50 p-4"><p className="text-[10px] uppercase tracking-wider text-slate-400">Floor</p><p className="mt-1 text-sm font-semibold">Floor {selected.floor}</p></div>
              <div className="rounded-xl bg-slate-50 p-4"><p className="text-[10px] uppercase tracking-wider text-slate-400">Nightly rate</p><p className="mt-1 text-sm font-semibold">{money(selected.rate)}</p></div>
              <div className="rounded-xl bg-slate-50 p-4"><p className="text-[10px] uppercase tracking-wider text-slate-400">Housekeeping</p><p className="mt-1 text-sm font-semibold capitalize">{selected.housekeepingStatus.replace('_', ' ')}</p></div>
              <div className="rounded-xl bg-slate-50 p-4"><p className="text-[10px] uppercase tracking-wider text-slate-400">Capacity</p><p className="mt-1 text-sm font-semibold">{selected.capacity} guests</p></div>
            </div>
            <div><label htmlFor="room-status-update" className="field-label">Update room status</label><div className="flex gap-2"><select id="room-status-update" className="select-field" value={selected.status} onChange={(event) => setStatusForRoom(selected, event.target.value)}>{Object.entries(labels).map(([key, value]) => <option key={key} value={key}>{value}</option>)}</select><Link to="/housekeeping" className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"><Icon name="Sparkles" size={14} /> Tasks</Link></div><p className="mt-2 text-[11px] text-slate-500">Room status changes are saved in this browser’s demo data.</p></div>
          </div>
        </section>
      )}
    </div>
  );
}
