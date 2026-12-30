import { NavLink, Navigate, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/Button';
import { PROPERTY_NAME } from '../config';

const NAV_ITEMS = [
  {
    to: '/front-desk',
    label: 'Front desk',
    permission: 'checkin',
    roles: ['front_desk']
  },
  {
    to: '/rooms',
    label: 'Rooms',
    permission: 'rooms.read',
    roles: ['housekeeping', 'management']
  },
  {
    to: '/guests',
    label: 'Guests',
    permission: 'guests.read',
    roles: ['front_desk']
  },
  {
    to: '/reservations',
    label: 'Reservations',
    permission: 'reservations.read',
    roles: ['front_desk']
  },
  {
    to: '/housekeeping',
    label: 'Housekeeping',
    permission: 'housekeeping.read',
    roles: ['housekeeping']
  },
  {
    to: '/billing',
    label: 'Billing',
    permission: 'billing.read',
    roles: ['front_desk']
  },
  {
    to: '/reports',
    label: 'Reports',
    roles: ['management', 'front_desk']
  }
];

const icons = {
  '/front-desk': '▦',
  '/rooms': '▤',
  '/guests': '◎',
  '/reservations': '◫',
  '/housekeeping': '◇',
  '/billing': '▱',
  '/reports': '▥'
};

function NavItem({ item }) {
  const { canAccessNav } = useAuth();
  if (!canAccessNav(item)) return null;

  return (
    <NavLink
      to={item.to}
      className={({ isActive }) =>
        `flex items-center gap-3 px-3 py-2.5 text-sm rounded-lg transition-colors ${
          isActive
            ? 'bg-emerald-50 text-emerald-800 font-semibold shadow-sm'
            : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
        }`
      }
    >
      <span className="w-5 text-center text-base opacity-70">{icons[item.to]}</span>
      {item.label}
    </NavLink>
  );
}

export default function AppShell() {
  const { user, logout, loading } = useAuth();
  const navigate = useNavigate();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cream-100">
        <p className="text-sm text-ink-muted">Loading…</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const staffName = [user.firstName, user.lastName].filter(Boolean).join(' ');

  return (
    <div className="min-h-screen flex bg-slate-50">
      <aside className="w-64 shrink-0 bg-white border-r border-slate-200 flex flex-col">
        <div className="px-5 py-5 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-emerald-700 text-white flex items-center justify-center font-serif text-lg">G</div>
            <div>
              <p className="font-serif text-[17px] font-semibold text-slate-900 leading-tight">{PROPERTY_NAME}</p>
              <p className="text-[11px] text-slate-500 mt-0.5 capitalize">{user.role?.replace(/_/g, ' ')}</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          {NAV_ITEMS.map((item) => (
            <NavItem key={item.to} item={item} />
          ))}
        </nav>

        <div className="p-4 border-t border-slate-100">
          <div className="flex items-center gap-3 px-2 py-2 mb-2">
            <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-xs font-semibold text-slate-700">
              {staffName.split(' ').map((part) => part[0]).join('').slice(0, 2)}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium text-slate-800 truncate">{staffName}</p>
              <p className="text-[11px] text-slate-500 truncate">{user.email}</p>
            </div>
          </div>
          <Button variant="ghost" size="sm" className="w-full justify-start text-slate-600" onClick={handleLogout}>
            Sign out
          </Button>
        </div>
      </aside>

      <main className="flex-1 overflow-auto">
        <div className="max-w-[1180px] mx-auto px-8 py-7">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
