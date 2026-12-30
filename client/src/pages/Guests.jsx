import { useMemo, useState } from 'react';
import { useHotelData } from '../context/HotelDataContext';
import { PageHeader } from '../components/ui/PageHeader';
import { MetricCard } from '../components/ui/MetricCard';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Icon } from '../components/ui/Icon';
import { addGuest, updateGuest } from '../lib/localStore';

const currency = (amount) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(amount || 0);
const emptyForm = { firstName: '', lastName: '', email: '', phone: '', company: '', type: 'New' };

export default function Guests() {
  const { data, updateData } = useHotelData();
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');

  const filtered = useMemo(() => data.guests.filter((guest) => {
    const matchesSearch = !search || `${guest.firstName} ${guest.lastName} ${guest.email} ${guest.phone} ${guest.company}`.toLowerCase().includes(search.toLowerCase());
    return matchesSearch && (typeFilter === 'All' || guest.type === typeFilter);
  }), [data.guests, search, typeFilter]);
  const returning = data.guests.filter((guest) => guest.stays > 1).length;
  const lifetimeValue = data.guests.reduce((sum, guest) => sum + Number(guest.spent || 0), 0);

  const openNew = () => { setEditing(null); setForm(emptyForm); setError(''); setShowForm(true); };
  const openEdit = (guest) => { setEditing(guest.id); setForm({ firstName: guest.firstName, lastName: guest.lastName, email: guest.email || '', phone: guest.phone || '', company: guest.company || '', type: guest.type || 'New' }); setError(''); setShowForm(true); };
  const save = (event) => {
    event.preventDefault();
    setError('');
    try {
      if (editing) updateData((current) => updateGuest(current, editing, form));
      else updateData((current) => addGuest(current, form));
      setShowForm(false);
    } catch (saveError) {
      setError(saveError.message);
    }
  };

  return (
    <div>
      <PageHeader title="Guest book" subtitle="Know your guests, welcome them personally, and keep every preference close." actions={<Button onClick={openNew}><Icon name="Plus" size={16} /> Add guest</Button>} />
      <div className="grid gap-3 sm:grid-cols-3">
        <MetricCard label="Guest profiles" value={data.guests.length} note="Saved in this local demo" icon="UsersRound" />
        <MetricCard label="Returning guests" value={returning} note="More than one recorded stay" icon="Sparkles" tone="sand" />
        <MetricCard label="Guest lifetime value" value={currency(lifetimeValue)} note="Based on sample stay history" icon="CircleDollarSign" tone="blue" />
      </div>

      {showForm && (
        <form onSubmit={save} className="panel mt-5">
          <div className="panel-header"><div><h2 className="text-base font-semibold">{editing ? 'Edit guest profile' : 'New guest profile'}</h2><p className="text-xs text-slate-500">Contact details and relationship type</p></div><button type="button" className="icon-button" aria-label="Close form" onClick={() => setShowForm(false)}><Icon name="X" size={15} /></button></div>
          <div className="grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-3">
            <Input label="First name" required value={form.firstName} onChange={(event) => setForm({ ...form, firstName: event.target.value })} />
            <Input label="Last name" required value={form.lastName} onChange={(event) => setForm({ ...form, lastName: event.target.value })} />
            <Input label="Email" type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
            <Input label="Phone" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} />
            <Input label="Company" value={form.company} onChange={(event) => setForm({ ...form, company: event.target.value })} />
            <div><label htmlFor="guest-type" className="field-label">Relationship</label><select id="guest-type" className="select-field" value={form.type} onChange={(event) => setForm({ ...form, type: event.target.value })}>{['New', 'Returning', 'VIP', 'Corporate'].map((type) => <option key={type}>{type}</option>)}</select></div>
            {error && <p role="alert" className="text-xs text-rose-700 sm:col-span-2 lg:col-span-3">{error}</p>}
            <div className="flex gap-2 sm:col-span-2 lg:col-span-3"><Button type="submit">{editing ? 'Save changes' : 'Create guest'}</Button><Button variant="secondary" onClick={() => setShowForm(false)}>Cancel</Button></div>
          </div>
        </form>
      )}

      <section className="panel mt-5 overflow-hidden">
        <div className="panel-header flex-wrap">
          <div><h2 className="text-base font-semibold">Guest directory</h2><p className="mt-0.5 text-xs text-slate-500">{filtered.length} of {data.guests.length} profiles</p></div>
          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
            <div className="relative sm:w-64"><Icon name="Search" size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><input className="select-field py-2 pl-9 text-xs" placeholder="Name, company, phone…" value={search} onChange={(event) => setSearch(event.target.value)} /></div>
            <select className="select-field py-2 text-xs sm:w-36" value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)}><option>All</option>{['New', 'Returning', 'VIP', 'Corporate'].map((type) => <option key={type}>{type}</option>)}</select>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="data-table min-w-[720px]">
            <thead><tr><th>Guest</th><th>Contact</th><th>Relationship</th><th>Stays</th><th>Lifetime value</th><th>Last updated</th><th /></tr></thead>
            <tbody>{filtered.map((guest) => (
              <tr key={guest.id}>
                <td><div className="flex items-center gap-3"><span className="avatar">{guest.firstName[0]}{guest.lastName[0]}</span><span><span className="block font-semibold text-slate-800">{guest.firstName} {guest.lastName}</span><span className="mt-0.5 block text-[10px] text-slate-400">{guest.company || 'Independent'}</span></span></div></td>
                <td><span className="block text-xs">{guest.email || '—'}</span><span className="mt-0.5 block text-[10px] text-slate-500">{guest.phone || '—'}</span></td>
                <td><Badge status={guest.type}>{guest.type}</Badge></td>
                <td>{guest.stays || 0}</td><td className="font-semibold">{currency(guest.spent)}</td><td className="text-xs text-slate-500">{guest.joined || '—'}</td>
                <td><button type="button" className="icon-button h-8 w-8 border-transparent" aria-label={`Edit ${guest.firstName} ${guest.lastName}`} onClick={() => openEdit(guest)}><Icon name="MoreHorizontal" size={16} /></button></td>
              </tr>
            ))}</tbody>
          </table>
          {!filtered.length && <div className="px-5 py-12 text-center"><Icon name="UsersRound" size={25} className="mx-auto text-slate-300" /><p className="mt-3 text-sm font-semibold">No guest profiles found</p><p className="mt-1 text-xs text-slate-500">Adjust your search or add a new guest.</p></div>}
        </div>
      </section>
    </div>
  );
}
