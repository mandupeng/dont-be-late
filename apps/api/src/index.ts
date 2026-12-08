import express from 'express';
import cors from 'cors';
import jwt from 'jsonwebtoken';
import crypto from 'node:crypto';
import { db } from './db.js';

const JWT_SECRET = process.env.JWT_SECRET || 'dont-be-late-dev-secret-2026';

export interface AuthPayload {
  userId: string;
  email: string;
  name: string;
}

export const PLANS = [
  {
    id: 'personal_1m',
    category: 'personal',
    durationMonths: 1,
    prices: { USD: 999, KRW: 12900, JPY: 1500 },
    features: ['game_mode', 'ghost_taxi', 'i18n']
  },
  {
    id: 'personal_3m',
    category: 'personal',
    durationMonths: 3,
    prices: { USD: 2499, KRW: 33000, JPY: 3800 },
    features: ['game_mode', 'ghost_taxi', 'i18n', 'habit_report']
  },
  {
    id: 'personal_12m',
    category: 'personal',
    durationMonths: 12,
    prices: { USD: 7999, KRW: 99000, JPY: 11800 },
    features: ['game_mode', 'ghost_taxi', 'i18n', 'habit_report', 'custom_badges']
  },
  {
    id: 'enterprise_seat',
    category: 'enterprise',
    durationMonths: 1,
    prices: { USD: 1499, KRW: 19000, JPY: 2200 },
    features: ['all_personal', 'meeting_timer', 'one_thing_focus', 'company_receipt_pdf']
  }
];

export function calculateRecommendedLeaveTime(params: {
  arrivalTimeIso: string;
  transitMin: number;
  walkToStationMin: number;
  hasElevator: boolean;
  reentryBufferMin: number;
  isFirstVisit: boolean;
}): { leaveTimeIso: string; totalBufferMin: number } {
  const elevatorMin = params.hasElevator ? 3 : 1;
  const firstVisitMin = params.isFirstVisit ? 12 : 0;
  const totalBufferMin =
    params.transitMin +
    params.walkToStationMin +
    elevatorMin +
    params.reentryBufferMin +
    firstVisitMin;

  const arrivalMs = new Date(params.arrivalTimeIso).getTime();
  const leaveMs = arrivalMs - totalBufferMin * 60_000;
  return {
    leaveTimeIso: new Date(leaveMs).toISOString(),
    totalBufferMin
  };
}

function authenticate(req: express.Request, res: express.Response, next: express.NextFunction) {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }
  try {
    const token = header.slice(7);
    const decoded = jwt.verify(token, JWT_SECRET) as AuthPayload;
    (req as express.Request & { user?: AuthPayload }).user = decoded;
    next();
  } catch {
    res.status(401).json({ error: 'Invalid token' });
  }
}

export function createApp() {
  const app = express();
  app.use(cors());
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'dont-be-late-api', timestamp: new Date().toISOString() });
  });

  // Google OAuth (supports real Google ID token payload or demo sign-in)
  app.post('/api/auth/google', (req, res) => {
    const { email, name, avatarUrl } = req.body as {
      email?: string;
      name?: string;
      avatarUrl?: string;
    };
    const resolvedEmail = email || 'adhd.hero@gmail.com';
    const resolvedName = name || 'Time Hero';
    const existing = db.prepare('SELECT * FROM users WHERE email = ?').get(resolvedEmail) as
      | { id: string; email: string; name: string; avatar_url: string; plan: string }
      | undefined;

    let user = existing;
    if (!user) {
      const id = `usr_${crypto.randomUUID().slice(0, 8)}`;
      db.prepare('INSERT INTO users (id, email, name, avatar_url, plan) VALUES (?, ?, ?, ?, ?)').run(
        id,
        resolvedEmail,
        resolvedName,
        avatarUrl || '',
        'free'
      );
      db.prepare('INSERT OR IGNORE INTO home_vars (user_id) VALUES (?)').run(id);
      user = { id, email: resolvedEmail, name: resolvedName, avatar_url: avatarUrl || '', plan: 'free' };
    }

    const token = jwt.sign(
      { userId: user.id, email: user.email, name: user.name } satisfies AuthPayload,
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({ token, user });
  });

  app.get('/api/auth/me', authenticate, (req, res) => {
    const authUser = (req as express.Request & { user: AuthPayload }).user;
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(authUser.userId);
    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }
    res.json({ user });
  });

  app.get('/api/plans', (_req, res) => {
    res.json({ plans: PLANS });
  });

  app.post('/api/checkout/session', authenticate, (req, res) => {
    const authUser = (req as express.Request & { user: AuthPayload }).user;
    const { planId, currency = 'USD', companyName } = req.body as {
      planId: string;
      currency?: 'USD' | 'KRW' | 'JPY';
      companyName?: string;
    };

    const plan = PLANS.find((p) => p.id === planId);
    if (!plan) {
      res.status(400).json({ error: 'Invalid planId' });
      return;
    }

    const paymentId = `pay_${crypto.randomUUID().slice(0, 10)}`;
    const amount = plan.prices[currency] ?? plan.prices.USD;

    db.prepare(
      'INSERT INTO payments (id, user_id, plan_id, currency, amount, company_name, status) VALUES (?, ?, ?, ?, ?, ?, ?)'
    ).run(paymentId, authUser.userId, planId, currency, amount, companyName || null, 'paid');

    db.prepare('UPDATE users SET plan = ? WHERE id = ?').run(planId, authUser.userId);

    res.json({
      paymentId,
      planId,
      currency,
      amount,
      status: 'paid',
      receiptUrl: `/api/enterprise/receipt/${paymentId}`
    });
  });

  app.post('/api/gifts/create', (req, res) => {
    const { planId = 'personal_1m', senderName = 'A Caring Friend', recipientEmail, message } = req.body as {
      planId?: string;
      senderName?: string;
      recipientEmail?: string;
      message?: string;
    };

    const plan = PLANS.find((p) => p.id === planId && p.category === 'personal');
    if (!plan) {
      res.status(400).json({ error: 'Invalid gift planId' });
      return;
    }

    const part1 = crypto.randomBytes(2).toString('hex').toUpperCase();
    const part2 = crypto.randomBytes(2).toString('hex').toUpperCase();
    const code = `DBL-${part1}-${part2}`;

    db.prepare(
      'INSERT INTO gifts (code, plan_id, duration_months, sender_name, recipient_email, message) VALUES (?, ?, ?, ?, ?, ?)'
    ).run(code, plan.id, plan.durationMonths, senderName, recipientEmail || null, message || null);

    res.status(201).json({ code, planId: plan.id, durationMonths: plan.durationMonths, senderName });
  });

  app.post('/api/gifts/redeem', authenticate, (req, res) => {
    const authUser = (req as express.Request & { user: AuthPayload }).user;
    const { code } = req.body as { code: string };
    const gift = db.prepare('SELECT * FROM gifts WHERE code = ?').get(code) as
      | { code: string; plan_id: string; duration_months: number; redeemed_by: string | null }
      | undefined;

    if (!gift) {
      res.status(404).json({ error: 'Gift code not found' });
      return;
    }
    if (gift.redeemed_by) {
      res.status(409).json({ error: 'Gift code already redeemed' });
      return;
    }

    db.prepare("UPDATE gifts SET redeemed_by = ?, redeemed_at = datetime('now') WHERE code = ?").run(
      authUser.userId,
      code
    );
    db.prepare('UPDATE users SET plan = ? WHERE id = ?').run(gift.plan_id, authUser.userId);

    res.json({ redeemed: true, planId: gift.plan_id, durationMonths: gift.duration_months });
  });

  app.get('/api/profile/home-vars', authenticate, (req, res) => {
    const authUser = (req as express.Request & { user: AuthPayload }).user;
    const vars = db.prepare('SELECT * FROM home_vars WHERE user_id = ?').get(authUser.userId);
    res.json({ homeVars: vars });
  });

  app.put('/api/profile/home-vars', authenticate, (req, res) => {
    const authUser = (req as express.Request & { user: AuthPayload }).user;
    const { hasElevator, walkToStationMin, reentryBufferMin } = req.body as {
      hasElevator: boolean;
      walkToStationMin: number;
      reentryBufferMin: number;
    };

    db.prepare(
      `INSERT INTO home_vars (user_id, has_elevator, walk_to_station_min, reentry_buffer_min, updated_at)
       VALUES (?, ?, ?, ?, datetime('now'))
       ON CONFLICT(user_id) DO UPDATE SET
         has_elevator = excluded.has_elevator,
         walk_to_station_min = excluded.walk_to_station_min,
         reentry_buffer_min = excluded.reentry_buffer_min,
         updated_at = datetime('now')`
    ).run(authUser.userId, hasElevator ? 1 : 0, walkToStationMin, reentryBufferMin);

    res.json({ ok: true });
  });

  app.get('/api/schedules', authenticate, (req, res) => {
    const authUser = (req as express.Request & { user: AuthPayload }).user;
    const rows = db
      .prepare('SELECT * FROM schedules WHERE user_id = ? ORDER BY created_at DESC')
      .all(authUser.userId);
    res.json({ schedules: rows });
  });

  app.post('/api/schedules', authenticate, (req, res) => {
    const authUser = (req as express.Request & { user: AuthPayload }).user;
    const {
      title,
      destination,
      arrivalTime,
      transitMin = 30,
      isFirstVisit = false,
      mode = 'ghost_taxi'
    } = req.body as {
      title: string;
      destination: string;
      arrivalTime: string;
      transitMin?: number;
      isFirstVisit?: boolean;
      mode?: string;
    };

    const homeVars = (db.prepare('SELECT * FROM home_vars WHERE user_id = ?').get(authUser.userId) as
      | { has_elevator: number; walk_to_station_min: number; reentry_buffer_min: number }
      | undefined) || { has_elevator: 1, walk_to_station_min: 8, reentry_buffer_min: 5 };

    const { leaveTimeIso, totalBufferMin } = calculateRecommendedLeaveTime({
      arrivalTimeIso: arrivalTime,
      transitMin,
      walkToStationMin: homeVars.walk_to_station_min,
      hasElevator: Boolean(homeVars.has_elevator),
      reentryBufferMin: homeVars.reentry_buffer_min,
      isFirstVisit
    });

    const id = `sch_${crypto.randomUUID().slice(0, 8)}`;
    db.prepare(
      `INSERT INTO schedules (id, user_id, title, destination, arrival_time, transit_min, is_first_visit, recommended_leave_time, mode)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(id, authUser.userId, title, destination, arrivalTime, transitMin, isFirstVisit ? 1 : 0, leaveTimeIso, mode);

    res.status(201).json({
      id,
      title,
      destination,
      arrivalTime,
      recommendedLeaveTime: leaveTimeIso,
      totalBufferMin,
      mode
    });
  });

  app.get('/api/enterprise/meetings', authenticate, (req, res) => {
    const authUser = (req as express.Request & { user: AuthPayload }).user;
    const rows = db
      .prepare('SELECT * FROM meetings WHERE user_id = ? ORDER BY start_time ASC')
      .all(authUser.userId);
    res.json({ meetings: rows });
  });

  app.post('/api/enterprise/meetings', authenticate, (req, res) => {
    const authUser = (req as express.Request & { user: AuthPayload }).user;
    const { title, startTime, oneThing } = req.body as {
      title: string;
      startTime: string;
      oneThing: string;
    };
    const id = `mtg_${crypto.randomUUID().slice(0, 8)}`;
    db.prepare('INSERT INTO meetings (id, user_id, title, start_time, one_thing) VALUES (?, ?, ?, ?, ?)').run(
      id,
      authUser.userId,
      title,
      startTime,
      oneThing
    );
    res.status(201).json({ id, title, startTime, oneThing, completed: 0 });
  });

  app.get('/api/enterprise/receipt/:paymentId', (req, res) => {
    const payment = db.prepare('SELECT * FROM payments WHERE id = ?').get(req.params.paymentId) as
      | {
          id: string;
          user_id: string;
          plan_id: string;
          currency: string;
          amount: number;
          company_name: string | null;
          status: string;
          created_at: string;
        }
      | undefined;

    if (!payment) {
      res.status(404).json({ error: 'Receipt not found' });
      return;
    }

    const user = db.prepare('SELECT email, name FROM users WHERE id = ?').get(payment.user_id) as
      | { email: string; name: string }
      | undefined;

    res.json({
      receipt: {
        ...payment,
        employeeName: user?.name || 'Enterprise Member',
        employeeEmail: user?.email || '',
        issuer: "Don't Be Late Inc.",
        purpose: 'ADHD & Time-Focus Productivity Software Subscription (Company Reimbursement Eligible)'
      }
    });
  });

  return app;
}

const isMain = process.argv[1]?.endsWith('index.ts') || process.argv[1]?.endsWith('index.js');
if (isMain && process.env.NODE_ENV !== 'test') {
  const port = Number(process.env.PORT || 4000);
  const app = createApp();
  app.listen(port, () => {
    console.log(`Don't Be Late API listening on http://localhost:${port}`);
  });
}
