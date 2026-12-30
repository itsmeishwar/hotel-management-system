import { useState } from 'react';
import { NavLink, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useHotelData } from '../context/HotelDataContext';
import { ROLE_LABELS } from '../data/demoHotel';
import { Button } from '../components/ui/Button';
import { Icon } from '../components/ui/Icon';

const NAV_ITEMS = [
  { path: '/overview', label: 'Overview', module: 'overview', icon: 'LayoutDashboard', group: 'Workspace' },
  { path: '/front-desk', label: 'Front desk', module: 'frontdesk', icon: 'DoorOpen', group: 'Workspace' },
  { path: '/reservations', label: 'Reservations', module: 'reservations', icon: 'CalendarDays', group: 'Workspace' },
  { path: '/guests', label: 'Guests', module: 'guests', icon: 'UsersRound', group: 'Workspace' },
  { path: '/rooms', label: 'Rooms', module: 'rooms', icon: 'BedDouble', group: 'Operations' },
  { path: '/housekeeping', label: 'Housekeeping', module: 'housekeeping', icon: 'Sparkles', group: 'Operations' },
  { path: '/maintenance', label: 'Maintenance', module: 'maintenance', icon: 'Wrench', group: 'Operations' },
  { path: '/dining', label: 'Dining & POS', module: 'dining', icon: 'UtensilsCrossed', group: 'Operations' },
  { path: '/finance', label: 'Billing & finance', module: 'finance', icon: 'WalletCards', group: 'Management' },
  { path: '/reports', label: 'Reports', module: 'reports', icon: 'TrendingUp', group: 'Management' },
  { path: '/team', label: 'Team & settings', module: 'team', icon: 'Settings2', group: 'Management' }
];

function Navigation({ mobile = false, onNavigate }) {
  const { canAccess } = useAuth();
  const groups = [...new Set(NAV_ITEMS.map((item) => item.group))];
  return (
    <nav className={`space-y-5 ${mobile ? 'p-4' : 'px-3 py-5'}`} aria-label="Hotel operations">
      {groups.map((group) => {
        const links = NAV_ITEMS.filter((item) => item.group === group && canAccess(item.module));
        if (!links.length) return null;
        return (
          <div key={group}>
            <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">{group}</p>
            <div className="space-y-1">
              {links.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={onNavigate}
                  className={({ isActive }) => `nav-link ${isActive ? 'nav-link-active' : ''}`}
                >
                  <Icon name={item.icon} size={17} />
                  <span>{item.label}</span>
                </NavLink>
              ))}
            </div>
          </div>
        );
      })}
    </nav>
  );
}

function initials(member) {
  return [member?.firstName, member?.lastName].filter(Boolean).map((part) => part[0]).join('').slice(0, 2).toUpperCase();
}

export default function AppShell() {
  const { user, logout, loading } = useAuth();
  const { data, resetData } = useHotelData();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  if (loading) return null;
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;

  const handleReset = () => {
    if (window.confirm('Reset all browser demo changes and restore the sample hotel?')) {
      resetData();
    }
  };
  const switchRole = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-[#f4f1e9] text-slate-900">
      <aside className="sidebar hidden md:flex">
        <div className="brand-block">
          <div className="brand-mark">M</div>
          <div className="min-w-0">
            <p className="font-serif text-[17px] font-semibold leading-tight text-slate-900">{data?.property.name}</p>
            <p className="mt-1 truncate text-[11px] text-slate-500">{data?.property.location}</p>
          </div>
        </div>
        <div className="px-5 pt-4">
          <div className="rounded-lg border border-emerald-100 bg-emerald-50/60 px-3 py-2.5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-amber-200">Private workspace</p>
            <p className="mt-0.5 text-[11px] text-slate-300">Changes save on this device</p>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto"><Navigation /></div>
        <div className="border-t border-slate-100 p-3">
          <button type="button" onClick={switchRole} className="account-row w-full text-left">
            <span className="avatar">{initials(user)}</span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-xs font-semibold text-slate-800">{user.firstName} {user.lastName}</span>
              <span className="mt-0.5 block truncate text-[10px] text-slate-500">{ROLE_LABELS[user.role]}</span>
            </span>
            <Icon name="ChevronDown" size={15} className="text-slate-400" />
          </button>
          <button type="button" onClick={handleReset} className="mt-2 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-[11px] text-slate-500 hover:bg-slate-50 hover:text-slate-800">
            <Icon name="Activity" size={14} /> Reset demo data
          </button>
        </div>
      </aside>

      <div className="md:pl-[256px]">
        <header className="topbar">
          <div className="flex items-center gap-3">
            <button type="button" className="icon-button md:hidden" aria-label="Open navigation" onClick={() => setMobileMenuOpen((open) => !open)}>
              <Icon name={mobileMenuOpen ? 'X' : 'Menu'} />
            </button>
            <div className="md:hidden">
              <p className="font-serif text-sm font-semibold">{data?.property.name}</p>
              <p className="text-[10px] text-slate-500">{ROLE_LABELS[user.role]}</p>
            </div>
            <div className="hidden items-center gap-2 rounded-full border border-stone-200 bg-white/70 px-3 py-1.5 text-[11px] text-slate-500 sm:flex">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-600" />
              Local workspace
            </div>
          </div>
          <div className="flex items-center gap-2 sm:gap-4">
            <p className="hidden text-xs text-slate-500 sm:block">
              {new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric' }).format(new Date())}
            </p>
            <button type="button" className="icon-button relative" aria-label="Notifications">
              <Icon name="Bell" size={17} />
              <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-amber-500" />
            </button>
            <Button size="sm" variant="secondary" className="hidden sm:inline-flex" onClick={switchRole}>
              Switch role
            </Button>
          </div>
        </header>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-40 bg-slate-950/45 md:hidden" onClick={() => setMobileMenuOpen(false)}>
          <div className="mobile-nav-panel h-full w-[290px] overflow-y-auto shadow-xl" onClick={(event) => event.stopPropagation()}>
              <div className="brand-block">
                <div className="brand-mark">M</div>
                <div><p className="font-serif text-base font-semibold">{data?.property.name}</p><p className="text-[11px] text-slate-500">{ROLE_LABELS[user.role]}</p></div>
              </div>
              <Navigation mobile onNavigate={() => setMobileMenuOpen(false)} />
            </div>
          </div>
        )}
        <main className="mx-auto max-w-[1440px] px-4 py-6 sm:px-7 lg:px-9 lg:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
