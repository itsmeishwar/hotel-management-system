import { createDemoHotel, ROLE_ACCESS } from '../data/demoHotel.js';

export const STORAGE_KEY = 'machhapuchhre-house-demo-v2';
export const SESSION_KEY = 'machhapuchhre-house-demo-session';
const localDate = () => {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};

export function readHotelData(storage = window.localStorage) {
  const stored = storage.getItem(STORAGE_KEY);
  if (!stored) {
    const fresh = createDemoHotel();
    storage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    return fresh;
  }
  const parsed = JSON.parse(stored);
  if (parsed.version !== 2 || !Array.isArray(parsed.rooms) || !Array.isArray(parsed.guests)) {
    throw new Error('The saved sample data belongs to an earlier version. Reset demo data to load the updated property workspace.');
  }
  return parsed;
}

export function writeHotelData(data, storage = window.localStorage) {
  storage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function resetHotelData(storage = window.localStorage) {
  const fresh = createDemoHotel();
  writeHotelData(fresh, storage);
  return fresh;
}

export function canAccessRole(role, module) {
  return Boolean(ROLE_ACCESS[role]?.includes(module));
}

export function createReservation(data, input) {
  if (!input.guestId || !input.roomId || !input.checkIn || !input.checkOut) {
    throw new Error('Choose a guest, room, check-in date, and check-out date.');
  }
  if (input.checkOut <= input.checkIn) {
    throw new Error('Check-out must be after check-in.');
  }
  const guest = data.guests.find((item) => item.id === input.guestId);
  const room = data.rooms.find((item) => item.id === input.roomId);
  if (!guest || !room) throw new Error('The selected guest or room is no longer available.');
  if (['maintenance', 'out_of_order'].includes(room.status)) throw new Error('This room is not available for reservations.');
  const collision = data.reservations.some((stay) =>
    stay.roomId === room.id &&
    !['cancelled', 'checked_out'].includes(stay.status) &&
    input.checkIn < stay.checkOut &&
    input.checkOut > stay.checkIn
  );
  if (collision) throw new Error('That room is already booked for some of the selected dates.');
  const id = `stay-${Date.now()}`;
  const reservation = {
    ...input,
    id,
    confirmation: `MH-${String(Date.now()).slice(-5)}`,
    status: 'confirmed',
    source: input.source || 'Direct',
    adults: Number(input.adults) || 1,
    total: Number(input.total) || room.rate,
    createdAt: localDate()
  };
  return { ...data, reservations: [reservation, ...data.reservations] };
}

export function addGuest(data, input) {
  if (!input.firstName?.trim() || !input.lastName?.trim()) throw new Error('Enter the guest’s first and last name.');
  const guest = {
    ...input,
    id: `guest-${Date.now()}`,
    type: input.type || 'New',
    company: input.company || 'Independent',
    stays: 0,
    spent: 0,
    joined: localDate()
  };
  return { ...data, guests: [guest, ...data.guests] };
}

export function updateGuest(data, id, updates) {
  return { ...data, guests: data.guests.map((guest) => guest.id === id ? { ...guest, ...updates } : guest) };
}

export function setReservationStatus(data, id, status) {
  const stay = data.reservations.find((item) => item.id === id);
  if (!stay) throw new Error('Reservation not found.');
  const allowed = {
    arriving: ['in_house', 'cancelled'],
    confirmed: ['in_house', 'cancelled'],
    departing: ['checked_out'],
    in_house: ['checked_out']
  };
  if (!allowed[stay.status]?.includes(status)) throw new Error(`Cannot move a ${stay.status.replace('_', ' ')} stay to ${status.replace('_', ' ')}.`);
  let rooms = data.rooms;
  let roomTasks = data.roomTasks;
  let invoices = data.invoices;
  if (status === 'in_house') {
    rooms = rooms.map((room) => room.id === stay.roomId ? { ...room, status: 'occupied' } : room);
  }
  if (status === 'checked_out') {
    rooms = rooms.map((room) => room.id === stay.roomId ? { ...room, status: 'cleaning', housekeepingStatus: 'dirty' } : room);
    roomTasks = [{ id: `task-${Date.now()}`, roomId: stay.roomId, type: 'Departure clean', priority: 'High', status: 'Ready', due: 'ASAP', assignedTo: 'Unassigned' }, ...roomTasks];
    if (!invoices.some((invoice) => invoice.reservationId === stay.id)) {
      invoices = [{
        id: `invoice-${Date.now()}`,
        number: `MH-${String(Date.now()).slice(-5)}`,
        guestId: stay.guestId,
        reservationId: stay.id,
        issueDate: localDate(),
        dueDate: localDate(),
        total: Number(stay.total) || 0,
        paid: 0,
        status: 'Open'
      }, ...invoices];
    }
  }
  if (status === 'cancelled') {
    rooms = rooms.map((room) => room.id === stay.roomId && room.status === 'reserved' ? { ...room, status: 'available' } : room);
  }
  return {
    ...data,
    rooms,
    roomTasks,
    invoices,
    reservations: data.reservations.map((item) => item.id === id ? { ...item, status } : item)
  };
}

export function setRoomStatus(data, roomId, status) {
  if (!['available', 'occupied', 'reserved', 'cleaning', 'maintenance', 'out_of_order'].includes(status)) {
    throw new Error('Select a valid room status.');
  }
  return {
    ...data,
    rooms: data.rooms.map((room) => room.id === roomId
      ? { ...room, status, housekeepingStatus: status === 'available' ? 'clean' : room.housekeepingStatus }
      : room)
  };
}

export function setTaskStatus(data, taskId, status) {
  const task = data.roomTasks.find((item) => item.id === taskId);
  if (!task) throw new Error('Housekeeping task not found.');
  const roomTasks = data.roomTasks.map((item) => item.id === taskId ? { ...item, status } : item);
  const rooms = status === 'Complete'
    ? data.rooms.map((room) => room.id === task.roomId && room.status === 'cleaning'
      ? { ...room, status: 'available', housekeepingStatus: 'clean' }
      : room)
    : data.rooms;
  return { ...data, roomTasks, rooms };
}

export function recordPayment(data, invoiceId, amount) {
  const value = Number(amount);
  const invoice = data.invoices.find((item) => item.id === invoiceId);
  if (!invoice) throw new Error('Invoice not found.');
  if (!Number.isFinite(value) || value <= 0) throw new Error('Enter a payment amount greater than zero.');
  const balance = Math.max(0, invoice.total - invoice.paid);
  if (value > balance) throw new Error('Payment cannot be more than the remaining balance.');
  return {
    ...data,
    invoices: data.invoices.map((item) => item.id === invoiceId
      ? { ...item, paid: item.paid + value, status: item.paid + value >= item.total ? 'Paid' : 'Partial' }
      : item)
  };
}

export function recordRefund(data, invoiceId, amount) {
  const value = Number(amount);
  const invoice = data.invoices.find((item) => item.id === invoiceId);
  if (!invoice) throw new Error('Invoice not found.');
  if (!Number.isFinite(value) || value <= 0) throw new Error('Enter a refund amount greater than zero.');
  if (value > invoice.paid) throw new Error('Refund cannot be more than the amount already paid.');
  const paid = invoice.paid - value;
  return {
    ...data,
    invoices: data.invoices.map((item) => item.id === invoiceId
      ? { ...item, paid, status: paid === 0 ? 'Refunded' : 'Partial', refundAmount: (item.refundAmount || 0) + value }
      : item)
  };
}

export function updateStaff(data, staffId, updates) {
  if (updates.role && !ROLE_ACCESS[updates.role]) throw new Error('Choose a supported hotel role.');
  return { ...data, staff: data.staff.map((member) => member.id === staffId ? { ...member, ...updates } : member) };
}

export function createDiningOrder(data, tableId, items, guestName = '') {
  const table = data.tables.find((item) => item.id === tableId);
  if (!table) throw new Error('Choose a dining table.');
  if (!items.length) throw new Error('Add at least one menu item to the order.');
  const order = {
    id: `order-${Date.now()}`,
    tableId,
    guestName: guestName || `Table ${table.name}`,
    status: 'New',
    openedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    items
  };
  return {
    ...data,
    orders: [order, ...data.orders],
    tables: data.tables.map((item) => item.id === tableId ? { ...item, status: 'Seated' } : item)
  };
}

export function updateDiningOrder(data, orderId, status) {
  if (!['New', 'Preparing', 'Ready', 'Served', 'Paid'].includes(status)) throw new Error('Select a valid order status.');
  const order = data.orders.find((item) => item.id === orderId);
  if (!order) throw new Error('Dining order not found.');
  return {
    ...data,
    orders: data.orders.map((item) => item.id === orderId ? { ...item, status } : item),
    tables: status === 'Paid'
      ? data.tables.map((table) => table.id === order.tableId ? { ...table, status: 'Available' } : table)
      : data.tables
  };
}

export function addMenuItem(data, item) {
  if (!item.name?.trim() || !item.category || Number(item.price) <= 0) throw new Error('Enter a name, category, and price greater than zero.');
  return {
    ...data,
    menu: [{ ...item, id: `dish-${Date.now()}`, price: Number(item.price), available: true }, ...data.menu]
  };
}

export function addMaintenanceRequest(data, input) {
  if (!input.title?.trim() || !input.roomId) throw new Error('Choose a room and describe the maintenance request.');
  const request = {
    ...input,
    id: `maint-${Date.now()}`,
    status: 'Open',
    priority: input.priority || 'Normal',
    createdAt: localDate()
  };
  return {
    ...data,
    maintenanceRequests: [request, ...(data.maintenanceRequests || [])],
    rooms: input.takeOffline
      ? data.rooms.map((room) => room.id === input.roomId ? { ...room, status: 'maintenance' } : room)
      : data.rooms
  };
}

export function updateMaintenanceRequest(data, requestId, status) {
  if (!['Open', 'In progress', 'Complete'].includes(status)) throw new Error('Choose a valid maintenance status.');
  return {
    ...data,
    maintenanceRequests: (data.maintenanceRequests || []).map((request) => request.id === requestId ? { ...request, status } : request),
    rooms: status === 'Complete'
      ? data.rooms.map((room) => {
        const request = data.maintenanceRequests.find((item) => item.id === requestId);
        return room.id === request?.roomId && room.status === 'maintenance' ? { ...room, status: 'available' } : room;
      })
      : data.rooms
  };
}
