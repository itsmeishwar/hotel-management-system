import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { useHotelData } from './context/HotelDataContext';
import AppShell from './layouts/AppShell';
import Login from './pages/Login';
import Overview from './pages/Overview';
import FrontDesk from './pages/FrontDesk';
import Reservations from './pages/Reservations';
import Guests from './pages/Guests';
import Rooms from './pages/Rooms';
import Housekeeping from './pages/Housekeeping';
import Maintenance from './pages/Maintenance';
import Dining from './pages/Dining';
import Billing from './pages/Billing';
import Reports from './pages/Reports';
import Team from './pages/Team';

function LoadingPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <div className="text-center">
        <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-2 border-emerald-100 border-t-emerald-800" />
        <p className="text-sm text-slate-500">Preparing your hotel workspace…</p>
      </div>
    </div>
  );
}

function RoleRoute({ module, children }) {
  const { user, loading, canAccess } = useAuth();
  if (loading) return <LoadingPage />;
  if (!user) return <Navigate to="/login" replace />;
  if (!canAccess(module)) return <Navigate to="/overview" replace />;
  return children;
}

function HomeRedirect() {
  const { user, loading } = useAuth();
  if (loading) return <LoadingPage />;
  if (!user) return <Navigate to="/login" replace />;
  const firstModule = {
    front_desk: 'front-desk',
    reservations: 'reservations',
    housekeeping: 'housekeeping',
    maintenance: 'maintenance',
    finance: 'finance',
    f_and_b_manager: 'dining',
    restaurant_staff: 'dining'
  }[user.role] || 'overview';
  return <Navigate to={`/${firstModule}`} replace />;
}

function StorageRecovery() {
  const { storageError, resetData } = useHotelData();
  if (!storageError) return null;
  return (
    <div className="min-h-screen grid place-items-center bg-slate-50 p-6">
      <div className="max-w-lg rounded-2xl border border-rose-200 bg-white p-8 shadow-card">
        <p className="text-xs font-bold uppercase tracking-widest text-rose-700">Saved demo data needs attention</p>
        <h1 className="mt-3 font-serif text-2xl font-semibold text-slate-900">Unable to open the local workspace</h1>
        <p className="mt-3 text-sm leading-6 text-slate-600">{storageError}</p>
        <p className="mt-2 text-xs text-slate-500">Resetting replaces this browser’s demo data with a fresh sample hotel.</p>
        <button type="button" className="btn-primary mt-6" onClick={resetData}>Reset to demo data</button>
      </div>
    </div>
  );
}

function AppRoutes() {
  const { storageError } = useHotelData();
  if (storageError) return <StorageRecovery />;
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<AppShell />}>
          <Route index element={<HomeRedirect />} />
          <Route path="overview" element={<RoleRoute module="overview"><Overview /></RoleRoute>} />
          <Route path="front-desk" element={<RoleRoute module="frontdesk"><FrontDesk /></RoleRoute>} />
          <Route path="reservations" element={<RoleRoute module="reservations"><Reservations /></RoleRoute>} />
          <Route path="guests" element={<RoleRoute module="guests"><Guests /></RoleRoute>} />
          <Route path="rooms" element={<RoleRoute module="rooms"><Rooms /></RoleRoute>} />
          <Route path="housekeeping" element={<RoleRoute module="housekeeping"><Housekeeping /></RoleRoute>} />
          <Route path="maintenance" element={<RoleRoute module="maintenance"><Maintenance /></RoleRoute>} />
          <Route path="dining" element={<RoleRoute module="dining"><Dining /></RoleRoute>} />
          <Route path="finance" element={<RoleRoute module="finance"><Billing /></RoleRoute>} />
          <Route path="reports" element={<RoleRoute module="reports"><Reports /></RoleRoute>} />
          <Route path="team" element={<RoleRoute module="team"><Team /></RoleRoute>} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default function App() {
  return <AppRoutes />;
}
