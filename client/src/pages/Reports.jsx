import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useHotelData } from '../context/HotelDataContext';
import { PageHeader } from '../components/ui/PageHeader';
import { MetricCard } from '../components/ui/MetricCard';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Icon } from '../components/ui/Icon';

const money = (amount) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(amount || 0);
const makeDate = (offset) => {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};

function BarRow({ label, value, max, caption, color = 'bg-emerald-700' }) {
  return <div className="grid grid-cols-[90px_1fr_76px] items-center gap-3"><span className="truncate text-[10px] text-slate-500">{label}</span><div className="h-2 overflow-hidden rounded-full bg-slate-100"><div className={`h-full rounded-full ${color}`} style={{ width: `${max ? Math.max(3, (value / max) * 100) : 0}%` }} /></div><span className="text-right text-[10px] font-semibold text-slate-700">{caption}</span></div>;
}

export default function Reports() {
  const { canAccess } = useAuth();
  const { data } = useHotelData();
  const [range, setRange] = useState('7');
  const occupancy = data.rooms.length ? Math.round((data.rooms.filter((room) => room.status === 'occupied').length / data.rooms.length) * 100) : 0;
  const collected = data.invoices.reduce((sum, invoice) => sum + invoice.paid, 0);
  const outstanding = data.invoices.reduce((sum, invoice) => sum + Math.max(0, invoice.total - invoice.paid), 0);
  const days = Number(range);
  const daily = useMemo(() => Array.from({ length: days }, (_, index) => {
    const offset = index - (days - 1);
    const date = makeDate(offset);
    const stays = data.reservations.filter((stay) => stay.checkIn <= date && stay.checkOut > date && stay.status !== 'cancelled');
    const invoices = data.invoices.filter((invoice) => invoice.issueDate === date);
    return {
      date,
      label: new Intl.DateTimeFormat('en-US', { weekday: 'short' }).format(new Date(`${date}T12:00:00`)),
      rooms: stays.length,
      revenue: invoices.reduce((sum, invoice) => sum + invoice.paid, 0)
    };
  }), [data.reservations, data.invoices, days]);
  const maxRevenue = Math.max(...daily.map((item) => item.revenue), 1);
  const maxRooms = Math.max(...daily.map((item) => item.rooms), 1);
  const reportCards = [
    { title: 'Occupancy', value: `${occupancy}%`, note: `${data.rooms.filter((room) => room.status === 'occupied').length} occupied rooms`, icon: 'BedDouble', color: 'bg-emerald-700', href: '/rooms', module: 'rooms' },
    { title: 'Revenue collected', value: money(collected), note: 'Recorded demo payments', icon: 'CircleDollarSign', color: 'bg-sky-600', href: '/finance', module: 'finance' },
    { title: 'Outstanding', value: money(outstanding), note: 'Open guest folios', icon: 'WalletCards', color: 'bg-amber-600', href: '/finance', module: 'finance' },
    { title: 'Dining orders', value: data.orders.length, note: 'Sample service tickets', icon: 'UtensilsCrossed', color: 'bg-violet-600', href: '/dining', module: 'dining' }
  ].filter((card) => canAccess(card.module));

  const exportCsv = () => {
    const rows = [
      ['Date', 'Occupancy rooms', 'Payments collected'],
      ...daily.map((item) => [item.date, item.rooms, item.revenue.toFixed(2)])
    ];
    const csv = rows.map((row) => row.map((field) => `"${String(field).replace(/"/g, '""')}"`).join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'grandview-demo-report.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <PageHeader title="Reports & insights" subtitle="A practical read on room performance, guest activity, service, and cash flow." actions={<Button variant="secondary" onClick={exportCsv}><Icon name="Download" size={15} /> Export CSV</Button>} />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Occupancy today" value={`${occupancy}%`} note={`${data.rooms.length} rooms in inventory`} icon="BedDouble" />
        <MetricCard label="Revenue collected" value={money(collected)} note="Based on saved demo payments" icon="CircleDollarSign" tone="blue" />
        <MetricCard label="Guest relationships" value={data.guests.length} note={`${data.guests.filter((guest) => guest.stays > 1).length} returning guests`} icon="UsersRound" tone="sand" />
        <MetricCard label="Service completion" value={`${data.roomTasks.length ? Math.round((data.roomTasks.filter((task) => task.status === 'Complete').length / data.roomTasks.length) * 100) : 0}%`} note={`${data.roomTasks.length} housekeeping tasks`} icon="CheckCircle2" />
      </div>
      <div className="mt-5 grid gap-5 xl:grid-cols-2">
        <section className="panel">
          <div className="panel-header"><div><h2 className="text-base font-semibold">Room occupancy</h2><p className="text-xs text-slate-500">Active stays for each selected day</p></div><select aria-label="Report period" className="select-field w-32 py-2 text-xs" value={range} onChange={(event) => setRange(event.target.value)}><option value="7">Last 7 days</option><option value="14">Last 14 days</option><option value="30">Last 30 days</option></select></div>
          <div className="space-y-4 p-5">{daily.map((item) => <BarRow key={item.date} label={`${item.label} ${item.date.slice(8)}`} value={item.rooms} max={maxRooms} caption={`${item.rooms} stays`} />)}</div>
          <div className="subtle-divider flex items-center justify-between px-5 py-3"><span className="text-[10px] text-slate-500">Current room occupancy</span><strong className="text-xs text-emerald-900">{occupancy}%</strong></div>
        </section>
        <section className="panel">
          <div className="panel-header"><div><h2 className="text-base font-semibold">Collected revenue</h2><p className="text-xs text-slate-500">Payments by folio issue date</p></div><Icon name="TrendingUp" className="text-slate-400" /></div>
          <div className="space-y-4 p-5">{daily.map((item) => <BarRow key={item.date} label={`${item.label} ${item.date.slice(8)}`} value={item.revenue} max={maxRevenue} caption={money(item.revenue)} color="bg-sky-600" />)}</div>
          <div className="subtle-divider flex items-center justify-between px-5 py-3"><span className="text-[10px] text-slate-500">Total collected in demo</span><strong className="text-xs text-sky-800">{money(collected)}</strong></div>
        </section>
      </div>
      <section className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {reportCards.map((card) => <Link key={card.title} to={card.href} className="panel flex items-center gap-3 p-4 transition-shadow hover:shadow-md"><span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl text-white ${card.color}`}><Icon name={card.icon} size={18} /></span><span className="min-w-0 flex-1"><span className="block text-[10px] text-slate-500">{card.title}</span><span className="mt-0.5 block truncate text-base font-semibold text-slate-900">{card.value}</span><span className="block truncate text-[10px] text-slate-400">{card.note}</span></span><Icon name="ArrowRight" size={15} className="text-slate-400" /></Link>)}
      </section>
      <section className="panel mt-5 overflow-hidden">
        <div className="panel-header"><div><h2 className="text-base font-semibold">Recent stay activity</h2><p className="text-xs text-slate-500">Current and upcoming guest movements</p></div></div>
        <div className="overflow-x-auto"><table className="data-table min-w-[620px]"><thead><tr><th>Guest</th><th>Confirmation</th><th>Dates</th><th>Room</th><th>Status</th></tr></thead><tbody>{data.reservations.slice(0, 6).map((stay) => {
          const guest = data.guests.find((person) => person.id === stay.guestId);
          const room = data.rooms.find((item) => item.id === stay.roomId);
          return <tr key={stay.id}><td className="font-semibold">{guest?.firstName} {guest?.lastName}</td><td className="font-mono text-xs">{stay.confirmation}</td><td className="text-xs">{stay.checkIn} – {stay.checkOut}</td><td>{room?.roomNumber}</td><td><Badge status={stay.status}>{stay.status.replace('_', ' ')}</Badge></td></tr>;
        })}</tbody></table></div>
      </section>
      <p className="mt-4 text-[10px] text-slate-400">Reports use sample data stored in this browser; figures are illustrative and are not an accounting record.</p>
    </div>
  );
}
