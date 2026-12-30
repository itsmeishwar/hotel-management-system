import { useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useHotelData } from '../context/HotelDataContext';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Icon } from '../components/ui/Icon';
import { PhotoImage } from '../components/ui/PhotoImage';
import { ROLE_LABELS } from '../data/demoHotel';

const DEMO_PASSWORD = 'admin123';

export default function Login() {
  const { user, loading, login } = useAuth();
  const { data } = useHotelData();
  const location = useLocation();
  const [email, setEmail] = useState('frontdesk@hotel.com');
  const [password, setPassword] = useState(DEMO_PASSWORD);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (loading) return <div className="min-h-screen grid place-items-center text-sm text-slate-500">Loading your hotel…</div>;
  if (user) return <Navigate to={location.state?.from?.pathname || '/'} replace />;

  const handleSubmit = (event) => {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      login(email, password);
    } catch (loginError) {
      setError(loginError.message);
    } finally {
      setSubmitting(false);
    }
  };

  const selectRole = (member) => {
    setEmail(member.email);
    setPassword(DEMO_PASSWORD);
    setError('');
  };

  return (
    <div className="min-h-screen bg-white lg:grid lg:grid-cols-[1.05fr_.95fr]">
      <section className="relative hidden min-h-screen overflow-hidden bg-emerald-950 lg:block">
        <PhotoImage
          src="https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1800&q=85"
          alt="A warmly lit hotel resort at dusk"
          credit
          className="absolute inset-0 h-full w-full"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-emerald-950/90 via-emerald-950/30 to-emerald-950/25" />
        <div className="relative flex min-h-screen flex-col justify-between p-12 xl:p-16">
          <div className="flex items-center gap-3 text-white">
            <div className="brand-mark border border-white/20 bg-white/10">G</div>
            <span className="font-serif text-lg font-semibold">{data?.property.name}</span>
          </div>
          <div className="max-w-2xl pb-8">
            <span className="rounded-full border border-white/25 bg-white/10 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/90">A thoughtful stay, beautifully run</span>
            <h1 className="mt-6 font-serif text-5xl font-medium leading-[1.12] text-white xl:text-6xl">Everything in its place. Every guest remembered.</h1>
            <p className="mt-5 max-w-xl text-sm leading-7 text-white/75">A calm, connected workspace for the people who make every stay feel effortless.</p>
            <div className="mt-9 flex items-center gap-3 text-xs text-white/70">
              <span className="flex -space-x-2">
                {['E', 'M', 'O'].map((letter) => <span key={letter} className="grid h-8 w-8 place-items-center rounded-full border-2 border-emerald-950 bg-white/20 font-semibold text-white">{letter}</span>)}
              </span>
              <span>One hotel team, working as one</span>
            </div>
          </div>
          <div className="flex items-center gap-2 text-[11px] text-white/60"><Icon name="ShieldCheck" size={14} /> Private local demo · no live guest data</div>
        </div>
      </section>

      <main className="flex min-h-screen items-center justify-center px-5 py-10 sm:px-10">
        <div className="w-full max-w-[420px]">
          <div className="mb-9 lg:hidden">
            <div className="brand-mark mb-5">G</div>
            <p className="font-serif text-xl font-semibold text-slate-900">{data?.property.name}</p>
          </div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-800">Welcome to the team</p>
          <h2 className="mt-2 font-serif text-3xl font-semibold text-slate-900">Sign in to your workspace</h2>
          <p className="mt-2 text-sm text-slate-500">Choose a demo role or enter a staff account below.</p>

          <div className="mt-7">
            <p className="field-label">Preview a role</p>
            <div className="grid grid-cols-2 gap-2">
              {(data?.staff || []).filter((member) => member.active).map((member) => (
                <button
                  type="button"
                  key={member.id}
                  onClick={() => selectRole(member)}
                  className={`flex items-center gap-2 rounded-xl border p-2.5 text-left transition-colors ${email === member.email ? 'border-emerald-700 bg-emerald-50' : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'}`}
                >
                  <span className="avatar h-8 w-8">{member.firstName[0]}{member.lastName[0]}</span>
                  <span className="min-w-0">
                    <span className="block truncate text-xs font-semibold text-slate-800">{ROLE_LABELS[member.role]}</span>
                    <span className="block truncate text-[10px] text-slate-500">{member.firstName}</span>
                  </span>
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <Input label="Staff email" type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} required />
            <Input label="Demo password" type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required />
            {error && <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs text-rose-800">{error}</p>}
            <Button type="submit" className="mt-2 w-full" disabled={submitting}>
              {submitting ? 'Opening workspace…' : 'Continue to hotel'}
              {!submitting && <Icon name="ArrowRight" size={16} />}
            </Button>
          </form>

          <div className="mt-5 rounded-xl bg-slate-50 p-3.5 text-xs leading-5 text-slate-500">
            <p className="font-semibold text-slate-700">Demo password for every role</p>
            <p><code className="font-semibold text-slate-700">admin123</code> · This app stores sample changes only in this browser.</p>
          </div>
          <p className="mt-8 text-center text-[10px] text-slate-400">Photography via Unsplash · images can be unavailable offline</p>
        </div>
      </main>
    </div>
  );
}
