const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1';

export const TOKEN_STORAGE_KEY = 'naukripulse_token';
export const USER_STORAGE_KEY = 'naukripulse_user';

export class ApiError extends Error {
  constructor(message, status, data) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

export async function apiRequest(path, options = {}) {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (token && !headers.Authorization) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const message =
      data?.message || `Request failed with status ${response.status}`;
    throw new ApiError(message, response.status, data);
  }

  return data;
}

export const api = {
  register: (payload) =>
    apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  login: (payload) =>
    apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getMe: () => apiRequest('/auth/me'),
  updateMe: (payload) =>
    apiRequest('/auth/me', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  getJobs: ({ q = '', location = '', limit } = {}) => {
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (location && location !== 'All') params.set('location', location);
    if (limit) params.set('limit', String(limit));
    const queryString = params.toString();
    return apiRequest(`/jobs${queryString ? `?${queryString}` : ''}`);
  },
  createJob: (payload) =>
    apiRequest('/jobs', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  deleteJob: (jobId) =>
    apiRequest(`/jobs/${jobId}`, {
      method: 'DELETE',
    }),
  applyToJob: (jobId, coverNote = '') =>
    apiRequest(`/jobs/${jobId}/apply`, {
      method: 'POST',
      body: JSON.stringify({ coverNote }),
    }),
  getMyApplications: () => apiRequest('/applications/me'),
  getEmployerApplications: () => apiRequest('/applications/employer'),
  updateApplicationStatus: (applicationId, status) =>
    apiRequest(`/applications/${applicationId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
  createIssue: (payload) =>
    apiRequest('/issues', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getIssues: ({ mine = false, category = '' } = {}) => {
    const params = new URLSearchParams();
    if (mine) params.set('mine', 'true');
    if (category) params.set('category', category);
    const queryString = params.toString();
    return apiRequest(`/issues${queryString ? `?${queryString}` : ''}`);
  },
  getIssueById: (id) => apiRequest(`/issues/${id}`),
};
