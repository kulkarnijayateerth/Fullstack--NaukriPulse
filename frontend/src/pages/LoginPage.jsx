import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Briefcase,
  Building2,
  CheckCircle2,
  AlertCircle,
  LifeBuoy,
  ShieldCheck,
  Mail,
  Lock,
  User,
  LogIn,
  UserPlus,
} from 'lucide-react';
import InteractiveLogo from '../components/InteractiveLogo';
import { useAuth } from '../context/AuthContext';
import loginCareerHero from '../assets/login-career-hero.jpg';

export default function LoginPage() {
  const { isAuthenticated, login, register } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login');
  const [role, setRole] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      if (mode === 'register') {
        await register({ name, email, password, role: role || 'job_seeker' });
      } else {
        await login({ email, password, role: role || undefined });
      }
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.message || 'Authentication failed. Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      style={{ backgroundImage: `url(${loginCareerHero})` }}
      className="relative flex min-h-[calc(100vh-4rem)] items-center justify-center bg-slate-950 bg-cover bg-center bg-no-repeat px-4 py-12"
    >
      <div className="pointer-events-none absolute inset-0 bg-slate-950/35" />
      <div className="relative z-10 w-full max-w-md rounded-3xl bg-white/95 p-8 shadow-2xl shadow-slate-950/40 ring-1 ring-white/40 backdrop-blur-md">
        <div className="flex flex-col items-center text-center">
          <InteractiveLogo variant="card" navigateOnClick={false} />
          <h1 className="mt-6 text-2xl font-extrabold tracking-tight text-slate-900">
            Welcome to India&apos;s Career Hub
          </h1>
          <p className="mt-1.5 text-sm text-slate-500">
            {mode === 'login'
              ? 'Sign in with your email and password to continue.'
              : 'Create a free NaukriPulse account in seconds.'}
          </p>
        </div>

        {/* Sign In / Create Account Toggle */}
        <div className="mt-6 grid grid-cols-2 rounded-2xl bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setRole('');
              setError('');
            }}
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold transition-all ${
              mode === 'login'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <LogIn className="h-3.5 w-3.5" />
            <span>Sign In</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setRole((prev) => prev || 'job_seeker');
              setError('');
            }}
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold transition-all ${
              mode === 'register'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <UserPlus className="h-3.5 w-3.5" />
            <span>Create Account</span>
          </button>
        </div>

        {/* Role Selector */}
        <div className="mt-5">
          <div className="flex items-center justify-between">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
              {mode === 'login' ? 'Role (Optional on Sign In)' : 'I am registering as'}
            </label>
            {mode === 'login' && role && (
              <button
                type="button"
                onClick={() => setRole('')}
                className="text-[11px] font-semibold text-blue-600 hover:underline"
              >
                Keep saved role
              </button>
            )}
          </div>
          <div className="mt-2 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setRole('job_seeker')}
              className={`relative flex flex-col items-start rounded-2xl border p-3.5 text-left transition-all ${
                (mode === 'register' ? (role || 'job_seeker') === 'job_seeker' : role === 'job_seeker')
                  ? 'border-blue-600 bg-blue-50/70 ring-2 ring-blue-600/20'
                  : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              <div className="flex w-full items-center justify-between">
                <Briefcase
                  className={`h-5 w-5 ${
                    (mode === 'register' ? (role || 'job_seeker') === 'job_seeker' : role === 'job_seeker')
                      ? 'text-blue-600'
                      : 'text-slate-400'
                  }`}
                />
                {(mode === 'register' ? (role || 'job_seeker') === 'job_seeker' : role === 'job_seeker') && (
                  <CheckCircle2 className="h-4 w-4 text-blue-600" />
                )}
              </div>
              <span className="mt-2 text-sm font-bold text-slate-900">Job Seeker</span>
              <span className="text-xs text-slate-500">Search &amp; apply to roles</span>
            </button>

            <button
              type="button"
              onClick={() => setRole('employer')}
              className={`relative flex flex-col items-start rounded-2xl border p-3.5 text-left transition-all ${
                role === 'employer'
                  ? 'border-blue-600 bg-blue-50/70 ring-2 ring-blue-600/20'
                  : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              <div className="flex w-full items-center justify-between">
                <Building2
                  className={`h-5 w-5 ${role === 'employer' ? 'text-blue-600' : 'text-slate-400'}`}
                />
                {role === 'employer' && <CheckCircle2 className="h-4 w-4 text-blue-600" />}
              </div>
              <span className="mt-2 text-sm font-bold text-slate-900">Employer</span>
              <span className="text-xs text-slate-500">Post openings &amp; hire</span>
            </button>
          </div>
        </div>

        {/* Error Banner */}
        {error && (
          <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-800">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
            <div className="flex-1">
              <p className="font-semibold">Authentication Error</p>
              <p className="mt-0.5 text-xs text-rose-700">{error}</p>
              {mode === 'register' && error.toLowerCase().includes('already exists') && (
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setError('');
                  }}
                  className="mt-2 inline-flex items-center rounded-lg bg-rose-700 px-3 py-1 text-xs font-bold text-white hover:bg-rose-800"
                >
                  Switch to Sign In
                </button>
              )}
            </div>
          </div>
        )}

        {/* Email & Password Form */}
        <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
          {mode === 'register' && (
            <div>
              <label className="block text-xs font-bold uppercase text-slate-500">
                Full Name
              </label>
              <div className="mt-1 flex items-center gap-2 rounded-xl border border-slate-200 px-3.5 py-2.5 focus-within:border-blue-500">
                <User className="h-4 w-4 text-slate-400" />
                <input
                  required
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Aarav Sharma"
                  className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold uppercase text-slate-500">
              Email Address
            </label>
            <div className="mt-1 flex items-center gap-2 rounded-xl border border-slate-200 px-3.5 py-2.5 focus-within:border-blue-500">
              <Mail className="h-4 w-4 text-slate-400" />
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-500">
              Password
            </label>
            <div className="mt-1 flex items-center gap-2 rounded-xl border border-slate-200 px-3.5 py-2.5 focus-within:border-blue-500">
              <Lock className="h-4 w-4 text-slate-400" />
              <input
                required
                minLength={6}
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white shadow-md transition-colors hover:bg-blue-700 disabled:opacity-60"
          >
            {submitting ? (
              <span>Please wait...</span>
            ) : mode === 'register' ? (
              <>
                <UserPlus className="h-4 w-4" />
                <span>Create Account &amp; Continue</span>
              </>
            ) : (
              <>
                <LogIn className="h-4 w-4" />
                <span>Sign In to NaukriPulse</span>
              </>
            )}
          </button>
        </form>

        <div className="mt-6 flex items-center justify-center gap-1.5 text-xs text-slate-400">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
          <span>7-day encrypted JWT session · You can switch roles anytime</span>
        </div>

        {/* Guest Issue Desk Link */}
        <div className="mt-5 border-t border-slate-100 pt-5 text-center">
          <Link
            to="/issues"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-800"
          >
            <LifeBuoy className="h-3.5 w-3.5" />
            <span>Trouble signing in? Get instant help at the Issue &amp; Solution Desk</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
