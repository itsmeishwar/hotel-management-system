import { useEffect, useState } from 'react';
import { PageHeader } from '../components/ui/PageHeader';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { DataTable } from '../components/ui/DataTable';
import { guestsApi } from '../lib/api';

function guestName(guest) {
  return `${guest.firstName} ${guest.lastName}`;
}

export default function Guests() {
  const [guests, setGuests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phoneNumber: '',
    guestType: 'leisure'
  });

  const load = async (query = search) => {
    setLoading(true);
    setError('');
    try {
      const res = await guestsApi.list(query ? { search: query, limit: 50 } : { limit: 50 });
      setGuests(res.data?.guests || res.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load('');
  }, []);

  const handleCreate = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      await guestsApi.create({
        firstName: form.firstName,
        lastName: form.lastName,
        email: form.email || undefined,
        phoneNumber: form.phoneNumber || undefined,
        guestType: form.guestType
      });
      setShowCreate(false);
      setForm({ firstName: '', lastName: '', email: '', phoneNumber: '', guestType: 'leisure' });
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const columns = [
    { key: 'name', label: 'Guest', render: (row) => guestName(row) },
    { key: 'email', label: 'Email', render: (row) => row.email || '—' },
    { key: 'phoneNumber', label: 'Phone', render: (row) => row.phoneNumber || '—' },
    {
      key: 'guestType',
      label: 'Type',
      render: (row) => <Badge status={row.guestType}>{row.guestType?.replace(/_/g, ' ')}</Badge>
    },
    {
      key: 'stays',
      label: 'Stays',
      render: (row) => row.totalStays || 0
    }
  ];

  return (
    <div>
      <PageHeader
        title="Guests"
        subtitle="Guest profiles and quick lookup"
        actions={
          <Button variant="secondary" onClick={() => setShowCreate(!showCreate)}>
            {showCreate ? 'Cancel' : 'New guest'}
          </Button>
        }
      />

      {error && <p className="text-sm text-terracotta mb-4">{error}</p>}

      {showCreate && (
        <form onSubmit={handleCreate} className="panel mb-6">
          <div className="panel-header">
            <h2 className="text-sm font-medium text-ink">Create guest profile</h2>
          </div>
          <div className="panel-body grid sm:grid-cols-2 gap-4">
            <Input label="First name" value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} required />
            <Input label="Last name" value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} required />
            <Input label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            <Input label="Phone" value={form.phoneNumber} onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })} />
            <div>
              <label className="block text-sm text-ink-muted mb-1">Guest type</label>
              <select
                className="w-full px-3 py-2 text-sm bg-white border border-cream-300 rounded-md"
                value={form.guestType}
                onChange={(e) => setForm({ ...form, guestType: e.target.value })}
              >
                <option value="leisure">Leisure</option>
                <option value="business">Business</option>
                <option value="group">Group</option>
                <option value="vip">VIP</option>
                <option value="long_stay">Long stay</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <Button type="submit" disabled={saving}>{saving ? 'Saving…' : 'Create guest'}</Button>
            </div>
          </div>
        </form>
      )}

      <form
        className="panel mb-6"
        onSubmit={(event) => {
          event.preventDefault();
          load(search);
        }}
      >
        <div className="panel-body flex gap-2">
          <Input className="flex-1" placeholder="Search name, email, phone, or company" value={search} onChange={(e) => setSearch(e.target.value)} />
          <Button type="submit" variant="secondary" disabled={loading}>Search</Button>
        </div>
      </form>

      <div className="panel">
        <div className="panel-header">
          <h2 className="text-sm font-medium text-ink">Guest directory</h2>
          <span className="text-xs text-ink-faint">{guests.length} profiles</span>
        </div>
        <div className="panel-body p-0">
          {loading ? (
            <p className="text-sm text-ink-muted py-8 text-center">Loading guests…</p>
          ) : (
            <DataTable columns={columns} rows={guests} emptyMessage="No guest profiles found." />
          )}
        </div>
      </div>
    </div>
  );
}
