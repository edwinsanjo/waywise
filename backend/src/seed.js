import { hashPassword } from './auth.js';

export function seedDatabase(db) {
  const existingUsers = db.prepare('SELECT COUNT(*) AS count FROM users').get();
  if (existingUsers.count > 0) return;

  const now = new Date();
  const minutesAgo = (m) => new Date(now.getTime() - m * 60000).toISOString();
  const minutesFromNow = (m) => new Date(now.getTime() + m * 60000).toISOString();

  // Users (Commuter + Admin)
  const insertUser = db.prepare(`
    INSERT INTO users (name, email, phone, password_hash, role, email_verified, phone_verified, home_area, emergency_note, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const userRes = insertUser.run(
    'Ananya Sharma',
    'ananya@saferoute.app',
    '+91 98765 43210',
    hashPassword('SafeRoute@123'),
    'user',
    1,
    1,
    'Indiranagar Metro Corridor',
    'Asthma inhaler in left backpack pocket. Prefer well-lit main avenues.',
    minutesAgo(1440 * 14)
  );
  const commuterId = Number(userRes.lastInsertRowid);

  const adminRes = insertUser.run(
    'Vikram Nair (Safety Ops)',
    'admin@saferoute.app',
    '+91 98111 22334',
    hashPassword('AdminSafe@123'),
    'admin',
    1,
    1,
    'Central Command Hub',
    'City Safety Moderator',
    minutesAgo(1440 * 30)
  );
  const adminId = Number(adminRes.lastInsertRowid);

  db.prepare(`
    INSERT INTO admins (user_id, department, permissions_level, created_at)
    VALUES (?, ?, ?, ?)
  `).run(adminId, 'Urban Mobility & Civic Safety', 'super_admin', minutesAgo(1440 * 30));

  // Trusted Contacts
  const insertContact = db.prepare(`
    INSERT INTO trusted_contacts (user_id, name, phone, relationship, is_primary_emergency, can_view_live_location, notify_on_sos, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertContact.run(commuterId, 'Meera Sharma', '+91 98450 11223', 'Mother', 1, 1, 1, minutesAgo(1440 * 10));
  insertContact.run(commuterId, 'Rohan Verma', '+91 99001 44556', 'Colleague', 1, 1, 1, minutesAgo(1440 * 8));
  insertContact.run(commuterId, 'Priya Menon', '+91 97412 88990', 'Flatmate', 0, 1, 1, minutesAgo(1440 * 6));
  insertContact.run(commuterId, 'Campus Security Desk', '+91 80 2293 2400', 'Security', 0, 0, 1, minutesAgo(1440 * 5));

  // Safe Routes (Multiple alternatives between urban hubs for route comparison & sorting)
  const insertRoute = db.prepare(`
    INSERT INTO routes (origin, destination, route_name, distance_km, duration_minutes, safety_score, lighting_score, crowd_activity, incident_count, waypoints_json, caution_notes, is_recommended)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insertRoute.run(
    'Indiranagar Metro Station',
    'Tech Park Campus Gate 2',
    '100 Feet Road Main Illuminated Corridor',
    4.6,
    16,
    92,
    95,
    'High',
    0,
    JSON.stringify([
      { lat: 12.9784, lng: 77.6408, label: 'Indiranagar Metro' },
      { lat: 12.9742, lng: 77.6412, label: '100ft Rd Junction (CCTV + LED Lights)' },
      { lat: 12.9685, lng: 77.6429, label: 'Domlur Flyover Patrol Point' },
      { lat: 12.9612, lng: 77.6472, label: 'Tech Park Campus Gate 2' }
    ]),
    'Continuous street lighting, 24/7 commercial storefronts, and police beat booth at Domlur junction. No route is risk-free; stay alert at crossings.',
    1
  );

  insertRoute.run(
    'Indiranagar Metro Station',
    'Tech Park Campus Gate 2',
    'CMH Road + Metro Feeder Boulevard',
    5.1,
    19,
    87,
    90,
    'High',
    1,
    JSON.stringify([
      { lat: 12.9784, lng: 77.6408, label: 'Indiranagar Metro' },
      { lat: 12.9788, lng: 77.6485, label: 'CMH Hospital Spine' },
      { lat: 12.9701, lng: 77.6510, label: 'HAL Airport Rd Bus Bay' },
      { lat: 12.9612, lng: 77.6472, label: 'Tech Park Campus Gate 2' }
    ]),
    'Direct hospital frontage and bus bay lighting. 1 minor roadwork hazard reported near HAL service lane.',
    0
  );

  insertRoute.run(
    'Indiranagar Metro Station',
    'Tech Park Campus Gate 2',
    'Inner Residential Cross Shortcut',
    3.7,
    12,
    58,
    46,
    'Low',
    3,
    JSON.stringify([
      { lat: 12.9784, lng: 77.6408, label: 'Indiranagar Metro' },
      { lat: 12.9710, lng: 77.6380, label: '6th Main Quiet Lane' },
      { lat: 12.9650, lng: 77.6405, label: 'Canal Footbridge' },
      { lat: 12.9612, lng: 77.6472, label: 'Tech Park Campus Gate 2' }
    ]),
    'Shortest distance, but 2 dim streetlamp stretches and 3 recent community reports after 8 PM.',
    0
  );

  insertRoute.run(
    'Central University Gate',
    'City Railway Terminal',
    'MG Boulevard Patrol & Transit Spine',
    6.2,
    21,
    94,
    96,
    'High',
    0,
    JSON.stringify([
      { lat: 12.9756, lng: 77.5920, label: 'Central University Gate' },
      { lat: 12.9758, lng: 77.6045, label: 'MG Road Metro Plaza' },
      { lat: 12.9774, lng: 77.5812, label: 'City Railway Terminal' }
    ]),
    'Active metro concourse lighting, traffic marshals, and verified safe taxi bay.',
    1
  );

  insertRoute.run(
    'Central University Gate',
    'City Railway Terminal',
    'Old Market Ring Road',
    5.4,
    18,
    71,
    68,
    'Moderate',
    2,
    JSON.stringify([
      { lat: 12.9756, lng: 77.5920, label: 'Central University Gate' },
      { lat: 12.9722, lng: 77.5861, label: 'Market Sub-way' },
      { lat: 12.9774, lng: 77.5812, label: 'City Railway Terminal' }
    ]),
    'Moderate evening footfall; pedestrian subway lighting fluctuates after 9:30 PM.',
    0
  );

  // Public Transport Options
  const insertTransport = db.prepare(`
    INSERT INTO transport_options (mode, name, line_or_route, stop_name, distance_km, eta_minutes, fare_estimate, frequency_minutes, safety_rating, operating_hours, latitude, longitude, next_arrivals_json)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insertTransport.run(
    'metro',
    'Purple Line Metro',
    'Whitefield ↔ Challaghatta',
    'Indiranagar Metro Station',
    0.25,
    4,
    25,
    6,
    4.9,
    '05:00 - 23:30',
    12.9784,
    77.6408,
    JSON.stringify(['4 min', '10 min', '16 min'])
  );
  insertTransport.run(
    'bus',
    'BMTC AC Electric Feeder',
    'Route 201-R (CCTV + GPS)',
    'CMH Road Bus Bay',
    0.35,
    7,
    20,
    12,
    4.6,
    '05:30 - 22:45',
    12.9788,
    77.6435,
    JSON.stringify(['7 min', '19 min', '31 min'])
  );
  insertTransport.run(
    'bus',
    'Night Express Shuttle',
    'Route N-500 Ring',
    'Domlur Flyover Stop',
    0.85,
    11,
    30,
    20,
    4.5,
    '21:00 - 05:00',
    12.9685,
    77.6429,
    JSON.stringify(['11 min', '31 min'])
  );
  insertTransport.run(
    'auto',
    'Verified Pre-paid Auto Stand',
    'Metro Gate B Metered Stand',
    'Indiranagar Gate B Stand',
    0.18,
    2,
    85,
    2,
    4.4,
    '24 Hours',
    12.9781,
    77.6404,
    JSON.stringify(['2 min wait', 'Available now'])
  );
  insertTransport.run(
    'taxi',
    'Women-Safety Verified Cab',
    'SafeCab Pink / SOS Tracked',
    '100ft Rd Pickup Bay',
    0.30,
    5,
    145,
    4,
    4.8,
    '24 Hours',
    12.9769,
    77.6411,
    JSON.stringify(['5 min away', '8 min away'])
  );

  // Nearby Emergency Services
  const insertService = db.prepare(`
    INSERT INTO emergency_services (type, name, address, phone, distance_km, eta_minutes, is_open_24h, is_open_now, rating, latitude, longitude)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insertService.run('police', 'Indiranagar Police Station & Women Helpdesk', '100 Feet Road, HAL 2nd Stage', '112 / +91 80 2294 2515', 0.55, 3, 1, 1, 4.7, 12.9762, 77.6415);
  insertService.run('hospital', 'Chinmaya Mission Hospital (24x7 Trauma)', 'CMH Road, Indiranagar', '+91 80 2528 0461', 0.72, 4, 1, 1, 4.6, 12.9791, 77.6458);
  insertService.run('pharmacy', 'Apollo 24/7 Wellness Pharmacy', '12th Main Junction, Indiranagar', '+91 80 4123 7890', 0.42, 2, 1, 1, 4.8, 12.9748, 77.6392);
  insertService.run('assistance', 'SafeRoute Safe-Haven Metro Kiosk', 'Indiranagar Metro Concourse Gate A', '1800-103-1091', 0.25, 2, 0, 1, 4.9, 12.9784, 77.6408);
  insertService.run('hospital', 'Manipal Emergency & Urgent Care', 'HAL Old Airport Road', '+91 80 2502 4444', 1.95, 8, 1, 1, 4.8, 12.9588, 77.6489);
  insertService.run('police', 'Jeevan Bima Nagar Patrol Outpost', '10th Main Rd, HAL 3rd Stage', '100 / +91 80 2294 2520', 1.40, 6, 1, 1, 4.4, 12.9675, 77.6524);
  insertService.run('pharmacy', 'MedPlus Night Chemist', 'Domlur Main Road', '+91 80 4099 1122', 1.15, 5, 0, 1, 4.3, 12.9652, 77.6388);

  // Community Safety Reports
  const insertReport = db.prepare(`
    INSERT INTO safety_reports (user_id, reporter_name, category, severity, title, description, location_name, latitude, longitude, photo_data_url, status, upvotes, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insertReport.run(
    commuterId,
    'Ananya Sharma',
    'poor_lighting',
    'high',
    'Broken streetlights near Canal Footbridge',
    'Three consecutive LED poles are out along the pedestrian walkway. Very dark after 7:30 PM; recommend using 100ft Rd instead.',
    'Canal Footbridge, 6th Main',
    12.9650,
    77.6405,
    null,
    'verified',
    28,
    minutesAgo(140)
  );
  insertReport.run(
    adminId,
    'Civic Commuter',
    'road_hazard',
    'medium',
    'Waterlogging & open trench by HAL service road',
    'Metro utility work left narrow footpath with poor barricade reflectors.',
    'HAL Airport Rd Bus Bay',
    12.9701,
    77.6510,
    null,
    'verified',
    16,
    minutesAgo(320)
  );
  insertReport.run(
    commuterId,
    'Kavya R.',
    'suspicious_activity',
    'critical',
    'Aggressive loitering outside unlit subway exit',
    'Group blocking pedestrian subway stairs at Market Gate 3; security alerted.',
    'Market Pedestrian Subway',
    12.9722,
    77.5861,
    null,
    'verified',
    41,
    minutesAgo(55)
  );
  insertReport.run(
    commuterId,
    'Sneha K.',
    'harassment',
    'high',
    'Catcalling near unstaffed bus shelter',
    'Happened around 9:15 PM waiting for feeder bus. Lighting is dim behind the billboard.',
    'Old Post Office Bus Stop',
    12.9718,
    77.6371,
    null,
    'pending',
    9,
    minutesAgo(25)
  );

  // Travel History & Check-ins
  const insertJourney = db.prepare(`
    INSERT INTO journeys (user_id, origin, destination, route_name, transport_mode, status, distance_km, safety_score, started_at, expected_arrival_at, checked_in_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insertJourney.run(
    commuterId,
    'Indiranagar Metro Station',
    'Tech Park Campus Gate 2',
    '100 Feet Road Main Illuminated Corridor',
    'Walk + Metro Feeder',
    'active',
    4.6,
    92,
    minutesAgo(12),
    minutesFromNow(18),
    null
  );
  insertJourney.run(
    commuterId,
    'Tech Park Campus Gate 2',
    'Indiranagar Metro Station',
    'CMH Road + Metro Feeder Boulevard',
    'AC Feeder Bus',
    'checked_in',
    5.1,
    87,
    minutesAgo(1440 + 40),
    minutesAgo(1440 + 15),
    minutesAgo(1440 + 17)
  );
  insertJourney.run(
    commuterId,
    'Central University Gate',
    'City Railway Terminal',
    'MG Boulevard Patrol & Transit Spine',
    'Metro',
    'checked_in',
    6.2,
    94,
    minutesAgo(1440 * 3 + 30),
    minutesAgo(1440 * 3 + 5),
    minutesAgo(1440 * 3 + 6)
  );
  insertJourney.run(
    commuterId,
    'MG Road Plaza',
    'Indiranagar 12th Main',
    'Inner Residential Cross Shortcut',
    'Auto-Rickshaw',
    'missed',
    3.9,
    62,
    minutesAgo(1440 * 5 + 60),
    minutesAgo(1440 * 5 + 35),
    null
  );

  // Active Live Share demo session
  db.prepare(`
    INSERT INTO live_shares (user_id, share_token, is_active, duration_minutes, destination_name, progress_percent, current_lat, current_lng, shared_with_json, started_at, expires_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    commuterId,
    'SR-LIVE-8924',
    1,
    45,
    'Tech Park Campus Gate 2',
    38,
    12.9742,
    77.6412,
    JSON.stringify(['Meera Sharma', 'Rohan Verma']),
    minutesAgo(12),
    minutesFromNow(33)
  );

  // Location History breadcrumb points
  const insertLoc = db.prepare(`
    INSERT INTO location_history (user_id, journey_id, share_id, latitude, longitude, speed_kmh, recorded_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  insertLoc.run(commuterId, 1, 1, 12.9784, 77.6408, 4.8, minutesAgo(12));
  insertLoc.run(commuterId, 1, 1, 12.9765, 77.6410, 5.1, minutesAgo(6));
  insertLoc.run(commuterId, 1, 1, 12.9742, 77.6412, 4.9, minutesAgo(1));

  // Notifications
  const insertNotif = db.prepare(`
    INSERT INTO notifications (user_id, type, title, body, is_read, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  insertNotif.run(
    commuterId,
    'safety_alert',
    'Verified Hazard 0.9 km Ahead',
    'Broken streetlights reported near Canal Footbridge. SafeRoute recommends 100ft Rd Illuminated Corridor.',
    0,
    minutesAgo(18)
  );
  insertNotif.run(
    commuterId,
    'checkin_reminder',
    'Active Journey Check-in Due in 18 min',
    'Remember to tap "Safe Arrival Check-in" when you reach Tech Park Campus Gate 2.',
    0,
    minutesAgo(5)
  );
  insertNotif.run(
    commuterId,
    'transport',
    'Purple Line Metro Running On Time',
    'Next train arrives at Indiranagar Metro Station in 4 minutes. Women-reserved coach at Platform 1 front.',
    1,
    minutesAgo(35)
  );
  insertNotif.run(
    commuterId,
    'community',
    'Your Safety Report Was Verified',
    'Moderators verified your report: "Broken streetlights near Canal Footbridge".',
    1,
    minutesAgo(110)
  );
}
