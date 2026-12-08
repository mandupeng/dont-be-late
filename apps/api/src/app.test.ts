import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { createApp, calculateRecommendedLeaveTime } from './index.js';

describe('Don\'t Be Late API', () => {
  let server: http.Server;
  let baseUrl = '';
  let authToken = '';

  before(async () => {
    process.env.NODE_ENV = 'test';
    const app = createApp();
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
    // 30 + 8 + 3 + 5 + 12 = 58 minutes before 09:00 -> 08:02
    assert.equal(result.totalBufferMin, 58);
    assert.equal(result.leaveTimeIso, '2026-12-09T08:02:00.000Z');
  });

  it('responds to /api/health', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.equal(res.status, 200);
    const body = (await res.json()) as { ok: boolean };
    assert.equal(body.ok, true);
  });

  it('authenticates with Google demo endpoint and creates/redeems gift coupon', async () => {
    const authRes = await fetch(`${baseUrl}/api/auth/google`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'test@example.com', name: 'Tester' })
    });
    assert.equal(authRes.status, 200);
    const authBody = (await authRes.json()) as { token: string };
    authToken = authBody.token;
    assert.ok(authToken);

    const giftRes = await fetch(`${baseUrl}/api/gifts/create`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ planId: 'personal_3m', senderName: 'Bestie' })
    });
    assert.equal(giftRes.status, 201);
    const giftBody = (await giftRes.json()) as { code: string };
    assert.ok(giftBody.code.startsWith('DBL-'));

    const redeemRes = await fetch(`${baseUrl}/api/gifts/redeem`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`
      },
      body: JSON.stringify({ code: giftBody.code })
    });
    assert.equal(redeemRes.status, 200);
    const redeemBody = (await redeemRes.json()) as { redeemed: boolean; durationMonths: number };
    assert.equal(redeemBody.redeemed, true);
    assert.equal(redeemBody.durationMonths, 3);
  });

  it('creates checkout session and returns enterprise receipt', async () => {
    const checkoutRes = await fetch(`${baseUrl}/api/checkout/session`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`
      },
      body: JSON.stringify({ planId: 'enterprise_seat', currency: 'KRW', companyName: 'Acme Corp' })
    });
    assert.equal(checkoutRes.status, 200);
    const checkoutBody = (await checkoutRes.json()) as { paymentId: string; amount: number };
    assert.equal(checkoutBody.amount, 19000);

    const receiptRes = await fetch(`${baseUrl}/api/enterprise/receipt/${checkoutBody.paymentId}`);
    assert.equal(receiptRes.status, 200);
    const receiptBody = (await receiptRes.json()) as { receipt: { company_name: string } };
    assert.equal(receiptBody.receipt.company_name, 'Acme Corp');
  });
});
