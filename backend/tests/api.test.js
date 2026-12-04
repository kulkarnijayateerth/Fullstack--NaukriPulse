import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import app from '../src/app.js';
import { generateIssueSolution } from '../src/services/issueEngine.js';
import { hashPassword, verifyPassword } from '../src/utils/password.js';

test('Health check returns 200 healthy status', async () => {
  const res = await request(app).get('/api/v1/health');
  assert.equal(res.status, 200);
  assert.equal(res.body.success, true);
  assert.equal(res.body.service, 'NaukriPulse API');
});

test('Password hashing and verification work securely', () => {
  const hash = hashPassword('SecretPass@2026');
  assert.ok(hash.includes(':'));
  assert.equal(verifyPassword('SecretPass@2026', hash), true);
  assert.equal(verifyPassword('WrongPass', hash), false);
});

test('Issue Engine diagnoses expired JWT session accurately', () => {
  const solution = generateIssueSolution({
    category: 'auth',
    title: 'Getting 401 token expired error',
    description: 'Session JWT throws unauthorized after restart',
  });
  assert.equal(solution.matchedCategory, 'auth');
  assert.ok(solution.summary.includes('JWT'));
  assert.ok(solution.steps.length >= 3);
});

test('Issue Engine diagnoses duplicate 409 application conflict', () => {
  const solution = generateIssueSolution({
    category: 'general',
    title: 'Cannot apply again',
    description: 'Getting 409 Conflict already applied to Bengaluru job',
  });
  assert.equal(solution.matchedCategory, 'application');
  assert.ok(solution.summary.includes('Duplicate'));
});

test('Issue Engine diagnoses 403 employer role restriction', () => {
  const solution = generateIssueSolution({
    category: 'job-post',
    title: '403 forbidden when posting job',
    description: 'Post a New Job button missing for job seeker',
  });
  assert.equal(solution.matchedCategory, 'job-post');
  assert.ok(solution.summary.includes('Employer'));
});

test('Protected endpoints reject unauthenticated requests with 401', async () => {
  const meRes = await request(app).get('/api/v1/auth/me');
  assert.equal(meRes.status, 401);

  const postJobRes = await request(app).post('/api/v1/jobs').send({ title: 'Test' });
  assert.equal(postJobRes.status, 401);

  const deleteJobRes = await request(app).delete('/api/v1/jobs/507f1f77bcf86cd799439011');
  assert.equal(deleteJobRes.status, 401);

  const myAppsRes = await request(app).get('/api/v1/applications/me');
  assert.equal(myAppsRes.status, 401);

  const empAppsRes = await request(app).get('/api/v1/applications/employer');
  assert.equal(empAppsRes.status, 401);

  const patchStatusRes = await request(app)
    .patch('/api/v1/applications/507f1f77bcf86cd799439011/status')
    .send({ status: 'accepted' });
  assert.equal(patchStatusRes.status, 401);
});

test('Auth register and login validate required fields with 400', async () => {
  const regRes = await request(app).post('/api/v1/auth/register').send({
    name: 'Test User',
    email: 'invalid-email',
    password: '123',
  });
  assert.equal(regRes.status, 400);
  assert.equal(regRes.body.success, false);

  const loginRes = await request(app).post('/api/v1/auth/login').send({});
  assert.equal(loginRes.status, 400);
  assert.equal(loginRes.body.success, false);
});
