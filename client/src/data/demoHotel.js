const formatDate = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const shiftDate = (amount) => {
  const date = new Date();
  date.setDate(date.getDate() + amount);
  return formatDate(date);
};

const ROLE_ACCESS = {
  manager: ['overview', 'frontdesk', 'reservations', 'guests', 'rooms', 'housekeeping', 'maintenance', 'dining', 'finance', 'reports', 'team'],
  front_desk: ['overview', 'frontdesk', 'reservations', 'guests', 'rooms', 'finance'],
  housekeeping: ['overview', 'rooms', 'housekeeping'],
  maintenance: ['overview', 'rooms', 'maintenance'],
  finance: ['overview', 'finance', 'reports'],
  restaurant_staff: ['overview', 'dining']
};

const ROLE_LABELS = {
  manager: 'General manager',
  front_desk: 'Front desk & reservations',
  housekeeping: 'Housekeeping',
  maintenance: 'Maintenance',
  finance: 'Finance',
  restaurant_staff: 'Restaurant service'
};

export { ROLE_ACCESS, ROLE_LABELS };

export function createDemoHotel() {
  const rooms = Array.from({ length: 24 }, (_, index) => {
    const floor = Math.floor(index / 8) + 1;
    const roomType = floor === 1 ? 'Himalayan king' : floor === 2 ? 'Gandaki deluxe' : 'Machhapuchhre suite';
    const roomNumber = `${floor}${String(101 + (index % 8)).slice(1)}`;
    const statuses = ['available', 'available', 'occupied', 'available', 'cleaning', 'available', 'reserved', 'available'];
    const status = statuses[index % statuses.length];

    return {
      id: `room-${floor}-${roomNumber}`,
      roomNumber,
      floor,
      roomType,
      status,
      housekeepingStatus: status === 'cleaning' ? 'dirty' : 'clean',
      capacity: floor === 3 ? 4 : 2,
      rate: floor === 1 ? 28000 : floor === 2 ? 42000 : 95000,
      notes: ''
    };
  });

  const guests = [
    { id: 'guest-001', firstName: 'Aarav', lastName: 'Shrestha', email: 'aarav.shrestha@example.com', phone: '+977 980 000 0142', type: 'Returning', company: 'Independent', stays: 4, spent: 182000, joined: shiftDate(-120) },
    { id: 'guest-002', firstName: 'Maya', lastName: 'Gurung', email: 'maya.gurung@example.com', phone: '+977 980 000 0118', type: 'VIP', company: 'Himalayan Expeditions', stays: 8, spent: 528000, joined: shiftDate(-280) },
    { id: 'guest-003', firstName: 'Tenzin', lastName: 'Lama', email: 'tenzin.lama@example.com', phone: '+977 980 000 0184', type: 'Corporate', company: 'Mountain Heritage Travel', stays: 3, spent: 146000, joined: shiftDate(-92) },
    { id: 'guest-004', firstName: 'Sanjay', lastName: 'Thapa', email: 'sanjay.thapa@example.com', phone: '+977 980 000 0192', type: 'New', company: 'Independent', stays: 1, spent: 42000, joined: shiftDate(-14) },
    { id: 'guest-005', firstName: 'Asha', lastName: 'Rai', email: 'asha.rai@example.com', phone: '+977 980 000 0170', type: 'Returning', company: 'Annapurna Conservation Society', stays: 5, spent: 318000, joined: shiftDate(-205) },
    { id: 'guest-006', firstName: 'Nima', lastName: 'Sherpa', email: 'nima.sherpa@example.com', phone: '+977 980 000 0106', type: 'Corporate', company: 'Himalayan Trails', stays: 2, spent: 122000, joined: shiftDate(-55) }
  ];

  const staff = [
    { id: 'staff-001', firstName: 'Suman', lastName: 'Shrestha', email: 'suman@machhapuchhrehouse.example', role: 'manager', department: 'Leadership', active: true },
    { id: 'staff-002', firstName: 'Asha', lastName: 'Gurung', email: 'asha@machhapuchhrehouse.example', role: 'front_desk', department: 'Front office', active: true },
    { id: 'staff-003', firstName: 'Pema', lastName: 'Sherpa', email: 'pema@machhapuchhrehouse.example', role: 'housekeeping', department: 'Rooms', active: true },
    { id: 'staff-004', firstName: 'Nima', lastName: 'Lama', email: 'nima@machhapuchhrehouse.example', role: 'maintenance', department: 'Engineering', active: true },
    { id: 'staff-005', firstName: 'Kiran', lastName: 'Rai', email: 'kiran@machhapuchhrehouse.example', role: 'finance', department: 'Finance', active: true },
    { id: 'staff-006', firstName: 'Anish', lastName: 'Tamang', email: 'anish@machhapuchhrehouse.example', role: 'restaurant_staff', department: 'Food & beverage', active: true }
  ];

  const reservations = [
    { id: 'stay-001', confirmation: 'MH-4821', guestId: 'guest-001', roomId: rooms[0].id, checkIn: shiftDate(0), checkOut: shiftDate(2), status: 'arriving', source: 'Direct', adults: 2, total: 56000, createdAt: shiftDate(-12) },
    { id: 'stay-002', confirmation: 'MH-4818', guestId: 'guest-002', roomId: rooms[2].id, checkIn: shiftDate(-2), checkOut: shiftDate(0), status: 'departing', source: 'Website', adults: 2, total: 56000, createdAt: shiftDate(-20) },
    { id: 'stay-003', confirmation: 'MH-4827', guestId: 'guest-003', roomId: rooms[9].id, checkIn: shiftDate(1), checkOut: shiftDate(4), status: 'confirmed', source: 'Corporate', adults: 1, total: 126000, createdAt: shiftDate(-3) },
    { id: 'stay-004', confirmation: 'MH-4792', guestId: 'guest-005', roomId: rooms[11].id, checkIn: shiftDate(-1), checkOut: shiftDate(2), status: 'in_house', source: 'Direct', adults: 2, total: 126000, createdAt: shiftDate(-15) },
    { id: 'stay-005', confirmation: 'MH-4830', guestId: 'guest-004', roomId: rooms[18].id, checkIn: shiftDate(3), checkOut: shiftDate(5), status: 'confirmed', source: 'Phone', adults: 2, total: 190000, createdAt: shiftDate(-1) }
  ];
  for (const index of [0, 9, 18]) rooms[index].status = 'reserved';
  for (const index of [2, 11]) rooms[index].status = 'occupied';
  rooms[7].status = 'cleaning';
  rooms[7].housekeepingStatus = 'dirty';
  rooms[16].status = 'maintenance';

  const roomTasks = [
    { id: 'task-001', roomId: rooms[4].id, type: 'Stayover service', priority: 'Normal', status: 'In progress', due: '10:30 AM', assignedTo: 'Pema Sherpa' },
    { id: 'task-002', roomId: rooms[7].id, type: 'Departure clean', priority: 'High', status: 'Ready', due: '11:00 AM', assignedTo: 'Pema Sherpa' },
    { id: 'task-003', roomId: rooms[12].id, type: 'Deep clean', priority: 'Normal', status: 'Ready', due: '12:00 PM', assignedTo: 'Mina Thapa' },
    { id: 'task-004', roomId: rooms[21].id, type: 'Guest request', priority: 'Urgent', status: 'Ready', due: 'ASAP', assignedTo: 'Pema Sherpa' }
  ];

  const tables = [
    { id: 'table-01', name: '01', seats: 2, status: 'Available', section: 'Phewa dining room' },
    { id: 'table-02', name: '02', seats: 2, status: 'Seated', section: 'Phewa dining room' },
    { id: 'table-03', name: '03', seats: 4, status: 'Available', section: 'Phewa dining room' },
    { id: 'table-04', name: '04', seats: 4, status: 'Seated', section: 'Annapurna terrace' },
    { id: 'table-05', name: '05', seats: 6, status: 'Reserved', section: 'Annapurna terrace' },
    { id: 'table-06', name: '06', seats: 2, status: 'Available', section: 'Machhapuchhre lounge' },
    { id: 'table-07', name: '07', seats: 4, status: 'Available', section: 'Machhapuchhre lounge' },
    { id: 'table-08', name: '08', seats: 6, status: 'Seated', section: 'Annapurna terrace' }
  ];

  const menu = [
    { id: 'dish-01', name: 'Sel roti & Himalayan honey', category: 'Breakfast', description: 'Hand-rolled rice bread, local honey, cultured yoghurt', price: 950, available: true, image: 'https://images.unsplash.com/photo-1482049016688-2d3e1b311543?auto=format&fit=crop&w=640&q=80' },
    { id: 'dish-02', name: 'Buckwheat pancakes', category: 'Breakfast', description: 'Seasonal berries, wildflower honey, mountain butter', price: 1250, available: true, image: 'https://images.unsplash.com/photo-1528207776546-365bb710ee93?auto=format&fit=crop&w=640&q=80' },
    { id: 'dish-03', name: 'Himalayan mushroom thukpa', category: 'Dinner', description: 'Forest mushrooms, hand-pulled noodles, warming broth', price: 1650, available: true, image: 'https://images.unsplash.com/photo-1476124369491-e7addf5db371?auto=format&fit=crop&w=640&q=80' },
    { id: 'dish-04', name: 'Garden saag & millet', category: 'Lunch', description: 'Seasonal greens, finger millet, toasted sesame', price: 1350, available: true, image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=640&q=80' },
    { id: 'dish-05', name: 'Phewa lake trout', category: 'Dinner', description: 'Pan-seared trout, local herbs, lemon and crisp potatoes', price: 2450, available: true, image: 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&w=640&q=80' },
    { id: 'dish-06', name: 'Juju dhau & roasted apple', category: 'Dessert', description: 'Bhaktapur-style yoghurt, spiced Himalayan apple', price: 850, available: true, image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=640&q=80' }
  ];

  return {
    version: 2,
    property: { name: 'Machhapuchhre House', location: 'Pokhara · Gandaki Province, Nepal', phone: '+977 61 555 0180', email: 'hello@machhapuchhrehouse.example', checkInTime: '15:00', checkOutTime: '11:00' },
    guests,
    rooms,
    reservations,
    roomTasks,
    maintenanceRequests: [
      { id: 'maint-001', roomId: rooms[5].id, title: 'Reading lamp switch', description: 'Lamp flickers when moved; check the connection.', priority: 'Normal', status: 'Open', createdAt: shiftDate(-1), assignee: 'Nima Lama' },
      { id: 'maint-002', roomId: rooms[16].id, title: 'Heating system inspection', description: 'Guest reported low airflow in the afternoon.', priority: 'High', status: 'In progress', createdAt: shiftDate(0), assignee: 'Nima Lama' }
    ],
    invoices: [
      { id: 'invoice-01', number: 'MH-30821', guestId: 'guest-001', reservationId: 'stay-001', issueDate: shiftDate(-1), dueDate: shiftDate(0), total: 56000, paid: 28000, status: 'Partial' },
      { id: 'invoice-02', number: 'MH-30816', guestId: 'guest-002', reservationId: 'stay-002', issueDate: shiftDate(-2), dueDate: shiftDate(0), total: 56000, paid: 56000, status: 'Paid' },
      { id: 'invoice-03', number: 'MH-30804', guestId: 'guest-005', reservationId: 'stay-004', issueDate: shiftDate(-3), dueDate: shiftDate(-1), total: 126000, paid: 0, status: 'Overdue' }
    ],
    tables,
    menu,
    orders: [
      { id: 'order-101', tableId: 'table-02', guestName: 'Room 214', status: 'Preparing', openedAt: '10:18 AM', items: [{ menuItemId: 'dish-01', name: 'Sel roti & Himalayan honey', quantity: 2, price: 950 }] },
      { id: 'order-102', tableId: 'table-04', guestName: 'Table 04', status: 'New', openedAt: '10:24 AM', items: [{ menuItemId: 'dish-04', name: 'Garden saag & millet', quantity: 1, price: 1350 }, { menuItemId: 'dish-05', name: 'Phewa lake trout', quantity: 2, price: 2450 }] }
    ],
    staff,
    activity: [
      { id: 'activity-1', label: 'New reservation added', detail: 'Aarav Shrestha · today at 9:42 AM', category: 'Reservations' },
      { id: 'activity-2', label: 'Room 208 marked clean', detail: 'Pema Sherpa · today at 9:18 AM', category: 'Housekeeping' },
      { id: 'activity-3', label: 'Payment received', detail: 'MH-30816 · today at 8:56 AM', category: 'Finance' }
    ]
  };
}
