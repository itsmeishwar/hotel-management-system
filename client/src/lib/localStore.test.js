import test from 'node:test';
import assert from 'node:assert/strict';
import { createDemoHotel, ROLE_ACCESS } from '../data/demoHotel.js';
import {
  STORAGE_KEY,
  canAccessRole,
  createDiningOrder,
  createReservation,
  readHotelData,
  recordPayment,
  recordRefund,
  resetHotelData,
  setReservationStatus,
  setTaskStatus,
  updateDiningOrder,
  writeHotelData
} from './localStore.js';
import { money } from './formatters.js';

test('sample stays and room inventory start in matching states', () => {
  const data = createDemoHotel();
  for (const stay of data.reservations) {
    const room = data.rooms.find((item) => item.id === stay.roomId);
    if (['arriving', 'confirmed'].includes(stay.status)) assert.equal(room.status, 'reserved');
    if (['departing', 'in_house'].includes(stay.status)) assert.equal(room.status, 'occupied');
  }
});

test('reservations reject overlapping stays in the same room', () => {
  const data = createDemoHotel();
  const room = data.rooms.find((item) => item.status === 'available');
  const input = {
    guestId: data.guests[0].id,
    roomId: room.id,
    checkIn: '2032-03-10',
    checkOut: '2032-03-12',
    total: 370
  };
  const booked = createReservation(data, input);
  assert.equal(booked.reservations[0].status, 'confirmed');
  assert.throws(() => createReservation(booked, input), /already booked/);
});

test('check-out queues a room clean, which can return a room to service', () => {
  const data = createDemoHotel();
  const stay = data.reservations.find((item) => item.status === 'arriving');
  const checkedIn = setReservationStatus(data, stay.id, 'in_house');
  assert.equal(checkedIn.rooms.find((room) => room.id === stay.roomId).status, 'occupied');

  const checkedOut = setReservationStatus(checkedIn, stay.id, 'checked_out');
  assert.equal(checkedOut.rooms.find((room) => room.id === stay.roomId).status, 'cleaning');
  assert.ok(checkedOut.roomTasks.some((task) => task.roomId === stay.roomId));
  assert.ok(checkedOut.invoices.some((invoice) => invoice.reservationId === stay.id));

  const checkoutTask = checkedOut.roomTasks.find((task) => task.roomId === stay.roomId);
  const cleaned = setTaskStatus(checkedOut, checkoutTask.id, 'Complete');
  assert.equal(cleaned.rooms.find((room) => room.id === stay.roomId).status, 'available');
});

test('payments and refunds enforce the folio balance', () => {
  const data = createDemoHotel();
  const invoice = data.invoices[0];
  const paid = recordPayment(data, invoice.id, invoice.total - invoice.paid);
  assert.equal(paid.invoices[0].status, 'Paid');
  assert.throws(() => recordPayment(paid, invoice.id, 1), /remaining balance/);

  const refunded = recordRefund(paid, invoice.id, 75);
  assert.equal(refunded.invoices[0].paid, invoice.total - 75);
  assert.equal(refunded.invoices[0].refundAmount, 75);
  assert.throws(() => recordRefund(refunded, invoice.id, invoice.total), /already paid/);
});

test('dining tickets update their table and release it when paid', () => {
  const data = createDemoHotel();
  const table = data.tables.find((item) => item.status === 'Available');
  const order = createDiningOrder(data, table.id, [{ name: 'Tea', quantity: 2, price: 4 }]);
  assert.equal(order.tables.find((item) => item.id === table.id).status, 'Seated');
  const paid = order.orders[0];
  const settled = updateDiningOrder(order, paid.id, 'Paid');
  assert.equal(settled.tables.find((item) => item.id === table.id).status, 'Available');
});

test('role access is limited to the configured demo modules', () => {
  assert.deepEqual(Object.keys(ROLE_ACCESS), ['manager', 'front_desk', 'housekeeping', 'maintenance', 'finance', 'restaurant_staff']);
  for (const [role, modules] of Object.entries(ROLE_ACCESS)) {
    for (const module of modules) assert.equal(canAccessRole(role, module), true);
  }
  assert.equal(canAccessRole('restaurant_staff', 'finance'), false);
  assert.equal(canAccessRole('unknown', 'overview'), false);
});

test('hotel prices format in Nepali rupees', () => {
  assert.match(money(28000), /NPR/);
});

test('local data persists through the supplied storage and reset restores seed data', () => {
  const entries = new Map();
  const storage = {
    getItem: (key) => entries.get(key) ?? null,
    setItem: (key, value) => entries.set(key, value)
  };
  const initial = readHotelData(storage);
  const changed = { ...initial, property: { ...initial.property, name: 'Changed name' } };
  writeHotelData(changed, storage);
  assert.equal(readHotelData(storage).property.name, 'Changed name');
  assert.equal(entries.has(STORAGE_KEY), true);
  assert.equal(resetHotelData(storage).property.name, 'Machhapuchhre House');
});
