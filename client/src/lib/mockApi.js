const mockUsers = {
  'frontdesk@hotel.com': {
    id: 'user-frontdesk',
    email: 'frontdesk@hotel.com',
    firstName: 'Emma',
    lastName: 'Wilson',
    role: 'front_desk',
    permissions: { reservations: ['read', 'write', 'delete'], guests: ['read', 'write'], rooms: ['read'], billing: ['read', 'write'], checkin: true, checkout: true }
  },
  'housekeeping@hotel.com': {
    id: 'user-housekeeping',
    email: 'housekeeping@hotel.com',
    firstName: 'Maya',
    lastName: 'Chen',
    role: 'housekeeping',
    permissions: { housekeeping: ['read', 'write'], rooms: ['read'] }
  },
  'manager@hotel.com': {
    id: 'user-manager',
    email: 'manager@hotel.com',
    firstName: 'Oliver',
    lastName: 'Smith',
    role: 'management',
    permissions: { reports: ['read'], analytics: ['read'], rooms: ['read'], reservations: ['read'], billing: ['read'], housekeeping: ['read'] }
  },
  'admin@hotel.com': {
    id: 'user-admin',
    email: 'admin@hotel.com',
    firstName: 'Alex',
    lastName: 'Morgan',
    role: 'admin',
    permissions: { all: true }
  }
};

const rooms = Array.from({ length: 30 }, (_, index) => {
  const floor = Math.floor(index / 10) + 1;
  const number = floor === 1 ? `100${(index % 10) + 1}` : `${floor}00${(index % 10) + 1}`;
  const statuses = ['available', 'available', 'occupied', 'cleaning', 'available', 'maintenance'];
  const status = statuses[index % statuses.length];
  const roomType = floor === 1 ? 'standard' : floor === 2 ? 'deluxe' : 'suite';
  return {
    id: `room-${index + 1}`,
    roomNumber: number,
    roomType,
    floor,
    status,
    housekeepingStatus: status === 'cleaning' ? 'dirty' : 'clean',
    capacity: roomType === 'suite' ? 4 : 2,
    basePrice: roomType === 'standard' ? 99 : roomType === 'deluxe' ? 149 : 299,
    currentPrice: roomType === 'standard' ? 99 : roomType === 'deluxe' ? 149 : 299
  };
});

const guests = [
  { id: 'guest-1', firstName: 'John', lastName: 'Doe', email: 'john.doe@email.com', phoneNumber: '+1 415 555 0142', guestType: 'leisure', totalStays: 3, totalRevenue: 890 },
  { id: 'guest-2', firstName: 'Jane', lastName: 'Smith', email: 'jane.smith@company.com', phoneNumber: '+1 415 555 0188', guestType: 'business', totalStays: 6, totalRevenue: 1740 },
  { id: 'guest-3', firstName: 'Robert', lastName: 'Johnson', email: 'robert.j@email.com', phoneNumber: '+1 310 555 0117', guestType: 'vip', totalStays: 9, totalRevenue: 4250 },
  { id: 'guest-4', firstName: 'Sofia', lastName: 'Martinez', email: 'sofia.m@email.com', phoneNumber: '+1 212 555 0163', guestType: 'leisure', totalStays: 2, totalRevenue: 410 },
  { id: 'guest-5', firstName: 'Daniel', lastName: 'Kim', email: 'daniel.k@email.com', phoneNumber: '+1 646 555 0194', guestType: 'business', totalStays: 4, totalRevenue: 980 }
];

const reservations = [
  { id: 'res-1', confirmationNumber: 'GVW10021', guestId: 'guest-1', guest: guests[0], roomId: 'room-1', room: rooms[0], checkInDate: '2026-12-31', checkOutDate: '2027-01-02', status: 'confirmed', bookingSource: 'direct', totalAmount: 198, roomRate: 99 },
  { id: 'res-2', confirmationNumber: 'GVW10022', guestId: 'guest-2', guest: guests[1], roomId: 'room-2', room: rooms[1], checkInDate: '2026-12-30', checkOutDate: '2026-12-31', status: 'checked_in', bookingSource: 'website', totalAmount: 99, roomRate: 99 },
  { id: 'res-3', confirmationNumber: 'GVW10023', guestId: 'guest-3', guest: guests[2], roomId: 'room-11', room: rooms[10], checkInDate: '2027-01-01', checkOutDate: '2027-01-04', status: 'confirmed', bookingSource: 'phone', totalAmount: 447, roomRate: 149 }
];

const tasks = [
  { id: 'task-1', room: rooms[4], taskType: 'cleaning', priority: 'high', status: 'pending', scheduledDate: '2026-12-30' },
  { id: 'task-2', room: rooms[12], taskType: 'turnover', priority: 'urgent', status: 'in_progress', scheduledDate: '2026-12-30' },
  { id: 'task-3', room: rooms[20], taskType: 'inspection', priority: 'normal', status: 'pending', scheduledDate: '2026-12-30' }
];

const invoices = [
  { id: 'inv-1', invoiceNumber: 'INV-20261230-1001', guest: guests[0], totalAmount: 198, balance: 198, status: 'partial', issueDate: '2026-12-30' },
  { id: 'inv-2', invoiceNumber: 'INV-20261229-1002', guest: guests[1], totalAmount: 99, balance: 0, status: 'paid', issueDate: '2026-12-29' },
  { id: 'inv-3', invoiceNumber: 'INV-20261228-1003', guest: guests[2], totalAmount: 447, balance: 447, status: 'overdue', issueDate: '2026-12-28' }
];

function ok(data, extra = {}) {
  return { success: true, data, ...extra };
}

export function handleMockRequest(path, method = 'GET', body = null) {
  if (path === '/auth/login' && method === 'POST') {
    const user = mockUsers[body.email];
    if (!user || body.password !== 'admin123') throw new Error('Invalid email or password');
    localStorage.setItem('hms_mock_email', body.email);
    return ok({ user, token: 'demo-access-token', refreshToken: 'demo-refresh-token' });
  }
  if (path === '/auth/profile') {
    const email = localStorage.getItem('hms_mock_email') || 'frontdesk@hotel.com';
    return ok(mockUsers[email] || mockUsers['frontdesk@hotel.com']);
  }
  if (path === '/auth/logout') return ok(null);

  if (path === '/frontdesk/dashboard') {
    return ok({
      stats: { todayCheckIns: 1, todayCheckOuts: 1, occupiedRooms: 8, availableRooms: 22 },
      todayCheckIns: [reservations[0]],
      todayCheckOuts: [reservations[1]],
      availableRooms: rooms.filter((room) => room.status === 'available').slice(0, 10),
      pendingTasks: tasks
    });
  }
  if (path.startsWith('/frontdesk/search-guests')) {
    const query = path.includes('query=') ? decodeURIComponent(path.split('query=')[1]).toLowerCase() : '';
    const matches = guests.filter((guest) => !query || `${guest.firstName} ${guest.lastName} ${guest.email} ${guest.phoneNumber}`.toLowerCase().includes(query));
    return ok(matches);
  }
  if (path === '/rooms/floor-overview') {
    return ok([1, 2, 3].map((floor) => {
      const floorRooms = rooms.filter((room) => room.floor === floor);
      return {
        floor,
        totalRooms: floorRooms.length,
        availableRooms: floorRooms.filter((room) => room.status === 'available').length,
        occupiedRooms: floorRooms.filter((room) => room.status === 'occupied').length,
        dirtyRooms: floorRooms.filter((room) => room.housekeepingStatus === 'dirty').length
      };
    }));
  }
  if (path.startsWith('/rooms')) {
    if (path.includes('/availability')) return ok({ availableRooms: rooms.filter((room) => room.status === 'available'), totalCount: rooms.filter((room) => room.status === 'available').length });
    return ok({ rooms, pagination: { total: rooms.length, page: 1, limit: 200, pages: 1 } });
  }
  if (path.startsWith('/guests')) {
    const query = path.includes('search=') ? decodeURIComponent(path.split('search=')[1]).toLowerCase() : '';
    const matches = query ? guests.filter((guest) => `${guest.firstName} ${guest.lastName} ${guest.email}`.toLowerCase().includes(query)) : guests;
    return ok({ guests: matches, pagination: { total: matches.length, page: 1, limit: 50, pages: 1 } });
  }
  if (path.startsWith('/reservations')) {
    return ok({ reservations, pagination: { total: reservations.length, page: 1, limit: 50, pages: 1 } });
  }
  if (path.startsWith('/housekeeping')) {
    if (path.includes('/my-tasks')) return ok(tasks);
    if (path.includes('/dashboard')) return ok({ todayTasksByStatus: [{ status: 'pending', count: 2 }, { status: 'in_progress', count: 1 }, { status: 'completed', count: 4 }] });
    return ok({ tasks, pagination: { total: tasks.length, page: 1, limit: 50, pages: 1 } });
  }
  if (path.startsWith('/billing')) {
    if (path.includes('/summary')) return ok({ totalRevenue: 734, byStatus: { partial: 1, overdue: 1 } });
    return ok(invoices);
  }
  if (path.startsWith('/reports/dashboard')) {
    return ok({
      rooms: { occupancyRate: 73, occupied: 22, total: 30 },
      guests: { checkedInToday: 8, checkOutsToday: 3 },
      finance: { monthlyRevenue: 48250, overdueInvoices: 4 },
      housekeeping: { pendingTasks: 6 },
      recentReservations: reservations
    });
  }
  if (method === 'POST' || method === 'PUT' || method === 'DELETE') return ok(body || null);
  throw new Error('This demo page is not available in offline mode.');
}
