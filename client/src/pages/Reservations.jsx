import { useMemo, useState } from 'react';
import { useHotelData } from '../context/HotelDataContext';
import { PageHeader } from '../components/ui/PageHeader';
import { MetricCard } from '../components/ui/MetricCard';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Icon } from '../components/ui/Icon';
import { createReservation, setReservationStatus } from '../lib/localStore';

const dateToday = () => {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};
const formatDate = (value) => value ? new Date(`${value}T12:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—';
const formatMoney = (value) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value || 0);

export default function Reservations() {
  const { data, updateData } = useHotelData();
  const [filter, setFilter] = useState('All');
  const [query, setQuery] = useState('');
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ guestId: '', roomId: '', checkIn: dateToday(), checkOut: '', adults: 1 });
  const nights = form.checkIn && form.checkOut
    ? Math.max(1, Math.round((new Date(`${form.checkOut}T12:00:00`) - new Date(`${form.checkIn}T12:00:00`)) / 86400000))
    : 1;
  const room = data.rooms.find((item) => item.id === form.roomId);
  const matches = useMemo(() => data.reservations.filter((stay) => {
    const guest = data.guests.find((item) => item.id === stay.guestId);
    const matchesStatus = filter === 'All' || (filter === 'Upcoming' ? ['arriving', 'confirmed'].includes(stay.status) : stay.status === filter.toLowerCase().replace(' ', '_'));
    const matchesText = !query || `${stay.confirmation} ${guest?.firstName} ${guest?.lastName} ${room?.roomNumber || ''}`.toLowerCase().includes(query.toLowerCase());
    return matchesStatus && matchesText;
  }), [data.reservations, data.guests, filter, query, room?.roomNumber]);

  const saveReservation = (event) => {
    event.preventDefault();
    setError('');
    try {
      updateData((current) => createReservation(current, {
        ...form,
        adults: Number(form.adults),
        total: (Number(room?.rate) || 0) * nights
      }));
      setCreating(false);
      setForm({ guestId: '', roomId: '', checkIn: dateToday(), checkOut: '', adults: 1 });
    } catch (actionError) {
      setError(actionError.message);
    }
  };

  const changeStatus = (stay, status) => {
    setError('');
    try {
      updateData((current) => setReservationStatus(current, stay.id, status));
    } catch (actionError) {
      setError(actionError.message);
    }
  };

  const filterOptions = ['All', 'Upcoming', 'arriving', 'in_house', 'departing', 'checked_out', 'cancelled'];

  return (
    <div>
      <PageHeader title="Reservations" subtitle="Manage every stay from first confirmation through checkout." actions={<Button onClick={() => setCreating((value) => !value)}><Icon name="Plus" size={16} /> {creating ? 'Close form' : 'New reservation'}</Button>} />
      {error && <p role="alert" className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800">{error}</p>}

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="All stays" value={data.reservations.length} note="Across this sample property" icon="CalendarDays" />
        <MetricCard label="Arriving today" value={data.reservations.filter((stay) => stay.checkIn === dateToday() && ['arriving', 'confirmed'].includes(stay.status)).length} note="Ready for check-in" icon="DoorOpen" tone="blue" />
        <MetricCard label="Currently in house" value={data.reservations.filter((stay) => stay.status === 'in_house').length} note="Active guest stays" icon="UsersRound" />
        <MetricCard label="Upcoming stays" value={data.reservations.filter((stay) => ['arriving', 'confirmed'].includes(stay.status)).length} note="Confirmed reservations" icon="Clock3" tone="sand" />
      </div>

      {creating && (
        <form onSubmit={saveReservation} className="panel mt-5">
          <div className="panel-header"><div><h2 className="text-base font-semibold">Create a reservation</h2><p className="text-xs text-slate-500">Choose the guest, room, and stay dates.</p></div><Icon name="CalendarDays" className="text-emerald-800" /></div>
          <div className="grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-3">
            <div><label htmlFor="reservation-guest" className="field-label">Guest</label><select required id="reservation-guest" className="select-field" value={form.guestId} onChange={(event) => setForm({ ...form, guestId: event.target.value })}><option value="">Select a guest</option>{data.guests.map((guest) => <option key={guest.id} value={guest.id}>{guest.firstName} {guest.lastName}</option>)}</select></div>
            <div><label htmlFor="reservation-room" className="field-label">Room</label><select required id="reservation-room" className="select-field" value={form.roomId} onChange={(event) => setForm({ ...form, roomId: event.target.value })}><option value="">Select a room</option>{data.rooms.filter((item) => !['maintenance', 'out_of_order'].includes(item.status)).map((item) => <option key={item.id} value={item.id}>Room {item.roomNumber} · {item.roomType} · {formatMoney(item.rate)}/night</option>)}</select></div>
            <div><label htmlFor="reservation-adults" className="field-label">Guests</label><select id="reservation-adults" className="select-field" value={form.adults} onChange={(event) => setForm({ ...form, adults: event.target.value })}>{[1, 2, 3, 4, 5, 6].map((count) => <option key={count} value={count}>{count} adult{count > 1 ? 's' : ''}</option>)}</select></div>
            <div><label className="field-label" htmlFor="reservation-checkin">Check-in</label><input id="reservation-checkin" className="select-field" type="date" min={dateToday()} required value={form.checkIn} onChange={(event) => setForm({ ...form, checkIn: event.target.value })} /></div>
            <div><label className="field-label" htmlFor="reservation-checkout">Check-out</label><input id="reservation-checkout" className="select-field" type="date" min={form.checkIn || dateToday()} required value={form.checkOut} onChange={(event) => setForm({ ...form, checkOut: event.target.value })} /></div>
            <div className="flex items-center justify-between rounded-xl bg-slate-50 p-3"><span className="text-xs text-slate-500">{nights} night{nights === 1 ? '' : 's'} · {room ? formatMoney(room.rate) : 'Select room'}/night</span><strong className="text-sm text-slate-900">{room ? formatMoney(room.rate * nights) : '—'}</strong></div>
            <div className="flex gap-2 sm:col-span-2 lg:col-span-3"><Button type="submit" disabled={!form.guestId || !form.roomId}>Save reservation</Button><Button variant="secondary" onClick={() => setCreating(false)}>Cancel</Button></div>
          </div>
        </form>
      )}

      <section className="panel mt-5 overflow-hidden">
        <div className="panel-header flex-wrap">
          <div><h2 className="text-base font-semibold">Stay book</h2><p className="mt-0.5 text-xs text-slate-500">{matches.length} reservation{matches.length === 1 ? '' : 's'}</p></div>
          <div className="relative w-full sm:w-64"><Icon name="Search" size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><input className="select-field py-2 pl-9 text-xs" placeholder="Search guest or confirmation…" value={query} onChange={(event) => setQuery(event.target.value)} /></div>
        </div>
        <div className="scrollbar-thin overflow-x-auto">
          <div className="flex min-w-max gap-1 border-b border-slate-100 px-5 pt-3">
            {filterOptions.map((option) => <button key={option} type="button" onClick={() => setFilter(option)} className={`rounded-t-lg px-3 py-2 text-[11px] font-semibold capitalize ${filter === option ? 'border-b-2 border-emerald-800 text-emerald-900' : 'text-slate-500 hover:bg-slate-50'}`}>{option.replace('_', ' ')}</button>)}
          </div>
          <table className="data-table min-w-[790px]">
            <thead><tr><th>Guest & confirmation</th><th>Room</th><th>Stay dates</th><th>Guests</th><th>Total</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>{matches.map((stay) => {
              const guest = data.guests.find((item) => item.id === stay.guestId);
              const assignedRoom = data.rooms.find((item) => item.id === stay.roomId);
              const canCancel = ['arriving', 'confirmed'].includes(stay.status);
              return <tr key={stay.id}>
                <td><p className="font-semibold text-slate-800">{guest?.firstName} {guest?.lastName}</p><p className="mt-0.5 text-[10px] font-medium tracking-wide text-slate-400">{stay.confirmation} · {stay.source}</p></td>
                <td><span className="font-semibold">{assignedRoom?.roomNumber || '—'}</span><span className="ml-1 text-[10px] text-slate-400">{assignedRoom?.roomType}</span></td>
                <td className="whitespace-nowrap text-xs">{formatDate(stay.checkIn)} <span className="text-slate-400">to</span> {formatDate(stay.checkOut)}</td>
                <td>{stay.adults || 1}</td><td className="font-semibold">{formatMoney(stay.total)}</td><td><Badge status={stay.status}>{stay.status.replace('_', ' ')}</Badge></td>
                <td><div className="flex items-center gap-1">
                  {['arriving', 'confirmed'].includes(stay.status) && <Button size="sm" onClick={() => changeStatus(stay, 'in_house')}>Check in</Button>}
                  {stay.status === 'in_house' && <Button size="sm" variant="secondary" onClick={() => changeStatus(stay, 'checked_out')}>Check out</Button>}
                  {canCancel && <button type="button" title="Cancel reservation" className="icon-button h-8 w-8 border-transparent text-slate-400 hover:border-rose-100 hover:bg-rose-50 hover:text-rose-700" onClick={() => changeStatus(stay, 'cancelled')}><Icon name="X" size={14} /></button>}
                </div></td>
              </tr>;
            })}</tbody>
          </table>
          {!matches.length && <div className="px-5 py-12 text-center"><Icon name="CalendarDays" size={24} className="mx-auto text-slate-300" /><p className="mt-3 text-sm font-semibold text-slate-700">No stays match these filters</p><p className="mt-1 text-xs text-slate-500">Try another status or search term.</p></div>}
        </div>
      </section>
    </div>
  );
}
