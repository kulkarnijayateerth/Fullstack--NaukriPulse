import { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Search,
  MapPin,
  Plus,
  Briefcase,
  IndianRupee,
  CheckCircle2,
  X,
  Building2,
  Clock,
  AlertCircle,
  Trash2,
  Users,
  Bell,
  Check,
  XCircle,
} from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';

const CITIES = ['All', 'Bengaluru', 'Hubballi', 'Mumbai', 'Hyderabad', 'Delhi NCR', 'Remote'];

export default function JobsPage() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [location, setLocation] = useState(searchParams.get('location') || 'All');
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  // Employer Post Job Modal State
  const [showPostModal, setShowPostModal] = useState(false);
  const [posting, setPosting] = useState(false);
  const [postError, setPostError] = useState('');
  const [newJob, setNewJob] = useState({
    title: '',
    company: '',
    location: 'Bengaluru',
    salaryRange: '',
    experience: '1-4 Yrs',
    employmentType: 'Full-time',
    skills: '',
    description: '',
  });

  // Job Seeker Apply Modal State
  const [selectedJob, setSelectedJob] = useState(null);
  const [coverNote, setCoverNote] = useState('');
  const [applying, setApplying] = useState(false);
  const [applyError, setApplyError] = useState('');

  // Employer Delete Job Modal State
  const [jobToDelete, setJobToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  // Employer Incoming Applications & Review Modal State
  const [employerApps, setEmployerApps] = useState([]);
  const [appSummary, setAppSummary] = useState({ total: 0, pending: 0, accepted: 0, rejected: 0 });
  const [reviewJob, setReviewJob] = useState(null);
  const [updatingAppId, setUpdatingAppId] = useState('');
  const [employerAppsError, setEmployerAppsError] = useState('');

  const fetchJobs = useCallback(async (qVal, locVal) => {
    setLoading(true);
    setError('');
    try {
      const res = await api.getJobs({ q: qVal, location: locVal });
      setJobs(res.jobs || []);
    } catch (err) {
      setError(err.message || 'Failed to load jobs.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      const nextParams = new URLSearchParams();
      if (query.trim()) nextParams.set('q', query.trim());
      if (location && location !== 'All') nextParams.set('location', location);
      setSearchParams(nextParams, { replace: true });
      fetchJobs(query.trim(), location);
    }, 200);

    return () => clearTimeout(timer);
  }, [query, location, setSearchParams, fetchJobs]);

  async function handlePostJobSubmit(event) {
    event.preventDefault();
    setPostError('');
    setPosting(true);
    try {
      const res = await api.createJob(newJob);
      setJobs((prev) => [res.job, ...prev]);
      setShowPostModal(false);
      setNewJob({
        title: '',
        company: '',
        location: 'Bengaluru',
        salaryRange: '',
        experience: '1-4 Yrs',
        employmentType: 'Full-time',
        skills: '',
        description: '',
      });
      setToast(`Posted "${res.job.title}" at ${res.job.company}`);
    } catch (err) {
      setPostError(err.message || 'Failed to publish job.');
    } finally {
      setPosting(false);
    }
  }

  async function handleApplySubmit(event) {
    event.preventDefault();
    if (!selectedJob) return;
    setApplyError('');
    setApplying(true);
    try {
      await api.applyToJob(selectedJob._id, coverNote);
      setJobs((prev) =>
        prev.map((item) =>
          item._id === selectedJob._id ? { ...item, hasApplied: true } : item
        )
      );
      setToast(`Application submitted for ${selectedJob.title}!`);
      setSelectedJob(null);
      setCoverNote('');
    } catch (err) {
      setApplyError(err.message || 'Could not submit application.');
      if (err.status === 409) {
        setJobs((prev) =>
          prev.map((item) =>
            item._id === selectedJob._id ? { ...item, hasApplied: true } : item
          )
        );
      }
    } finally {
      setApplying(false);
    }
  }

  async function handleDeleteJobConfirm() {
    if (!jobToDelete) return;
    setDeleteError('');
    setDeleting(true);
    try {
      await api.deleteJob(jobToDelete._id);
      setJobs((prev) => prev.filter((item) => item._id !== jobToDelete._id));
      setToast(`Deleted "${jobToDelete.title}"`);
      setJobToDelete(null);
    } catch (err) {
      setDeleteError(err.message || 'Could not delete job.');
    } finally {
      setDeleting(false);
    }
  }

  const isEmployer = user?.role === 'employer';

  const fetchEmployerUpdates = useCallback(async () => {
    if (!isEmployer) return;
    setEmployerAppsError('');
    try {
      const res = await api.getEmployerApplications();
      setEmployerApps(res.applications || []);
      setAppSummary(res.summary || { total: 0, pending: 0, accepted: 0, rejected: 0 });
    } catch (err) {
      setEmployerAppsError(err.message || 'Could not load incoming applications.');
    }
  }, [isEmployer]);

  useEffect(() => {
    fetchEmployerUpdates();
  }, [fetchEmployerUpdates]);

  async function handleApplicationDecision(applicationId, status) {
    setUpdatingAppId(applicationId);
    try {
      const res = await api.updateApplicationStatus(applicationId, status);
      setEmployerApps((prev) => {
        const next = prev.map((app) => (app._id === applicationId ? res.application : app));
        setAppSummary(
          next.reduce(
            (acc, app) => {
              acc.total += 1;
              if (app.status === 'submitted') acc.pending += 1;
              else if (app.status === 'accepted' || app.status === 'shortlisted') acc.accepted += 1;
              else if (app.status === 'rejected') acc.rejected += 1;
              return acc;
            },
            { total: 0, pending: 0, accepted: 0, rejected: 0 }
          )
        );
        return next;
      });
      setToast(
        status === 'accepted'
          ? `Accepted application from ${res.application?.applicant?.name || 'candidate'}.`
          : `Rejected application from ${res.application?.applicant?.name || 'candidate'}.`
      );
    } catch (err) {
      setError(err.message || 'Could not update application status.');
    } finally {
      setUpdatingAppId('');
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
            Jobs &amp; Applications
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {isEmployer
              ? 'Publish verified openings in ₹ LPA or browse market roles across India.'
              : 'Filter roles by skill or Indian city and apply with an optional cover note.'}
          </p>
        </div>

        {isEmployer && (
          <button
            type="button"
            onClick={() => {
              setPostError('');
              setShowPostModal(true);
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white shadow-md transition-colors hover:bg-blue-700"
          >
            <Plus className="h-4 w-4" />
            <span>Post a New Job</span>
          </button>
        )}
      </div>

      {toast && (
        <div className="mt-5 flex items-center justify-between rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            {toast}
          </span>
          <button
            type="button"
            onClick={() => setToast('')}
            className="text-xs font-bold text-emerald-700 hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {isEmployer && appSummary.total > 0 && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50/90 px-4 py-3 text-sm text-amber-950">
          <div className="flex items-center gap-2.5">
            <Bell className="h-4 w-4 shrink-0 text-amber-600" />
            <span>
              <strong>Applicant Updates:</strong> {appSummary.pending} pending review ·{' '}
              {appSummary.accepted} accepted · {appSummary.rejected} rejected ({appSummary.total}{' '}
              total)
            </span>
          </div>
          <span className="text-xs font-semibold text-amber-800">
            Click &ldquo;Review Applicants&rdquo; on any of your job cards below
          </span>
        </div>
      )}

      {/* Search & Filter Bar */}
      <div className="mt-6 flex flex-col gap-3 rounded-2xl bg-white p-3 shadow-sm ring-1 ring-slate-200 sm:flex-row sm:items-center">
        <div className="flex flex-1 items-center gap-2.5 rounded-xl bg-slate-50 px-3.5 py-2.5">
          <Search className="h-4 w-4 text-blue-600" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search job title, skill (React, Node.js, MongoDB), or company..."
            className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2 rounded-xl bg-slate-50 px-3.5 py-2.5 sm:w-56">
          <MapPin className="h-4 w-4 text-slate-400" />
          <select
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="w-full bg-transparent text-sm font-medium text-slate-700 focus:outline-none"
          >
            {CITIES.map((city) => (
              <option key={city} value={city}>
                {city === 'All' ? 'All Locations' : city}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <div className="mt-6 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {error}
        </div>
      )}

      {/* Job Cards List */}
      <div className="mt-6 space-y-4">
        {loading ? (
          <div className="rounded-2xl bg-white p-8 text-center text-sm text-slate-500 ring-1 ring-slate-200">
            Loading job openings from MongoDB...
          </div>
        ) : jobs.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
            <Briefcase className="mx-auto h-10 w-10 text-slate-300" />
            <p className="mt-3 text-base font-bold text-slate-800">No matching jobs found</p>
            <p className="mt-1 text-sm text-slate-500">
              Adjust your keywords or location filter to see more opportunities.
            </p>
          </div>
        ) : (
          jobs.map((job) => (
            <article
              key={job._id}
              className="flex flex-col justify-between gap-4 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200 transition-all hover:ring-blue-300 md:flex-row md:items-center"
            >
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg font-extrabold text-slate-900">{job.title}</h2>
                  <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
                    {job.employmentType || 'Full-time'}
                  </span>
                  {job.hasApplied && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Already Applied
                    </span>
                  )}
                </div>

                <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-600">
                  <span className="inline-flex items-center gap-1 font-semibold">
                    <Building2 className="h-4 w-4 text-slate-400" />
                    {job.company}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-4 w-4 text-slate-400" />
                    {job.location}
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                    <IndianRupee className="h-4 w-4" />
                    {job.salaryRange}
                  </span>
                  <span className="inline-flex items-center gap-1 text-slate-500">
                    <Clock className="h-4 w-4 text-slate-400" />
                    {job.experience || '1-4 Yrs'}
                  </span>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-slate-600">{job.description}</p>

                {Array.isArray(job.skills) && job.skills.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {job.skills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex shrink-0 flex-col items-stretch gap-2 md:items-end">
                {isEmployer ? (
                  (() => {
                    const posterId = job.postedBy?._id || job.postedBy;
                    const isOwner = Boolean(posterId && user?._id && posterId === user._id);
                    const jobApps = employerApps.filter(
                      (app) => (app.job?._id || app.job) === job._id
                    );
                    const pendingForJob = jobApps.filter((a) => a.status === 'submitted').length;

                    return isOwner ? (
                      <>
                        <span className="rounded-full bg-amber-100 px-3 py-1 text-center text-[11px] font-bold text-amber-800">
                          Posted by You · {jobApps.length}{' '}
                          {jobApps.length === 1 ? 'Applicant' : 'Applicants'}
                          {pendingForJob > 0 ? ` (${pendingForJob} New)` : ''}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setReviewJob(job);
                            fetchEmployerUpdates();
                          }}
                          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white shadow-sm transition-colors hover:bg-blue-700"
                        >
                          <Users className="h-3.5 w-3.5" />
                          <span>Review Applicants</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setDeleteError('');
                            setJobToDelete(job);
                          }}
                          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-bold text-rose-700 transition-colors hover:bg-rose-600 hover:text-white"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Delete Job</span>
                        </button>
                      </>
                    ) : (
                      <span className="rounded-xl bg-slate-100 px-4 py-2 text-center text-xs font-semibold text-slate-600">
                        Employer View
                      </span>
                    );
                  })()
                ) : job.hasApplied ? (
                  <button
                    type="button"
                    disabled
                    className="inline-flex cursor-not-allowed items-center justify-center gap-1.5 rounded-xl bg-emerald-50 px-5 py-2.5 text-sm font-bold text-emerald-700 ring-1 ring-emerald-200"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    Applied
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setApplyError('');
                      setCoverNote('');
                      setSelectedJob(job);
                    }}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-blue-700"
                  >
                    Apply Now
                  </button>
                )}
              </div>
            </article>
          ))
        )}
      </div>

      {/* Employer Modal: Post a New Job */}
      {showPostModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-extrabold text-slate-900">Post a New Job</h2>
              <button
                type="button"
                onClick={() => setShowPostModal(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {postError && (
              <div className="mt-4 flex items-center gap-2 rounded-xl bg-rose-50 p-3 text-xs font-medium text-rose-700">
                <AlertCircle className="h-4 w-4 shrink-0" />
                {postError}
              </div>
            )}

            <form onSubmit={handlePostJobSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500">Job Title</label>
                <input
                  required
                  type="text"
                  value={newJob.title}
                  onChange={(e) => setNewJob({ ...newJob, title: e.target.value })}
                  placeholder="e.g. Senior React & Node.js Engineer"
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500">Company</label>
                  <input
                    required
                    type="text"
                    value={newJob.company}
                    onChange={(e) => setNewJob({ ...newJob, company: e.target.value })}
                    placeholder="e.g. ZestPay India"
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500">Location</label>
                  <input
                    required
                    type="text"
                    value={newJob.location}
                    onChange={(e) => setNewJob({ ...newJob, location: e.target.value })}
                    placeholder="Bengaluru / Hubballi / Remote"
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500">
                    Salary Range (₹ LPA)
                  </label>
                  <input
                    required
                    type="text"
                    value={newJob.salaryRange}
                    onChange={(e) => setNewJob({ ...newJob, salaryRange: e.target.value })}
                    placeholder="e.g. ₹14 - 22 LPA"
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500">
                    Work Mode
                  </label>
                  <select
                    value={newJob.employmentType}
                    onChange={(e) => setNewJob({ ...newJob, employmentType: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
                  >
                    <option value="Full-time">Full-time</option>
                    <option value="Hybrid">Hybrid</option>
                    <option value="Remote">Remote</option>
                    <option value="Contract">Contract</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-500">
                  Skills (comma-separated)
                </label>
                <input
                  type="text"
                  value={newJob.skills}
                  onChange={(e) => setNewJob({ ...newJob, skills: e.target.value })}
                  placeholder="React, Node.js, MongoDB, Tailwind CSS"
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-500">
                  Description
                </label>
                <textarea
                  required
                  rows={4}
                  value={newJob.description}
                  onChange={(e) => setNewJob({ ...newJob, description: e.target.value })}
                  placeholder="Describe role responsibilities, team, and tech stack..."
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowPostModal(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={posting}
                  className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-60"
                >
                  {posting ? 'Publishing...' : 'Publish Job'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Job Seeker Modal: Apply Now */}
      {selectedJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-extrabold text-slate-900">Apply to Role</h2>
              <button
                type="button"
                onClick={() => setSelectedJob(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-3 rounded-2xl bg-slate-50 p-3.5">
              <p className="font-bold text-slate-900">{selectedJob.title}</p>
              <p className="text-xs font-medium text-slate-500">
                {selectedJob.company} · {selectedJob.location} · {selectedJob.salaryRange}
              </p>
            </div>

            {applyError && (
              <div className="mt-4 flex items-center gap-2 rounded-xl bg-rose-50 p-3 text-xs font-medium text-rose-700">
                <AlertCircle className="h-4 w-4 shrink-0" />
                {applyError}
              </div>
            )}

            <form onSubmit={handleApplySubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500">
                  Optional Cover Note
                </label>
                <textarea
                  rows={4}
                  value={coverNote}
                  onChange={(e) => setCoverNote(e.target.value)}
                  placeholder="Share your relevant MERN / tech experience, notice period, or portfolio link..."
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedJob(null)}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={applying}
                  className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-60"
                >
                  {applying ? 'Submitting...' : 'Submit Application'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Employer Modal: Confirm Delete Posted Job */}
      {jobToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-extrabold text-slate-900">Delete Posted Job?</h2>
              <button
                type="button"
                onClick={() => setJobToDelete(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="mt-3 text-sm text-slate-600">
              Are you sure you want to permanently remove{' '}
              <span className="font-bold text-slate-900">{jobToDelete.title}</span> at{' '}
              <span className="font-semibold text-slate-800">{jobToDelete.company}</span>? Any
              associated applications will also be deleted.
            </p>

            {deleteError && (
              <div className="mt-4 flex items-center gap-2 rounded-xl bg-rose-50 p-3 text-xs font-medium text-rose-700">
                <AlertCircle className="h-4 w-4 shrink-0" />
                {deleteError}
              </div>
            )}

            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setJobToDelete(null)}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleDeleteJobConfirm}
                className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-rose-700 disabled:opacity-60"
              >
                <Trash2 className="h-4 w-4" />
                <span>{deleting ? 'Deleting...' : 'Delete Job'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Employer Modal: Review Applicants & Accept/Reject Offers */}
      {reviewJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
          <div className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-xl font-extrabold text-slate-900">
                  Applicants for {reviewJob.title}
                </h2>
                <p className="text-xs text-slate-500">
                  {reviewJob.company} · {reviewJob.location}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setReviewJob(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {employerAppsError && (
              <div className="mt-4 flex items-center gap-2 rounded-xl bg-rose-50 p-3 text-xs font-medium text-rose-700">
                <AlertCircle className="h-4 w-4 shrink-0" />
                {employerAppsError}
              </div>
            )}

            {(() => {
              const jobApps = employerApps.filter(
                (app) => (app.job?._id || app.job) === reviewJob._id
              );

              if (jobApps.length === 0) {
                return (
                  <div className="py-10 text-center">
                    <Users className="mx-auto h-10 w-10 text-slate-300" />
                    <p className="mt-3 text-sm font-bold text-slate-700">No applicants yet</p>
                    <p className="mt-1 text-xs text-slate-500">
                      When job seekers apply to this role, they will appear here for review.
                    </p>
                  </div>
                );
              }

              return (
                <div className="mt-4 space-y-3">
                  {jobApps.map((app) => (
                    <div
                      key={app._id}
                      className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          {app.applicant?.avatar ? (
                            <img
                              src={app.applicant.avatar}
                              alt={app.applicant.name}
                              className="h-10 w-10 rounded-full object-cover ring-1 ring-slate-200"
                            />
                          ) : (
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-600 text-sm font-bold text-white">
                              {app.applicant?.name?.charAt(0)?.toUpperCase() || 'C'}
                            </div>
                          )}
                          <div>
                            <p className="text-sm font-bold text-slate-900">
                              {app.applicant?.name || 'Candidate'}
                            </p>
                            <p className="text-xs text-slate-500">{app.applicant?.email}</p>
                            {app.applicant?.headline && (
                              <p className="mt-0.5 text-xs text-slate-600">
                                {app.applicant.headline}
                              </p>
                            )}
                          </div>
                        </div>

                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                            app.status === 'accepted' || app.status === 'shortlisted'
                              ? 'bg-emerald-100 text-emerald-800'
                              : app.status === 'rejected'
                                ? 'bg-rose-100 text-rose-800'
                                : 'bg-blue-100 text-blue-800'
                          }`}
                        >
                          {app.status}
                        </span>
                      </div>

                      {app.coverNote && (
                        <p className="mt-3 rounded-xl bg-white p-3 text-xs text-slate-700 ring-1 ring-slate-200/70">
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
                    </div>
                  ))}
                </div>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
}
