import { useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useHotelData } from '../context/HotelDataContext';
import { PageHeader } from '../components/ui/PageHeader';
import { MetricCard } from '../components/ui/MetricCard';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Icon } from '../components/ui/Icon';
import { PhotoImage } from '../components/ui/PhotoImage';
import { addMenuItem, createDiningOrder, updateDiningOrder } from '../lib/localStore';

const money = (value) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value || 0);

export default function Dining() {
  const { canAccess } = useAuth();
  const { data, updateData } = useHotelData();
  const [tab, setTab] = useState('Service floor');
  const [category, setCategory] = useState('All');
  const [newOrder, setNewOrder] = useState(false);
  const [addDish, setAddDish] = useState(false);
  const [error, setError] = useState('');
  const [orderForm, setOrderForm] = useState({ tableId: '', itemId: '', quantity: 1, guestName: '' });
  const [dishForm, setDishForm] = useState({ name: '', category: 'Dinner', description: '', price: '', image: '' });
  const categories = ['All', ...new Set(data.menu.map((item) => item.category))];
  const filteredMenu = useMemo(() => data.menu.filter((item) => (category === 'All' || item.category === category)), [data.menu, category]);
  const activeOrders = data.orders.filter((order) => order.status !== 'Paid');
  const occupiedTables = data.tables.filter((table) => table.status === 'Seated').length;
  const orderTotal = (order) => order.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const saveOrder = (event) => {
    event.preventDefault();
    setError('');
    const dish = data.menu.find((item) => item.id === orderForm.itemId);
    try {
      updateData((current) => createDiningOrder(current, orderForm.tableId, [{ menuItemId: dish.id, name: dish.name, quantity: Number(orderForm.quantity), price: dish.price }], orderForm.guestName));
      setOrderForm({ tableId: '', itemId: '', quantity: 1, guestName: '' });
      setNewOrder(false);
      setTab('Service floor');
    } catch (actionError) {
      setError(actionError.message);
    }
  };
  const saveDish = (event) => {
    event.preventDefault();
    setError('');
    try {
      updateData((current) => addMenuItem(current, dishForm));
      setDishForm({ name: '', category: 'Dinner', description: '', price: '', image: '' });
      setAddDish(false);
    } catch (actionError) {
      setError(actionError.message);
    }
  };
  const statusOptions = { New: 'Preparing', Preparing: 'Ready', Ready: 'Served', Served: 'Paid' };

  return (
    <div>
      <PageHeader title="Dining & room service" subtitle="A welcoming service floor, considered menus, and orders that stay in sync." actions={<Button onClick={() => { setNewOrder(true); setError(''); }}><Icon name="Plus" size={16} /> Start an order</Button>} />
      <section className="relative mb-5 h-36 overflow-hidden rounded-2xl bg-emerald-950 sm:h-44">
        <PhotoImage src="https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=1400&q=85" alt="Elegant hotel restaurant dining room" credit className="absolute inset-0 h-full w-full opacity-55" />
        <div className="absolute inset-0 bg-gradient-to-r from-emerald-950/85 via-emerald-950/35 to-transparent" />
        <div className="relative flex h-full max-w-xl flex-col justify-center px-6 text-white sm:px-8"><p className="text-[10px] font-bold uppercase tracking-[0.17em] text-emerald-100">The Garden Room · Open until 10 PM</p><h2 className="mt-1 font-serif text-2xl font-semibold text-white sm:text-3xl">Gather well. Eat beautifully.</h2><p className="mt-1 text-xs text-white/75">Seasonal plates from our kitchen and warm, attentive service.</p></div>
      </section>
      <div className="grid gap-3 sm:grid-cols-3">
        <MetricCard label="Tables in service" value={data.tables.length} note={`${occupiedTables} seated now`} icon="UtensilsCrossed" />
        <MetricCard label="Open tickets" value={activeOrders.length} note="Dining & room service" icon="ClipboardCheck" tone="blue" />
        <MetricCard label="Menu selections" value={data.menu.filter((item) => item.available).length} note="Available to order" icon="Coffee" tone="sand" />
      </div>
      {error && <p role="alert" className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800">{error}</p>}
      {newOrder && <form onSubmit={saveOrder} className="panel mt-5">
        <div className="panel-header"><div><h2 className="text-base font-semibold">Start a dining order</h2><p className="text-xs text-slate-500">Add a ticket to the live service board.</p></div><button type="button" className="icon-button" aria-label="Close order form" onClick={() => setNewOrder(false)}><Icon name="X" size={15} /></button></div>
        <div className="grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-4">
          <div><label className="field-label" htmlFor="order-table">Table</label><select required className="select-field" id="order-table" value={orderForm.tableId} onChange={(event) => setOrderForm({ ...orderForm, tableId: event.target.value })}><option value="">Choose table</option>{data.tables.filter((table) => table.status === 'Available').map((table) => <option key={table.id} value={table.id}>Table {table.name} · {table.seats} seats · {table.section}</option>)}</select></div>
          <div><label className="field-label" htmlFor="order-dish">Menu item</label><select required className="select-field" id="order-dish" value={orderForm.itemId} onChange={(event) => setOrderForm({ ...orderForm, itemId: event.target.value })}><option value="">Choose an item</option>{data.menu.filter((item) => item.available).map((item) => <option key={item.id} value={item.id}>{item.name} · {money(item.price)}</option>)}</select></div>
          <Input label="Quantity" type="number" min="1" max="20" value={orderForm.quantity} onChange={(event) => setOrderForm({ ...orderForm, quantity: event.target.value })} required />
          <Input label="Guest / room (optional)" value={orderForm.guestName} onChange={(event) => setOrderForm({ ...orderForm, guestName: event.target.value })} placeholder="e.g. Room 214" />
          <div className="sm:col-span-2 lg:col-span-4"><Button type="submit" disabled={!orderForm.itemId || !orderForm.tableId}>Send order to kitchen</Button></div>
        </div>
      </form>}

      <section className="panel mt-5 overflow-hidden">
        <div className="flex border-b border-slate-100 px-5">
          {['Service floor', 'Menu'].map((name) => <button key={name} type="button" onClick={() => setTab(name)} className={`border-b-2 px-4 py-3.5 text-xs font-semibold ${tab === name ? 'border-emerald-800 text-emerald-900' : 'border-transparent text-slate-500 hover:text-slate-800'}`}>{name}</button>)}
          <span className="flex-1" />
          {tab === 'Menu' && canAccess('team') && <Button size="sm" variant="secondary" className="my-2" onClick={() => setAddDish((value) => !value)}><Icon name="Plus" size={14} /> Add menu item</Button>}
        </div>
        {tab === 'Service floor' ? <div className="grid gap-5 p-5 xl:grid-cols-[.9fr_1.1fr]">
          <div><div className="mb-3 flex items-center justify-between"><h2 className="text-sm font-semibold">Dining room</h2><span className="text-[10px] text-slate-500">Garden Room & terrace</span></div><div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{data.tables.map((table) => <button type="button" key={table.id} onClick={() => { if (table.status === 'Seated') return; updateData((current) => ({ ...current, tables: current.tables.map((item) => item.id === table.id ? { ...item, status: item.status === 'Available' ? 'Reserved' : 'Available' } : item) })); }} className={`rounded-xl border p-3 text-left transition-colors ${table.status === 'Available' ? 'border-emerald-100 bg-emerald-50/60 hover:bg-emerald-50' : table.status === 'Seated' ? 'border-sky-100 bg-sky-50' : 'border-violet-100 bg-violet-50'}`}><span className="flex items-center justify-between"><span className="text-lg font-semibold">T{table.name}</span><Icon name="UtensilsCrossed" size={16} className="opacity-60" /></span><span className="mt-1 block text-[10px] text-slate-500">{table.seats} seats · {table.section}</span><span className="mt-2 block text-[10px] font-semibold">{table.status}</span></button>)}</div><p className="mt-3 text-[10px] text-slate-400">Select an available/reserved table to toggle its status. Create an order to seat it.</p></div>
          <div><div className="mb-3 flex items-center justify-between"><div><h2 className="text-sm font-semibold">Kitchen & service tickets</h2><p className="text-[10px] text-slate-500">{activeOrders.length} open orders · sample totals in USD</p></div><Icon name="ClipboardCheck" size={17} className="text-slate-400" /></div><div className="space-y-2">{activeOrders.map((order) => <article key={order.id} className="rounded-xl border border-slate-200 p-3.5"><div className="flex items-start justify-between"><div><p className="text-xs font-semibold text-slate-800">{order.guestName}</p><p className="mt-0.5 text-[10px] text-slate-500">Table {data.tables.find((table) => table.id === order.tableId)?.name} · {order.openedAt}</p></div><Badge status={order.status}>{order.status}</Badge></div><div className="mt-2 flex items-center justify-between border-t border-slate-100 pt-2"><p className="text-[10px] text-slate-500">{order.items.map((item) => `${item.quantity}× ${item.name}`).join(', ')}</p><span className="text-xs font-semibold">{money(orderTotal(order))}</span></div><div className="mt-3 flex justify-end">{statusOptions[order.status] && <Button size="sm" variant={statusOptions[order.status] === 'Paid' ? 'primary' : 'secondary'} onClick={() => updateData((current) => updateDiningOrder(current, order.id, statusOptions[order.status]))}>{statusOptions[order.status] === 'Paid' ? 'Settle & free table' : `Mark ${statusOptions[order.status].toLowerCase()}`}</Button>}</div></article>)}{!activeOrders.length && <p className="py-8 text-center text-xs text-slate-500">No active dining tickets.</p>}</div></div>
        </div> : <div className="p-5">
          {addDish && <form onSubmit={saveDish} className="mb-5 rounded-xl border border-emerald-100 bg-emerald-50/40 p-4"><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4"><Input label="Dish name" required value={dishForm.name} onChange={(event) => setDishForm({ ...dishForm, name: event.target.value })} /><div><label className="field-label" htmlFor="dish-category">Category</label><select id="dish-category" className="select-field" value={dishForm.category} onChange={(event) => setDishForm({ ...dishForm, category: event.target.value })}>{['Breakfast', 'Lunch', 'Dinner', 'Dessert', 'Beverages'].map((item) => <option key={item}>{item}</option>)}</select></div><Input label="Price (USD)" type="number" min="0.01" step="0.01" required value={dishForm.price} onChange={(event) => setDishForm({ ...dishForm, price: event.target.value })} /><Input label="Description" value={dishForm.description} onChange={(event) => setDishForm({ ...dishForm, description: event.target.value })} /><div className="flex items-center sm:col-span-2 lg:col-span-4"><Button type="submit">Save menu item</Button></div></div></form>}
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><div className="flex flex-wrap gap-1">{categories.map((item) => <button key={item} type="button" onClick={() => setCategory(item)} className={`rounded-full px-3 py-1.5 text-[11px] font-semibold ${category === item ? 'bg-emerald-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>{item}</button>)}</div><p className="text-[10px] text-slate-500">Seasonal kitchen · locally sourced where possible</p></div>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{filteredMenu.map((item) => <article key={item.id} className="overflow-hidden rounded-xl border border-slate-200 bg-white"><PhotoImage src={item.image} alt={item.name} credit className="h-36 w-full" /><div className="p-4"><div className="flex items-start justify-between gap-3"><div><Badge status={item.category}>{item.category}</Badge><h3 className="mt-2 text-sm font-semibold text-slate-900">{item.name}</h3></div><span className="text-sm font-semibold text-emerald-900">{money(item.price)}</span></div><p className="mt-1.5 text-xs leading-5 text-slate-500">{item.description}</p><div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3"><span className="text-[10px] text-emerald-800">Available to order</span>{canAccess('team') && <button type="button" className="text-[10px] font-semibold text-slate-500 hover:text-rose-700" onClick={() => updateData((current) => ({ ...current, menu: current.menu.map((dish) => dish.id === item.id ? { ...dish, available: !dish.available } : dish) }))}>{item.available ? 'Mark sold out' : 'Make available'}</button>}</div></div></article>)}</div>
        </div>}
      </section>
    </div>
  );
}
