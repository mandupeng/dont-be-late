import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { createApp, calculateRecommendedLeaveTime } from './index.js';
import { store } from './db.js';

describe("Don't Be Late API (Production Auth & Checkout)", () => {
  let server: http.Server;
  let baseUrl = '';
  let authToken = '';

  before(async () => {
    process.env.NODE_ENV = 'test';
    const app = createApp({
      verifyGoogleToken: async (idToken: string) => {
        if (idToken !== 'valid-google-id-token') {
          throw new Error('Invalid Google ID token');
        }
        return { email: 'real.user@gmail.com', name: 'Real User', picture: '' };
      },
      stripeClient: {
        checkout: {
          sessions: {
            create: async (params: { metadata?: Record<string, string> }) => ({
              id: 'cs_test_123456',
              url: `https://checkout.stripe.com/c/pay/cs_test_123456?plan=${params.metadata?.planId}`
            })
          }
        }
      } as any
    });
    server = app.listen(0);
    const addr = server.address();
    if (addr && typeof addr === 'object') {
      baseUrl = `http://127.0.0.1:${addr.port}`;
    }
  });

  after(() => {
    server.close();
  });

  it('calculates recommended leave time with elevator, walk, reentry, and first visit buffers', () => {
    const result = calculateRecommendedLeaveTime({
      arrivalTimeIso: '2026-12-09T09:00:00.000Z',
      transitMin: 30,
      walkToStationMin: 8,
      hasElevator: true,
      reentryBufferMin: 5,
      isFirstVisit: true
    });
    assert.equal(result.totalBufferMin, 58);
    assert.equal(result.leaveTimeIso, '2026-12-09T08:02:00.000Z');
  });

  it('rejects missing or invalid Google ID token and issues JWT for valid token', async () => {
    const badRes = await fetch(`${baseUrl}/api/auth/google`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken: 'bad-token' })
    });
    assert.equal(badRes.status, 401);

    const okRes = await fetch(`${baseUrl}/api/auth/google`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken: 'valid-google-id-token' })
    });
    assert.equal(okRes.status, 200);
    const body = (await okRes.json()) as { token: string; user: { email: string } };
    assert.equal(body.user.email, 'real.user@gmail.com');
    authToken = body.token;
  });

  it('creates a real Stripe Checkout session URL for authenticated user', async () => {
    const res = await fetch(`${baseUrl}/api/checkout/session`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`
      },
      body: JSON.stringify({ planId: 'personal_3m', currency: 'KRW' })
    });
    assert.equal(res.status, 200);
    const body = (await res.json()) as { sessionId: string; url: string };
    assert.equal(body.sessionId, 'cs_test_123456');
    assert.ok(body.url.startsWith('https://checkout.stripe.com/'));
  });

  it('redeems a gift coupon code for authenticated user', async () => {
    store.upsertGift({
      code: 'DBL-TEST-9999',
      plan_id: 'personal_3m',
      duration_months: 3,
      sender_name: 'Friend',
      recipient_email: null,
      message: null
    });

    const redeemRes = await fetch(`${baseUrl}/api/gifts/redeem`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`
      },
      body: JSON.stringify({ code: 'DBL-TEST-9999' })
    });
    assert.equal(redeemRes.status, 200);
    const redeemBody = (await redeemRes.json()) as { redeemed: boolean; durationMonths: number };
    assert.equal(redeemBody.redeemed, true);
    assert.equal(redeemBody.durationMonths, 3);
  });
});
