import { useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useHotelData } from '../context/HotelDataContext';
import { Icon } from '../components/ui/Icon';
import { PhotoImage } from '../components/ui/PhotoImage';
import { ROLE_LABELS } from '../data/demoHotel';

const ROLE_ICONS = {
  manager: 'LayoutDashboard',
  front_desk: 'DoorOpen',
  housekeeping: 'Sparkles',
  maintenance: 'Wrench',
  finance: 'WalletCards',
  restaurant_staff: 'UtensilsCrossed'
};

export default function Login() {
  const { user, loading, login } = useAuth();
  const { data } = useHotelData();
  const location = useLocation();
  const [error, setError] = useState('');

  if (loading) return <div className="min-h-screen grid place-items-center text-sm text-slate-500">Loading your hotel…</div>;
  if (user) return <Navigate to={location.state?.from?.pathname || '/'} replace />;

  const enterWorkspace = (member) => {
    setError('');
    try {
      login(member.email);
    } catch (loginError) {
      setError(loginError.message);
    }
  };

  return (
    <div className="login-page min-h-screen bg-white lg:grid lg:grid-cols-[1.08fr_.92fr]">
      <section className="login-landscape relative hidden min-h-screen overflow-hidden bg-emerald-950 lg:block">
        <PhotoImage
          src="https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=2000&q=90"
          alt="Sunrise over a Himalayan mountain range"
          className="absolute inset-0 h-full w-full"
        />
        <div className="login-landscape-shade absolute inset-0" />
        <div className="relative flex min-h-screen flex-col justify-between p-12 xl:p-16">
          <div className="flex items-center gap-3 text-white">
            <div className="brand-mark brand-mark-light">M</div>
            <span className="font-serif text-lg font-semibold">{data?.property.name}</span>
          </div>
          <div className="max-w-2xl pb-8">
            <span className="login-kicker">Pokhara · Nepal · 28° North</span>
            <h1 className="mt-6 max-w-xl font-serif text-5xl font-medium leading-[1.08] text-white xl:text-6xl">A quieter kind of extraordinary.</h1>
            <p className="mt-5 max-w-lg text-sm leading-7 text-white/80">Thoughtful hospitality, shaped by the Himalaya and the people who call it home.</p>
            <div className="mt-8 flex flex-wrap gap-2 text-[10px] uppercase tracking-[0.14em] text-white/80">
              <span className="login-place">Annapurna</span><span className="login-place">Machhapuchhre</span><span className="login-place">Phewa Lake</span>
            </div>
          </div>
          <div className="flex items-center gap-2 text-[11px] text-white/65"><Icon name="ShieldCheck" size={14} /> Private local workspace · sample data only</div>
        </div>
      </section>

      <main className="login-form-side flex min-h-screen items-center justify-center px-5 py-10 sm:px-10">
        <div className="w-full max-w-[460px]">
          <div className="mb-9 lg:hidden">
            <div className="brand-mark mb-5">M</div>
            <p className="font-serif text-xl font-semibold text-slate-900">{data?.property.name}</p>
            <p className="mt-1 text-xs text-slate-500">Pokhara · Gandaki Province · Nepal</p>
          </div>
          <p className="login-overline">HOUSE OPERATIONS</p>
          <h2 className="mt-2 font-serif text-[34px] font-medium leading-tight text-slate-900">Welcome back.</h2>
          <p className="mt-2 text-sm text-slate-500">Choose your team workspace to continue.</p>

          <div className="mt-8">
            <div className="mb-3 flex items-center justify-between">
              <p className="field-label mb-0">Your department</p>
              <span className="text-[10px] uppercase tracking-[0.12em] text-slate-400">{(data?.staff || []).filter((member) => member.active).length} workspaces</span>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {(data?.staff || []).filter((member) => member.active).map((member) => (
                <button
                  type="button"
                  key={member.id}
                  onClick={() => enterWorkspace(member)}
                  className="role-card flex min-h-[72px] items-center gap-3 rounded-xl border p-3 text-left transition-all"
                >
                  <span className="role-card-icon"><Icon name={ROLE_ICONS[member.role] || 'UsersRound'} size={17} /></span>
                  <span className="min-w-0">
                    <span className="block truncate text-xs font-semibold text-slate-800">{ROLE_LABELS[member.role]}</span>
                    <span className="mt-0.5 block truncate text-[10px] text-slate-500">{member.firstName} {member.lastName}</span>
                  </span>
                  <Icon name="ArrowRight" size={14} className="role-card-arrow ml-auto shrink-0" />
                </button>
              ))}
            </div>
          </div>

          {error && <p role="alert" className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs text-rose-800">{error}</p>}
          <p className="mt-7 flex items-center gap-2 border-t border-stone-200 pt-4 text-[10px] leading-5 text-slate-400"><Icon name="ShieldCheck" size={13} /> Demo profiles only. Work stays on this device.</p>
        </div>
      </main>
    </div>
  );
}
