import express from 'express';
import cors from 'cors';
import jwt from 'jsonwebtoken';
import crypto from 'node:crypto';
import Stripe from 'stripe';
import { OAuth2Client } from 'google-auth-library';
import { db } from './db.js';

const JWT_SECRET = process.env.JWT_SECRET || 'dont-be-late-dev-secret-2026';
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID || '';
const STRIPE_SECRET_KEY = process.env.STRIPE_SECRET_KEY || '';
const STRIPE_WEBHOOK_SECRET = process.env.STRIPE_WEBHOOK_SECRET || '';
const WEB_ORIGIN = process.env.WEB_ORIGIN || 'http://localhost:5173';

export interface AuthPayload {
  userId: string;
  email: string;
  name: string;
}

export type CurrencyCode = 'KRW' | 'USD' | 'JPY' | 'EUR' | 'CNY' | 'TWD' | 'BRL';

export const PLANS = [
  {
    id: 'personal_1m',
    category: 'personal',
    durationMonths: 1,
    prices: { USD: 999, KRW: 12900, JPY: 1500, EUR: 899, CNY: 6800, TWD: 30000, BRL: 4990 },
    features: ['game_mode', 'ghost_taxi', 'i18n']
  },
  {
    id: 'personal_3m',
    category: 'personal',
    durationMonths: 3,
    prices: { USD: 2499, KRW: 33000, JPY: 3800, EUR: 2299, CNY: 17800, TWD: 78000, BRL: 12900 },
    features: ['game_mode', 'ghost_taxi', 'i18n', 'habit_report']
  },
  {
    id: 'personal_12m',
    category: 'personal',
    durationMonths: 12,
    prices: { USD: 7999, KRW: 99000, JPY: 11800, EUR: 7499, CNY: 56800, TWD: 249000, BRL: 39900 },
    features: ['game_mode', 'ghost_taxi', 'i18n', 'habit_report', 'custom_badges']
  },
  {
    id: 'enterprise_seat',
    category: 'enterprise',
    durationMonths: 1,
    prices: { USD: 1499, KRW: 19000, JPY: 2200, EUR: 1399, CNY: 9800, TWD: 45000, BRL: 7900 },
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

export interface AppDependencies {
  verifyGoogleToken?: (idToken: string) => Promise<{ email: string; name: string; picture?: string }>;
  stripeClient?: Stripe | null;
}

export function createApp(deps: AppDependencies = {}) {
  const app = express();
  app.use(cors());

  const oauthClient = GOOGLE_CLIENT_ID ? new OAuth2Client(GOOGLE_CLIENT_ID) : null;
  const stripe =
    deps.stripeClient !== undefined
      ? deps.stripeClient
      : STRIPE_SECRET_KEY
        ? new Stripe(STRIPE_SECRET_KEY)
        : null;

  const verifyGoogleToken =
    deps.verifyGoogleToken ||
    (async (idToken: string) => {
      if (!oauthClient || !GOOGLE_CLIENT_ID) {
        throw new Error('GOOGLE_CLIENT_ID is not configured on the server');
      }
      const ticket = await oauthClient.verifyIdToken({
        idToken,
        audience: GOOGLE_CLIENT_ID
      });
      const payload = ticket.getPayload();
      if (!payload?.email) {
        throw new Error('Invalid Google ID token payload');
      }
      return {
        email: payload.email,
        name: payload.name || payload.email.split('@')[0],
        picture: payload.picture
      };
    });

  // Stripe Webhook must read raw body before express.json()
  app.post('/api/webhooks/stripe', express.raw({ type: 'application/json' }), (req, res) => {
    if (!stripe || !STRIPE_WEBHOOK_SECRET) {
      res.status(503).json({ error: 'Stripe webhook not configured' });
      return;
    }
    const sig = req.headers['stripe-signature'];
    if (!sig || typeof sig !== 'string') {
      res.status(400).json({ error: 'Missing stripe-signature' });
      return;
    }

    try {
      const event = stripe.webhooks.constructEvent(req.body, sig, STRIPE_WEBHOOK_SECRET);
      if (event.type === 'checkout.session.completed') {
        const session = event.data.object as Stripe.Checkout.Session;
        const meta = session.metadata || {};
        const userId = meta.userId || 'guest';
        const planId = meta.planId || 'personal_1m';
        const currency = (session.currency || 'usd').toUpperCase();
        const amount = session.amount_total || 0;

        if (meta.giftType === 'friend_coupon') {
          const plan = PLANS.find((p) => p.id === planId);
          const code = `DBL-${crypto.randomBytes(2).toString('hex').toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
          db.prepare(
            'INSERT OR IGNORE INTO gifts (code, plan_id, duration_months, sender_name, message) VALUES (?, ?, ?, ?, ?)'
          ).run(code, planId, plan?.durationMonths || 1, meta.senderName || 'Friend', meta.giftMessage || '');
        } else {
          db.prepare(
            'INSERT OR REPLACE INTO payments (id, user_id, plan_id, currency, amount, company_name, status) VALUES (?, ?, ?, ?, ?, ?, ?)'
          ).run(session.id, userId, planId, currency, amount, meta.companyName || null, 'paid');
          if (userId !== 'guest') {
            db.prepare('UPDATE users SET plan = ? WHERE id = ?').run(planId, userId);
          }
        }
      }
      res.json({ received: true });
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'Webhook error' });
    }
  });

  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      service: 'dont-be-late-api',
      googleConfigured: Boolean(GOOGLE_CLIENT_ID),
      stripeConfigured: Boolean(stripe),
      timestamp: new Date().toISOString()
    });
  });

  // Real Google OAuth ID Token verification
  app.post('/api/auth/google', async (req, res) => {
    const { idToken } = req.body as { idToken?: string };
    if (!idToken) {
      res.status(400).json({ error: 'Missing Google idToken' });
      return;
    }

    try {
      const profile = await verifyGoogleToken(idToken);
      let user = db.prepare('SELECT * FROM users WHERE email = ?').get(profile.email) as
        | { id: string; email: string; name: string; avatar_url: string; plan: string }
        | undefined;

      if (!user) {
        const id = `usr_${crypto.randomUUID().slice(0, 8)}`;
        db.prepare('INSERT INTO users (id, email, name, avatar_url, plan) VALUES (?, ?, ?, ?, ?)').run(
          id,
          profile.email,
          profile.name,
          profile.picture || '',
          'free'
        );
        db.prepare('INSERT OR IGNORE INTO home_vars (user_id) VALUES (?)').run(id);
        user = {
          id,
          email: profile.email,
          name: profile.name,
          avatar_url: profile.picture || '',
          plan: 'free'
        };
      }

      const token = jwt.sign(
        { userId: user.id, email: user.email, name: user.name } satisfies AuthPayload,
        JWT_SECRET,
        { expiresIn: '7d' }
      );

      res.json({ token, user });
    } catch (err) {
      res.status(401).json({ error: err instanceof Error ? err.message : 'Google authentication failed' });
    }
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

  // Real Stripe Checkout Session (no demo payment)
  app.post('/api/checkout/session', authenticate, async (req, res) => {
    if (!stripe) {
      res.status(503).json({ error: 'Stripe is not configured on the server (STRIPE_SECRET_KEY missing)' });
      return;
    }

    const authUser = (req as express.Request & { user: AuthPayload }).user;
    const {
      planId,
      currency = 'USD',
      companyName,
      returnPath = '/#/pricing'
    } = req.body as {
      planId: string;
      currency?: CurrencyCode;
      companyName?: string;
      returnPath?: string;
    };

    const plan = PLANS.find((p) => p.id === planId);
    if (!plan) {
      res.status(400).json({ error: 'Invalid planId' });
      return;
    }

    const unitAmount = plan.prices[currency] ?? plan.prices.USD;
    const origin = req.headers.origin || WEB_ORIGIN;

    try {
      const session = await stripe.checkout.sessions.create({
        mode: 'subscription',
        customer_email: authUser.email,
        line_items: [
          {
            price_data: {
              currency: currency.toLowerCase(),
              product_data: {
                name: `Don't Be Late — ${plan.id}`,
                description:
                  plan.category === 'enterprise'
                    ? 'Enterprise Time-Focus & Meeting Timer Seat'
                    : `${plan.durationMonths}-Month Personal Pass`
              },
              unit_amount: unitAmount,
              recurring: {
                interval: plan.durationMonths === 12 ? 'year' : 'month',
                interval_count: plan.durationMonths === 3 ? 3 : 1
              }
            },
            quantity: 1
          }
        ],
        metadata: {
          userId: authUser.userId,
          planId: plan.id,
          companyName: companyName || ''
        },
        success_url: `${origin}${returnPath}?checkout=success&session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${origin}${returnPath}?checkout=cancel`
      });

      res.json({ sessionId: session.id, url: session.url });
    } catch (err) {
      res.status(502).json({ error: err instanceof Error ? err.message : 'Stripe checkout failed' });
    }
  });

  // Real Stripe Checkout for Friend Gift Pass
  app.post('/api/gifts/checkout', async (req, res) => {
    if (!stripe) {
      res.status(503).json({ error: 'Stripe is not configured on the server (STRIPE_SECRET_KEY missing)' });
      return;
    }

    const {
      planId = 'personal_1m',
      currency = 'USD',
      senderName = 'Friend',
      message = ''
    } = req.body as {
      planId?: string;
      currency?: CurrencyCode;
      senderName?: string;
      message?: string;
    };

    const plan = PLANS.find((p) => p.id === planId && p.category === 'personal');
    if (!plan) {
      res.status(400).json({ error: 'Invalid gift planId' });
      return;
    }

    const unitAmount = plan.prices[currency] ?? plan.prices.USD;
    const origin = req.headers.origin || WEB_ORIGIN;

    try {
      const session = await stripe.checkout.sessions.create({
        mode: 'payment',
        line_items: [
          {
            price_data: {
              currency: currency.toLowerCase(),
              product_data: {
                name: `Don't Be Late Friend Gift Pass (${plan.durationMonths}m)`
              },
              unit_amount: unitAmount
            },
            quantity: 1
          }
        ],
        metadata: {
          giftType: 'friend_coupon',
          planId: plan.id,
          senderName,
          giftMessage: message
        },
        success_url: `${origin}/#/pricing?gift=success&session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${origin}/#/pricing?gift=cancel`
      });

      res.json({ sessionId: session.id, url: session.url });
    } catch (err) {
      res.status(502).json({ error: err instanceof Error ? err.message : 'Stripe gift checkout failed' });
    }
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
if (isMain && process.env.NODE_ENV !== 'test' && !process.env.VERCEL) {
  const port = Number(process.env.PORT || 4000);
  const app = createApp();
  app.listen(port, () => {
    console.log(`Don't Be Late API listening on http://localhost:${port}`);
  });
}

export default createApp();
