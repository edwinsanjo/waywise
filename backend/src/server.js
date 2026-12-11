import http from 'node:http';
import crypto from 'node:crypto';
import { URL } from 'node:url';
import { createDatabase } from './db.js';
import { seedDatabase } from './seed.js';
import { hashPassword, verifyPassword, signToken, verifyToken, haversineKm } from './auth.js';

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  });
  res.end(body);
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 5 * 1024 * 1024) {
        reject(new Error('Payload too large'));
      }
    });
    req.on('end', () => {
      if (!raw.trim()) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('Invalid JSON body'));
      }
    });
    req.on('error', reject);
  });
}

function sanitizeUser(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone,
    role: row.role,
    emailVerified: Boolean(row.email_verified),
    phoneVerified: Boolean(row.phone_verified),
    homeArea: row.home_area,
    emergencyNote: row.emergency_note,
    authProvider: row.auth_provider || 'local',
    createdAt: row.created_at,
  };
}

const DEFAULT_GOOGLE_CLIENT_ID =
  '967776029583-1rpefavt9leh1v8iurvrtfmr4m2tth6r.apps.googleusercontent.com';

function getAllowedGoogleClientIds() {
  const configured = process.env.GOOGLE_OAUTH_CLIENT_IDS || DEFAULT_GOOGLE_CLIENT_ID;
  return new Set(
    configured
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
  );
}

async function defaultVerifyGoogleToken({ idToken, accessToken }) {
  const allowedClientIds = getAllowedGoogleClientIds();

  if (idToken) {
    const res = await fetch(
      `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`
    );
    if (!res.ok) {
      throw new Error('Invalid Google ID token.');
    }
    const payload = await res.json();
    const iss = String(payload.iss || '');
    if (iss !== 'https://accounts.google.com' && iss !== 'accounts.google.com') {
      throw new Error('Untrusted Google token issuer.');
    }
    const aud = String(payload.aud || '');
    const azp = String(payload.azp || '');
    if (!allowedClientIds.has(aud) && !allowedClientIds.has(azp)) {
      throw new Error('Google token client ID mismatch.');
    }
    const emailVerified = payload.email_verified === true || payload.email_verified === 'true';
    if (!emailVerified || !payload.email || !payload.sub) {
      throw new Error('Google account email is not verified.');
    }
    const expSec = Number(payload.exp || 0);
    if (expSec && Date.now() / 1000 > expSec) {
      throw new Error('Google ID token has expired.');
    }
    return {
      sub: String(payload.sub),
      email: String(payload.email).trim().toLowerCase(),
      name: String(payload.name || payload.email.split('@')[0]).trim(),
    };
  }

  if (accessToken) {
    const tokenInfoRes = await fetch(
      `https://www.googleapis.com/oauth2/v3/tokeninfo?access_token=${encodeURIComponent(accessToken)}`
    );
    if (!tokenInfoRes.ok) {
      throw new Error('Invalid Google access token.');
    }
    const tokenInfo = await tokenInfoRes.json();
    const aud = String(tokenInfo.aud || '');
    const azp = String(tokenInfo.azp || '');
    if (!allowedClientIds.has(aud) && !allowedClientIds.has(azp)) {
      throw new Error('Google access token client ID mismatch.');
    }

    const userInfoRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (!userInfoRes.ok) {
      throw new Error('Failed to fetch Google profile.');
    }
    const profile = await userInfoRes.json();
    const emailVerified = profile.email_verified === true || profile.email_verified === 'true';
    if (!emailVerified || !profile.email || !profile.sub) {
      throw new Error('Google account email is not verified.');
    }
    return {
      sub: String(profile.sub),
      email: String(profile.email).trim().toLowerCase(),
      name: String(profile.name || profile.email.split('@')[0]).trim(),
    };
  }

  throw new Error('Missing Google credentials.');
}

function parseOrder(orderParam, defaultOrder = 'desc') {
  if (!orderParam) return defaultOrder.toUpperCase();
  return String(orderParam).toLowerCase() === 'asc' ? 'ASC' : 'DESC';
}

function severityRank(severity) {
  const map = { critical: 4, high: 3, medium: 2, low: 1 };
  return map[String(severity).toLowerCase()] || 0;
}

function statusRank(status) {
  const map = { missed: 4, active: 3, checked_in: 2, cancelled: 1 };
  return map[String(status).toLowerCase()] || 0;
}

function checkOverdueJourneys(db, userId) {
  const nowIso = new Date().toISOString();
  const overdue = db
    .prepare(
      `SELECT * FROM journeys WHERE user_id = ? AND status = 'active' AND expected_arrival_at < ?`
    )
    .all(userId, nowIso);

  for (const j of overdue) {
    db.prepare(`UPDATE journeys SET status = 'missed' WHERE id = ?`).run(j.id);
    db.prepare(
      `INSERT INTO notifications (user_id, type, title, body, is_read, created_at) VALUES (?, ?, ?, ?, 0, ?)`
    ).run(
      userId,
      'checkin_reminder',
      `Missed Check-in Alert: ${j.destination}`,
      `Expected arrival for "${j.route_name}" passed without safe check-in. Primary trusted contacts have been flagged.`,
      nowIso
    );
  }
}

export function createAppServer({ dbPath, verifyGoogleToken = defaultVerifyGoogleToken } = {}) {
  const db = createDatabase(dbPath);
  seedDatabase(db);

  function getAuthUser(req) {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;
    if (!token) return null;
    const payload = verifyToken(token);
    if (!payload || !payload.userId) return null;
    return db.prepare('SELECT * FROM users WHERE id = ?').get(payload.userId) || null;
  }

  function requireAuth(req, res) {
    const user = getAuthUser(req);
    if (!user) {
      sendJson(res, 401, { error: 'Authentication required' });
      return null;
    }
    return user;
  }

  function requireAdmin(req, res) {
    const user = requireAuth(req, res);
    if (!user) return null;
    if (user.role !== 'admin') {
      sendJson(res, 403, { error: 'Administrator access required' });
      return null;
    }
    return user;
  }

  const server = http.createServer(async (req, res) => {
    if (req.method === 'OPTIONS') {
      sendJson(res, 200, { ok: true });
      return;
    }

    const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
    const pathname = url.pathname;
    const method = req.method || 'GET';

    try {
      // Health check
      if (method === 'GET' && pathname === '/api/health') {
        sendJson(res, 200, {
          status: 'ok',
          service: 'SafeRoute – Personal Safety & Smart Urban Mobility API',
          modules: 12,
          timestamp: new Date().toISOString(),
        });
        return;
      }

      // ================= MODULE 1: AUTH & PROFILE =================
      if (method === 'POST' && pathname === '/api/auth/register') {
        const body = await readJsonBody(req);
        const name = String(body.name || '').trim();
        const email = String(body.email || '').trim().toLowerCase();
        const phone = String(body.phone || '').trim();
        const password = String(body.password || '');
        const homeArea = String(body.homeArea || 'Downtown Metro District').trim();

        if (!name || !email || !phone || password.length < 6) {
          sendJson(res, 400, {
            error: 'Name, email, phone, and a password of at least 6 characters are required.',
          });
          return;
        }

        const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
        if (existing) {
          sendJson(res, 409, { error: 'An account with this email already exists.' });
          return;
        }

        const nowIso = new Date().toISOString();
        const result = db
          .prepare(
            `INSERT INTO users (name, email, phone, password_hash, role, email_verified, phone_verified, home_area, emergency_note, created_at)
             VALUES (?, ?, ?, ?, 'user', 0, 0, ?, '', ?)`
          )
          .run(name, email, phone, hashPassword(password), homeArea, nowIso);
        const userId = Number(result.lastInsertRowid);

        if (body.emergencyContactName && body.emergencyContactPhone) {
          db.prepare(
            `INSERT INTO trusted_contacts (user_id, name, phone, relationship, is_primary_emergency, can_view_live_location, notify_on_sos, created_at)
             VALUES (?, ?, ?, ?, 1, 1, 1, ?)`
          ).run(
            userId,
            String(body.emergencyContactName).trim(),
            String(body.emergencyContactPhone).trim(),
            String(body.emergencyContactRelation || 'Emergency Contact').trim(),
            nowIso
          );
        }

        db.prepare(
          `INSERT INTO notifications (user_id, type, title, body, is_read, created_at) VALUES (?, 'safety_alert', ?, ?, 0, ?)`
        ).run(
          userId,
          'Welcome to SafeRoute',
          'Verify your email & phone in Profile and add trusted emergency contacts to enable one-tap SOS.',
          nowIso
        );

        const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
        const token = signToken({ userId: user.id, role: user.role });
        sendJson(res, 201, { token, user: sanitizeUser(user) });
        return;
      }

      if (method === 'POST' && pathname === '/api/auth/login') {
        const body = await readJsonBody(req);
        const identifier = String(body.email || body.identifier || '').trim().toLowerCase();
        const password = String(body.password || '');
        if (!identifier || !password) {
          sendJson(res, 401, { error: 'Invalid email/phone or password.' });
          return;
        }

        const user = db
          .prepare('SELECT * FROM users WHERE LOWER(email) = ? OR phone = ?')
          .get(identifier, identifier);
        if (!user || !verifyPassword(password, user.password_hash)) {
          sendJson(res, 401, { error: 'Invalid email/phone or password.' });
          return;
        }

        const token = signToken({ userId: user.id, role: user.role });
        sendJson(res, 200, { token, user: sanitizeUser(user) });
        return;
      }

      if (method === 'POST' && pathname === '/api/auth/google') {
        const body = await readJsonBody(req);
        const idToken = typeof body.idToken === 'string' ? body.idToken.trim() : '';
        const accessToken = typeof body.accessToken === 'string' ? body.accessToken.trim() : '';
        if (!idToken && !accessToken) {
          sendJson(res, 400, { error: 'Google idToken or accessToken is required.' });
          return;
        }

        let identity;
        try {
          identity = await verifyGoogleToken({ idToken, accessToken });
        } catch (err) {
          sendJson(res, 401, {
            error: err instanceof Error ? err.message : 'Google token verification failed.',
          });
          return;
        }

        const nowIso = new Date().toISOString();
        let user = db
          .prepare('SELECT * FROM users WHERE google_sub = ? OR LOWER(email) = ?')
          .get(identity.sub, identity.email);
        let isNewUser = false;

        if (user) {
          db.prepare(
            `UPDATE users
             SET google_sub = COALESCE(google_sub, ?),
                 email_verified = 1,
                 name = CASE WHEN TRIM(name) = '' THEN ? ELSE name END
             WHERE id = ?`
          ).run(identity.sub, identity.name, user.id);
          user = db.prepare('SELECT * FROM users WHERE id = ?').get(user.id);
        } else {
          isNewUser = true;
          const homeArea = String(body.homeArea || 'Downtown Metro District').trim() || 'Downtown Metro District';
          const randomPasswordHash = hashPassword(crypto.randomBytes(32).toString('hex'));
          const result = db
            .prepare(
              `INSERT INTO users (name, email, phone, password_hash, role, email_verified, phone_verified, home_area, emergency_note, auth_provider, google_sub, created_at)
               VALUES (?, ?, '', ?, 'user', 1, 0, ?, '', 'google', ?, ?)`
            )
            .run(identity.name, identity.email, randomPasswordHash, homeArea, identity.sub, nowIso);
          const userId = Number(result.lastInsertRowid);

          db.prepare(
            `INSERT INTO notifications (user_id, type, title, body, is_read, created_at) VALUES (?, 'safety_alert', ?, ?, 0, ?)`
          ).run(
            userId,
            'Welcome to SafeRoute',
            'Your Google email is verified. Add a phone number & trusted contacts in Profile to enable one-tap SOS.',
            nowIso
          );
          user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
        }

        const token = signToken({ userId: user.id, role: user.role });
        sendJson(res, isNewUser ? 201 : 200, { token, user: sanitizeUser(user), isNewUser });
        return;
      }

      if (method === 'POST' && pathname === '/api/auth/request-reset') {
        const body = await readJsonBody(req);
        const email = String(body.email || '').trim().toLowerCase();
        const user = db.prepare('SELECT * FROM users WHERE LOWER(email) = ?').get(email);
        if (!user) {
          sendJson(res, 404, { error: 'No account found for that email.' });
          return;
        }
        const code = '482910';
        db.prepare('UPDATE users SET reset_code = ? WHERE id = ?').run(code, user.id);
        sendJson(res, 200, {
          message: 'Password reset code issued.',
          demoResetCode: code,
        });
        return;
      }

      if (method === 'POST' && pathname === '/api/auth/reset-password') {
        const body = await readJsonBody(req);
        const email = String(body.email || '').trim().toLowerCase();
        const code = String(body.code || '').trim();
        const newPassword = String(body.newPassword || '');
        if (newPassword.length < 6) {
          sendJson(res, 400, { error: 'New password must be at least 6 characters.' });
          return;
        }
        const user = db.prepare('SELECT * FROM users WHERE LOWER(email) = ?').get(email);
        if (!user || !user.reset_code || user.reset_code !== code) {
          sendJson(res, 400, { error: 'Invalid email or reset code.' });
          return;
        }
        db.prepare('UPDATE users SET password_hash = ?, reset_code = NULL WHERE id = ?').run(
          hashPassword(newPassword),
          user.id
        );
        sendJson(res, 200, { message: 'Password updated successfully.' });
        return;
      }

      if (method === 'POST' && pathname === '/api/auth/verify-contact') {
        const user = requireAuth(req, res);
        if (!user) return;
        const body = await readJsonBody(req);
        const channel = body.channel === 'phone' ? 'phone' : 'email';
        const code = String(body.code || '').trim();
        if (code.length < 4) {
          sendJson(res, 400, { error: 'Enter the 4-6 digit verification code (demo: 123456).' });
          return;
        }
        if (channel === 'phone') {
          db.prepare('UPDATE users SET phone_verified = 1 WHERE id = ?').run(user.id);
        } else {
          db.prepare('UPDATE users SET email_verified = 1 WHERE id = ?').run(user.id);
        }
        const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(user.id);
        sendJson(res, 200, { user: sanitizeUser(updated) });
        return;
      }

      if (method === 'GET' && pathname === '/api/profile') {
        const user = requireAuth(req, res);
        if (!user) return;
        const contactCount = db
          .prepare('SELECT COUNT(*) AS count FROM trusted_contacts WHERE user_id = ?')
          .get(user.id).count;
        const journeyCount = db
          .prepare('SELECT COUNT(*) AS count FROM journeys WHERE user_id = ?')
          .get(user.id).count;
        sendJson(res, 200, {
          user: sanitizeUser(user),
          stats: { contactCount, journeyCount },
        });
        return;
      }

      if (method === 'PUT' && pathname === '/api/profile') {
        const user = requireAuth(req, res);
        if (!user) return;
        const body = await readJsonBody(req);
        const name = String(body.name || user.name).trim();
        const phone = String(body.phone || user.phone).trim();
        const homeArea = String(body.homeArea || user.home_area).trim();
        const emergencyNote = String(body.emergencyNote ?? user.emergency_note).trim();

        db.prepare(
          'UPDATE users SET name = ?, phone = ?, home_area = ?, emergency_note = ? WHERE id = ?'
        ).run(name, phone, homeArea, emergencyNote, user.id);
        const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(user.id);
        sendJson(res, 200, { user: sanitizeUser(updated) });
        return;
      }

      // ================= MODULE 2: DASHBOARD =================
      if (method === 'GET' && pathname === '/api/dashboard') {
        const user = requireAuth(req, res);
        if (!user) return;
        checkOverdueJourneys(db, user.id);

        const activeSos = db
          .prepare(`SELECT * FROM emergency_alerts WHERE user_id = ? AND status = 'active' ORDER BY id DESC LIMIT 1`)
          .get(user.id);
        const activeShare = db
          .prepare(`SELECT * FROM live_shares WHERE user_id = ? AND is_active = 1 ORDER BY id DESC LIMIT 1`)
          .get(user.id);
        const activeJourney = db
          .prepare(`SELECT * FROM journeys WHERE user_id = ? AND status = 'active' ORDER BY id DESC LIMIT 1`)
          .get(user.id);
        const recentJourneys = db
          .prepare(`SELECT * FROM journeys WHERE user_id = ? ORDER BY started_at DESC LIMIT 3`)
          .all(user.id);
        const unreadCount = db
          .prepare(`SELECT COUNT(*) AS count FROM notifications WHERE user_id = ? AND is_read = 0`)
          .get(user.id).count;
        const nearbyServices = db
          .prepare(`SELECT * FROM emergency_services ORDER BY distance_km ASC LIMIT 3`)
          .all();
        const verifiedAlerts = db
          .prepare(`SELECT * FROM safety_reports WHERE status = 'verified' ORDER BY created_at DESC LIMIT 3`)
          .all();

        sendJson(res, 200, {
          user: sanitizeUser(user),
          activeSos: activeSos
            ? {
                ...activeSos,
                notifiedContacts: JSON.parse(activeSos.notified_contacts_json || '[]'),
              }
            : null,
          activeShare: activeShare
            ? {
                ...activeShare,
                isActive: Boolean(activeShare.is_active),
                sharedWith: JSON.parse(activeShare.shared_with_json || '[]'),
              }
            : null,
          activeJourney: activeJourney || null,
          recentJourneys,
          unreadNotifications: unreadCount,
          nearbyServices,
          verifiedAlerts,
        });
        return;
      }

      // ================= MODULE 3: EMERGENCY SOS =================
      if (method === 'GET' && pathname === '/api/sos') {
        const user = requireAuth(req, res);
        if (!user) return;
        const rows = db
          .prepare('SELECT * FROM emergency_alerts WHERE user_id = ? ORDER BY triggered_at DESC')
          .all(user.id)
          .map((r) => ({
            ...r,
            notifiedContacts: JSON.parse(r.notified_contacts_json || '[]'),
          }));
        sendJson(res, 200, { alerts: rows });
        return;
      }

      if (method === 'POST' && pathname === '/api/sos') {
        const user = requireAuth(req, res);
        if (!user) return;
        const body = await readJsonBody(req);
        const latitude = Number(body.latitude ?? 12.9742);
        const longitude = Number(body.longitude ?? 77.6412);
        const address = String(body.address || user.home_area || '100 Feet Road, Indiranagar').trim();
        const message = String(
          body.message || 'EMERGENCY SOS: I need immediate assistance at my current GPS location.'
        ).trim();

        const contacts = db
          .prepare('SELECT name, phone, relationship FROM trusted_contacts WHERE user_id = ? AND notify_on_sos = 1')
          .all(user.id);
        const nowIso = new Date().toISOString();

        const result = db
          .prepare(
            `INSERT INTO emergency_alerts (user_id, status, latitude, longitude, address, message, notified_contacts_json, triggered_at)
             VALUES (?, 'active', ?, ?, ?, ?, ?, ?)`
          )
          .run(user.id, latitude, longitude, address, message, JSON.stringify(contacts), nowIso);

        const alertId = Number(result.lastInsertRowid);
        db.prepare(
          `INSERT INTO notifications (user_id, type, title, body, is_read, created_at) VALUES (?, 'sos', ?, ?, 0, ?)`
        ).run(
          user.id,
          'SOS Emergency Alert Activated',
          `Live GPS (${latitude.toFixed(4)}, ${longitude.toFixed(4)}) sent to ${contacts.length} trusted contact(s).`,
          nowIso
        );

        const alert = db.prepare('SELECT * FROM emergency_alerts WHERE id = ?').get(alertId);
        sendJson(res, 201, {
          alert: {
            ...alert,
            notifiedContacts: contacts,
          },
          helplines: [
            { label: 'National Emergency', number: '112' },
            { label: 'Women Helpline', number: '1091' },
            { label: 'Police Control', number: '100' },
            { label: 'Ambulance', number: '108' },
          ],
        });
        return;
      }

      const sosCancelMatch = pathname.match(/^\/api\/sos\/(\d+)\/(cancel|resolve)$/);
      if (method === 'POST' && sosCancelMatch) {
        const user = requireAuth(req, res);
        if (!user) return;
        const alertId = Number(sosCancelMatch[1]);
        const action = sosCancelMatch[2];
        const body = await readJsonBody(req);
        const existing = db
          .prepare('SELECT * FROM emergency_alerts WHERE id = ? AND user_id = ?')
          .get(alertId, user.id);
        if (!existing) {
          sendJson(res, 404, { error: 'SOS alert not found.' });
          return;
        }
        const nowIso = new Date().toISOString();
        const newStatus = action === 'cancel' ? 'cancelled' : 'resolved';
        const reason = String(
          body.reason || (action === 'cancel' ? 'False alarm confirmed safe by user' : 'Incident resolved')
        ).trim();

        db.prepare(
          'UPDATE emergency_alerts SET status = ?, cancel_reason = ?, resolved_at = ? WHERE id = ?'
        ).run(newStatus, reason, nowIso, alertId);

        db.prepare(
          `INSERT INTO notifications (user_id, type, title, body, is_read, created_at) VALUES (?, 'sos', ?, ?, 0, ?)`
        ).run(
          user.id,
          action === 'cancel' ? 'SOS False Alarm Cancelled' : 'SOS Alert Resolved',
          `Status updated: ${reason}`,
          nowIso
        );

        const updated = db.prepare('SELECT * FROM emergency_alerts WHERE id = ?').get(alertId);
        sendJson(res, 200, {
          alert: {
            ...updated,
            notifiedContacts: JSON.parse(updated.notified_contacts_json || '[]'),
          },
        });
        return;
      }

      // ================= MODULE 4: LIVE LOCATION SHARING =================
      if (method === 'GET' && pathname === '/api/live-shares') {
        const user = requireAuth(req, res);
        if (!user) return;
        const shares = db
          .prepare('SELECT * FROM live_shares WHERE user_id = ? ORDER BY started_at DESC')
          .all(user.id)
          .map((s) => ({
            ...s,
            isActive: Boolean(s.is_active),
            sharedWith: JSON.parse(s.shared_with_json || '[]'),
          }));
        const breadcrumbs = db
          .prepare('SELECT * FROM location_history WHERE user_id = ? ORDER BY recorded_at DESC LIMIT 20')
          .all(user.id);
        sendJson(res, 200, { shares, breadcrumbs });
        return;
      }

      const trackMatch = pathname.match(/^\/api\/live-shares\/track\/([A-Za-z0-9-]+)$/);
      if (method === 'GET' && trackMatch) {
        const shareToken = trackMatch[1];
        const share = db
          .prepare('SELECT * FROM live_shares WHERE share_token = ?')
          .get(shareToken);
        if (!share) {
          sendJson(res, 404, { error: 'Live share link not found.' });
          return;
        }
        const owner = db.prepare('SELECT name, phone FROM users WHERE id = ?').get(share.user_id);
        const history = db
          .prepare('SELECT * FROM location_history WHERE share_id = ? ORDER BY recorded_at ASC')
          .all(share.id);
        sendJson(res, 200, {
          share: {
            ...share,
            isActive: Boolean(share.is_active),
            sharedWith: JSON.parse(share.shared_with_json || '[]'),
            ownerName: owner?.name || 'SafeRoute User',
          },
          history,
        });
        return;
      }

      if (method === 'POST' && pathname === '/api/live-shares') {
        const user = requireAuth(req, res);
        if (!user) return;
        const body = await readJsonBody(req);
        const durationMinutes = Math.max(5, Math.min(480, Number(body.durationMinutes || 30)));
        const destinationName = String(body.destinationName || 'Home / Safe Destination').trim();
        const lat = Number(body.latitude ?? 12.9742);
        const lng = Number(body.longitude ?? 77.6412);
        const contactNames = Array.isArray(body.sharedWith) && body.sharedWith.length > 0
          ? body.sharedWith
          : db
              .prepare('SELECT name FROM trusted_contacts WHERE user_id = ? AND can_view_live_location = 1')
              .all(user.id)
              .map((c) => c.name);

        // Close any previous active share for cleanliness
        const now = new Date();
        const nowIso = now.toISOString();
        const expiresIso = new Date(now.getTime() + durationMinutes * 60000).toISOString();
        db.prepare('UPDATE live_shares SET is_active = 0, stopped_at = ? WHERE user_id = ? AND is_active = 1').run(
          nowIso,
          user.id
        );

        const shareToken = `SR-LIVE-${Math.floor(1000 + Math.random() * 9000)}`;
        const resInsert = db
          .prepare(
            `INSERT INTO live_shares (user_id, share_token, is_active, duration_minutes, destination_name, progress_percent, current_lat, current_lng, shared_with_json, started_at, expires_at)
             VALUES (?, ?, 1, ?, ?, 10, ?, ?, ?, ?, ?)`
          )
          .run(
            user.id,
            shareToken,
            durationMinutes,
            destinationName,
            lat,
            lng,
            JSON.stringify(contactNames),
            nowIso,
            expiresIso
          );
        const shareId = Number(resInsert.lastInsertRowid);
        db.prepare(
          `INSERT INTO location_history (user_id, share_id, latitude, longitude, speed_kmh, recorded_at) VALUES (?, ?, ?, ?, 4.5, ?)`
        ).run(user.id, shareId, lat, lng, nowIso);

        db.prepare(
          `INSERT INTO notifications (user_id, type, title, body, is_read, created_at) VALUES (?, 'journey', ?, ?, 0, ?)`
        ).run(
          user.id,
          'Live Location Sharing Started',
          `Sharing live GPS to ${destinationName} for ${durationMinutes} mins with ${contactNames.join(', ') || 'trusted contacts'}.`,
          nowIso
        );

        const share = db.prepare('SELECT * FROM live_shares WHERE id = ?').get(shareId);
        sendJson(res, 201, {
          share: {
            ...share,
            isActive: Boolean(share.is_active),
            sharedWith: contactNames,
          },
        });
        return;
      }

      const shareUpdateMatch = pathname.match(/^\/api\/live-shares\/(\d+)\/location$/);
      if (method === 'PATCH' && shareUpdateMatch) {
        const user = requireAuth(req, res);
        if (!user) return;
        const shareId = Number(shareUpdateMatch[1]);
        const body = await readJsonBody(req);
        const existing = db
          .prepare('SELECT * FROM live_shares WHERE id = ? AND user_id = ?')
          .get(shareId, user.id);
        if (!existing) {
          sendJson(res, 404, { error: 'Live share session not found.' });
          return;
        }
        const lat = Number(body.latitude ?? existing.current_lat);
        const lng = Number(body.longitude ?? existing.current_lng);
        const progress = Math.max(0, Math.min(100, Number(body.progressPercent ?? existing.progress_percent)));
        const speed = Number(body.speedKmh ?? 5.2);
        const nowIso = new Date().toISOString();

        db.prepare(
          'UPDATE live_shares SET current_lat = ?, current_lng = ?, progress_percent = ? WHERE id = ?'
        ).run(lat, lng, progress, shareId);
        db.prepare(
          `INSERT INTO location_history (user_id, share_id, latitude, longitude, speed_kmh, recorded_at) VALUES (?, ?, ?, ?, ?, ?)`
        ).run(user.id, shareId, lat, lng, speed, nowIso);

        const updated = db.prepare('SELECT * FROM live_shares WHERE id = ?').get(shareId);
        sendJson(res, 200, {
          share: {
            ...updated,
            isActive: Boolean(updated.is_active),
            sharedWith: JSON.parse(updated.shared_with_json || '[]'),
          },
        });
        return;
      }

      const shareStopMatch = pathname.match(/^\/api\/live-shares\/(\d+)\/stop$/);
      if (method === 'POST' && shareStopMatch) {
        const user = requireAuth(req, res);
        if (!user) return;
        const shareId = Number(shareStopMatch[1]);
        const nowIso = new Date().toISOString();
        const result = db
          .prepare('UPDATE live_shares SET is_active = 0, stopped_at = ? WHERE id = ? AND user_id = ?')
          .run(nowIso, shareId, user.id);
        if (result.changes === 0) {
          sendJson(res, 404, { error: 'Live share session not found.' });
          return;
        }
        const updated = db.prepare('SELECT * FROM live_shares WHERE id = ?').get(shareId);
        sendJson(res, 200, {
          share: {
            ...updated,
            isActive: false,
            sharedWith: JSON.parse(updated.shared_with_json || '[]'),
          },
        });
        return;
      }

      // ================= MODULE 5: SAFE ROUTE NAVIGATION (WITH SORTING) =================
      if (method === 'GET' && pathname === '/api/routes') {
        const origin = (url.searchParams.get('origin') || '').trim().toLowerCase();
        const destination = (url.searchParams.get('destination') || '').trim().toLowerCase();
        const sortBy = url.searchParams.get('sort_by') || 'safety_score';
        const order = parseOrder(url.searchParams.get('order'), sortBy === 'safety_score' || sortBy === 'lighting_score' ? 'desc' : 'asc');

        const allowedSort = {
          safety_score: 'safety_score',
          duration_minutes: 'duration_minutes',
          distance_km: 'distance_km',
          incident_count: 'incident_count',
          lighting_score: 'lighting_score',
        };
        const sortColumn = allowedSort[sortBy] || 'safety_score';

        let rows = db.prepare(`SELECT * FROM routes ORDER BY ${sortColumn} ${order}, id ASC`).all();
        if (origin) {
          rows = rows.filter((r) => r.origin.toLowerCase().includes(origin));
        }
        if (destination) {
          rows = rows.filter((r) => r.destination.toLowerCase().includes(destination));
        }

        const formatted = rows.map((r) => ({
          ...r,
          isRecommended: Boolean(r.is_recommended),
          waypoints: JSON.parse(r.waypoints_json || '[]'),
        }));
        sendJson(res, 200, {
          routes: formatted,
          disclaimer: 'Safety scores reflect street lighting, footfall, and verified reports; no route is guaranteed risk-free.',
          sortBy: sortColumn,
          order: order.toLowerCase(),
        });
        return;
      }

      if (method === 'POST' && pathname === '/api/routes/plan') {
        const body = await readJsonBody(req);
        const origin = String(body.origin || '').trim() || 'Indiranagar Metro Station';
        const destination = String(body.destination || '').trim() || 'Tech Park Campus Gate 2';
        const sortBy = String(body.sortBy || 'safety_score');
        const order = parseOrder(body.order, sortBy === 'safety_score' || sortBy === 'lighting_score' ? 'desc' : 'asc');

        let matches = db
          .prepare('SELECT * FROM routes WHERE LOWER(origin) LIKE ? AND LOWER(destination) LIKE ?')
          .all(`%${origin.toLowerCase()}%`, `%${destination.toLowerCase()}%`);

        if (matches.length === 0) {
          // Synthesize 3 deterministic urban route alternatives for custom origin/destination pairs
          matches = [
            {
              id: 9001,
              origin,
              destination,
              route_name: `${origin} → ${destination} Main Illuminated Avenue`,
              distance_km: 4.8,
              duration_minutes: 17,
              safety_score: 91,
              lighting_score: 94,
              crowd_activity: 'High',
              incident_count: 0,
              waypoints_json: JSON.stringify([
                { lat: 12.9784, lng: 77.6408, label: origin },
                { lat: 12.9715, lng: 77.6430, label: 'Main Transit Avenue (Well-lit)' },
                { lat: 12.9635, lng: 77.6465, label: destination },
              ]),
              caution_notes: 'Prioritizes main commercial arterial roads and transit hubs.',
              is_recommended: 1,
            },
            {
              id: 9002,
              origin,
              destination,
              route_name: `${origin} → ${destination} Transit Feeder Spine`,
              distance_km: 5.3,
              duration_minutes: 20,
              safety_score: 85,
              lighting_score: 88,
              crowd_activity: 'High',
              incident_count: 1,
              waypoints_json: JSON.stringify([
                { lat: 12.9784, lng: 77.6408, label: origin },
                { lat: 12.9752, lng: 77.6492, label: 'Metro Bus Feeder Corridor' },
                { lat: 12.9635, lng: 77.6465, label: destination },
              ]),
              caution_notes: 'Runs parallel to bus bays and CCTV-monitored junctions.',
              is_recommended: 0,
            },
            {
              id: 9003,
              origin,
              destination,
              route_name: `${origin} → ${destination} Direct Inner Shortcut`,
              distance_km: 3.6,
              duration_minutes: 12,
              safety_score: 61,
              lighting_score: 52,
              crowd_activity: 'Low',
              incident_count: 2,
              waypoints_json: JSON.stringify([
                { lat: 12.9784, lng: 77.6408, label: origin },
                { lat: 12.9690, lng: 77.6395, label: 'Quiet Residential Cut-through' },
                { lat: 12.9635, lng: 77.6465, label: destination },
              ]),
              caution_notes: 'Fastest shortcut, but lower evening footfall and dimmer stretches.',
              is_recommended: 0,
            },
          ];
        }

        const allowedSort = ['safety_score', 'duration_minutes', 'distance_km', 'incident_count', 'lighting_score'];
        const key = allowedSort.includes(sortBy) ? sortBy : 'safety_score';
        matches.sort((a, b) => (order === 'ASC' ? a[key] - b[key] : b[key] - a[key]));

        sendJson(res, 200, {
          routes: matches.map((r) => ({
            ...r,
            isRecommended: Boolean(r.is_recommended),
            waypoints: JSON.parse(r.waypoints_json || '[]'),
          })),
          disclaimer: 'Safety scores reflect street lighting, footfall, and verified reports; no route is guaranteed risk-free.',
          sortBy: key,
          order: order.toLowerCase(),
        });
        return;
      }

      // ================= MODULE 6: PUBLIC TRANSPORT (WITH SORTING) =================
      if (method === 'GET' && pathname === '/api/transport') {
        const mode = (url.searchParams.get('mode') || 'all').toLowerCase();
        const search = (url.searchParams.get('search') || '').trim().toLowerCase();
        const sortBy = url.searchParams.get('sort_by') || 'eta_minutes';
        const order = parseOrder(url.searchParams.get('order'), sortBy === 'safety_rating' ? 'desc' : 'asc');

        const allowedSort = {
          eta_minutes: 'eta_minutes',
          fare_estimate: 'fare_estimate',
          distance_km: 'distance_km',
          safety_rating: 'safety_rating',
        };
        const sortColumn = allowedSort[sortBy] || 'eta_minutes';

        let rows = db.prepare(`SELECT * FROM transport_options ORDER BY ${sortColumn} ${order}, id ASC`).all();
        if (mode !== 'all') {
          rows = rows.filter((r) => r.mode.toLowerCase() === mode);
        }
        if (search) {
          rows = rows.filter(
            (r) =>
              r.name.toLowerCase().includes(search) ||
              r.line_or_route.toLowerCase().includes(search) ||
              r.stop_name.toLowerCase().includes(search)
          );
        }

        sendJson(res, 200, {
          options: rows.map((r) => ({
            ...r,
            nextArrivals: JSON.parse(r.next_arrivals_json || '[]'),
          })),
          sortBy: sortColumn,
          order: order.toLowerCase(),
        });
        return;
      }

      // ================= MODULE 7: NEARBY EMERGENCY SERVICES (WITH SORTING) =================
      if (method === 'GET' && pathname === '/api/emergency-services') {
        const type = (url.searchParams.get('type') || 'all').toLowerCase();
        const openOnly = url.searchParams.get('open_only') === 'true';
        const latParam = url.searchParams.get('lat');
        const lngParam = url.searchParams.get('lng');
        const sortBy = url.searchParams.get('sort_by') || 'distance_km';
        const order = parseOrder(url.searchParams.get('order'), sortBy === 'rating' ? 'desc' : 'asc');

        let rows = db.prepare('SELECT * FROM emergency_services').all();
        if (latParam && lngParam) {
          const userLat = Number(latParam);
          const userLng = Number(lngParam);
          if (!Number.isNaN(userLat) && !Number.isNaN(userLng)) {
            rows = rows.map((r) => {
              const dist = haversineKm(userLat, userLng, r.latitude, r.longitude);
              return {
                ...r,
                distance_km: dist,
                eta_minutes: Math.max(1, Math.round(dist * 4)),
              };
            });
          }
        }

        if (type !== 'all') {
          rows = rows.filter((r) => r.type.toLowerCase() === type);
        }
        if (openOnly) {
          rows = rows.filter((r) => Boolean(r.is_open_now));
        }

        rows.sort((a, b) => {
          let cmp = 0;
          if (sortBy === 'name') {
            cmp = a.name.localeCompare(b.name);
          } else if (sortBy === 'rating') {
            cmp = a.rating - b.rating;
          } else if (sortBy === 'eta_minutes') {
            cmp = a.eta_minutes - b.eta_minutes;
          } else {
            cmp = a.distance_km - b.distance_km;
          }
          return order === 'ASC' ? cmp : -cmp;
        });

        sendJson(res, 200, {
          services: rows.map((r) => ({
            ...r,
            isOpen24h: Boolean(r.is_open_24h),
            isOpenNow: Boolean(r.is_open_now),
          })),
          sortBy,
          order: order.toLowerCase(),
        });
        return;
      }

      // ================= MODULE 8: COMMUNITY SAFETY REPORTING (WITH SORTING) =================
      if (method === 'GET' && pathname === '/api/reports') {
        const category = (url.searchParams.get('category') || 'all').toLowerCase();
        const status = (url.searchParams.get('status') || 'all').toLowerCase();
        const severity = (url.searchParams.get('severity') || 'all').toLowerCase();
        const sortBy = url.searchParams.get('sort_by') || 'created_at';
        const order = parseOrder(url.searchParams.get('order'), 'desc');
        const userLat = Number(url.searchParams.get('lat') ?? 12.9742);
        const userLng = Number(url.searchParams.get('lng') ?? 77.6412);

        let rows = db.prepare('SELECT * FROM safety_reports').all().map((r) => ({
          ...r,
          distance_km: haversineKm(userLat, userLng, r.latitude, r.longitude),
        }));

        if (category !== 'all') {
          rows = rows.filter((r) => r.category.toLowerCase() === category);
        }
        if (status !== 'all') {
          rows = rows.filter((r) => r.status.toLowerCase() === status);
        }
        if (severity !== 'all') {
          rows = rows.filter((r) => r.severity.toLowerCase() === severity);
        }

        rows.sort((a, b) => {
          let cmp = 0;
          if (sortBy === 'severity') {
            cmp = severityRank(a.severity) - severityRank(b.severity);
          } else if (sortBy === 'upvotes') {
            cmp = a.upvotes - b.upvotes;
          } else if (sortBy === 'distance') {
            cmp = a.distance_km - b.distance_km;
          } else {
            cmp = new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
          }
          return order === 'ASC' ? cmp : -cmp;
        });

        sendJson(res, 200, {
          reports: rows,
          sortBy,
          order: order.toLowerCase(),
        });
        return;
      }

      if (method === 'POST' && pathname === '/api/reports') {
        const user = requireAuth(req, res);
        if (!user) return;
        const body = await readJsonBody(req);
        const title = String(body.title || '').trim();
        const description = String(body.description || '').trim();
        const category = String(body.category || 'unsafe_area').trim();
        const severity = String(body.severity || 'medium').trim();
        const locationName = String(body.locationName || user.home_area).trim();
        const latitude = Number(body.latitude ?? 12.9742);
        const longitude = Number(body.longitude ?? 77.6412);
        const photoDataUrl = body.photoDataUrl ? String(body.photoDataUrl) : null;

        if (!title || !description) {
          sendJson(res, 400, { error: 'Title and incident description are required.' });
          return;
        }

        const nowIso = new Date().toISOString();
        const result = db
          .prepare(
            `INSERT INTO safety_reports (user_id, reporter_name, category, severity, title, description, location_name, latitude, longitude, photo_data_url, status, upvotes, created_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', 1, ?)`
          )
          .run(
            user.id,
            user.name,
            category,
            severity,
            title,
            description,
            locationName,
            latitude,
            longitude,
            photoDataUrl,
            nowIso
          );

        db.prepare(
          `INSERT INTO notifications (user_id, type, title, body, is_read, created_at) VALUES (?, 'community', ?, ?, 0, ?)`
        ).run(
          user.id,
          'Incident Report Submitted',
          `"${title}" at ${locationName} is queued for moderator verification.`,
          nowIso
        );

        const created = db.prepare('SELECT * FROM safety_reports WHERE id = ?').get(Number(result.lastInsertRowid));
        sendJson(res, 201, { report: created });
        return;
      }

      const upvoteMatch = pathname.match(/^\/api\/reports\/(\d+)\/upvote$/);
      if (method === 'POST' && upvoteMatch) {
        const user = requireAuth(req, res);
        if (!user) return;
        const reportId = Number(upvoteMatch[1]);
        const resUp = db.prepare('UPDATE safety_reports SET upvotes = upvotes + 1 WHERE id = ?').run(reportId);
        if (resUp.changes === 0) {
          sendJson(res, 404, { error: 'Report not found.' });
          return;
        }
        const updated = db.prepare('SELECT * FROM safety_reports WHERE id = ?').get(reportId);
        sendJson(res, 200, { report: updated });
        return;
      }

      // ================= MODULE 9: TRUSTED CONTACTS (WITH SORTING) =================
      if (method === 'GET' && pathname === '/api/contacts') {
        const user = requireAuth(req, res);
        if (!user) return;
        const sortBy = url.searchParams.get('sort_by') || 'is_primary_emergency';
        const order = parseOrder(url.searchParams.get('order'), sortBy === 'name' ? 'asc' : 'desc');
        const col = sortBy === 'name' ? 'name' : 'is_primary_emergency';
        const contacts = db
          .prepare(`SELECT * FROM trusted_contacts WHERE user_id = ? ORDER BY ${col} ${order}, name ASC`)
          .all(user.id)
          .map((c) => ({
            ...c,
            isPrimaryEmergency: Boolean(c.is_primary_emergency),
            canViewLiveLocation: Boolean(c.can_view_live_location),
            notifyOnSos: Boolean(c.notify_on_sos),
          }));
        sendJson(res, 200, { contacts, sortBy: col, order: order.toLowerCase() });
        return;
      }

      if (method === 'POST' && pathname === '/api/contacts') {
        const user = requireAuth(req, res);
        if (!user) return;
        const body = await readJsonBody(req);
        const name = String(body.name || '').trim();
        const phone = String(body.phone || '').trim();
        const relationship = String(body.relationship || 'Friend').trim();
        const isPrimary = body.isPrimaryEmergency ? 1 : 0;
        const canViewLive = body.canViewLiveLocation === false ? 0 : 1;
        const notifyOnSos = body.notifyOnSos === false ? 0 : 1;

        if (!name || !phone) {
          sendJson(res, 400, { error: 'Contact name and phone number are required.' });
          return;
        }

        const nowIso = new Date().toISOString();
        const resIns = db
          .prepare(
            `INSERT INTO trusted_contacts (user_id, name, phone, relationship, is_primary_emergency, can_view_live_location, notify_on_sos, created_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
          )
          .run(user.id, name, phone, relationship, isPrimary, canViewLive, notifyOnSos, nowIso);

        const c = db.prepare('SELECT * FROM trusted_contacts WHERE id = ?').get(Number(resIns.lastInsertRowid));
        sendJson(res, 201, {
          contact: {
            ...c,
            isPrimaryEmergency: Boolean(c.is_primary_emergency),
            canViewLiveLocation: Boolean(c.can_view_live_location),
            notifyOnSos: Boolean(c.notify_on_sos),
          },
        });
        return;
      }

      const contactIdMatch = pathname.match(/^\/api\/contacts\/(\d+)$/);
      if (method === 'PATCH' && contactIdMatch) {
        const user = requireAuth(req, res);
        if (!user) return;
        const id = Number(contactIdMatch[1]);
        const existing = db
          .prepare('SELECT * FROM trusted_contacts WHERE id = ? AND user_id = ?')
          .get(id, user.id);
        if (!existing) {
          sendJson(res, 404, { error: 'Trusted contact not found.' });
          return;
        }
        const body = await readJsonBody(req);
        const isPrimary =
          body.isPrimaryEmergency !== undefined ? (body.isPrimaryEmergency ? 1 : 0) : existing.is_primary_emergency;
        const canView =
          body.canViewLiveLocation !== undefined ? (body.canViewLiveLocation ? 1 : 0) : existing.can_view_live_location;
        const notifySos =
          body.notifyOnSos !== undefined ? (body.notifyOnSos ? 1 : 0) : existing.notify_on_sos;

        db.prepare(
          'UPDATE trusted_contacts SET is_primary_emergency = ?, can_view_live_location = ?, notify_on_sos = ? WHERE id = ?'
        ).run(isPrimary, canView, notifySos, id);
        const c = db.prepare('SELECT * FROM trusted_contacts WHERE id = ?').get(id);
        sendJson(res, 200, {
          contact: {
            ...c,
            isPrimaryEmergency: Boolean(c.is_primary_emergency),
            canViewLiveLocation: Boolean(c.can_view_live_location),
            notifyOnSos: Boolean(c.notify_on_sos),
          },
        });
        return;
      }

      if (method === 'DELETE' && contactIdMatch) {
        const user = requireAuth(req, res);
        if (!user) return;
        const id = Number(contactIdMatch[1]);
        const result = db
          .prepare('DELETE FROM trusted_contacts WHERE id = ? AND user_id = ?')
          .run(id, user.id);
        if (result.changes === 0) {
          sendJson(res, 404, { error: 'Trusted contact not found.' });
          return;
        }
        sendJson(res, 200, { deleted: true });
        return;
      }

      // ================= MODULE 10: TRAVEL HISTORY & CHECK-INS (WITH SORTING) =================
      if (method === 'GET' && pathname === '/api/journeys') {
        const user = requireAuth(req, res);
        if (!user) return;
        checkOverdueJourneys(db, user.id);

        const status = (url.searchParams.get('status') || 'all').toLowerCase();
        const sortBy = url.searchParams.get('sort_by') || 'started_at';
        const order = parseOrder(url.searchParams.get('order'), 'desc');

        let rows = db.prepare('SELECT * FROM journeys WHERE user_id = ?').all(user.id);
        if (status !== 'all') {
          rows = rows.filter((r) => r.status.toLowerCase() === status);
        }

        rows.sort((a, b) => {
          let cmp = 0;
          if (sortBy === 'status') {
            cmp = statusRank(a.status) - statusRank(b.status);
          } else if (sortBy === 'safety_score') {
            cmp = a.safety_score - b.safety_score;
          } else if (sortBy === 'distance_km') {
            cmp = a.distance_km - b.distance_km;
          } else {
            cmp = new Date(a.started_at).getTime() - new Date(b.started_at).getTime();
          }
          return order === 'ASC' ? cmp : -cmp;
        });

        sendJson(res, 200, { journeys: rows, sortBy, order: order.toLowerCase() });
        return;
      }

      if (method === 'POST' && pathname === '/api/journeys') {
        const user = requireAuth(req, res);
        if (!user) return;
        const body = await readJsonBody(req);
        const origin = String(body.origin || user.home_area).trim();
        const destination = String(body.destination || '').trim();
        const routeName = String(body.routeName || 'Recommended Illuminated Route').trim();
        const transportMode = String(body.transportMode || 'Walk + Metro').trim();
        const expectedMinutes = Math.max(5, Math.min(360, Number(body.expectedMinutes || 25)));
        const distanceKm = Number(body.distanceKm || 4.5);
        const safetyScore = Number(body.safetyScore || 90);

        if (!destination) {
          sendJson(res, 400, { error: 'Destination is required to start journey tracking.' });
          return;
        }

        const now = new Date();
        const startedAt = now.toISOString();
        const expectedArrivalAt = new Date(now.getTime() + expectedMinutes * 60000).toISOString();

        const resIns = db
          .prepare(
            `INSERT INTO journeys (user_id, origin, destination, route_name, transport_mode, status, distance_km, safety_score, started_at, expected_arrival_at)
             VALUES (?, ?, ?, ?, ?, 'active', ?, ?, ?, ?)`
          )
          .run(user.id, origin, destination, routeName, transportMode, distanceKm, safetyScore, startedAt, expectedArrivalAt);

        const journeyId = Number(resIns.lastInsertRowid);
        db.prepare(
          `INSERT INTO notifications (user_id, type, title, body, is_read, created_at) VALUES (?, 'journey', ?, ?, 0, ?)`
        ).run(
          user.id,
          `Journey Started to ${destination}`,
          `Expected arrival in ${expectedMinutes} min. Safe arrival check-in is active.`,
          startedAt
        );

        const journey = db.prepare('SELECT * FROM journeys WHERE id = ?').get(journeyId);
        sendJson(res, 201, { journey });
        return;
      }

      const journeyCheckinMatch = pathname.match(/^\/api\/journeys\/(\d+)\/checkin$/);
      if (method === 'POST' && journeyCheckinMatch) {
        const user = requireAuth(req, res);
        if (!user) return;
        const id = Number(journeyCheckinMatch[1]);
        const existing = db.prepare('SELECT * FROM journeys WHERE id = ? AND user_id = ?').get(id, user.id);
        if (!existing) {
          sendJson(res, 404, { error: 'Journey not found.' });
          return;
        }
        const nowIso = new Date().toISOString();
        db.prepare(`UPDATE journeys SET status = 'checked_in', checked_in_at = ? WHERE id = ?`).run(nowIso, id);
        db.prepare(
          `INSERT INTO notifications (user_id, type, title, body, is_read, created_at) VALUES (?, 'journey', ?, ?, 0, ?)`
        ).run(
          user.id,
          `Safe Arrival Confirmed: ${existing.destination}`,
          `You checked in safely. Trusted contacts can view your safe arrival status.`,
          nowIso
        );
        const updated = db.prepare('SELECT * FROM journeys WHERE id = ?').get(id);
        sendJson(res, 200, { journey: updated });
        return;
      }

      const journeyMissedMatch = pathname.match(/^\/api\/journeys\/(\d+)\/simulate-missed$/);
      if (method === 'POST' && journeyMissedMatch) {
        const user = requireAuth(req, res);
        if (!user) return;
        const id = Number(journeyMissedMatch[1]);
        const existing = db.prepare('SELECT * FROM journeys WHERE id = ? AND user_id = ?').get(id, user.id);
        if (!existing) {
          sendJson(res, 404, { error: 'Journey not found.' });
          return;
        }
        const nowIso = new Date().toISOString();
        db.prepare(`UPDATE journeys SET status = 'missed' WHERE id = ?`).run(id);
        db.prepare(
          `INSERT INTO notifications (user_id, type, title, body, is_read, created_at) VALUES (?, 'checkin_reminder', ?, ?, 0, ?)`
        ).run(
          user.id,
          `Missed Check-in Alert: ${existing.destination}`,
          `Expected check-in missed! Trusted contacts have been notified to check on your safety.`,
          nowIso
        );
        const updated = db.prepare('SELECT * FROM journeys WHERE id = ?').get(id);
        sendJson(res, 200, { journey: updated });
        return;
      }

      // ================= MODULE 11: NOTIFICATIONS =================
      if (method === 'GET' && pathname === '/api/notifications') {
        const user = requireAuth(req, res);
        if (!user) return;
        const type = (url.searchParams.get('type') || 'all').toLowerCase();
        const unreadOnly = url.searchParams.get('unread_only') === 'true';

        let rows = db
          .prepare('SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC')
          .all(user.id);
        if (type !== 'all') {
          rows = rows.filter((r) => r.type.toLowerCase() === type);
        }
        if (unreadOnly) {
          rows = rows.filter((r) => !r.is_read);
        }
        sendJson(res, 200, {
          notifications: rows.map((r) => ({ ...r, isRead: Boolean(r.is_read) })),
          unreadCount: rows.filter((r) => !r.is_read).length,
        });
        return;
      }

      const notifReadMatch = pathname.match(/^\/api\/notifications\/(\d+)\/read$/);
      if (method === 'PATCH' && notifReadMatch) {
        const user = requireAuth(req, res);
        if (!user) return;
        const id = Number(notifReadMatch[1]);
        db.prepare('UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?').run(id, user.id);
        sendJson(res, 200, { ok: true });
        return;
      }

      if (method === 'POST' && pathname === '/api/notifications/read-all') {
        const user = requireAuth(req, res);
        if (!user) return;
        db.prepare('UPDATE notifications SET is_read = 1 WHERE user_id = ?').run(user.id);
        sendJson(res, 200, { ok: true });
        return;
      }

      // ================= MODULE 12: ADMIN MANAGEMENT =================
      if (method === 'GET' && pathname === '/api/admin/overview') {
        const admin = requireAdmin(req, res);
        if (!admin) return;

        const totalUsers = db.prepare('SELECT COUNT(*) AS count FROM users').get().count;
        const activeSos = db.prepare(`SELECT COUNT(*) AS count FROM emergency_alerts WHERE status = 'active'`).get().count;
        const totalSos = db.prepare('SELECT COUNT(*) AS count FROM emergency_alerts').get().count;
        const pendingReports = db.prepare(`SELECT COUNT(*) AS count FROM safety_reports WHERE status = 'pending'`).get().count;
        const verifiedReports = db.prepare(`SELECT COUNT(*) AS count FROM safety_reports WHERE status = 'verified'`).get().count;
        const activeJourneys = db.prepare(`SELECT COUNT(*) AS count FROM journeys WHERE status = 'active'`).get().count;
        const missedJourneys = db.prepare(`SELECT COUNT(*) AS count FROM journeys WHERE status = 'missed'`).get().count;
        const emergencyServicesCount = db.prepare('SELECT COUNT(*) AS count FROM emergency_services').get().count;

        const reports = db.prepare('SELECT * FROM safety_reports ORDER BY created_at DESC').all();
        const users = db.prepare('SELECT * FROM users ORDER BY created_at DESC').all().map(sanitizeUser);
        const sosAlerts = db
          .prepare(
            `SELECT e.*, u.name AS user_name, u.phone AS user_phone
             FROM emergency_alerts e JOIN users u ON u.id = e.user_id
             ORDER BY e.triggered_at DESC`
          )
          .all();

        sendJson(res, 200, {
          metrics: {
            totalUsers,
            activeSos,
            totalSos,
            pendingReports,
            verifiedReports,
            activeJourneys,
            missedJourneys,
            emergencyServicesCount,
          },
          reports,
          users,
          sosAlerts,
        });
        return;
      }

      const adminReportMatch = pathname.match(/^\/api\/admin\/reports\/(\d+)\/status$/);
      if (method === 'PATCH' && adminReportMatch) {
        const admin = requireAdmin(req, res);
        if (!admin) return;
        const reportId = Number(adminReportMatch[1]);
        const body = await readJsonBody(req);
        const status = ['verified', 'dismissed', 'pending'].includes(body.status) ? body.status : null;
        if (!status) {
          sendJson(res, 400, { error: 'Status must be verified, dismissed, or pending.' });
          return;
        }
        const existing = db.prepare('SELECT * FROM safety_reports WHERE id = ?').get(reportId);
        if (!existing) {
          sendJson(res, 404, { error: 'Report not found.' });
          return;
        }
        db.prepare('UPDATE safety_reports SET status = ? WHERE id = ?').run(status, reportId);
        db.prepare(
          `INSERT INTO notifications (user_id, type, title, body, is_read, created_at) VALUES (?, 'community', ?, ?, 0, ?)`
        ).run(
          existing.user_id,
          `Report ${status === 'verified' ? 'Verified' : 'Updated'}`,
          `Moderator updated your report "${existing.title}" to ${status}.`,
          new Date().toISOString()
        );
        const updated = db.prepare('SELECT * FROM safety_reports WHERE id = ?').get(reportId);
        sendJson(res, 200, { report: updated });
        return;
      }

      if (method === 'POST' && pathname === '/api/admin/emergency-services') {
        const admin = requireAdmin(req, res);
        if (!admin) return;
        const body = await readJsonBody(req);
        const name = String(body.name || '').trim();
        const type = String(body.type || 'assistance').trim();
        const address = String(body.address || '').trim();
        const phone = String(body.phone || '').trim();
        if (!name || !address || !phone) {
          sendJson(res, 400, { error: 'Name, address, and phone are required.' });
          return;
        }
        const resIns = db
          .prepare(
            `INSERT INTO emergency_services (type, name, address, phone, distance_km, eta_minutes, is_open_24h, is_open_now, rating, latitude, longitude)
             VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?)`
          )
          .run(
            type,
            name,
            address,
            phone,
            Number(body.distanceKm ?? 0.9),
            Number(body.etaMinutes ?? 4),
            body.isOpen24h === false ? 0 : 1,
            Number(body.rating ?? 4.7),
            Number(body.latitude ?? 12.975),
            Number(body.longitude ?? 77.643)
          );
        const created = db.prepare('SELECT * FROM emergency_services WHERE id = ?').get(Number(resIns.lastInsertRowid));
        sendJson(res, 201, {
          service: {
            ...created,
            isOpen24h: Boolean(created.is_open_24h),
            isOpenNow: Boolean(created.is_open_now),
          },
        });
        return;
      }

      const adminSosMatch = pathname.match(/^\/api\/admin\/sos\/(\d+)\/status$/);
      if (method === 'PATCH' && adminSosMatch) {
        const admin = requireAdmin(req, res);
        if (!admin) return;
        const alertId = Number(adminSosMatch[1]);
        const body = await readJsonBody(req);
        const status = ['resolved', 'cancelled', 'active'].includes(body.status) ? body.status : null;
        if (!status) {
          sendJson(res, 400, { error: 'Status must be resolved, cancelled, or active.' });
          return;
        }
        const existing = db.prepare('SELECT * FROM emergency_alerts WHERE id = ?').get(alertId);
        if (!existing) {
          sendJson(res, 404, { error: 'SOS alert not found.' });
          return;
        }
        const nowIso = new Date().toISOString();
        const reason = String(
          body.reason || (status === 'resolved' ? 'Resolved by Safety Operations Center' : 'Updated by Safety Operations Center')
        ).trim();
        db.prepare(
          'UPDATE emergency_alerts SET status = ?, cancel_reason = ?, resolved_at = ? WHERE id = ?'
        ).run(status, reason, status === 'active' ? null : nowIso, alertId);

        db.prepare(
          `INSERT INTO notifications (user_id, type, title, body, is_read, created_at) VALUES (?, 'sos', ?, ?, 0, ?)`
        ).run(
          existing.user_id,
          `SOS Alert ${status === 'resolved' ? 'Resolved' : 'Updated'}`,
          `Safety Operations updated your SOS alert: ${reason}`,
          nowIso
        );

        const updated = db
          .prepare(
            `SELECT e.*, u.name AS user_name, u.phone AS user_phone
             FROM emergency_alerts e JOIN users u ON u.id = e.user_id
             WHERE e.id = ?`
          )
          .get(alertId);
        sendJson(res, 200, { alert: updated });
        return;
      }

      const adminServiceDelMatch = pathname.match(/^\/api\/admin\/emergency-services\/(\d+)$/);
      if (method === 'DELETE' && adminServiceDelMatch) {
        const admin = requireAdmin(req, res);
        if (!admin) return;
        const id = Number(adminServiceDelMatch[1]);
        const result = db.prepare('DELETE FROM emergency_services WHERE id = ?').run(id);
        if (result.changes === 0) {
          sendJson(res, 404, { error: 'Emergency service not found.' });
          return;
        }
        sendJson(res, 200, { deleted: true });
        return;
      }

      sendJson(res, 404, { error: `Route ${method} ${pathname} not found.` });
    } catch (err) {
      sendJson(res, 500, { error: err?.message || 'Internal server error' });
    }
  });

  server.db = db;
  return server;
}

const isMain = process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/').split('/').pop());
if (isMain) {
  const port = Number(process.env.PORT || 3000);
  const host = process.env.HOST || '0.0.0.0';
  const server = createAppServer();
  server.listen(port, host, () => {
    console.log(`SafeRoute Backend listening on http://${host}:${port}`);
  });
}
