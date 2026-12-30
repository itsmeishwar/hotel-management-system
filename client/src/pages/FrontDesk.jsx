import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useHotelData } from '../context/HotelDataContext';
import { PageHeader } from '../components/ui/PageHeader';
import { MetricCard } from '../components/ui/MetricCard';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Icon } from '../components/ui/Icon';
import { addGuest, createReservation, setReservationStatus } from '../lib/localStore';
import { money } from '../lib/formatters';

const today = () => {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};
const name = (guest) => `${guest?.firstName || ''} ${guest?.lastName || ''}`.trim() || 'Guest';

export default function FrontDesk() {
  const { data, updateData } = useHotelData();
  const [query, setQuery] = useState('');
  const [showWalkIn, setShowWalkIn] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', phone: '', roomId: '', checkOut: '', adults: 1 });

  const arrivals = data.reservations.filter((stay) => stay.checkIn === today() && ['arriving', 'confirmed'].includes(stay.status));
  const departures = data.reservations.filter((stay) => ['departing', 'in_house'].includes(stay.status) && stay.checkOut <= today());
  const searchResults = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return [];
    return data.guests.filter((guest) => `${guest.firstName} ${guest.lastName} ${guest.email} ${guest.phone}`.toLowerCase().includes(term)).slice(0, 6);
  }, [data.guests, query]);
  const guestById = (id) => data.guests.find((guest) => guest.id === id);
  const roomById = (id) => data.rooms.find((room) => room.id === id);

  const updateStay = (stay, status) => {
    setError('');
    try {
      updateData((current) => setReservationStatus(current, stay.id, status));
    } catch (actionError) {
      setError(actionError.message);
    }
  };

  const createWalkIn = (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      const next = addGuest(data, {
        firstName: form.firstName,
        lastName: form.lastName,
        email: form.email,
        phone: form.phone,
        type: 'New'
      });
      const guest = next.guests[0];
      const withStay = createReservation(next, {
        guestId: guest.id,
        roomId: form.roomId,
        checkIn: today(),
        checkOut: form.checkOut,
        adults: form.adults,
        source: 'Walk-in'
      });
      updateData(withStay);
      setShowWalkIn(false);
      setForm({ firstName: '', lastName: '', email: '', phone: '', roomId: '', checkOut: '', adults: 1 });
    } catch (actionError) {
      setError(actionError.message);
    } finally {
      setSaving(false);
    }
  };

  const renderStay = (stay, arrival) => {
    const guest = guestById(stay.guestId);
    const room = roomById(stay.roomId);
    return (
      <tr key={stay.id}>
        <td><p className="font-semibold text-slate-800">{name(guest)}</p><p className="mt-0.5 text-[11px] text-slate-500">{stay.confirmation}</p></td>
        <td><span className="font-semibold">{room?.roomNumber || '—'}</span><span className="ml-1.5 text-xs text-slate-400">{room?.roomType}</span></td>
        <td className="text-xs text-slate-500">{arrival ? 'Arrival' : 'Departure'} · {arrival ? stay.checkIn : stay.checkOut}</td>
        <td><Badge status={stay.status}>{stay.status.replace('_', ' ')}</Badge></td>
        <td className="text-right">
          {arrival && <Button size="sm" onClick={() => updateStay(stay, 'in_house')}><Icon name="DoorOpen" size={14} /> Check in</Button>}
          {!arrival && <Button size="sm" variant="secondary" onClick={() => updateStay(stay, 'checked_out')}>Check out</Button>}
        </td>
      </tr>
    );
  };

  return (
    <div>
      <PageHeader
        title="Front desk"
        subtitle="A clear view of today’s arrivals, departures, and guest requests."
        actions={<Button onClick={() => setShowWalkIn((open) => !open)}><Icon name="Plus" size={16} /> {showWalkIn ? 'Close walk-in' : 'Walk-in guest'}</Button>}
      />
      {error && <p role="alert" className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800">{error}</p>}

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Arrivals today" value={arrivals.length} note="Guests expected today" icon="DoorOpen" tone="blue" />
        <MetricCard label="Departures due" value={departures.length} note="Ready for checkout" icon="ArrowDownRight" tone="sand" />
        <MetricCard label="Guests in house" value={data.reservations.filter((stay) => stay.status === 'in_house').length} note={`${data.rooms.filter((room) => room.status === 'available').length} rooms ready`} icon="UsersRound" />
        <MetricCard label="Requests to follow up" value={data.roomTasks.filter((task) => task.priority === 'Urgent' && task.status !== 'Complete').length} note="Housekeeping & guest services" icon="MessageSquareText" tone="rose" />
      </div>

      {showWalkIn && (
        <form onSubmit={createWalkIn} className="panel mt-5">
          <div className="panel-header"><div><h2 className="text-base font-semibold">Register a walk-in stay</h2><p className="text-xs text-slate-500">Creates a local guest profile and confirmed reservation.</p></div><Icon name="UserRound" className="text-emerald-800" /></div>
          <div className="grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-3">
            <Input label="First name" value={form.firstName} onChange={(event) => setForm({ ...form, firstName: event.target.value })} required />
            <Input label="Last name" value={form.lastName} onChange={(event) => setForm({ ...form, lastName: event.target.value })} required />
            <Input label="Email (optional)" type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
            <Input label="Phone (optional)" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} />
            <div><label className="field-label" htmlFor="walkin-room">Available room</label><select className="select-field" id="walkin-room" value={form.roomId} onChange={(event) => setForm({ ...form, roomId: event.target.value })} required><option value="">Select a room</option>{data.rooms.filter((room) => room.status === 'available').map((room) => <option key={room.id} value={room.id}>{room.roomNumber} · {room.roomType} · {money(room.rate)}/night</option>)}</select></div>
            <Input label="Check-out date" type="date" min={today()} value={form.checkOut} onChange={(event) => setForm({ ...form, checkOut: event.target.value })} required />
            <div className="sm:col-span-2 lg:col-span-3"><Button type="submit" disabled={saving || !form.roomId}>{saving ? 'Saving stay…' : 'Create walk-in reservation'}</Button></div>
          </div>
        </form>
      )}

      <div className="mt-5 grid gap-5 xl:grid-cols-[1.4fr_.8fr]">
        <div className="space-y-5">
          <section className="panel overflow-hidden">
            <div className="panel-header"><div className="flex items-center gap-3"><span className="metric-icon bg-sky-50 text-sky-800"><Icon name="ArrowDownRight" /></span><div><h2 className="text-base font-semibold">Today’s arrivals</h2><p className="text-xs text-slate-500">{arrivals.length} guest{arrivals.length === 1 ? '' : 's'} expected</p></div></div><Link to="/reservations" className="text-xs font-semibold text-emerald-800">All stays →</Link></div>
            <div className="overflow-x-auto"><table className="data-table"><thead><tr><th>Guest</th><th>Room</th><th>Schedule</th><th>Status</th><th /></tr></thead><tbody>{arrivals.map((stay) => renderStay(stay, true))}</tbody></table>
              {!arrivals.length && <div className="px-5 py-10 text-center"><p className="text-sm font-medium text-slate-700">No arrivals for today</p><p className="mt-1 text-xs text-slate-500">New bookings and walk-ins will appear here.</p></div>}
            </div>
          </section>
          <section className="panel overflow-hidden">
            <div className="panel-header"><div className="flex items-center gap-3"><span className="metric-icon bg-amber-50 text-amber-800"><Icon name="LogOut" /></span><div><h2 className="text-base font-semibold">Departures & checkout</h2><p className="text-xs text-slate-500">{departures.length} room{departures.length === 1 ? '' : 's'} due to turn</p></div></div><Link to="/housekeeping" className="text-xs font-semibold text-emerald-800">Room readiness →</Link></div>
            <div className="overflow-x-auto"><table className="data-table"><thead><tr><th>Guest</th><th>Room</th><th>Schedule</th><th>Status</th><th /></tr></thead><tbody>{departures.map((stay) => renderStay(stay, false))}</tbody></table>
              {!departures.length && <div className="px-5 py-10 text-center"><p className="text-sm font-medium text-slate-700">No departures due</p><p className="mt-1 text-xs text-slate-500">Today’s checkouts will appear here.</p></div>}
            </div>
          </section>
        </div>

        <aside className="space-y-5">
          <section className="panel">
            <div className="panel-header"><div><h2 className="text-base font-semibold">Guest lookup</h2><p className="text-xs text-slate-500">Find a guest by name or contact</p></div><Icon name="Search" className="text-slate-400" /></div>
            <div className="p-5">
              <Input aria-label="Search guest profiles" placeholder="Name, email, or phone…" value={query} onChange={(event) => setQuery(event.target.value)} />
              {query && <div className="mt-3 divide-y divide-slate-100">{searchResults.map((guest) => <Link key={guest.id} to="/guests" className="flex items-center gap-3 py-3"><span className="avatar">{guest.firstName[0]}{guest.lastName[0]}</span><span className="min-w-0 flex-1"><span className="block text-xs font-semibold text-slate-800">{name(guest)}</span><span className="block truncate text-[11px] text-slate-500">{guest.phone} · {guest.email}</span></span><Icon name="ChevronRight" size={15} className="text-slate-400" /></Link>)}
                {!searchResults.length && <p className="py-3 text-xs text-slate-500">No matching guest profiles.</p>}
              </div>}
              {!query && <p className="mt-3 text-xs leading-5 text-slate-500">Search across {data.guests.length} saved profiles, or <Link to="/guests" className="font-semibold text-emerald-800">open the guest book</Link>.</p>}
            </div>
          </section>
          <section className="rounded-2xl bg-emerald-950 p-5 text-white">
            <div className="flex items-center gap-2 text-emerald-200"><Icon name="Sparkles" size={16} /><span className="text-xs font-semibold">Room readiness</span></div>
            <p className="mt-3 font-serif text-3xl">{data.rooms.filter((room) => room.status === 'available').length} <span className="font-sans text-sm font-normal text-white/65">ready to welcome</span></p>
            <p className="mt-1 text-xs text-white/60">{data.roomTasks.filter((task) => task.status !== 'Complete').length} service tasks remain in the queue.</p>
            <Link to="/rooms" className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-white hover:text-emerald-200">View floor plan <Icon name="ArrowRight" size={14} /></Link>
          </section>
        </aside>
      </div>
    </div>
  );
}
