import { db } from '../db/database';

export type HotelPlanStatus = 'planning' | 'comparing' | 'decided' | 'archived';
export type HotelOptionStatus = 'candidate' | 'shortlist' | 'favorite' | 'booked' | 'rejected';

export interface HotelPlan {
  id: number;
  owner_id: number;
  title: string;
  destination: string | null;
  check_in: string | null;
  check_out: string | null;
  guests: number;
  rooms: number;
  budget_max: number | null;
  currency: string;
  notes: string | null;
  status: HotelPlanStatus;
  trip_id: number | null;
  created_at: string;
  updated_at: string;
  option_count?: number;
  is_owner?: boolean;
  role?: string;
}

export interface HotelOption {
  id: number;
  plan_id: number;
  name: string;
  city: string | null;
  address: string | null;
  stars: number | null;
  rating: number | null;
  price_per_night: number | null;
  total_price: number | null;
  currency: string;
  nights: number | null;
  check_in: string | null;
  check_out: string | null;
  booking_url: string | null;
  amenities: string | null;
  pros: string | null;
  cons: string | null;
  notes: string | null;
  score: number | null;
  status: HotelOptionStatus;
  source: string | null;
  image_url: string | null;
  distance_center_km: number | null;
  breakfast_included: number;
  free_cancellation: number;
  created_by: number | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
  avg_vote?: number | null;
  vote_count?: number;
  my_vote?: number | null;
  my_comment?: string | null;
}

export interface HotelVote {
  id: number;
  option_id: number;
  user_id: number;
  score: number;
  comment: string | null;
  created_at: string;
  username?: string;
}

export interface HotelPlanMember {
  user_id: number;
  plan_id: number;
  role: string;
  username?: string;
  email?: string;
}

function now(): string {
  return new Date().toISOString();
}

export function assertPlanAccess(userId: number, planId: number): HotelPlan {
  const plan = db
    .prepare(
      `SELECT p.*,
        CASE WHEN p.owner_id = ? THEN 1 ELSE 0 END AS is_owner,
        COALESCE(m.role, CASE WHEN p.owner_id = ? THEN 'owner' ELSE NULL END) AS role
       FROM hotel_plans p
       LEFT JOIN hotel_plan_members m ON m.plan_id = p.id AND m.user_id = ?
       WHERE p.id = ? AND (p.owner_id = ? OR m.user_id IS NOT NULL)`,
    )
    .get(userId, userId, userId, planId, userId) as HotelPlan | undefined;

  if (!plan) {
    const err = new Error('Plan not found') as Error & { status: number };
    err.status = 404;
    throw err;
  }
  plan.is_owner = !!(plan as HotelPlan & { is_owner: number }).is_owner;
  return plan;
}

export function canEdit(plan: HotelPlan): boolean {
  return plan.is_owner === true || plan.role === 'owner' || plan.role === 'editor';
}

export function listPlans(userId: number): HotelPlan[] {
  return db
    .prepare(
      `SELECT p.*,
        (SELECT COUNT(*) FROM hotel_options o WHERE o.plan_id = p.id) AS option_count,
        CASE WHEN p.owner_id = ? THEN 1 ELSE 0 END AS is_owner,
        COALESCE(m.role, CASE WHEN p.owner_id = ? THEN 'owner' ELSE 'viewer' END) AS role
       FROM hotel_plans p
       LEFT JOIN hotel_plan_members m ON m.plan_id = p.id AND m.user_id = ?
       WHERE p.owner_id = ? OR m.user_id IS NOT NULL
       ORDER BY p.updated_at DESC`,
    )
    .all(userId, userId, userId, userId) as HotelPlan[];
}

export function getPlan(userId: number, planId: number): HotelPlan {
  return assertPlanAccess(userId, planId);
}

export function createPlan(
  userId: number,
  data: {
    title: string;
    destination?: string;
    check_in?: string;
    check_out?: string;
    guests?: number;
    rooms?: number;
    budget_max?: number;
    currency?: string;
    notes?: string;
    trip_id?: number;
  },
): HotelPlan {
  const title = (data.title || '').trim();
  if (!title) {
    const err = new Error('Title is required') as Error & { status: number };
    err.status = 400;
    throw err;
  }
  const ts = now();
  const result = db
    .prepare(
      `INSERT INTO hotel_plans
        (owner_id, title, destination, check_in, check_out, guests, rooms, budget_max, currency, notes, status, trip_id, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'planning', ?, ?, ?)`,
    )
    .run(
      userId,
      title,
      data.destination?.trim() || null,
      data.check_in || null,
      data.check_out || null,
      data.guests ?? 2,
      data.rooms ?? 1,
      data.budget_max ?? null,
      data.currency || 'USD',
      data.notes?.trim() || null,
      data.trip_id ?? null,
      ts,
      ts,
    );
  return getPlan(userId, Number(result.lastInsertRowid));
}

export function updatePlan(
  userId: number,
  planId: number,
  data: Partial<{
    title: string;
    destination: string | null;
    check_in: string | null;
    check_out: string | null;
    guests: number;
    rooms: number;
    budget_max: number | null;
    currency: string;
    notes: string | null;
    status: HotelPlanStatus;
    trip_id: number | null;
  }>,
): HotelPlan {
  const plan = assertPlanAccess(userId, planId);
  if (!canEdit(plan)) {
    const err = new Error('No permission') as Error & { status: number };
    err.status = 403;
    throw err;
  }

  const fields: string[] = [];
  const values: unknown[] = [];
  const map: Array<[keyof typeof data, string]> = [
    ['title', 'title'],
    ['destination', 'destination'],
    ['check_in', 'check_in'],
    ['check_out', 'check_out'],
    ['guests', 'guests'],
    ['rooms', 'rooms'],
    ['budget_max', 'budget_max'],
    ['currency', 'currency'],
    ['notes', 'notes'],
    ['status', 'status'],
    ['trip_id', 'trip_id'],
  ];
  for (const [key, col] of map) {
    if (data[key] !== undefined) {
      fields.push(`${col} = ?`);
      values.push(data[key]);
    }
  }
  if (fields.length === 0) return plan;
  fields.push(`updated_at = ?`);
  values.push(now());
  values.push(planId);
  db.prepare(`UPDATE hotel_plans SET ${fields.join(', ')} WHERE id = ?`).run(...values);
  return getPlan(userId, planId);
}

export function deletePlan(userId: number, planId: number): void {
  const plan = assertPlanAccess(userId, planId);
  if (!plan.is_owner) {
    const err = new Error('Only owner can delete') as Error & { status: number };
    err.status = 403;
    throw err;
  }
  db.prepare('DELETE FROM hotel_plans WHERE id = ?').run(planId);
}

export function listOptions(userId: number, planId: number): HotelOption[] {
  assertPlanAccess(userId, planId);
  return db
    .prepare(
      `SELECT o.*,
        (SELECT AVG(v.score) FROM hotel_votes v WHERE v.option_id = o.id) AS avg_vote,
        (SELECT COUNT(*) FROM hotel_votes v WHERE v.option_id = o.id) AS vote_count,
        (SELECT v.score FROM hotel_votes v WHERE v.option_id = o.id AND v.user_id = ?) AS my_vote,
        (SELECT v.comment FROM hotel_votes v WHERE v.option_id = o.id AND v.user_id = ?) AS my_comment
       FROM hotel_options o
       WHERE o.plan_id = ?
       ORDER BY o.sort_order ASC, o.id ASC`,
    )
    .all(userId, userId, planId) as HotelOption[];
}

export function createOption(
  userId: number,
  planId: number,
  data: Partial<HotelOption> & { name: string },
): HotelOption {
  const plan = assertPlanAccess(userId, planId);
  if (!canEdit(plan)) {
    const err = new Error('No permission') as Error & { status: number };
    err.status = 403;
    throw err;
  }
  const name = (data.name || '').trim();
  if (!name) {
    const err = new Error('Hotel name is required') as Error & { status: number };
    err.status = 400;
    throw err;
  }
  const maxOrder = db
    .prepare('SELECT COALESCE(MAX(sort_order), -1) AS m FROM hotel_options WHERE plan_id = ?')
    .get(planId) as { m: number };
  const ts = now();
  const result = db
    .prepare(
      `INSERT INTO hotel_options (
        plan_id, name, city, address, stars, rating, price_per_night, total_price, currency,
        nights, check_in, check_out, booking_url, amenities, pros, cons, notes, score, status,
        source, image_url, distance_center_km, breakfast_included, free_cancellation, created_by,
        sort_order, created_at, updated_at
      ) VALUES (
        ?, ?, ?, ?, ?, ?, ?, ?, ?,
        ?, ?, ?, ?, ?, ?, ?, ?, ?, ?,
        ?, ?, ?, ?, ?, ?,
        ?, ?, ?
      )`,
    )
    .run(
      planId,
      name,
      data.city?.trim() || null,
      data.address?.trim() || null,
      data.stars ?? null,
      data.rating ?? null,
      data.price_per_night ?? null,
      data.total_price ?? null,
      data.currency || plan.currency || 'USD',
      data.nights ?? null,
      data.check_in || plan.check_in || null,
      data.check_out || plan.check_out || null,
      data.booking_url?.trim() || null,
      data.amenities?.trim() || null,
      data.pros?.trim() || null,
      data.cons?.trim() || null,
      data.notes?.trim() || null,
      data.score ?? null,
      data.status || 'candidate',
      data.source?.trim() || null,
      data.image_url?.trim() || null,
      data.distance_center_km ?? null,
      data.breakfast_included ? 1 : 0,
      data.free_cancellation ? 1 : 0,
      userId,
      maxOrder.m + 1,
      ts,
      ts,
    );
  db.prepare(`UPDATE hotel_plans SET updated_at = ?, status = CASE WHEN status = 'planning' THEN 'comparing' ELSE status END WHERE id = ?`).run(
    ts,
    planId,
  );
  const option = db
    .prepare('SELECT * FROM hotel_options WHERE id = ?')
    .get(Number(result.lastInsertRowid)) as HotelOption;
  return option;
}

export function updateOption(
  userId: number,
  optionId: number,
  data: Partial<HotelOption>,
): HotelOption {
  const existing = db.prepare('SELECT * FROM hotel_options WHERE id = ?').get(optionId) as HotelOption | undefined;
  if (!existing) {
    const err = new Error('Option not found') as Error & { status: number };
    err.status = 404;
    throw err;
  }
  const plan = assertPlanAccess(userId, existing.plan_id);
  if (!canEdit(plan)) {
    const err = new Error('No permission') as Error & { status: number };
    err.status = 403;
    throw err;
  }

  const allowed = [
    'name',
    'city',
    'address',
    'stars',
    'rating',
    'price_per_night',
    'total_price',
    'currency',
    'nights',
    'check_in',
    'check_out',
    'booking_url',
    'amenities',
    'pros',
    'cons',
    'notes',
    'score',
    'status',
    'source',
    'image_url',
    'distance_center_km',
    'breakfast_included',
    'free_cancellation',
    'sort_order',
  ] as const;

  const fields: string[] = [];
  const values: unknown[] = [];
  for (const key of allowed) {
    if (data[key] !== undefined) {
      fields.push(`${key} = ?`);
      let val: unknown = data[key];
      if (key === 'breakfast_included' || key === 'free_cancellation') {
        val = val ? 1 : 0;
      }
      values.push(val);
    }
  }
  if (fields.length === 0) return existing;
  fields.push('updated_at = ?');
  values.push(now());
  values.push(optionId);
  db.prepare(`UPDATE hotel_options SET ${fields.join(', ')} WHERE id = ?`).run(...values);
  db.prepare('UPDATE hotel_plans SET updated_at = ? WHERE id = ?').run(now(), existing.plan_id);
  return db.prepare('SELECT * FROM hotel_options WHERE id = ?').get(optionId) as HotelOption;
}

export function deleteOption(userId: number, optionId: number): void {
  const existing = db.prepare('SELECT * FROM hotel_options WHERE id = ?').get(optionId) as HotelOption | undefined;
  if (!existing) {
    const err = new Error('Option not found') as Error & { status: number };
    err.status = 404;
    throw err;
  }
  const plan = assertPlanAccess(userId, existing.plan_id);
  if (!canEdit(plan)) {
    const err = new Error('No permission') as Error & { status: number };
    err.status = 403;
    throw err;
  }
  db.prepare('DELETE FROM hotel_options WHERE id = ?').run(optionId);
  db.prepare('UPDATE hotel_plans SET updated_at = ? WHERE id = ?').run(now(), existing.plan_id);
}

export function upsertVote(
  userId: number,
  optionId: number,
  score: number,
  comment?: string | null,
): HotelVote {
  const existing = db.prepare('SELECT * FROM hotel_options WHERE id = ?').get(optionId) as HotelOption | undefined;
  if (!existing) {
    const err = new Error('Option not found') as Error & { status: number };
    err.status = 404;
    throw err;
  }
  assertPlanAccess(userId, existing.plan_id);
  if (!Number.isFinite(score) || score < 1 || score > 10) {
    const err = new Error('Score must be 1-10') as Error & { status: number };
    err.status = 400;
    throw err;
  }
  const ts = now();
  db.prepare(
    `INSERT INTO hotel_votes (option_id, user_id, score, comment, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?)
     ON CONFLICT(option_id, user_id) DO UPDATE SET
       score = excluded.score,
       comment = excluded.comment,
       updated_at = excluded.updated_at`,
  ).run(optionId, userId, Math.round(score), comment?.trim() || null, ts, ts);

  // Keep option.score as average of votes for quick sorting
  const avg = db
    .prepare('SELECT AVG(score) AS a FROM hotel_votes WHERE option_id = ?')
    .get(optionId) as { a: number };
  db.prepare('UPDATE hotel_options SET score = ?, updated_at = ? WHERE id = ?').run(
    avg.a != null ? Math.round(avg.a * 10) / 10 : null,
    ts,
    optionId,
  );
  db.prepare('UPDATE hotel_plans SET updated_at = ? WHERE id = ?').run(ts, existing.plan_id);

  return db
    .prepare('SELECT * FROM hotel_votes WHERE option_id = ? AND user_id = ?')
    .get(optionId, userId) as HotelVote;
}

export function listVotes(userId: number, optionId: number): HotelVote[] {
  const existing = db.prepare('SELECT * FROM hotel_options WHERE id = ?').get(optionId) as HotelOption | undefined;
  if (!existing) {
    const err = new Error('Option not found') as Error & { status: number };
    err.status = 404;
    throw err;
  }
  assertPlanAccess(userId, existing.plan_id);
  return db
    .prepare(
      `SELECT v.*, u.username
       FROM hotel_votes v
       JOIN users u ON u.id = v.user_id
       WHERE v.option_id = ?
       ORDER BY v.updated_at DESC`,
    )
    .all(optionId) as HotelVote[];
}

export function listMembers(userId: number, planId: number): HotelPlanMember[] {
  const plan = assertPlanAccess(userId, planId);
  const owner = db
    .prepare(
      `SELECT u.id AS user_id, ? AS plan_id, 'owner' AS role, u.username, u.email
       FROM users u WHERE u.id = ?`,
    )
    .get(planId, plan.owner_id) as HotelPlanMember;
  const members = db
    .prepare(
      `SELECT m.user_id, m.plan_id, m.role, u.username, u.email
       FROM hotel_plan_members m
       JOIN users u ON u.id = m.user_id
       WHERE m.plan_id = ?`,
    )
    .all(planId) as HotelPlanMember[];
  return [owner, ...members.filter((m) => m.user_id !== plan.owner_id)];
}

export function addMember(userId: number, planId: number, targetUserId: number, role: string = 'editor'): void {
  const plan = assertPlanAccess(userId, planId);
  if (!plan.is_owner) {
    const err = new Error('Only owner can add members') as Error & { status: number };
    err.status = 403;
    throw err;
  }
  if (targetUserId === plan.owner_id) return;
  const user = db.prepare('SELECT id FROM users WHERE id = ?').get(targetUserId);
  if (!user) {
    const err = new Error('User not found') as Error & { status: number };
    err.status = 404;
    throw err;
  }
  db.prepare(
    `INSERT INTO hotel_plan_members (plan_id, user_id, role, created_at)
     VALUES (?, ?, ?, ?)
     ON CONFLICT(plan_id, user_id) DO UPDATE SET role = excluded.role`,
  ).run(planId, targetUserId, role === 'viewer' ? 'viewer' : 'editor', now());
}

export function removeMember(userId: number, planId: number, targetUserId: number): void {
  const plan = assertPlanAccess(userId, planId);
  if (!plan.is_owner && userId !== targetUserId) {
    const err = new Error('No permission') as Error & { status: number };
    err.status = 403;
    throw err;
  }
  db.prepare('DELETE FROM hotel_plan_members WHERE plan_id = ? AND user_id = ?').run(planId, targetUserId);
}

export function searchUsers(userId: number, q: string): Array<{ id: number; username: string; email: string }> {
  const query = (q || '').trim();
  if (query.length < 2) return [];
  const like = `%${query}%`;
  return db
    .prepare(
      `SELECT id, username, email FROM users
       WHERE id != ? AND (username LIKE ? OR email LIKE ?)
       ORDER BY username LIMIT 20`,
    )
    .all(userId, like, like) as Array<{ id: number; username: string; email: string }>;
}
