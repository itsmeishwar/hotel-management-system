import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useHotelData } from '../context/HotelDataContext';
import { PageHeader } from '../components/ui/PageHeader';
import { MetricCard } from '../components/ui/MetricCard';
import { Badge } from '../components/ui/Badge';
import { PhotoImage } from '../components/ui/PhotoImage';
import { Icon } from '../components/ui/Icon';

const money = (value) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value || 0);
const localDate = () => {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};

export default function Overview() {
  const { user, canAccess } = useAuth();
  const { data } = useHotelData();
  const stats = useMemo(() => {
    const occupied = data.rooms.filter((room) => room.status === 'occupied').length;
    const available = data.rooms.filter((room) => room.status === 'available').length;
    const outstanding = data.invoices.reduce((sum, invoice) => sum + Math.max(0, invoice.total - invoice.paid), 0);
    const openOrders = data.orders.filter((order) => !['Paid', 'Served'].includes(order.status)).length;
    return {
      occupancy: data.rooms.length ? Math.round((occupied / data.rooms.length) * 100) : 0,
      occupied,
      available,
      outstanding,
      openTasks: data.roomTasks.filter((task) => task.status !== 'Complete').length,
      arrivals: data.reservations.filter((stay) => stay.checkIn === localDate() && ['arriving', 'confirmed'].includes(stay.status)).length,
      openOrders
    };
  }, [data]);
  const today = new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date());
  const guestById = (id) => data.guests.find((guest) => guest.id === id);
  const roomById = (id) => data.rooms.find((room) => room.id === id);

  return (
    <div>
      <PageHeader title={`Good morning, ${user.firstName}`} subtitle={`${today} · ${data.property.name}`} />
      <section className="relative mb-6 overflow-hidden rounded-2xl bg-emerald-950">
        <PhotoImage
          src="https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1600&q=85"
          alt="Quiet, sunlit hotel guest room"
          credit
          className="absolute inset-0 h-full w-full opacity-55"
        />
        <div className="relative max-w-2xl px-6 py-8 sm:px-9 sm:py-10">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-emerald-100">Today at Grandview</p>
          <h2 className="mt-3 max-w-lg font-serif text-3xl font-medium leading-tight text-white sm:text-4xl">Make room for a remarkable stay.</h2>
          <p className="mt-3 max-w-lg text-sm leading-6 text-white/80">Your team has {stats.arrivals} arrival{stats.arrivals === 1 ? '' : 's'} expected today, {stats.openTasks} rooms in the service queue, and {stats.openOrders} dining tickets in progress.</p>
          <div className="mt-6 flex flex-wrap gap-2">
            {canAccess('frontdesk') && <Link className="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2.5 text-xs font-semibold text-emerald-950 hover:bg-emerald-50" to="/front-desk">Open front desk <Icon name="ArrowRight" size={14} /></Link>}
            {canAccess('dining') && <Link className="inline-flex items-center gap-2 rounded-lg border border-white/30 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/20" to="/dining">Dining service</Link>}
          </div>
        </div>
      </section>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Occupancy" value={`${stats.occupancy}%`} note={`${stats.occupied} of ${data.rooms.length} rooms occupied`} icon="BedDouble" trend="On track" />
        <MetricCard label="Arrivals today" value={stats.arrivals} note={`${stats.available} rooms currently available`} icon="DoorOpen" tone="blue" />
        <MetricCard label="Open service tasks" value={stats.openTasks} note="Across all active floors" icon="Sparkles" tone="sand" />
        <MetricCard label="Outstanding folios" value={money(stats.outstanding)} note={`${data.invoices.filter((invoice) => invoice.status !== 'Paid').length} invoices to review`} icon="WalletCards" tone="rose" />
      </div>

      <div className="mt-6 grid gap-5 xl:grid-cols-[1.35fr_.85fr]">
        <section className="panel overflow-hidden">
          <div className="panel-header">
            <div><h2 className="text-base font-semibold">Today’s guest movement</h2><p className="mt-0.5 text-xs text-slate-500">Arrivals, in-house, and departures</p></div>
            {canAccess('reservations') && <Link to="/reservations" className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800 hover:text-emerald-950">View reservations <Icon name="ArrowRight" size={14} /></Link>}
          </div>
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead><tr><th>Guest</th><th>Room</th><th>Stay</th><th>Status</th></tr></thead>
              <tbody>
                {data.reservations.slice(0, 5).map((stay) => {
                  const guest = guestById(stay.guestId);
                  const room = roomById(stay.roomId);
                  return <tr key={stay.id}>
                    <td><span className="font-semibold text-slate-800">{guest?.firstName} {guest?.lastName}</span><span className="mt-0.5 block text-[11px] text-slate-500">{stay.confirmation}</span></td>
                    <td>{room?.roomNumber || '—'} <span className="text-xs text-slate-400">· {room?.roomType}</span></td>
                    <td className="whitespace-nowrap text-xs">{stay.checkIn} – {stay.checkOut}</td>
                    <td><Badge status={stay.status}>{stay.status.replace('_', ' ')}</Badge></td>
                  </tr>;
                })}
              </tbody>
            </table>
          </div>
        </section>

        <section className="panel">
          <div className="panel-header"><div><h2 className="text-base font-semibold">Shift activity</h2><p className="mt-0.5 text-xs text-slate-500">The latest across your property</p></div><button type="button" className="icon-button" aria-label="More activity"><Icon name="MoreHorizontal" size={16} /></button></div>
          <div className="divide-y divide-slate-100 px-5">
            {data.activity.map((item, index) => (
              <div key={item.id} className="flex gap-3 py-4">
                <span className={`mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full ${index === 0 ? 'bg-sky-50 text-sky-700' : index === 1 ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                  <Icon name={index === 0 ? 'CalendarDays' : index === 1 ? 'Sparkles' : 'CreditCard'} size={15} />
                </span>
                <div className="min-w-0 flex-1"><p className="text-xs font-semibold text-slate-800">{item.label}</p><p className="mt-1 text-[11px] text-slate-500">{item.detail}</p></div>
                <span className="text-[10px] text-slate-400">{item.category}</span>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="mt-6 grid gap-4 md:grid-cols-3">
        {[
          { title: 'Rooms & readiness', label: `${stats.available} available`, image: 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=900&q=80', to: '/rooms', module: 'rooms', icon: 'BedDouble' },
          { title: 'A table worth sharing', label: `${data.tables.filter((table) => table.status === 'Available').length} tables ready`, image: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=900&q=80', to: '/dining', module: 'dining', icon: 'UtensilsCrossed' },
          { title: 'Guest relationships', label: `${data.guests.length} guest profiles`, image: 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=900&q=80', to: '/guests', module: 'guests', icon: 'UsersRound' }
        ].filter((card) => canAccess(card.module)).map((card) => (
          <Link to={card.to} key={card.title} className="group panel overflow-hidden transition-all hover:-translate-y-0.5 hover:shadow-md">
            <PhotoImage src={card.image} alt={card.title} credit className="h-28 w-full" />
            <div className="flex items-center justify-between p-4">
              <div><p className="text-sm font-semibold text-slate-800">{card.title}</p><p className="mt-1 text-xs text-slate-500">{card.label}</p></div>
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-emerald-50 text-emerald-800"><Icon name={card.icon} size={17} /></span>
            </div>
          </Link>
        ))}
      </section>
    </div>
  );
}
