import { useEffect, useState } from 'react';
import { PageHeader } from '../components/ui/PageHeader';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { DataTable } from '../components/ui/DataTable';
import { guestsApi, reservationsApi, roomsApi } from '../lib/api';

function guestName(guest) {
  if (!guest) return '—';
  return `${guest.firstName} ${guest.lastName}`;
}

function formatDate(d) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function nightsBetween(checkIn, checkOut) {
  const start = new Date(checkIn);
  const end = new Date(checkOut);
  const nights = Math.round((end - start) / (1000 * 60 * 60 * 24));
  return nights > 0 ? nights : 1;
}

export default function Reservations() {
  const [reservations, setReservations] = useState([]);
  const [guests, setGuests] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    guestId: '',
    roomId: '',
    checkInDate: '',
    checkOutDate: '',
    adults: 1
  });

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const params = { limit: 50, sortOrder: 'desc' };
      if (statusFilter) params.status = statusFilter;
      const res = await reservationsApi.list(params);
      setReservations(res.data?.reservations || res.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [statusFilter]);

  useEffect(() => {
    async function loadLookups() {
      try {
        const [guestRes, roomRes] = await Promise.all([
          guestsApi.list({ limit: 50 }),
          roomsApi.list({ limit: 100, status: 'available' })
        ]);
        setGuests(guestRes.data?.guests || guestRes.data || []);
        setRooms(roomRes.data?.rooms || []);
      } catch {
        // lookups are optional until staff opens the form
      }
    }
    loadLookups();
  }, []);

  const selectedRoom = rooms.find((r) => r.id === form.roomId);
  const roomRate = Number(selectedRoom?.currentPrice || selectedRoom?.basePrice || 0);
  const nights = form.checkInDate && form.checkOutDate ? nightsBetween(form.checkInDate, form.checkOutDate) : 1;
  const totalAmount = roomRate * nights;

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await reservationsApi.create({
        guestId: form.guestId,
        roomId: form.roomId,
        checkInDate: form.checkInDate,
        checkOutDate: form.checkOutDate,
        adults: Number(form.adults) || 1,
        children: 0,
        roomRate,
        totalAmount,
        bookingSource: 'direct'
      });
      setShowCreate(false);
      setForm({ guestId: '', roomId: '', checkInDate: '', checkOutDate: '', adults: 1 });
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = async (reservation) => {
    if (!window.confirm(`Cancel reservation ${reservation.confirmationNumber}?`)) return;
    setSaving(true);
    setError('');
    try {
      await reservationsApi.cancel(reservation.id, 'Cancelled by front desk');
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const columns = [
    {
      key: 'confirmationNumber',
      label: 'Conf #',
      render: (row) => (
        <span className="font-mono text-xs">{row.confirmationNumber}</span>
      )
    },
    {
      key: 'guest',
      label: 'Guest',
      render: (row) => guestName(row.guest)
    },
    {
      key: 'room',
      label: 'Room',
      render: (row) => (row.room ? row.room.roomNumber : '—')
    },
    {
      key: 'dates',
      label: 'Stay',
      render: (row) => `${formatDate(row.checkInDate)} – ${formatDate(row.checkOutDate)}`
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => <Badge status={row.status} />
    },
    {
      key: 'source',
      label: 'Source',
      render: (row) => (
        <span className="capitalize text-ink-muted">{row.bookingSource?.replace(/_/g, ' ')}</span>
      )
    },
    {
      key: 'actions',
      label: '',
      render: (row) => !['checked_out', 'cancelled'].includes(row.status) ? (
        <Button
          size="sm"
          variant="ghost"
          disabled={saving}
          onClick={(event) => {
            event.stopPropagation();
            handleCancel(row);
          }}
        >
          Cancel
        </Button>
      ) : null
    }
  ];

  return (
    <div>
      <PageHeader
        title="Reservations"
        subtitle="Active and upcoming stays"
        actions={
          <Button variant="secondary" onClick={() => setShowCreate(!showCreate)}>
            {showCreate ? 'Cancel' : 'New reservation'}
          </Button>
        }
      />

      {error && <p className="text-sm text-terracotta mb-4">{error}</p>}

      {showCreate && (
        <form onSubmit={handleCreate} className="panel mb-6">
          <div className="panel-header">
            <h2 className="text-sm font-medium text-ink">Book a stay</h2>
          </div>
          <div className="panel-body grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-ink-muted mb-1">Guest</label>
              <select
                required
                className="w-full px-3 py-2 text-sm bg-white border border-cream-300 rounded-md"
                value={form.guestId}
                onChange={(e) => setForm({ ...form, guestId: e.target.value })}
              >
                <option value="">Select guest</option>
                {guests.map((g) => (
                  <option key={g.id} value={g.id}>
                    {guestName(g)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm text-ink-muted mb-1">Room</label>
              <select
                required
                className="w-full px-3 py-2 text-sm bg-white border border-cream-300 rounded-md"
                value={form.roomId}
                onChange={(e) => setForm({ ...form, roomId: e.target.value })}
              >
                <option value="">Select available room</option>
                {rooms.map((r) => (
                  <option key={r.id} value={r.id}>
                    Room {r.roomNumber} · {r.roomType}
                  </option>
                ))}
              </select>
            </div>
            <Input
              label="Check-in"
              type="date"
              required
              value={form.checkInDate}
              onChange={(e) => setForm({ ...form, checkInDate: e.target.value })}
            />
            <Input
              label="Check-out"
              type="date"
              required
              value={form.checkOutDate}
              onChange={(e) => setForm({ ...form, checkOutDate: e.target.value })}
            />
            <p className="sm:col-span-2 text-sm text-ink-muted">
              {selectedRoom
                ? `${nights} night${nights === 1 ? '' : 's'} at $${roomRate.toFixed(0)} · ${totalAmount.toFixed(0)} total`
                : 'Pick a room and dates to see the stay total.'}
            </p>
            <div className="sm:col-span-2">
              <Button type="submit" disabled={saving}>
                {saving ? 'Saving…' : 'Hold reservation'}
              </Button>
            </div>
          </div>
        </form>
      )}

      <div className="flex gap-2 mb-4">
        {['', 'confirmed', 'checked_in', 'checked_out', 'cancelled'].map((s) => (
          <button
            key={s || 'all'}
            type="button"
            onClick={() => setStatusFilter(s)}
            className={`text-xs px-3 py-1.5 rounded-md border transition-colors ${
              statusFilter === s
                ? 'bg-olive/10 border-olive/30 text-olive-dark'
                : 'border-cream-300 text-ink-muted hover:bg-cream-50'
            }`}
          >
            {s ? s.replace(/_/g, ' ') : 'All'}
          </button>
        ))}
      </div>

      <div className="panel">
        <div className="panel-body p-0">
          {loading ? (
            <p className="text-sm text-ink-muted py-8 text-center">Loading reservations…</p>
          ) : (
            <DataTable
              columns={columns}
              rows={reservations}
              emptyMessage="No reservations match this filter."
            />
          )}
        </div>
      </div>
    </div>
  );
}
