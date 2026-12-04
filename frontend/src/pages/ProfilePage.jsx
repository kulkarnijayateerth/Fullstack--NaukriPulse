import { useEffect, useState } from 'react';
import {
  Save,
  Briefcase,
  LifeBuoy,
  CheckCircle2,
  MapPin,
  IndianRupee,
  Ticket,
  AlertCircle,
  Users,
  Check,
  XCircle,
} from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function ProfilePage() {
  const { user, updateProfile } = useAuth();

  const [name, setName] = useState(user?.name || '');
  const [headline, setHeadline] = useState(user?.headline || '');
  const [role, setRole] = useState(user?.role || 'job_seeker');
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');
  const [saveError, setSaveError] = useState('');

  const isEmployer = user?.role === 'employer';
  const [activeTab, setActiveTab] = useState(isEmployer ? 'incoming' : 'applications');
  const [applications, setApplications] = useState([]);
  const [incomingApps, setIncomingApps] = useState([]);
  const [myIssues, setMyIssues] = useState([]);
  const [loadingActivity, setLoadingActivity] = useState(true);
  const [updatingAppId, setUpdatingAppId] = useState('');

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setHeadline(user.headline || '');
      setRole(user.role || 'job_seeker');
    }
  }, [user]);

  useEffect(() => {
    let active = true;
    async function loadActivity() {
      setLoadingActivity(true);
      try {
        const requests = [
          api.getMyApplications(),
          api.getIssues({ mine: true }),
          isEmployer ? api.getEmployerApplications() : Promise.resolve({ applications: [] }),
        ];
        const [appsRes, issuesRes, empAppsRes] = await Promise.all(requests);
        if (active) {
          setApplications(appsRes.applications || []);
          setMyIssues(issuesRes.issues || []);
          setIncomingApps(empAppsRes.applications || []);
        }
      } catch {
        // Ignore transient fetch issues cleanly
      } finally {
        if (active) setLoadingActivity(false);
      }
    }
    loadActivity();
    return () => {
      active = false;
    };
  }, [isEmployer]);

  async function handleApplicationDecision(applicationId, status) {
    setUpdatingAppId(applicationId);
    try {
      const res = await api.updateApplicationStatus(applicationId, status);
      setIncomingApps((prev) =>
        prev.map((app) => (app._id === applicationId ? res.application : app))
      );
    } catch {
      // Non-blocking
    } finally {
      setUpdatingAppId('');
    }
  }

  async function handleSaveProfile(event) {
    event.preventDefault();
    setSaving(true);
    setSaveMessage('');
    setSaveError('');
    try {
      await updateProfile({ name, headline, role });
      setSaveMessage('Profile updated and synced with MongoDB.');
    } catch (err) {
      setSaveError(err.message || 'Could not update profile.');
    } finally {
      setSaving(false);
    }
  }

  const statusBadgeClass = (status) => {
    if (status === 'shortlisted' || status === 'accepted') return 'bg-emerald-100 text-emerald-800';
    if (status === 'rejected') return 'bg-rose-100 text-rose-800';
    return 'bg-blue-100 text-blue-800';
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Profile Card & Editor */}
        <div className="lg:col-span-4">
          <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
            <div className="flex items-center gap-4">
              {user?.avatar ? (
                <img
                  src={user.avatar}
                  alt={user.name}
                  className="h-16 w-16 rounded-2xl object-cover ring-2 ring-blue-100"
                />
              ) : (
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-600 text-xl font-extrabold text-white">
                  {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                </div>
              )}
              <div className="min-w-0">
                <h1 className="truncate text-lg font-extrabold text-slate-900">{user?.name}</h1>
                <p className="truncate text-xs text-slate-500">{user?.email}</p>
                <span
                  className={`mt-1.5 inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                    user?.role === 'employer'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-emerald-100 text-emerald-800'
                  }`}
                >
                  {user?.role === 'employer' ? 'Employer' : 'Job Seeker'}
                </span>
              </div>
            </div>

            {saveMessage && (
              <div className="mt-4 flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-xs font-medium text-emerald-800">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                {saveMessage}
              </div>
            )}

            {saveError && (
              <div className="mt-4 flex items-center gap-2 rounded-xl bg-rose-50 p-3 text-xs font-medium text-rose-700">
                <AlertCircle className="h-4 w-4 shrink-0" />
                {saveError}
              </div>
            )}

            <form onSubmit={handleSaveProfile} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500">
                  Full Name
                </label>
                <input
                  required
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-500">
                  Career Headline
                </label>
                <textarea
                  rows={3}
                  value={headline}
                  onChange={(e) => setHeadline(e.target.value)}
                  placeholder="e.g. Full-Stack MERN Engineer | React, Node.js, Bengaluru"
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-500">
                  Account Role
                </label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium focus:border-blue-500 focus:outline-none"
                >
                  <option value="job_seeker">Job Seeker</option>
                  <option value="employer">Employer</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-60"
              >
                <Save className="h-4 w-4" />
                <span>{saving ? 'Saving...' : 'Save Changes'}</span>
              </button>
            </form>
          </div>
        </div>

        {/* Activity History Tabs */}
        <div className="lg:col-span-8">
          <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
            <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-4">
              {isEmployer && (
                <button
                  type="button"
                  onClick={() => setActiveTab('incoming')}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition-colors ${
                    activeTab === 'incoming'
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  <Users className="h-4 w-4" />
                  <span>Incoming Applicants ({incomingApps.length})</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setActiveTab('applications')}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition-colors ${
                  activeTab === 'applications'
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                <Briefcase className="h-4 w-4" />
                <span>My Job Applications ({applications.length})</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('issues')}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition-colors ${
                  activeTab === 'issues'
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                <LifeBuoy className="h-4 w-4" />
                <span>My Issue Tickets &amp; Solutions ({myIssues.length})</span>
              </button>
            </div>

            {loadingActivity ? (
              <p className="py-8 text-center text-sm text-slate-500">
                Loading your NaukriPulse activity history...
              </p>
            ) : activeTab === 'incoming' && isEmployer ? (
              incomingApps.length === 0 ? (
                <div className="py-10 text-center">
                  <Users className="mx-auto h-10 w-10 text-slate-300" />
                  <p className="mt-3 text-sm font-bold text-slate-700">No incoming applications yet</p>
                  <p className="mt-1 text-xs text-slate-500">
                    Candidates who apply to your posted jobs will appear here for review.
                  </p>
                </div>
              ) : (
                <div className="mt-5 space-y-4">
                  {incomingApps.map((app) => (
                    <article
                      key={app._id}
                      className="rounded-2xl border border-slate-200 p-4 transition-colors hover:border-blue-200"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <h3 className="text-base font-bold text-slate-900">
                            {app.applicant?.name || 'Candidate'}
                          </h3>
                          <p className="text-xs text-slate-500">
                            {app.applicant?.email} · Applied for{' '}
                            <span className="font-semibold text-slate-700">{app.job?.title}</span>
                          </p>
                        </div>
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-bold uppercase ${statusBadgeClass(
                            app.status
                          )}`}
                        >
                          {app.status}
                        </span>
                      </div>

                      {app.coverNote && (
                        <p className="mt-3 rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
                          <strong>Cover Note:</strong> {app.coverNote}
                        </p>
                      )}

                      <div className="mt-3 flex flex-wrap justify-end gap-2">
                        <button
                          type="button"
                          disabled={updatingAppId === app._id || app.status === 'accepted'}
                          onClick={() => handleApplicationDecision(app._id, 'accepted')}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
                        >
                          <Check className="h-3.5 w-3.5" />
                          <span>{app.status === 'accepted' ? 'Accepted' : 'Accept Offer'}</span>
                        </button>
                        <button
                          type="button"
                          disabled={updatingAppId === app._id || app.status === 'rejected'}
                          onClick={() => handleApplicationDecision(app._id, 'rejected')}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-600 hover:text-white disabled:opacity-50"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          <span>{app.status === 'rejected' ? 'Rejected' : 'Reject'}</span>
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )
            ) : activeTab === 'applications' ? (
              applications.length === 0 ? (
                <div className="py-10 text-center">
                  <Briefcase className="mx-auto h-10 w-10 text-slate-300" />
                  <p className="mt-3 text-sm font-bold text-slate-700">No applications yet</p>
                  <p className="mt-1 text-xs text-slate-500">
                    Explore open roles on the Jobs page and submit your first application.
                  </p>
                </div>
              ) : (
                <div className="mt-5 space-y-4">
                  {applications.map((app) => (
                    <article
                      key={app._id}
                      className="rounded-2xl border border-slate-200 p-4 transition-colors hover:border-blue-200"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <h3 className="text-base font-bold text-slate-900">
                            {app.job?.title || 'Job Listing'}
                          </h3>
                          <p className="text-sm font-semibold text-slate-600">
                            {app.job?.company}
                          </p>
                        </div>
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-bold uppercase ${statusBadgeClass(
                            app.status
                          )}`}
                        >
                          {app.status}
                        </span>
                      </div>

                      <div className="mt-2 flex flex-wrap gap-4 text-xs text-slate-500">
                        {app.job?.location && (
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5" />
                            {app.job.location}
                          </span>
                        )}
                        {app.job?.salaryRange && (
                          <span className="inline-flex items-center gap-1 text-emerald-700">
                            <IndianRupee className="h-3.5 w-3.5" />
                            {app.job.salaryRange}
                          </span>
                        )}
                      </div>

                      {app.coverNote && (
                        <p className="mt-3 rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
                          <strong>Cover Note:</strong> {app.coverNote}
                        </p>
                      )}
                    </article>
                  ))}
                </div>
              )
            ) : myIssues.length === 0 ? (
              <div className="py-10 text-center">
                <LifeBuoy className="mx-auto h-10 w-10 text-slate-300" />
                <p className="mt-3 text-sm font-bold text-slate-700">No issue tickets submitted</p>
                <p className="mt-1 text-xs text-slate-500">
                  Any issues you report while signed in will appear here alongside their solutions.
                </p>
              </div>
            ) : (
              <div className="mt-5 space-y-4">
                {myIssues.map((ticket) => (
                  <article
                    key={ticket._id}
                    className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 rounded-md bg-slate-900 px-2.5 py-0.5 font-mono text-xs font-bold text-white">
                        <Ticket className="h-3 w-3" />
                        {ticket.ticketId}
                      </span>
                      <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
                        {ticket.solution?.matchedCategory || ticket.category} · {ticket.status}
                      </span>
                    </div>

                    <h3 className="mt-2.5 text-sm font-bold text-slate-900">{ticket.title}</h3>
                    <p className="mt-1 text-xs font-semibold text-blue-700">
                      Solution: {ticket.solution?.summary}
                    </p>

                    <ol className="mt-2.5 space-y-1 text-xs text-slate-600">
                      {ticket.solution?.steps?.map((step, idx) => (
                        <li key={step}>
                          {idx + 1}. {step}
                        </li>
                      ))}
                    </ol>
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
