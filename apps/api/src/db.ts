import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const storePath =
  process.env.DB_PATH ||
  (process.env.VERCEL
    ? '/tmp/dont_be_late_store.json'
    : path.join(__dirname, '..', 'dont_be_late_store.json'));

export interface UserRow {
  id: string;
  email: string;
  name: string;
  avatar_url: string;
  plan: string;
  created_at: string;
}

export interface HomeVarsRow {
  user_id: string;
  has_elevator: number;
  walk_to_station_min: number;
  reentry_buffer_min: number;
  updated_at: string;
}

export interface ScheduleRow {
  id: string;
  user_id: string;
  title: string;
  destination: string;
  arrival_time: string;
  transit_min: number;
  is_first_visit: number;
  recommended_leave_time: string;
  mode: string;
  created_at: string;
}

export interface GiftRow {
  code: string;
  plan_id: string;
  duration_months: number;
  sender_name: string;
  recipient_email: string | null;
  message: string | null;
  redeemed_by: string | null;
  redeemed_at: string | null;
  created_at: string;
}

export interface PaymentRow {
  id: string;
  user_id: string;
  plan_id: string;
  currency: string;
  amount: number;
  company_name: string | null;
  status: string;
  created_at: string;
}

export interface MeetingRow {
  id: string;
  user_id: string;
  title: string;
  start_time: string;
  one_thing: string;
  completed: number;
  created_at: string;
}

interface StoreData {
  users: UserRow[];
  home_vars: HomeVarsRow[];
  schedules: ScheduleRow[];
  gifts: GiftRow[];
  payments: PaymentRow[];
  meetings: MeetingRow[];
}

function loadStore(): StoreData {
  try {
    if (fs.existsSync(storePath)) {
      return JSON.parse(fs.readFileSync(storePath, 'utf8')) as StoreData;
    }
  } catch {
    // Fallback to fresh store
  }
  return { users: [], home_vars: [], schedules: [], gifts: [], payments: [], meetings: [] };
}

function saveStore(data: StoreData): void {
  try {
    fs.writeFileSync(storePath, JSON.stringify(data, null, 2), 'utf8');
  } catch {
    // Ignore read-only fs errors in restricted environments
  }
}

export const store = {
  findUserByEmail(email: string) {
    return loadStore().users.find((u) => u.email === email);
  },
  findUserById(id: string) {
    return loadStore().users.find((u) => u.id === id);
  },
  createUser(user: Omit<UserRow, 'created_at'>) {
    const data = loadStore();
    const row: UserRow = { ...user, created_at: new Date().toISOString() };
    data.users.push(row);
    if (!data.home_vars.some((h) => h.user_id === user.id)) {
      data.home_vars.push({
        user_id: user.id,
        has_elevator: 1,
        walk_to_station_min: 8,
        reentry_buffer_min: 5,
        updated_at: new Date().toISOString()
      });
    }
    saveStore(data);
    return row;
  },
  updateUserPlan(userId: string, planId: string) {
    const data = loadStore();
    const user = data.users.find((u) => u.id === userId);
    if (user) {
      user.plan = planId;
      saveStore(data);
    }
  },
  getHomeVars(userId: string) {
    return loadStore().home_vars.find((h) => h.user_id === userId);
  },
  upsertHomeVars(vars: Omit<HomeVarsRow, 'updated_at'>) {
    const data = loadStore();
    const idx = data.home_vars.findIndex((h) => h.user_id === vars.user_id);
    const row: HomeVarsRow = { ...vars, updated_at: new Date().toISOString() };
    if (idx >= 0) data.home_vars[idx] = row;
    else data.home_vars.push(row);
    saveStore(data);
  },
  listSchedules(userId: string) {
    return loadStore()
      .schedules.filter((s) => s.user_id === userId)
      .sort((a, b) => b.created_at.localeCompare(a.created_at));
  },
  createSchedule(sch: Omit<ScheduleRow, 'created_at'>) {
    const data = loadStore();
    const row: ScheduleRow = { ...sch, created_at: new Date().toISOString() };
    data.schedules.push(row);
    saveStore(data);
    return row;
  },
  findGift(code: string) {
    return loadStore().gifts.find((g) => g.code === code);
  },
  upsertGift(gift: Omit<GiftRow, 'created_at' | 'redeemed_by' | 'redeemed_at'>) {
    const data = loadStore();
    const existing = data.gifts.find((g) => g.code === gift.code);
    if (!existing) {
      data.gifts.push({
        ...gift,
        redeemed_by: null,
        redeemed_at: null,
        created_at: new Date().toISOString()
      });
      saveStore(data);
    }
  },
  redeemGift(code: string, userId: string) {
    const data = loadStore();
    const gift = data.gifts.find((g) => g.code === code);
    if (gift) {
      gift.redeemed_by = userId;
      gift.redeemed_at = new Date().toISOString();
      const user = data.users.find((u) => u.id === userId);
      if (user) user.plan = gift.plan_id;
      saveStore(data);
    }
  },
  upsertPayment(payment: Omit<PaymentRow, 'created_at'>) {
    const data = loadStore();
    const idx = data.payments.findIndex((p) => p.id === payment.id);
    const row: PaymentRow = { ...payment, created_at: new Date().toISOString() };
    if (idx >= 0) data.payments[idx] = row;
    else data.payments.push(row);
    saveStore(data);
  },
  findPayment(id: string) {
    return loadStore().payments.find((p) => p.id === id);
  },
  listMeetings(userId: string) {
    return loadStore()
      .meetings.filter((m) => m.user_id === userId)
      .sort((a, b) => a.start_time.localeCompare(b.start_time));
  },
  createMeeting(mtg: Omit<MeetingRow, 'created_at' | 'completed'>) {
    const data = loadStore();
    const row: MeetingRow = { ...mtg, completed: 0, created_at: new Date().toISOString() };
    data.meetings.push(row);
    saveStore(data);
    return row;
  }
};
