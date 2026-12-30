import { useMemo, useState } from 'react';
import { useHotelData } from '../context/HotelDataContext';
import { PageHeader } from '../components/ui/PageHeader';
import { MetricCard } from '../components/ui/MetricCard';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Icon } from '../components/ui/Icon';
import { recordPayment, recordRefund } from '../lib/localStore';

const money = (amount) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount || 0);

export default function Billing() {
  const { data, updateData } = useHotelData();
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const [action, setAction] = useState('payment');
  const [amount, setAmount] = useState('');
  const [error, setError] = useState('');
  const collected = data.invoices.reduce((sum, invoice) => sum + Number(invoice.paid || 0), 0);
  const due = data.invoices.reduce((sum, invoice) => sum + Math.max(0, invoice.total - invoice.paid), 0);
  const filtered = useMemo(() => data.invoices.filter((invoice) => {
    const guest = data.guests.find((person) => person.id === invoice.guestId);
    const statusMatch = filter === 'All' || invoice.status.toLowerCase() === filter.toLowerCase();
    const textMatch = !search || `${invoice.number} ${guest?.firstName} ${guest?.lastName}`.toLowerCase().includes(search.toLowerCase());
    return statusMatch && textMatch;
  }), [data.invoices, data.guests, filter, search]);

  const beginAction = (invoice, mode) => {
    setSelected(invoice.id);
    setAction(mode);
    setAmount(mode === 'payment' ? String(Math.max(0, invoice.total - invoice.paid)) : String(invoice.paid));
    setError('');
  };
  const submitAction = (event) => {
    event.preventDefault();
    setError('');
    try {
      updateData((current) => action === 'payment'
        ? recordPayment(current, selected, amount)
        : recordRefund(current, selected, amount));
      setSelected(null);
      setAmount('');
    } catch (actionError) {
      setError(actionError.message);
    }
  };
  const invoiceFor = (id) => data.invoices.find((invoice) => invoice.id === id);

  return (
    <div>
      <PageHeader title="Billing & finance" subtitle="Clear folios, confident balances, and simulated payment actions for your demo property." />
      <div className="mb-4 flex items-start gap-2 rounded-xl border border-amber-100 bg-amber-50/70 p-3.5 text-xs leading-5 text-amber-900"><Icon name="ShieldCheck" size={15} className="mt-0.5 shrink-0" /><p>Demo only: payments and refunds update local sample data. No real card details or transactions are collected.</p></div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Revenue collected" value={money(collected)} note="Payments on demo folios" icon="CircleDollarSign" />
        <MetricCard label="Outstanding balance" value={money(due)} note="Across open invoices" icon="WalletCards" tone="rose" />
        <MetricCard label="Open folios" value={data.invoices.filter((invoice) => invoice.paid < invoice.total).length} note="Need settlement" icon="FileText" tone="sand" />
        <MetricCard label="Paid in full" value={data.invoices.filter((invoice) => invoice.status === 'Paid').length} note="Completed folios" icon="CheckCircle2" tone="blue" />
      </div>
      {error && <p role="alert" className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800">{error}</p>}
      {selected && <form onSubmit={submitAction} className="panel mt-5 border-emerald-200">
        <div className="panel-header"><div><h2 className="text-sm font-semibold">{action === 'payment' ? 'Record a demo payment' : 'Record a demo refund'}</h2><p className="text-xs text-slate-500">{invoiceFor(selected)?.number} · {action === 'payment' ? 'No payment processor is connected' : 'Refund is simulated locally'}</p></div><button type="button" className="icon-button" aria-label="Close payment form" onClick={() => setSelected(null)}><Icon name="X" size={15} /></button></div>
        <div className="grid items-end gap-3 p-5 sm:grid-cols-[1fr_1fr_auto]">
          <div><Input label={`${action === 'payment' ? 'Amount received' : 'Refund amount'} (USD)`} type="number" step="0.01" min="0.01" max={action === 'payment' ? invoiceFor(selected)?.total - invoiceFor(selected)?.paid : invoiceFor(selected)?.paid} required value={amount} onChange={(event) => setAmount(event.target.value)} /><p className="mt-1 text-[10px] text-slate-500">Balance {money(Math.max(0, invoiceFor(selected).total - invoiceFor(selected).paid))} · paid {money(invoiceFor(selected).paid)}</p></div>
          <div><label className="field-label" htmlFor="demo-payment-method">Method</label><select id="demo-payment-method" className="select-field" disabled><option>Demo / no real charge</option></select></div>
          <Button type="submit">{action === 'payment' ? 'Save payment' : 'Save refund'}</Button>
        </div>
      </form>}

      <section className="panel mt-5 overflow-hidden">
        <div className="panel-header flex-wrap"><div><h2 className="text-base font-semibold">Guest folios</h2><p className="text-xs text-slate-500">{filtered.length} invoices · USD</p></div><div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row"><div className="relative sm:w-56"><Icon name="Search" size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><input className="select-field py-2 pl-9 text-xs" placeholder="Invoice or guest…" value={search} onChange={(event) => setSearch(event.target.value)} /></div><select className="select-field py-2 text-xs sm:w-36" value={filter} onChange={(event) => setFilter(event.target.value)}><option>All</option>{['Open', 'Partial', 'Paid', 'Overdue', 'Refunded'].map((status) => <option key={status}>{status}</option>)}</select></div></div>
        <div className="overflow-x-auto"><table className="data-table min-w-[790px]"><thead><tr><th>Folio</th><th>Guest</th><th>Issued</th><th>Total</th><th>Paid</th><th>Balance</th><th>Status</th><th>Actions</th></tr></thead><tbody>
          {filtered.map((invoice) => {
            const guest = data.guests.find((person) => person.id === invoice.guestId);
            const balance = Math.max(0, invoice.total - invoice.paid);
            return <tr key={invoice.id}><td><span className="font-mono text-xs font-semibold">{invoice.number}</span></td><td><span className="font-medium">{guest?.firstName} {guest?.lastName}</span></td><td className="text-xs text-slate-500">{invoice.issueDate}</td><td>{money(invoice.total)}</td><td>{money(invoice.paid)}</td><td className={`font-semibold ${balance ? 'text-rose-700' : 'text-slate-500'}`}>{money(balance)}</td><td><Badge status={invoice.status}>{invoice.status}</Badge></td><td><div className="flex gap-1">{balance > 0 && <Button size="sm" onClick={() => beginAction(invoice, 'payment')}>Collect</Button>}{invoice.paid > 0 && invoice.status !== 'Refunded' && <Button size="sm" variant="secondary" onClick={() => beginAction(invoice, 'refund')}>Refund</Button>}</div></td></tr>;
          })}
        </tbody></table>
          {!filtered.length && <div className="px-5 py-12 text-center"><Icon name="FileText" size={24} className="mx-auto text-slate-300" /><p className="mt-3 text-sm font-semibold">No folios match your filters</p><p className="mt-1 text-xs text-slate-500">A new folio is generated at guest checkout.</p></div>}
        </div>
      </section>
    </div>
  );
}
