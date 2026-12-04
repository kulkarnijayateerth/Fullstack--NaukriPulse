import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Briefcase, LifeBuoy, LogOut, UserCircle2, Home, LogIn, Bell } from 'lucide-react';
import InteractiveLogo from './InteractiveLogo';
import { useAuth } from '../context/AuthContext';
import { api } from '../api/client';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [pendingApplicants, setPendingApplicants] = useState(0);

  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'employer') {
      setPendingApplicants(0);
      return undefined;
    }

    let active = true;
    async function fetchUpdates() {
      try {
        const res = await api.getEmployerApplications();
        if (active) {
          setPendingApplicants(res?.summary?.pending || 0);
        }
      } catch {
        // Ignore transient polling failures
      }
    }

    fetchUpdates();
    const timer = setInterval(fetchUpdates, 15000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [isAuthenticated, user?.role, location.pathname]);

  function handleLogout() {
    logout();
    navigate('/login');
  }

  const navLinkClass = ({ isActive }) =>
    `inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
      isActive
        ? 'bg-blue-50 text-blue-700'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6 lg:px-8">
        <InteractiveLogo variant="navbar" navigateOnClick={isAuthenticated} />

        <nav className="flex items-center gap-1 sm:gap-2">
          {isAuthenticated && (
            <>
              <NavLink to="/" end className={navLinkClass}>
                <Home className="h-4 w-4" />
                <span className="hidden sm:inline">Home</span>
              </NavLink>
              <NavLink to="/jobs" className={navLinkClass}>
                <Briefcase className="h-4 w-4" />
                <span>Jobs</span>
                {user?.role === 'employer' && pendingApplicants > 0 && (
                  <span
                    title={`${pendingApplicants} pending job application(s) to review`}
                    className="inline-flex items-center gap-1 rounded-full bg-amber-500 px-1.5 py-0.5 text-[10px] font-bold text-white"
                  >
                    <Bell className="h-2.5 w-2.5" />
                    {pendingApplicants}
                  </span>
                )}
              </NavLink>
            </>
          )}

          <NavLink to="/issues" className={navLinkClass}>
            <LifeBuoy className="h-4 w-4" />
            <span>Issue Desk</span>
          </NavLink>

          {isAuthenticated ? (
            <>
              <NavLink to="/profile" className={navLinkClass}>
                {user?.avatar ? (
                  <img
                    src={user.avatar}
                    alt={user.name}
                    className="h-5 w-5 rounded-full object-cover ring-1 ring-slate-300"
                  />
                ) : (
                  <UserCircle2 className="h-4 w-4" />
                )}
                <span className="hidden md:inline">{user?.name?.split(' ')[0] || 'Profile'}</span>
                <span
                  className={`hidden rounded-full px-2 py-0.5 text-[10px] font-bold uppercase lg:inline-block ${
                    user?.role === 'employer'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-emerald-100 text-emerald-800'
                  }`}
                >
                  {user?.role === 'employer' ? 'Employer' : 'Seeker'}
                </span>
              </NavLink>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-600 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700"
            >
              <LogIn className="h-4 w-4" />
              <span>Sign In</span>
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
