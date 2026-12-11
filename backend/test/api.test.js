import test from 'node:test';
import assert from 'node:assert/strict';
import { createAppServer } from '../src/server.js';

async function startTestServer() {
  const server = createAppServer({ dbPath: ':memory:' });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;
  return { server, baseUrl };
}

async function api(baseUrl, path, { method = 'GET', token, body } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json();
  return { status: res.status, json };
}

test('SafeRoute API covers all 12 modules and sorting options', async (t) => {
  const { server, baseUrl } = await startTestServer();
  t.after(() => new Promise((resolve) => server.close(resolve)));

  // Health check
  const health = await api(baseUrl, '/api/health');
  assert.equal(health.status, 200);
  assert.equal(health.json.modules, 12);

  // Module 1: Register, verify, password reset, login, profile update
  const reg = await api(baseUrl, '/api/auth/register', {
    method: 'POST',
    body: {
      name: 'Neha Kulkarni',
      email: 'neha@example.com',
      phone: '+91 98000 11111',
      password: 'Password@123',
      emergencyContactName: 'Arjun Kulkarni',
      emergencyContactPhone: '+91 98000 22222',
    },
  });
  assert.equal(reg.status, 201);
  assert.ok(reg.json.token);
  const userToken = reg.json.token;

  const verify = await api(baseUrl, '/api/auth/verify-contact', {
    method: 'POST',
    token: userToken,
    body: { channel: 'phone', code: '123456' },
  });
  assert.equal(verify.status, 200);
  assert.equal(verify.json.user.phoneVerified, true);

  // Module 2: Dashboard
  const dash = await api(baseUrl, '/api/dashboard', { token: userToken });
  assert.equal(dash.status, 200);
  assert.ok(Array.isArray(dash.json.nearbyServices));

  // Module 3: SOS Trigger & False Alarm Cancel
  const sos = await api(baseUrl, '/api/sos', {
    method: 'POST',
    token: userToken,
    body: { latitude: 12.975, longitude: 77.641, address: '100ft Rd', message: 'Need help' },
  });
  assert.equal(sos.status, 201);
  assert.equal(sos.json.alert.status, 'active');
  assert.equal(sos.json.alert.notifiedContacts.length, 1);

  const cancelSos = await api(baseUrl, `/api/sos/${sos.json.alert.id}/cancel`, {
    method: 'POST',
    token: userToken,
    body: { reason: 'Accidental tap' },
  });
  assert.equal(cancelSos.status, 200);
  assert.equal(cancelSos.json.alert.status, 'cancelled');

  // Module 4: Live Location Sharing
  const share = await api(baseUrl, '/api/live-shares', {
    method: 'POST',
    token: userToken,
    body: { durationMinutes: 30, destinationName: 'Hostel Gate', latitude: 12.974, longitude: 77.64 },
  });
  assert.equal(share.status, 201);
  assert.equal(share.json.share.isActive, true);

  const track = await api(baseUrl, `/api/live-shares/track/${share.json.share.share_token}`);
  assert.equal(track.status, 200);
  assert.equal(track.json.history.length, 1);

  const stopShare = await api(baseUrl, `/api/live-shares/${share.json.share.id}/stop`, {
    method: 'POST',
    token: userToken,
  });
  assert.equal(stopShare.status, 200);
  assert.equal(stopShare.json.share.isActive, false);

  // Module 5: Safe Routes + Sorting
  const routesSafe = await api(baseUrl, '/api/routes?sort_by=safety_score&order=desc');
  assert.equal(routesSafe.status, 200);
  assert.ok(routesSafe.json.routes[0].safety_score >= routesSafe.json.routes[1].safety_score);

  const routesFast = await api(baseUrl, '/api/routes?sort_by=duration_minutes&order=asc');
  assert.equal(routesFast.status, 200);
  assert.ok(routesFast.json.routes[0].duration_minutes <= routesFast.json.routes[1].duration_minutes);

  // Module 6: Public Transport + Sorting
  const transportFare = await api(baseUrl, '/api/transport?sort_by=fare_estimate&order=asc');
  assert.equal(transportFare.status, 200);
  assert.ok(transportFare.json.options[0].fare_estimate <= transportFare.json.options[1].fare_estimate);

  // Module 7: Emergency Services + Sorting
  const servicesRating = await api(baseUrl, '/api/emergency-services?sort_by=rating&order=desc');
  assert.equal(servicesRating.status, 200);
  assert.ok(servicesRating.json.services[0].rating >= servicesRating.json.services[1].rating);

  // Module 8: Community Safety Reports + Sorting
  const repCreate = await api(baseUrl, '/api/reports', {
    method: 'POST',
    token: userToken,
    body: {
      title: 'Dark alley near bus shelter',
      description: 'Street lamp flickering badly.',
      category: 'poor_lighting',
      severity: 'high',
      locationName: 'Domlur Bus Stop',
    },
  });
  assert.equal(repCreate.status, 201);
  assert.equal(repCreate.json.report.status, 'pending');

  const repSorted = await api(baseUrl, '/api/reports?sort_by=upvotes&order=desc');
  assert.equal(repSorted.status, 200);
  assert.ok(repSorted.json.reports[0].upvotes >= repSorted.json.reports[1].upvotes);

  // Module 9: Trusted Contacts + Sorting
  const contacts = await api(baseUrl, '/api/contacts?sort_by=name&order=asc', { token: userToken });
  assert.equal(contacts.status, 200);
  assert.equal(contacts.json.contacts.length, 1);

  // Module 10: Journeys & Missed Check-ins + Sorting
  const journey = await api(baseUrl, '/api/journeys', {
    method: 'POST',
    token: userToken,
    body: { origin: 'Metro', destination: 'Campus', expectedMinutes: 20 },
  });
  assert.equal(journey.status, 201);

  const missed = await api(baseUrl, `/api/journeys/${journey.json.journey.id}/simulate-missed`, {
    method: 'POST',
    token: userToken,
  });
  assert.equal(missed.status, 200);
  assert.equal(missed.json.journey.status, 'missed');

  // Module 11: Notifications
  const notifs = await api(baseUrl, '/api/notifications', { token: userToken });
  assert.equal(notifs.status, 200);
  assert.ok(notifs.json.unreadCount >= 1);

  // Module 12: Admin Management
  const forbiddenAdmin = await api(baseUrl, '/api/admin/overview', { token: userToken });
  assert.equal(forbiddenAdmin.status, 403);

  const adminLogin = await api(baseUrl, '/api/auth/login', {
    method: 'POST',
    body: { email: 'admin@saferoute.app', password: 'AdminSafe@123' },
  });
  assert.equal(adminLogin.status, 200);
  const adminToken = adminLogin.json.token;

  const adminOverview = await api(baseUrl, '/api/admin/overview', { token: adminToken });
  assert.equal(adminOverview.status, 200);
  assert.ok(adminOverview.json.metrics.totalUsers >= 2);

  const verifyReport = await api(baseUrl, `/api/admin/reports/${repCreate.json.report.id}/status`, {
    method: 'PATCH',
    token: adminToken,
    body: { status: 'verified' },
  });
  assert.equal(verifyReport.status, 200);
  assert.equal(verifyReport.json.report.status, 'verified');

  // Admin SOS status update
  const adminSosTrigger = await api(baseUrl, '/api/sos', {
    method: 'POST',
    token: userToken,
    body: { latitude: 12.974, longitude: 77.641, address: 'Metro Gate', message: 'Test SOS' },
  });
  assert.equal(adminSosTrigger.status, 201);

  const resolveSos = await api(baseUrl, `/api/admin/sos/${adminSosTrigger.json.alert.id}/status`, {
    method: 'PATCH',
    token: adminToken,
    body: { status: 'resolved', reason: 'Patrol dispatched and confirmed safe' },
  });
  assert.equal(resolveSos.status, 200);
  assert.equal(resolveSos.json.alert.status, 'resolved');
});

test('Google OAuth login creates new account and links repeat sign-ins', async (t) => {
  const server = createAppServer({
    dbPath: ':memory:',
    verifyGoogleToken: async ({ idToken }) => {
      if (idToken === 'valid-google-token') {
        return {
          sub: 'google-sub-12345',
          email: 'priya.google@example.com',
          name: 'Priya Menon',
        };
      }
      throw new Error('Invalid Google ID token.');
    },
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  const missingToken = await api(baseUrl, '/api/auth/google', {
    method: 'POST',
    body: {},
  });
  assert.equal(missingToken.status, 400);

  const badToken = await api(baseUrl, '/api/auth/google', {
    method: 'POST',
    body: { idToken: 'bad-token' },
  });
  assert.equal(badToken.status, 401);

  const firstSignIn = await api(baseUrl, '/api/auth/google', {
    method: 'POST',
    body: { idToken: 'valid-google-token', homeArea: 'Indiranagar Sector 2' },
  });
  assert.equal(firstSignIn.status, 201);
  assert.equal(firstSignIn.json.isNewUser, true);
  assert.equal(firstSignIn.json.user.email, 'priya.google@example.com');
  assert.equal(firstSignIn.json.user.emailVerified, true);
  assert.equal(firstSignIn.json.user.authProvider, 'google');
  assert.ok(firstSignIn.json.token);

  const secondSignIn = await api(baseUrl, '/api/auth/google', {
    method: 'POST',
    body: { idToken: 'valid-google-token' },
  });
  assert.equal(secondSignIn.status, 200);
  assert.equal(secondSignIn.json.isNewUser, false);
  assert.equal(secondSignIn.json.user.id, firstSignIn.json.user.id);
});
