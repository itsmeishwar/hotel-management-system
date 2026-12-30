import { useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { PROPERTY_NAME } from '../config';

function formatToday() {
  return new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric'
  });
}

export default function Login() {
  const { user, loading, login } = useAuth();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cream-100">
        <p className="text-sm text-ink-muted">Loading…</p>
      </div>
    );
  }

  if (user) {
    return <Navigate to={location.state?.from?.pathname || '/front-desk'} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email, password);
    } catch (err) {
      setError(err.message || 'Could not sign in. Check your email and password.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      <div className="hidden lg:flex lg:w-[56%] bg-emerald-900 text-white p-12 flex-col justify-between">
        <div>
          <p className="text-sm font-medium text-emerald-200">Property Operations</p>
          <h1 className="font-serif text-5xl leading-tight mt-3 max-w-xl text-white">{PROPERTY_NAME}</h1>
        </div>
        <p className="max-w-lg text-emerald-100 leading-7">Reservations, arrivals, rooms, housekeeping, billing, and reporting in one focused workspace.</p>
      </div>
      <div className="w-full lg:w-[44%] mx-auto flex flex-col justify-center px-8 py-12">
        <div className="w-full max-w-md mx-auto">
          <header className="mb-8">
            <p className="text-xs uppercase tracking-widest text-slate-500 mb-2">Staff sign-in</p>
            <h1 className="text-3xl font-serif font-semibold text-slate-900 lg:hidden">{PROPERTY_NAME}</h1>
            <p className="text-sm text-slate-500 mt-2">{formatToday()}</p>
        </header>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@hotel.com"
            required
            autoComplete="username"
          />
          <Input
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="current-password"
          />

          {error && (
            <p className="text-sm text-terracotta bg-terracotta-muted/30 border border-terracotta-muted px-3 py-2 rounded-md">
              {error}
            </p>
          )}

          <Button type="submit" disabled={submitting} className="w-full mt-2">
            {submitting ? 'Signing in…' : 'Sign in to shift'}
          </Button>
        </form>

        <div className="mt-8 p-4 rounded-lg bg-slate-100 border border-slate-200">
          <p className="text-xs font-semibold text-slate-700 mb-3">Demo role</p>
          <div className="grid grid-cols-2 gap-2">
            {[
              ['Front desk', 'frontdesk@hotel.com'],
              ['Housekeeping', 'housekeeping@hotel.com'],
              ['Manager', 'manager@hotel.com'],
              ['Admin', 'admin@hotel.com']
            ].map(([label, demoEmail]) => (
              <button
                key={demoEmail}
                type="button"
                onClick={() => setEmail(demoEmail)}
                className="text-left px-3 py-2 text-xs rounded-md border border-slate-200 bg-white text-slate-700 hover:border-emerald-500 hover:text-emerald-800 transition-colors"
              >
                {label}
              </button>
            ))}
          </div>
          <p className="text-[11px] text-slate-500 mt-3">Password for every demo account: admin123</p>
        </div>
        </div>
      </div>
    </div>
  );
}
