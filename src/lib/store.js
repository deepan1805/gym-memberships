/* Demo data layer: everything lives in this browser's localStorage. */
export const DB_KEY = 'ironpulse_demo_v1';
export const SESSION_KEY = 'ip_session';

export const today = () => {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
};

export const addDays = (iso, n) => {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

export const uid = (p) =>
  p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

export const nowTime = () => new Date().toTimeString().slice(0, 5);

export async function hashPassword(pw, salt) {
  const text = `${salt}:${pw}`;
  if (typeof window !== 'undefined' && window.crypto && window.crypto.subtle) {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  let h = 5381;
  for (const c of text) h = ((h * 33) ^ c.charCodeAt(0)) >>> 0;
  return `x${h.toString(16)}`;
}

export async function seedData() {
  const plans = [
    { id: 'p1', name: 'Monthly', price: 1500, days: 30, benefits: 'Gym floor access; Cardio zone; Locker' },
    { id: 'p2', name: 'Quarterly', price: 4000, days: 90, benefits: 'Everything in Monthly; Group classes; 1 fitness assessment' },
    { id: 'p3', name: 'Half-Yearly', price: 7500, days: 180, benefits: 'Everything in Quarterly; Diet plan; 2 guest passes' },
    { id: 'p4', name: 'Yearly', price: 13000, days: 365, benefits: 'Everything in Half-Yearly; Workout plan; Freeze up to 30 days' },
    { id: 'p5', name: 'Personal Training', price: 6000, days: 30, benefits: '12 one-to-one sessions; Custom workout plan; Custom diet plan' },
  ];

  const trainers = [
    ['t1', 'Arjun Mehta', 8, 'Certified Strength Coach', 'Weight Training'],
    ['t2', 'Priya Nair', 6, 'Yoga Instructor, 500 hr', 'Yoga'],
    ['t3', 'Karan Singh', 5, 'CrossFit Level 2', 'CrossFit'],
    ['t4', 'Neha Sharma', 4, 'Licensed Zumba Instructor', 'Zumba'],
    ['t5', 'Rahul Das', 10, 'Diploma in Sports Nutrition', 'Weight Loss'],
  ].map(([id, name, experience, qualifications, specialization]) => ({
    id,
    name,
    experience,
    qualifications,
    specialization,
    photo: '',
  }));

  const mk = async (id, name, username, pw, planId, start, days) => ({
    id,
    name,
    username,
    email: `${username}@example.com`,
    phone: '9000000000',
    dob: '1998-05-14',
    gender: 'Other',
    address: 'Sample address',
    registered: start,
    planId,
    start,
    expiry: addDays(start, days),
    salt: id,
    hash: await hashPassword(pw, id),
    workout: '',
    diet: '',
  });

  const t = today();
  const m1 = await mk('m1', 'Demo Member', 'member', 'Member@123', 'p2', addDays(t, -85), 90);
  m1.workout = 'Mon: Chest + triceps\nWed: Back + biceps\nFri: Legs + shoulders\nSat: 30 min cardio';
  m1.diet = 'Breakfast: oats, fruit, eggs or paneer\nLunch: dal, roti, vegetables, curd\nDinner: lean protein and salad';
  const m2 = await mk('m2', 'Sample Person', 'sample', 'Sample@123', 'p4', addDays(t, -40), 365);

  return {
    plans,
    trainers,
    members: [m1, m2],
    staff: [
      { username: 'admin', role: 'admin', salt: 'a1', hash: await hashPassword('Admin@123', 'a1') },
      { username: 'staff', role: 'staff', salt: 's1', hash: await hashPassword('Staff@123', 's1') },
    ],
    payments: [
      { id: 'PAY-DEMO1', memberId: 'm1', planId: 'p2', amount: 4000, date: m1.start, method: 'Cash', status: 'Paid' },
      { id: 'PAY-DEMO2', memberId: 'm2', planId: 'p4', amount: 13000, date: m2.start, method: 'UPI', status: 'Paid' },
    ],
    attendance: [{ id: 'a1', memberId: 'm2', date: t, checkIn: '07:05', checkOut: '08:20' }],
    enquiries: [],
    mailQueue: [],
    testimonials: [
      { id: 'r1', name: 'Sample review A', text: 'Replace this with a real member review.', rating: 5, approved: true },
      { id: 'r2', name: 'Sample review B', text: 'Real feedback about trainers can go here.', rating: 4, approved: true },
      { id: 'r3', name: 'Sample review C', text: 'Real feedback about classes can go here.', rating: 5, approved: true },
    ],
  };
}

export function loadStoredData() {
  if (typeof window === 'undefined') return null;
  try {
    return JSON.parse(window.localStorage.getItem(DB_KEY));
  } catch {
    return null;
  }
}

export function saveStoredData(data) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(DB_KEY, JSON.stringify(data));
  } catch {
    window.alert('This browser is blocking storage, so changes will not be kept.');
  }
}

export function clearStoredData() {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(DB_KEY);
    window.sessionStorage.clear();
  } catch {
    // ignore storage errors
  }
}

export function getSession() {
  if (typeof window === 'undefined') return null;
  try {
    return JSON.parse(window.sessionStorage.getItem(SESSION_KEY));
  } catch {
    return null;
  }
}

export function setSession(value) {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(value));
  } catch {
    // ignore storage errors
  }
}

export function clearSession() {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.removeItem(SESSION_KEY);
  } catch {
    // ignore storage errors
  }
}
