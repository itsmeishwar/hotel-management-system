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
  administrator: ['overview', 'frontdesk', 'reservations', 'guests', 'rooms', 'housekeeping', 'maintenance', 'dining', 'finance', 'reports', 'team'],
  manager: ['overview', 'frontdesk', 'reservations', 'guests', 'rooms', 'housekeeping', 'maintenance', 'dining', 'finance', 'reports', 'team'],
  front_desk: ['overview', 'frontdesk', 'reservations', 'guests', 'rooms', 'finance'],
  reservations: ['overview', 'reservations', 'guests', 'rooms'],
  housekeeping: ['overview', 'rooms', 'housekeeping'],
  maintenance: ['overview', 'rooms', 'maintenance'],
  finance: ['overview', 'finance', 'reports'],
  f_and_b_manager: ['overview', 'dining', 'reports', 'team'],
  restaurant_staff: ['overview', 'dining']
};

const ROLE_LABELS = {
  administrator: 'Administrator',
  manager: 'General manager',
  front_desk: 'Front desk',
  reservations: 'Reservations',
  housekeeping: 'Housekeeping',
  maintenance: 'Maintenance',
  finance: 'Finance',
  f_and_b_manager: 'Food & beverage manager',
  restaurant_staff: 'Restaurant staff'
};

export { ROLE_ACCESS, ROLE_LABELS };

export function createDemoHotel() {
  const rooms = Array.from({ length: 24 }, (_, index) => {
    const floor = Math.floor(index / 8) + 1;
    const roomType = floor === 1 ? 'Classic king' : floor === 2 ? 'Garden deluxe' : 'Grand suite';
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
      rate: floor === 1 ? 185 : floor === 2 ? 245 : 420,
      notes: ''
    };
  });

  const guests = [
    { id: 'guest-001', firstName: 'Isabella', lastName: 'Chen', email: 'isabella.chen@example.com', phone: '+1 415 555 0142', type: 'Returning', company: 'Northstar Design', stays: 4, spent: 1280, joined: shiftDate(-120) },
    { id: 'guest-002', firstName: 'Marcus', lastName: 'Bennett', email: 'marcus.bennett@example.com', phone: '+1 415 555 0118', type: 'VIP', company: 'Independent', stays: 8, spent: 3640, joined: shiftDate(-280) },
    { id: 'guest-003', firstName: 'Amara', lastName: 'Williams', email: 'amara.w@example.com', phone: '+1 212 555 0184', type: 'Corporate', company: 'Meridian Group', stays: 3, spent: 970, joined: shiftDate(-92) },
    { id: 'guest-004', firstName: 'Noah', lastName: 'Patel', email: 'noah.patel@example.com', phone: '+1 646 555 0192', type: 'New', company: 'Independent', stays: 1, spent: 245, joined: shiftDate(-14) },
    { id: 'guest-005', firstName: 'Olivia', lastName: 'Anders', email: 'olivia.anders@example.com', phone: '+1 310 555 0170', type: 'Returning', company: 'Field & Form', stays: 5, spent: 1985, joined: shiftDate(-205) },
    { id: 'guest-006', firstName: 'Ethan', lastName: 'Brooks', email: 'ethan.brooks@example.com', phone: '+1 206 555 0106', type: 'Corporate', company: 'Cascade Labs', stays: 2, spent: 610, joined: shiftDate(-55) }
  ];

  const staff = [
    { id: 'staff-001', firstName: 'Alex', lastName: 'Morgan', email: 'admin@hotel.com', role: 'administrator', department: 'Leadership', active: true },
    { id: 'staff-002', firstName: 'Olivia', lastName: 'Reed', email: 'manager@hotel.com', role: 'manager', department: 'Leadership', active: true },
    { id: 'staff-003', firstName: 'Emma', lastName: 'Wilson', email: 'frontdesk@hotel.com', role: 'front_desk', department: 'Front office', active: true },
    { id: 'staff-004', firstName: 'Liam', lastName: 'Carter', email: 'reservations@hotel.com', role: 'reservations', department: 'Front office', active: true },
    { id: 'staff-005', firstName: 'Maya', lastName: 'Chen', email: 'housekeeping@hotel.com', role: 'housekeeping', department: 'Rooms', active: true },
    { id: 'staff-006', firstName: 'Eli', lastName: 'Turner', email: 'maintenance@hotel.com', role: 'maintenance', department: 'Engineering', active: true },
    { id: 'staff-007', firstName: 'Sofia', lastName: 'Garcia', email: 'finance@hotel.com', role: 'finance', department: 'Finance', active: true },
    { id: 'staff-008', firstName: 'Theo', lastName: 'Martin', email: 'dining@hotel.com', role: 'f_and_b_manager', department: 'Food & beverage', active: true },
    { id: 'staff-009', firstName: 'Nina', lastName: 'Park', email: 'restaurant@hotel.com', role: 'restaurant_staff', department: 'Food & beverage', active: true }
  ];

  const reservations = [
    { id: 'stay-001', confirmation: 'GV-4821', guestId: 'guest-001', roomId: rooms[0].id, checkIn: shiftDate(0), checkOut: shiftDate(2), status: 'arriving', source: 'Direct', adults: 2, total: 370, createdAt: shiftDate(-12) },
    { id: 'stay-002', confirmation: 'GV-4818', guestId: 'guest-002', roomId: rooms[2].id, checkIn: shiftDate(-2), checkOut: shiftDate(0), status: 'departing', source: 'Website', adults: 2, total: 490, createdAt: shiftDate(-20) },
    { id: 'stay-003', confirmation: 'GV-4827', guestId: 'guest-003', roomId: rooms[9].id, checkIn: shiftDate(1), checkOut: shiftDate(4), status: 'confirmed', source: 'Corporate', adults: 1, total: 735, createdAt: shiftDate(-3) },
    { id: 'stay-004', confirmation: 'GV-4792', guestId: 'guest-005', roomId: rooms[11].id, checkIn: shiftDate(-1), checkOut: shiftDate(2), status: 'in_house', source: 'Direct', adults: 2, total: 735, createdAt: shiftDate(-15) },
    { id: 'stay-005', confirmation: 'GV-4830', guestId: 'guest-004', roomId: rooms[18].id, checkIn: shiftDate(3), checkOut: shiftDate(5), status: 'confirmed', source: 'Phone', adults: 2, total: 840, createdAt: shiftDate(-1) }
  ];
  for (const index of [0, 9, 18]) rooms[index].status = 'reserved';
  for (const index of [2, 11]) rooms[index].status = 'occupied';
  rooms[7].status = 'cleaning';
  rooms[7].housekeepingStatus = 'dirty';
  rooms[16].status = 'maintenance';

  const roomTasks = [
    { id: 'task-001', roomId: rooms[4].id, type: 'Stayover service', priority: 'Normal', status: 'In progress', due: '10:30 AM', assignedTo: 'Maya Chen' },
    { id: 'task-002', roomId: rooms[7].id, type: 'Departure clean', priority: 'High', status: 'Ready', due: '11:00 AM', assignedTo: 'Maya Chen' },
    { id: 'task-003', roomId: rooms[12].id, type: 'Deep clean', priority: 'Normal', status: 'Ready', due: '12:00 PM', assignedTo: 'Ana Ruiz' },
    { id: 'task-004', roomId: rooms[21].id, type: 'Guest request', priority: 'Urgent', status: 'Ready', due: 'ASAP', assignedTo: 'Maya Chen' }
  ];

  const tables = [
    { id: 'table-01', name: '01', seats: 2, status: 'Available', section: 'Garden room' },
    { id: 'table-02', name: '02', seats: 2, status: 'Seated', section: 'Garden room' },
    { id: 'table-03', name: '03', seats: 4, status: 'Available', section: 'Garden room' },
    { id: 'table-04', name: '04', seats: 4, status: 'Seated', section: 'Atrium' },
    { id: 'table-05', name: '05', seats: 6, status: 'Reserved', section: 'Atrium' },
    { id: 'table-06', name: '06', seats: 2, status: 'Available', section: 'Terrace' },
    { id: 'table-07', name: '07', seats: 4, status: 'Available', section: 'Terrace' },
    { id: 'table-08', name: '08', seats: 6, status: 'Seated', section: 'Atrium' }
  ];

  const menu = [
    { id: 'dish-01', name: 'Heirloom tomato toast', category: 'Breakfast', description: 'Whipped ricotta, basil oil, sourdough', price: 18, available: true, image: 'https://images.unsplash.com/photo-1482049016688-2d3e1b311543?auto=format&fit=crop&w=640&q=80' },
    { id: 'dish-02', name: 'Citrus ricotta pancakes', category: 'Breakfast', description: 'Seasonal berries, maple, cultured butter', price: 22, available: true, image: 'https://images.unsplash.com/photo-1528207776546-365bb710ee93?auto=format&fit=crop&w=640&q=80' },
    { id: 'dish-03', name: 'Wild mushroom risotto', category: 'Dinner', description: 'Parmesan, thyme, aged balsamic', price: 32, available: true, image: 'https://images.unsplash.com/photo-1476124369491-e7addf5db371?auto=format&fit=crop&w=640&q=80' },
    { id: 'dish-04', name: 'Garden greens', category: 'Lunch', description: 'Little gem, herbs, toasted hazelnut', price: 19, available: true, image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=640&q=80' },
    { id: 'dish-05', name: 'Seared salmon', category: 'Dinner', description: 'Crispy potatoes, fennel, lemon beurre blanc', price: 36, available: true, image: 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&w=640&q=80' },
    { id: 'dish-06', name: 'Olive oil cake', category: 'Dessert', description: 'Roasted stone fruit, vanilla cream', price: 14, available: true, image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=640&q=80' }
  ];

  return {
    version: 1,
    property: { name: 'Grandview Hotel', location: 'San Francisco, California', phone: '+1 (415) 555-0180', email: 'hello@grandviewhotel.com', checkInTime: '15:00', checkOutTime: '11:00' },
    guests,
    rooms,
    reservations,
    roomTasks,
    maintenanceRequests: [
      { id: 'maint-001', roomId: rooms[5].id, title: 'Desk lamp switch', description: 'Lamp flickers when moved; check the connection.', priority: 'Normal', status: 'Open', createdAt: shiftDate(-1), assignee: 'Eli Turner' },
      { id: 'maint-002', roomId: rooms[16].id, title: 'Air conditioning inspection', description: 'Guest reported low airflow in the afternoon.', priority: 'High', status: 'In progress', createdAt: shiftDate(0), assignee: 'Eli Turner' }
    ],
    invoices: [
      { id: 'invoice-01', number: 'INV-30821', guestId: 'guest-001', reservationId: 'stay-001', issueDate: shiftDate(-1), dueDate: shiftDate(0), total: 370, paid: 185, status: 'Partial' },
      { id: 'invoice-02', number: 'INV-30816', guestId: 'guest-002', reservationId: 'stay-002', issueDate: shiftDate(-2), dueDate: shiftDate(0), total: 490, paid: 490, status: 'Paid' },
      { id: 'invoice-03', number: 'INV-30804', guestId: 'guest-005', reservationId: 'stay-004', issueDate: shiftDate(-3), dueDate: shiftDate(-1), total: 735, paid: 0, status: 'Overdue' }
    ],
    tables,
    menu,
    orders: [
      { id: 'order-101', tableId: 'table-02', guestName: 'Room 214', status: 'Preparing', openedAt: '10:18 AM', items: [{ menuItemId: 'dish-01', name: 'Heirloom tomato toast', quantity: 2, price: 18 }] },
      { id: 'order-102', tableId: 'table-04', guestName: 'Table 04', status: 'New', openedAt: '10:24 AM', items: [{ menuItemId: 'dish-04', name: 'Garden greens', quantity: 1, price: 19 }, { menuItemId: 'dish-05', name: 'Seared salmon', quantity: 2, price: 36 }] }
    ],
    staff,
    activity: [
      { id: 'activity-1', label: 'New reservation added', detail: 'Isabella Chen · today at 9:42 AM', category: 'Reservations' },
      { id: 'activity-2', label: 'Room 208 marked clean', detail: 'Maya Chen · today at 9:18 AM', category: 'Housekeeping' },
      { id: 'activity-3', label: 'Payment received', detail: 'INV-30816 · today at 8:56 AM', category: 'Finance' }
    ]
  };
}
