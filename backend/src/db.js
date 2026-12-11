import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_DB_PATH = path.resolve(__dirname, '..', 'saferoute.db');

export function createDatabase(dbPath = process.env.SAFEROUTE_DB || DEFAULT_DB_PATH) {
  if (dbPath !== ':memory:') {
    fs.mkdirSync(path.dirname(path.resolve(dbPath)), { recursive: true });
  }
  const db = new DatabaseSync(dbPath);
  db.exec('PRAGMA foreign_keys = ON;');
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      phone TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'user',
      email_verified INTEGER NOT NULL DEFAULT 0,
      phone_verified INTEGER NOT NULL DEFAULT 0,
      home_area TEXT NOT NULL DEFAULT 'Downtown Metro District',
      emergency_note TEXT NOT NULL DEFAULT '',
      reset_code TEXT,
      auth_provider TEXT NOT NULL DEFAULT 'local',
      google_sub TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS admins (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL UNIQUE,
      department TEXT NOT NULL DEFAULT 'Urban Safety Operations',
      permissions_level TEXT NOT NULL DEFAULT 'super_admin',
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS trusted_contacts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      relationship TEXT NOT NULL,
      is_primary_emergency INTEGER NOT NULL DEFAULT 0,
      can_view_live_location INTEGER NOT NULL DEFAULT 1,
      notify_on_sos INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS emergency_alerts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'active',
      latitude REAL NOT NULL,
      longitude REAL NOT NULL,
      address TEXT NOT NULL,
      message TEXT NOT NULL,
      notified_contacts_json TEXT NOT NULL DEFAULT '[]',
      cancel_reason TEXT,
      triggered_at TEXT NOT NULL,
      resolved_at TEXT,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS live_shares (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      share_token TEXT NOT NULL UNIQUE,
      is_active INTEGER NOT NULL DEFAULT 1,
      duration_minutes INTEGER NOT NULL,
      destination_name TEXT NOT NULL,
      progress_percent INTEGER NOT NULL DEFAULT 0,
      current_lat REAL NOT NULL,
      current_lng REAL NOT NULL,
      shared_with_json TEXT NOT NULL DEFAULT '[]',
      started_at TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      stopped_at TEXT,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS journeys (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      origin TEXT NOT NULL,
      destination TEXT NOT NULL,
      route_name TEXT NOT NULL,
      transport_mode TEXT NOT NULL DEFAULT 'Walk + Metro',
      status TEXT NOT NULL DEFAULT 'active',
      distance_km REAL NOT NULL,
      safety_score INTEGER NOT NULL,
      started_at TEXT NOT NULL,
      expected_arrival_at TEXT NOT NULL,
      checked_in_at TEXT,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS location_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      journey_id INTEGER,
      share_id INTEGER,
      latitude REAL NOT NULL,
      longitude REAL NOT NULL,
      speed_kmh REAL NOT NULL DEFAULT 0,
      recorded_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS routes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      origin TEXT NOT NULL,
      destination TEXT NOT NULL,
      route_name TEXT NOT NULL,
      distance_km REAL NOT NULL,
      duration_minutes INTEGER NOT NULL,
      safety_score INTEGER NOT NULL,
      lighting_score INTEGER NOT NULL,
      crowd_activity TEXT NOT NULL,
      incident_count INTEGER NOT NULL DEFAULT 0,
      waypoints_json TEXT NOT NULL DEFAULT '[]',
      caution_notes TEXT NOT NULL DEFAULT '',
      is_recommended INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS transport_options (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      mode TEXT NOT NULL,
      name TEXT NOT NULL,
      line_or_route TEXT NOT NULL,
      stop_name TEXT NOT NULL,
      distance_km REAL NOT NULL,
      eta_minutes INTEGER NOT NULL,
      fare_estimate REAL NOT NULL,
      frequency_minutes INTEGER NOT NULL,
      safety_rating REAL NOT NULL,
      operating_hours TEXT NOT NULL,
      latitude REAL NOT NULL,
      longitude REAL NOT NULL,
      next_arrivals_json TEXT NOT NULL DEFAULT '[]'
    );

    CREATE TABLE IF NOT EXISTS emergency_services (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      type TEXT NOT NULL,
      name TEXT NOT NULL,
      address TEXT NOT NULL,
      phone TEXT NOT NULL,
      distance_km REAL NOT NULL,
      eta_minutes INTEGER NOT NULL,
      is_open_24h INTEGER NOT NULL DEFAULT 1,
      is_open_now INTEGER NOT NULL DEFAULT 1,
      rating REAL NOT NULL DEFAULT 4.5,
      latitude REAL NOT NULL,
      longitude REAL NOT NULL
    );

    CREATE TABLE IF NOT EXISTS safety_reports (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      reporter_name TEXT NOT NULL,
      category TEXT NOT NULL,
      severity TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      location_name TEXT NOT NULL,
      latitude REAL NOT NULL,
      longitude REAL NOT NULL,
      photo_data_url TEXT,
      status TEXT NOT NULL DEFAULT 'pending',
      upvotes INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      type TEXT NOT NULL,
      title TEXT NOT NULL,
      body TEXT NOT NULL,
      is_read INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
  `);

  const userColumns = new Set(db.prepare('PRAGMA table_info(users)').all().map((c) => c.name));
  if (!userColumns.has('auth_provider')) {
    db.exec(`ALTER TABLE users ADD COLUMN auth_provider TEXT NOT NULL DEFAULT 'local';`);
  }
  if (!userColumns.has('google_sub')) {
    db.exec(`ALTER TABLE users ADD COLUMN google_sub TEXT;`);
  }

  return db;
}
