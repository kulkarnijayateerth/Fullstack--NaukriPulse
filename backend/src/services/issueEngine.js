/**
 * Automated Issue-to-Solution Engine for NaukriPulse.
 * Analyzes user-submitted issue metadata (category, title, description)
 * and synthesizes tailored, step-by-step troubleshooting guidance.
 */

const SOLUTION_RULES = [
  {
    id: 'auth-invalid-credentials',
    category: 'auth',
    keywords: ['password', 'wrong', 'invalid', 'credentials', 'register', 'signup', '409', 'exists', 'email'],
    summary: 'Account registration conflict or invalid email/password credentials.',
    steps: [
      'Double-check your email address for typos and confirm Caps Lock is off when typing your password.',
      'If registering a new account and you receive 409 Conflict, switch to the "Sign In" tab—your email is already registered.',
      'Ensure new passwords are at least 6 characters long during registration.',
      'Select your preferred role (Job Seeker or Employer) before submitting the login or registration form.',
    ],
    preventionTip: 'Use a password manager to store your NaukriPulse login credentials securely.',
    estimatedTime: '2 mins',
  },
  {
    id: 'auth-token-expired',
    category: 'auth',
    keywords: ['token', 'jwt', 'expired', '401', 'signature', 'unauthorized', 'session', 'login'],
    summary: 'NaukriPulse session JWT has expired or failed signature verification.',
    steps: [
      'Click "Sign Out" (or clear naukripulse_token from browser localStorage) to discard any stale JWT.',
      'Return to /login, select your role (Job Seeker or Employer), and sign in with your email and password.',
      'Verify Authorization headers use the exact format: Authorization: Bearer <token>.',
      'If calling the API via Postman, re-run "Login User" so the updated {{token}} environment variable is captured.',
    ],
    preventionTip: 'NaukriPulse JWTs stay valid for 7 days; avoid editing JWT_SECRET while active sessions exist.',
    estimatedTime: '2 mins',
  },
  {
    id: 'job-post-role-forbidden',
    category: 'job-post',
    keywords: ['403', 'forbidden', 'employer', 'permission', 'cannot post', 'button missing', 'post a new job', 'role'],
    summary: 'Posting jobs requires an active Employer account role.',
    steps: [
      'Navigate to your Profile (/profile) and check the Role Badge displayed beside your account name.',
      'If your role is currently "Job Seeker", switch the Role selector to "Employer" and click "Save Changes".',
      'Return to /jobs—the "Post a New Job" button and modal will immediately unlock.',
      'Fill in Title, Company, Indian City/Remote location, Salary Range in ₹ LPA (e.g., ₹14 - 22 LPA), and Description, then submit.',
    ],
    preventionTip: 'Select "Employer" directly on the /login screen whenever signing in to manage company hiring.',
    estimatedTime: '1 min',
  },
  {
    id: 'job-post-validation',
    category: 'job-post',
    keywords: ['salary', 'lpa', 'required', 'validation', '400', 'description', 'location', 'post'],
    summary: 'One or more required job listing fields failed validation.',
    steps: [
      'Confirm Title, Company, Location, Salary Range (in ₹ LPA), and Description are all non-empty.',
      'Format salary clearly in Indian LPA notation such as "₹12 - 18 LPA" or "₹24 LPA".',
      'Ensure Location uses a clear city or work mode (e.g., Bengaluru, Hubballi, Mumbai, Hyderabad, Delhi NCR, or Remote).',
      'Resubmit the form and verify the new job card appears at the top of /jobs.',
    ],
    preventionTip: 'Use concise titles and include key tech stack tags in the description for better search matching.',
    estimatedTime: '2 mins',
  },
  {
    id: 'application-duplicate-409',
    category: 'application',
    keywords: ['409', 'already applied', 'duplicate', 'conflict', 'twice', 'apply again', 'applied'],
    summary: 'Duplicate job application prevented by NaukriPulse unique application policy.',
    steps: [
      'NaukriPulse enforces one application per candidate per job listing (HTTP 409 Conflict) to keep recruiter queues clean.',
      'Open /profile and select the "My Job Applications" tab to confirm your existing submission and live status (submitted/shortlisted).',
      'On the /jobs page, look for the green "Applied" badge on listings you have already submitted to.',
      'Explore other matching roles using the city and skill search bar on / or /jobs.',
    ],
    preventionTip: 'Add a tailored cover note before clicking Submit Application, as applications cannot be re-submitted for the same role.',
    estimatedTime: '1 min',
  },
  {
    id: 'application-role-restriction',
    category: 'application',
    keywords: ['apply', 'cover note', 'cannot apply', 'button', 'seeker', 'job_seeker'],
    summary: 'Job applications are enabled for Job Seeker accounts.',
    steps: [
      'Verify on /profile that your account role is set to "Job Seeker" rather than "Employer".',
      'If you switched to Employer to test job posting, switch your role back to "Job Seeker" and save.',
      'Refresh /jobs and click "Apply Now" on any open role to open the cover note modal.',
    ],
    preventionTip: 'Keep your profile headline updated before applying so employers see your primary skills immediately.',
    estimatedTime: '1 min',
  },
  {
    id: 'profile-update-issue',
    category: 'profile',
    keywords: ['profile', 'avatar', 'headline', 'name', 'switch role', 'save', 'patch', 'history', 'tab'],
    summary: 'Profile update or activity history sync guidance.',
    steps: [
      'Ensure you are signed in and your Authorization Bearer token is present (check /profile reloads without redirecting to /login).',
      'Edit your Display Name, Career Headline, or Role and click "Save Changes" to trigger PATCH /api/v1/auth/me.',
      'Wait for the confirmation banner before switching routes so the updated user state is persisted in localStorage and React context.',
      'Check both "My Job Applications" and "My Issue Tickets & Solutions" tabs to review synced MongoDB records.',
    ],
    preventionTip: 'Keep your headline under 200 characters and highlight your target role and Indian city preference.',
    estimatedTime: '2 mins',
  },
];

const CATEGORY_FALLBACKS = {
  auth: {
    summary: 'Account Sign-In, Registration & JWT Session Troubleshooting.',
    steps: [
      'Confirm whether you are on the "Sign In" or "Create Account" tab on /login.',
      'Ensure your email is valid and password is at least 6 characters long.',
      'Select your desired role (Job Seeker or Employer) before submitting.',
      'If you receive a 401 session error, sign out, clear localStorage, and sign in again.',
    ],
    preventionTip: 'Keep /backend/.env JWT_SECRET unchanged across active sessions.',
    estimatedTime: '2 mins',
  },
  'job-post': {
    summary: 'Employer Job Posting & Search Indexing Checklist.',
    steps: [
      'Confirm your account role is set to Employer on /login or /profile.',
      'Include Job Title, Company, Location (e.g., Bengaluru, Hubballi, Mumbai, Hyderabad, Delhi NCR, Remote), ₹ LPA Salary, and Description.',
      'After posting, clear any active search filters on /jobs to see your newly created listing immediately.',
    ],
    preventionTip: 'Mention core skills in the description so job seekers find your role via keyword search.',
    estimatedTime: '2 mins',
  },
  application: {
    summary: 'Job Application Submission & Status Tracking Checklist.',
    steps: [
      'Ensure you are signed in with the Job Seeker role.',
      'Check whether the job card already displays an "Applied" badge (one application per role is enforced).',
      'Open /profile -> "My Job Applications" to view all submitted applications and current status badges.',
    ],
    preventionTip: 'Include a concise cover note highlighting relevant experience and notice period.',
    estimatedTime: '2 mins',
  },
  profile: {
    summary: 'Profile Settings, Role Switching & Activity History Guide.',
    steps: [
      'Visit /profile while authenticated to edit your name, headline, and active role.',
      'Click "Save Changes" and confirm the success toast appears.',
      'Switch between the Applications and Issue Tickets tabs to inspect your stored MongoDB activity.',
    ],
    preventionTip: 'Keep your headline and role current before applying or posting new jobs.',
    estimatedTime: '2 mins',
  },
  general: {
    summary: 'NaukriPulse Platform Connectivity & Diagnostic Steps.',
    steps: [
      'Confirm both the backend API server (port 5000) and frontend Vite server (port 5173) are running.',
      'Verify MongoDB is reachable via MONGODB_URI and run `npm run seed` in /backend if job listings appear empty.',
      'Check browser DevTools -> Network tab for any failed /api/v1 requests and inspect the JSON error message.',
      'If an authentication error persists, clear localStorage and sign in again at /login.',
    ],
    preventionTip: 'Keep /backend/.env and /frontend/.env aligned whenever changing server ports.',
    estimatedTime: '3 mins',
  },
};

/**
 * Analyzes an issue payload and computes a deterministic, actionable solution.
 */
export function generateIssueSolution({ category = 'general', title = '', description = '' }) {
  const normalizedText = `${title} ${description}`.toLowerCase();
  const safeCategory = CATEGORY_FALLBACKS[category] ? category : 'general';

  let bestRule = null;
  let bestScore = 0;

  for (const rule of SOLUTION_RULES) {
    let score = 0;
    for (const kw of rule.keywords) {
      if (normalizedText.includes(kw)) {
        score += kw.length > 4 ? 2 : 1;
      }
    }
    if (rule.category === safeCategory && score > 0) {
      score += 2;
    }
    if (score > bestScore) {
      bestScore = score;
      bestRule = rule;
    }
  }

  if (bestRule && bestScore >= 2) {
    return {
      summary: bestRule.summary,
      steps: bestRule.steps,
      matchedCategory: bestRule.category,
      preventionTip: bestRule.preventionTip,
      estimatedTime: bestRule.estimatedTime,
    };
  }

  const fallback = CATEGORY_FALLBACKS[safeCategory];
  return {
    summary: fallback.summary,
    steps: fallback.steps,
    matchedCategory: safeCategory,
    preventionTip: fallback.preventionTip,
    estimatedTime: fallback.estimatedTime,
  };
}
