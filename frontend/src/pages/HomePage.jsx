import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  MapPin,
  Briefcase,
  IndianRupee,
  ArrowRight,
  Sparkles,
  LifeBuoy,
  CheckCircle2,
} from 'lucide-react';
import InteractiveLogo from '../components/InteractiveLogo';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';

const INDIAN_CITIES = ['All', 'Bengaluru', 'Hubballi', 'Mumbai', 'Hyderabad', 'Delhi NCR', 'Remote'];

const CATEGORY_CHIPS = [
  { label: 'Full-Stack', q: 'Full-Stack', location: 'All' },
  { label: 'React & Vite', q: 'React', location: 'All' },
  { label: 'Node.js', q: 'Node.js', location: 'All' },
  { label: 'Bengaluru Tech', q: '', location: 'Bengaluru' },
  { label: 'Hubballi Hub', q: '', location: 'Hubballi' },
  { label: 'Remote India', q: '', location: 'Remote' },
  { label: 'QA & Postman', q: 'Postman', location: 'All' },
];

export default function HomePage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [location, setLocation] = useState('All');
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      setError('');
      try {
        const res = await api.getJobs({ q: query, location, limit: 6 });
        if (active) {
          setJobs(res.jobs || []);
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Could not load featured jobs.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }, 220);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query, location]);

  function handleSearchSubmit(event) {
    event.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    if (location && location !== 'All') params.set('location', location);
    navigate(`/jobs${params.toString() ? `?${params.toString()}` : ''}`);
  }

  function applyChip(chip) {
    setQuery(chip.q);
    setLocation(chip.location);
  }

  return (
    <div className="pb-16">
      {/* Naukri-Style Hero Banner */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-900 py-14 text-white sm:py-20">
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-blue-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-cyan-400/15 blur-3xl" />

        <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center text-center">
            <InteractiveLogo variant="hero" />

            <h1 className="mt-7 max-w-3xl text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
              Find your next high-impact role across India
            </h1>
            <p className="mt-3 max-w-2xl text-sm text-blue-100/90 sm:text-base">
              Welcome back, <span className="font-semibold text-white">{user?.name}</span>. Explore
              verified engineering &amp; product openings from Bengaluru to Hubballi, Mumbai,
              Hyderabad, Delhi NCR, and Remote teams.
            </p>

            {/* Live Search Bar */}
            <form
              onSubmit={handleSearchSubmit}
              className="mt-8 flex w-full max-w-4xl flex-col gap-2 rounded-2xl bg-white p-2.5 text-slate-900 shadow-2xl shadow-slate-950/30 sm:flex-row sm:items-center"
            >
              <div className="flex flex-1 items-center gap-2.5 rounded-xl px-3 py-2">
                <Search className="h-5 w-5 shrink-0 text-blue-600" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Enter job title, skill (e.g. React, Node.js, MERN) or company..."
                  className="w-full bg-transparent text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none"
                />
              </div>

              <div className="hidden h-8 w-px bg-slate-200 sm:block" />

              <div className="flex items-center gap-2 rounded-xl px-3 py-2 sm:w-52">
                <MapPin className="h-4 w-4 shrink-0 text-slate-400" />
                <select
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  aria-label="Filter by Indian city"
                  className="w-full bg-transparent text-sm font-medium text-slate-700 focus:outline-none"
                >
                  {INDIAN_CITIES.map((city) => (
                    <option key={city} value={city}>
                      {city === 'All' ? 'All Indian Cities' : city}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-bold text-white shadow-md transition-colors hover:bg-blue-700"
              >
                <span>Search Jobs</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            {/* Quick Category Chips */}
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-blue-200">
                <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                Quick filters:
              </span>
              {CATEGORY_CHIPS.map((chip) => {
                const isSelected = query === chip.q && location === chip.location;
                return (
                  <button
                    key={chip.label}
                    type="button"
                    onClick={() => applyChip(chip)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                      isSelected
                        ? 'bg-white text-blue-900 shadow-sm'
                        : 'bg-white/10 text-blue-100 ring-1 ring-white/20 hover:bg-white/20'
                    }`}
                  >
                    {chip.label}
                  </button>
                );
              })}
              {(query || location !== 'All') && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setLocation('All');
                  }}
                  className="rounded-full bg-rose-500/20 px-3 py-1.5 text-xs font-semibold text-rose-100 ring-1 ring-rose-300/30 hover:bg-rose-500/30"
                >
                  Reset
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Featured Jobs Grid */}
      <section className="mx-auto mt-10 max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 sm:text-2xl">
              {query || location !== 'All' ? 'Live Matching Openings' : 'Featured Tech Openings'}
            </h2>
            <p className="text-sm text-slate-500">
              {loading
                ? 'Searching MongoDB job board...'
                : `Showing ${jobs.length} verified ${jobs.length === 1 ? 'role' : 'roles'}`}
            </p>
          </div>
          <Link
            to="/jobs"
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
          >
            <span>Explore All Jobs</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {error && (
          <div className="mt-6 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
            {error}
          </div>
        )}

        {!loading && jobs.length === 0 ? (
          <div className="mt-6 rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center">
            <Briefcase className="mx-auto h-10 w-10 text-slate-300" />
            <h3 className="mt-3 text-base font-bold text-slate-800">No jobs matched your filter</h3>
            <p className="mt-1 text-sm text-slate-500">
              Try clearing your city filter or searching another skill like React, Node.js, or Postman.
            </p>
          </div>
        ) : (
          <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {jobs.map((job) => (
              <article
                key={job._id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="inline-flex rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-700">
                      {job.employmentType || 'Full-time'}
                    </span>
                    {job.hasApplied && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Applied
                      </span>
                    )}
                  </div>

                  <h3 className="mt-3 text-lg font-bold text-slate-900">{job.title}</h3>
                  <p className="text-sm font-semibold text-slate-600">{job.company}</p>

                  <div className="mt-3 flex flex-wrap gap-3 text-xs font-medium text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-slate-400" />
                      {job.location}
                    </span>
                    <span className="inline-flex items-center gap-1 text-emerald-700">
                      <IndianRupee className="h-3.5 w-3.5" />
                      {job.salaryRange}
                    </span>
                  </div>

                  <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-slate-500">
                    {job.description}
                  </p>

                  {Array.isArray(job.skills) && job.skills.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {job.skills.slice(0, 3).map((skill) => (
                        <span
                          key={skill}
                          className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-5 border-t border-slate-100 pt-3.5">
                  <Link
                    to={`/jobs?q=${encodeURIComponent(job.title)}`}
                    className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-800"
                  >
                    <span>View details &amp; apply</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Direct CTA Banner to Issue & Solution Desk */}
      <section className="mx-auto mt-12 max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-gradient-to-r from-amber-50 via-orange-50 to-rose-50 p-7 ring-1 ring-amber-200/80 sm:flex-row sm:items-center">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-500 text-white shadow-md">
              <LifeBuoy className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">
                Stuck with Sign-In, Job Posting, or Applications?
              </h2>
              <p className="mt-1 max-w-2xl text-sm text-slate-600">
                Visit the NaukriPulse Automated Issue &amp; Solution Desk for instant, step-by-step
                diagnostics saved directly to your ticket history.
              </p>
            </div>
          </div>

          <Link
            to="/issues"
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-blue-700"
          >
            <span>Open Issue &amp; Solution Desk</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
