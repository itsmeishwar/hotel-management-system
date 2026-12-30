import { useState } from 'react';
import { useHotelData } from '../context/HotelDataContext';
import { PageHeader } from '../components/ui/PageHeader';
import { MetricCard } from '../components/ui/MetricCard';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Icon } from '../components/ui/Icon';
import { ROLE_ACCESS, ROLE_LABELS } from '../data/demoHotel';
import { updateStaff } from '../lib/localStore';

const emptyStaff = { firstName: '', lastName: '', email: '', role: 'front_desk', department: 'Front office' };

export default function Team() {
  const { data, updateData } = useHotelData();
  const [property, setProperty] = useState(data.property);
  const [showNew, setShowNew] = useState(false);
  const [newMember, setNewMember] = useState(emptyStaff);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');
  const roleOptions = Object.keys(ROLE_LABELS);

  const addTeamMember = (event) => {
    event.preventDefault();
    setError('');
    if (!newMember.firstName.trim() || !newMember.lastName.trim() || !newMember.email.trim()) {
      setError('Enter the new staff member’s name and email.');
      return;
    }
    if (data.staff.some((member) => member.email.toLowerCase() === newMember.email.trim().toLowerCase())) {
      setError('A staff account already uses that email.');
      return;
    }
    updateData((current) => ({ ...current, staff: [{ ...newMember, id: `staff-${Date.now()}`, active: true }, ...current.staff] }));
    setNewMember(emptyStaff);
    setShowNew(false);
  };
  const changeRole = (member, role) => {
    setError('');
    try {
      updateData((current) => updateStaff(current, member.id, { role }));
    } catch (actionError) {
      setError(actionError.message);
    }
  };
  const toggleActive = (member) => {
    setError('');
    try {
      updateData((current) => updateStaff(current, member.id, { active: !member.active }));
    } catch (actionError) {
      setError(actionError.message);
    }
  };
  const saveProperty = (event) => {
    event.preventDefault();
    updateData((current) => ({ ...current, property }));
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2200);
  };

  return (
    <div>
      <PageHeader title="Team & property" subtitle="Keep your sample hotel details current and understand who can work in each area." actions={<Button onClick={() => setShowNew((value) => !value)}><Icon name="Plus" size={15} /> Add team member</Button>} />
      <div className="mb-4 flex items-start gap-2 rounded-xl border border-sky-100 bg-sky-50/60 p-3.5 text-xs leading-5 text-sky-900"><Icon name="ShieldCheck" size={15} className="mt-0.5 shrink-0" /><p>Roles here preview hotel access only. This local demo has no real authentication, staff accounts, or security boundary.</p></div>
      <div className="grid gap-3 sm:grid-cols-3">
        <MetricCard label="Team members" value={data.staff.length} note="Demo staff directory" icon="UsersRound" />
        <MetricCard label="Active role types" value={new Set(data.staff.filter((member) => member.active).map((member) => member.role)).size} note="Role-based navigation" icon="ShieldCheck" tone="blue" />
        <MetricCard label="Departments" value={new Set(data.staff.map((member) => member.department)).size} note="Across hotel operations" icon="LayoutDashboard" tone="sand" />
      </div>
      {error && <p role="alert" className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800">{error}</p>}
      {showNew && <form onSubmit={addTeamMember} className="panel mt-5">
        <div className="panel-header"><div><h2 className="text-base font-semibold">Add a demo team member</h2><p className="text-xs text-slate-500">They will be available from the role preview on sign-in.</p></div><button type="button" className="icon-button" aria-label="Close form" onClick={() => setShowNew(false)}><Icon name="X" size={15} /></button></div>
        <div className="grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-4">
          <Input label="First name" required value={newMember.firstName} onChange={(event) => setNewMember({ ...newMember, firstName: event.target.value })} />
          <Input label="Last name" required value={newMember.lastName} onChange={(event) => setNewMember({ ...newMember, lastName: event.target.value })} />
          <Input label="Email" type="email" required value={newMember.email} onChange={(event) => setNewMember({ ...newMember, email: event.target.value })} />
          <div><label className="field-label" htmlFor="new-staff-role">Role</label><select className="select-field" id="new-staff-role" value={newMember.role} onChange={(event) => setNewMember({ ...newMember, role: event.target.value })}>{roleOptions.map((role) => <option key={role} value={role}>{ROLE_LABELS[role]}</option>)}</select></div>
          <div className="flex items-center gap-2 sm:col-span-2 lg:col-span-4"><Button type="submit">Add team member</Button><Button variant="secondary" onClick={() => setShowNew(false)}>Cancel</Button></div>
        </div>
      </form>}
      <section className="panel mt-5 overflow-hidden">
        <div className="panel-header"><div><h2 className="text-base font-semibold">Staff directory</h2><p className="text-xs text-slate-500">Assign demo roles and enable/disable role previews.</p></div></div>
        <div className="overflow-x-auto"><table className="data-table min-w-[760px]"><thead><tr><th>Team member</th><th>Department</th><th>Demo role</th><th>Module access</th><th>Status</th><th /></tr></thead><tbody>
          {data.staff.map((member) => <tr key={member.id}>
            <td><div className="flex items-center gap-3"><span className="avatar">{member.firstName[0]}{member.lastName[0]}</span><span><span className="block font-semibold text-slate-800">{member.firstName} {member.lastName}</span><span className="block text-[10px] text-slate-500">{member.email}</span></span></div></td>
            <td className="text-xs text-slate-600">{member.department}</td>
            <td><select aria-label={`Role for ${member.firstName} ${member.lastName}`} className="select-field w-44 py-2 text-xs" value={member.role} onChange={(event) => changeRole(member, event.target.value)}>{roleOptions.map((role) => <option key={role} value={role}>{ROLE_LABELS[role]}</option>)}</select></td>
            <td className="max-w-[200px] text-[10px] leading-5 text-slate-500">{ROLE_ACCESS[member.role].map((module) => module.replace('_', ' ')).join(' · ')}</td>
            <td><span className={`inline-flex items-center gap-1.5 text-[10px] font-semibold ${member.active ? 'text-emerald-800' : 'text-slate-400'}`}><span className={`h-1.5 w-1.5 rounded-full ${member.active ? 'bg-emerald-600' : 'bg-slate-300'}`} />{member.active ? 'Active' : 'Disabled'}</span></td>
            <td><button type="button" onClick={() => toggleActive(member)} className="text-[10px] font-semibold text-slate-500 hover:text-rose-700">{member.active ? 'Disable' : 'Enable'}</button></td>
          </tr>)}
        </tbody></table></div>
      </section>
      <form onSubmit={saveProperty} className="panel mt-5">
        <div className="panel-header"><div><h2 className="text-base font-semibold">Property details</h2><p className="text-xs text-slate-500">These details are shown in your hotel workspace.</p></div>{saved && <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-800"><Icon name="Check" size={14} /> Saved</span>}</div>
        <div className="grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-3"><Input label="Property name" required value={property.name} onChange={(event) => setProperty({ ...property, name: event.target.value })} /><Input label="Location" value={property.location} onChange={(event) => setProperty({ ...property, location: event.target.value })} /><Input label="Hotel phone" value={property.phone} onChange={(event) => setProperty({ ...property, phone: event.target.value })} /><Input label="Guest email" type="email" value={property.email} onChange={(event) => setProperty({ ...property, email: event.target.value })} /><Input label="Check-in time" type="time" value={property.checkInTime} onChange={(event) => setProperty({ ...property, checkInTime: event.target.value })} /><Input label="Check-out time" type="time" value={property.checkOutTime} onChange={(event) => setProperty({ ...property, checkOutTime: event.target.value })} /><div className="sm:col-span-2 lg:col-span-3"><Button type="submit">Save property details</Button></div></div>
      </form>
      <section className="panel mt-5">
        <div className="panel-header"><div><h2 className="text-base font-semibold">Role guide</h2><p className="text-xs text-slate-500">This demo mirrors common single-property hotel team responsibilities.</p></div></div>
        <div className="grid gap-0 sm:grid-cols-2 lg:grid-cols-3">{roleOptions.map((role) => <article key={role} className="border-b border-slate-100 p-4 sm:border-r"><div className="flex items-center gap-2"><Icon name={role === 'housekeeping' ? 'Sparkles' : role === 'finance' ? 'WalletCards' : role === 'maintenance' ? 'Wrench' : role === 'f_and_b_manager' || role === 'restaurant_staff' ? 'UtensilsCrossed' : 'UsersRound'} size={15} className="text-emerald-800" /><h3 className="text-xs font-semibold">{ROLE_LABELS[role]}</h3></div><p className="mt-2 text-[10px] leading-5 text-slate-500">{ROLE_ACCESS[role].map((module) => module.replace('_', ' ')).join(' · ')}</p></article>)}</div>
      </section>
    </div>
  );
}
