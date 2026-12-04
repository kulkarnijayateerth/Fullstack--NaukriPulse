import { useEffect, useState } from 'react';
import {
  LifeBuoy,
  Send,
  CheckCircle2,
  Sparkles,
  Ticket,
  Clock,
  AlertCircle,
} from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';

const ISSUE_CATEGORIES = [
  { value: 'auth', label: 'Auth & Sign-In' },
  { value: 'job-post', label: 'Job Posting (Employer)' },
  { value: 'application', label: 'Job Applications' },
  { value: 'profile', label: 'Profile & Role Settings' },
  { value: 'general', label: 'General Platform Help' },
];

export default function IssuesPage() {
  const { isAuthenticated } = useAuth();

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('auth');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [latestTicket, setLatestTicket] = useState(null);
  const [communityIssues, setCommunityIssues] = useState([]);
  const [loadingFeed, setLoadingFeed] = useState(true);

  useEffect(() => {
    let active = true;
    async function loadIssues() {
      try {
        const res = await api.getIssues();
        if (active) {
          setCommunityIssues(res.issues || []);
        }
      } catch {
        // Non-blocking feed load
      } finally {
        if (active) setLoadingFeed(false);
      }
    }
    loadIssues();
    return () => {
      active = false;
    };
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await api.createIssue({ title, category, description });
      setLatestTicket(res.issue);
      setCommunityIssues((prev) => [res.issue, ...prev]);
      setTitle('');
      setDescription('');
    } catch (err) {
      setError(err.message || 'Could not submit issue.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col gap-3 rounded-3xl bg-gradient-to-r from-slate-900 via-blue-950 to-indigo-900 p-7 text-white sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-amber-300">
            <LifeBuoy className="h-3.5 w-3.5" />
            <span>Guest &amp; Member Automated Support</span>
          </div>
          <h1 className="mt-3 text-2xl font-extrabold sm:text-3xl">
            Issue &amp; Solution Desk
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-blue-100/90">
            Report any issue—including Sign-In or Registration blockers before logging in—and receive an
            instant, step-by-step diagnostic solution saved to MongoDB.
          </p>
        </div>

        <div className="rounded-2xl bg-white/10 px-4 py-3 text-xs text-blue-100 ring-1 ring-white/15">
          {isAuthenticated
            ? 'Signed in: Tickets are linked to your Profile history.'
            : 'Guest mode active: No login required to report & resolve issues.'}
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* Left: Issue Form */}
        <div className="lg:col-span-5">
          <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
            <h2 className="text-lg font-extrabold text-slate-900">Report an Issue</h2>
            <p className="mt-1 text-xs text-slate-500">
              Our Issue-to-Solution engine analyzes your symptoms immediately.
            </p>

            {error && (
              <div className="mt-4 flex items-center gap-2 rounded-xl bg-rose-50 p-3 text-xs font-medium text-rose-700">
                <AlertCircle className="h-4 w-4 shrink-0" />
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500">
                  Issue Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-800 focus:border-blue-500 focus:outline-none"
                >
                  {ISSUE_CATEGORIES.map((cat) => (
                    <option key={cat.value} value={cat.value}>
                      {cat.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-500">
                  Issue Title
                </label>
                <input
                  required
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Getting 401 unauthorized or 409 conflict on sign-in"
                  className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-500">
                  Describe What Happened
                </label>
                <textarea
                  required
                  rows={5}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Include error messages, HTTP status codes (401, 403, 409), or steps to reproduce..."
                  className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-blue-700 disabled:opacity-60"
              >
                <Send className="h-4 w-4" />
                <span>{submitting ? 'Analyzing & Solving...' : 'Get Instant Solution'}</span>
              </button>
            </form>
          </div>
        </div>

        {/* Right: Active Solution Card + Recent Resolved Community Tickets */}
        <div className="space-y-6 lg:col-span-7">
          {latestTicket && (
            <div className="rounded-3xl border-2 border-emerald-400 bg-gradient-to-br from-emerald-50 via-white to-teal-50 p-6 shadow-md">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-3 py-1 text-xs font-bold text-white">
                    <Ticket className="h-3.5 w-3.5" />
                    {latestTicket.ticketId}
                  </span>
                  <span className="rounded-full bg-blue-100 px-2.5 py-1 text-xs font-bold text-blue-800">
                    Matched: {latestTicket.solution?.matchedCategory || latestTicket.category}
                  </span>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                  <CheckCircle2 className="h-4 w-4" />
                  Resolved in {latestTicket.solution?.estimatedTime || '2 mins'}
                </span>
              </div>

              <h3 className="mt-4 text-lg font-extrabold text-slate-900">
                {latestTicket.solution?.summary}
              </h3>
              <p className="mt-1 text-xs text-slate-500">Ticket: {latestTicket.title}</p>

              <ol className="mt-4 space-y-2.5">
                {latestTicket.solution?.steps?.map((step, index) => (
                  <li
                    key={step}
                    className="flex items-start gap-3 rounded-xl bg-white p-3 text-sm text-slate-700 ring-1 ring-emerald-200/80"
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-xs font-bold text-white">
                      {index + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>

              {latestTicket.solution?.preventionTip && (
                <div className="mt-4 flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-xs text-amber-900 ring-1 ring-amber-200">
                  <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                  <span>
                    <strong>Prevention Tip:</strong> {latestTicket.solution.preventionTip}
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Recent Resolved Community Tickets */}
          <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-slate-900">
                Recent Resolved Community Tickets
              </h2>
              <span className="text-xs font-semibold text-slate-500">
                {communityIssues.length} tickets
              </span>
            </div>

            {loadingFeed ? (
              <p className="mt-4 text-sm text-slate-500">Loading community resolutions...</p>
            ) : communityIssues.length === 0 ? (
              <p className="mt-4 text-sm text-slate-500">
                No tickets yet. Submit your first question on the left!
              </p>
            ) : (
              <div className="mt-4 space-y-4">
                {communityIssues.map((ticket) => (
                  <article
                    key={ticket._id}
                    className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="rounded-md bg-slate-900 px-2 py-0.5 font-mono text-[11px] font-bold text-white">
                          {ticket.ticketId}
                        </span>
                        <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-[11px] font-bold text-blue-800">
                          {ticket.solution?.matchedCategory || ticket.category}
                        </span>
                      </div>
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                        <Clock className="h-3 w-3" />
                        {ticket.status}
                      </span>
                    </div>

                    <h3 className="mt-2.5 text-sm font-bold text-slate-900">{ticket.title}</h3>
                    <p className="mt-1 text-xs text-slate-600">{ticket.solution?.summary}</p>

                    <ul className="mt-2.5 space-y-1 text-xs text-slate-600">
                      {ticket.solution?.steps?.slice(0, 3).map((step, idx) => (
                        <li key={step} className="flex items-start gap-1.5">
                          <span className="font-bold text-blue-600">{idx + 1}.</span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ul>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
