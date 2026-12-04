import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { User } from '../models/User.js';
import { Job } from '../models/Job.js';
import { Issue } from '../models/Issue.js';
import { generateIssueSolution } from '../services/issueEngine.js';
import { hashPassword } from '../utils/password.js';

const SAMPLE_EMPLOYERS = [
  {
    name: 'Ananya Deshmukh',
    email: 'ananya.hiring@zestpay.in',
    passwordHash: hashPassword('Password@123'),
    avatar: 'https://api.dicebear.com/9.x/initials/svg?seed=AD',
    role: 'employer',
    headline: 'Talent Lead at ZestPay India | Hiring Full-Stack & Platform Engineers',
  },
  {
    name: 'Rohan Kulkarni',
    email: 'rohan.careers@deshpandetech.in',
    passwordHash: hashPassword('Password@123'),
    avatar: 'https://api.dicebear.com/9.x/initials/svg?seed=RK',
    role: 'employer',
    headline: 'Engineering Manager at Deshpande CloudLabs, Hubballi',
  },
];

const SAMPLE_JOBS = [
  {
    title: 'Senior Full-Stack Engineer (MERN)',
    company: 'ZestPay India',
    location: 'Bengaluru',
    salaryRange: '₹22 - 32 LPA',
    experience: '4-7 Yrs',
    employmentType: 'Hybrid',
    skills: ['React', 'Node.js', 'MongoDB', 'TypeScript', 'Tailwind CSS'],
    description:
      'Architect high-throughput UPI & merchant checkout dashboards with React 19, Express microservices, and MongoDB Atlas. Collaborate with product squads in Koramangala, Bengaluru.',
    employerEmail: 'ananya.hiring@zestpay.in',
  },
  {
    title: 'Frontend React & Design Systems Developer',
    company: 'Deshpande CloudLabs',
    location: 'Hubballi',
    salaryRange: '₹10 - 16 LPA',
    experience: '2-5 Yrs',
    employmentType: 'Full-time',
    skills: ['React', 'Vite', 'Tailwind CSS', 'Accessibility', 'REST APIs'],
    description:
      'Build accessible enterprise SaaS interfaces from our Hubballi IT Park campus. Own component libraries, interactive telemetry charts, and fast Vite builds.',
    employerEmail: 'rohan.careers@deshpandetech.in',
  },
  {
    title: 'Backend Node.js & Distributed Systems Engineer',
    company: 'SwasthyaGrid HealthTech',
    location: 'Hyderabad',
    salaryRange: '₹18 - 26 LPA',
    experience: '3-6 Yrs',
    employmentType: 'Hybrid',
    skills: ['Node.js', 'Express', 'MongoDB', 'Redis', 'Docker'],
    description:
      'Scale ABDM-compliant digital health APIs handling millions of diagnostic requests per day out of HITEC City, Hyderabad.',
    employerEmail: 'ananya.hiring@zestpay.in',
  },
  {
    title: 'Platform & Cloud Security Engineer',
    company: 'FinBridge Capital',
    location: 'Mumbai',
    salaryRange: '₹24 - 36 LPA',
    experience: '5-8 Yrs',
    employmentType: 'Full-time',
    skills: ['OAuth 2.0', 'Node.js', 'AWS', 'Kubernetes', 'Zero Trust'],
    description:
      'Lead identity federation, JWT session security, and SOC2 observability for institutional wealth platforms in BKC, Mumbai.',
    employerEmail: 'ananya.hiring@zestpay.in',
  },
  {
    title: 'Product Engineer (React + AI Workflows)',
    company: 'VartaFlow AI',
    location: 'Delhi NCR',
    salaryRange: '₹16 - 24 LPA',
    experience: '2-5 Yrs',
    employmentType: 'Hybrid',
    skills: ['React', 'Tailwind CSS', 'Node.js', 'LLM APIs', 'MongoDB'],
    description:
      'Craft multilingual customer-support copilots and real-time analytics panels for Indian D2C brands in Gurugram / Delhi NCR.',
    employerEmail: 'rohan.careers@deshpandetech.in',
  },
  {
    title: 'Remote MERN Stack Developer',
    company: 'BharatFreight Logistics',
    location: 'Remote',
    salaryRange: '₹12 - 19 LPA',
    experience: '2-4 Yrs',
    employmentType: 'Remote',
    skills: ['MongoDB', 'Express', 'React', 'Node.js', 'Postman'],
    description:
      'Work remotely across India to build live fleet-dispatch portals, GST billing workflows, and driver onboarding tools.',
    employerEmail: 'rohan.careers@deshpandetech.in',
  },
  {
    title: 'QA & API Automation Engineer',
    company: 'ZestPay India',
    location: 'Bengaluru',
    salaryRange: '₹11 - 17 LPA',
    experience: '2-4 Yrs',
    employmentType: 'Full-time',
    skills: ['Postman', 'Newman', 'Playwright', 'REST APIs', 'CI/CD'],
    description:
      'Own API contract verification with Postman collections, automated regression suites, and release readiness gates.',
    employerEmail: 'ananya.hiring@zestpay.in',
  },
  {
    title: 'Junior Full-Stack Associate',
    company: 'Deshpande CloudLabs',
    location: 'Hubballi',
    salaryRange: '₹6 - 9.5 LPA',
    experience: '0-2 Yrs',
    employmentType: 'Full-time',
    skills: ['JavaScript', 'React', 'Node.js', 'Mongoose', 'Git'],
    description:
      'Great launchpad for graduates and early-career builders in Hubballi-Dharwad working directly with senior mentors on production MERN apps.',
    employerEmail: 'rohan.careers@deshpandetech.in',
  },
];

const SAMPLE_ISSUES = [
  {
    category: 'auth',
    title: 'Getting 401 unauthorized after server restart or expired session',
    description:
      'My saved JWT token in localStorage stopped working and API requests return 401 unauthorized.',
  },
  {
    category: 'job-post',
    title: 'Post a New Job button is not visible after logging in',
    description:
      'I signed in as a Job Seeker and now want to post an opening for my startup, but I get 403 forbidden or cannot see the form.',
  },
  {
    category: 'application',
    title: 'Getting 409 Conflict when clicking Apply Now on a Bengaluru role',
    description:
      'I already applied earlier today and tried submitting an updated cover note, but the API returned 409 Conflict.',
  },
  {
    category: 'profile',
    title: 'Updated headline not showing until saving profile changes',
    description:
      'I edited my career headline and role on the Profile page and want to confirm how PATCH /api/v1/auth/me syncs it.',
  },
];

async function runSeed() {
  try {
    await connectDB();
    console.log('Connected to MongoDB for seeding...');

    const employerByEmail = new Map();
    for (const emp of SAMPLE_EMPLOYERS) {
      const user = await User.findOneAndUpdate(
        { email: emp.email },
        { $set: emp },
        { upsert: true, new: true }
      );
      employerByEmail.set(emp.email, user);
    }

    let insertedJobs = 0;
    for (const jobData of SAMPLE_JOBS) {
      const poster = employerByEmail.get(jobData.employerEmail);
      const exists = await Job.findOne({
        title: jobData.title,
        company: jobData.company,
      });

      if (!exists) {
        await Job.create({
          title: jobData.title,
          company: jobData.company,
          location: jobData.location,
          salaryRange: jobData.salaryRange,
          experience: jobData.experience,
          employmentType: jobData.employmentType,
          skills: jobData.skills,
          description: jobData.description,
          postedBy: poster._id,
        });
        insertedJobs += 1;
      }
    }

    let insertedIssues = 0;
    for (const issueData of SAMPLE_ISSUES) {
      const exists = await Issue.findOne({ title: issueData.title });
      if (!exists) {
        await Issue.create({
          user: null,
          category: issueData.category,
          title: issueData.title,
          description: issueData.description,
          solution: generateIssueSolution(issueData),
          status: 'resolved',
        });
        insertedIssues += 1;
      }
    }

    console.log(
      `Seed complete: ${employerByEmail.size} employers ensured, ${insertedJobs} new jobs added, ${insertedIssues} sample resolved issues added.`
    );
  } catch (error) {
    console.error('Seed failed:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

runSeed();
