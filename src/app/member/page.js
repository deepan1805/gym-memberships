'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { CONFIG } from '@/lib/config';
import { esc, memberName, money, planName, waLink } from '@/lib/helpers';
import { addDays, nowTime, today, uid } from '@/lib/store';
import { useStore } from '@/components/StoreProvider';

export default function MemberPage() {
  const router = useRouter();
  const { data, ready, session, updateData, setSession } = useStore();
  const [selectedPlan, setSelectedPlan] = useState('');
  const [msg, setMsg] = useState(null);

  const member =
    ready && data && session?.type === 'member'
      ? data.members.find((m) => m.id === session.id)
      : null;

  useEffect(() => {
    if (!ready || !data) return;
    if (!member) {
      router.replace('/login');
    } else if (!selectedPlan) {
      setSelectedPlan(member.planId || data.plans[0]?.id || '');
    }
  }, [ready, data, member, selectedPlan, router]);

  if (!ready || !data || !member) {
    return (
      <>
        <div className="page-head">
          <div className="container">
            <h1>My membership</h1>
            <p className="mb-0">Profile, payments, attendance and plans</p>
          </div>
        </div>
        <section>
          <div className="container">Loading…</div>
        </section>
      </>
    );
  }

  const t = today();
  const active = Boolean(member.expiry && member.expiry >= t);
  const left = active
    ? Math.round((new Date(member.expiry) - new Date(t)) / 864e5)
    : 0;
  const pays = [...data.payments]
    .filter((p) => p.memberId === member.id)
    .reverse();
  const visits = [...data.attendance]
    .filter((a) => a.memberId === member.id)
    .reverse();
  const openVisit = visits.find((a) => !a.checkOut && a.date === t);

  const activate = (plan, method, ref) => {
    const from = member.expiry && member.expiry >= t ? member.expiry : t;
    updateData((prev) => ({
      ...prev,
      payments: [
        ...prev.payments,
        {
          id: uid('PAY-').toUpperCase(),
          memberId: member.id,
          planId: plan.id,
          amount: plan.price,
          date: t,
          method,
          status: method === 'Razorpay test' ? 'Test (unverified)' : 'Paid',
          ref,
        },
      ],
      members: prev.members.map((m) =>
        m.id === member.id
          ? {
              ...m,
              planId: plan.id,
              start: m.start || t,
              expiry: addDays(from, Number(plan.days)),
            }
          : m
      ),
      mailQueue: [
        ...prev.mailQueue,
        { id: uid('q'), to: member.email, subject: 'Payment receipt', date: t },
      ],
    }));
    setMsg({ type: 'success', text: 'Payment recorded.' });
  };

  const handlePay = () => {
    const plan = data.plans.find((p) => p.id === selectedPlan);
    if (!plan) return;
    const key = CONFIG.razorpayTestKey;
    if (!key) {
      if (
        window.confirm(
          `DEMO PAYMENT (no money moves)\n${plan.name}: ${money(plan.price)}\n\nMark as paid?`
        )
      ) {
        activate(plan, 'Simulated');
      }
      return;
    }
    if (!key.startsWith('rzp_test_')) {
      setMsg({
        type: 'danger',
        text: 'This demo only accepts Razorpay test keys. Live payments need a server.',
      });
      return;
    }
    const open = () =>
      new window.Razorpay({
        key,
        amount: plan.price * 100,
        currency: 'INR',
        name: CONFIG.brand,
        description: plan.name,
        prefill: { name: member.name, email: member.email, contact: member.phone },
        handler: (r) => activate(plan, 'Razorpay test', r.razorpay_payment_id),
      }).open();
    if (window.Razorpay) return open();
    const s = document.createElement('script');
    s.src = 'https://checkout.razorpay.com/v1/checkout.js';
    s.onload = open;
    s.onerror = () =>
      setMsg({ type: 'danger', text: 'Could not load Razorpay.' });
    document.head.append(s);
  };

  const handleCheck = () => {
    if (openVisit) {
      updateData((prev) => ({
        ...prev,
        attendance: prev.attendance.map((a) =>
          a.id === openVisit.id ? { ...a, checkOut: nowTime() } : a
        ),
      }));
    } else {
      updateData((prev) => ({
        ...prev,
        attendance: [
          ...prev.attendance,
          { id: uid('a'), memberId: member.id, date: t, checkIn: nowTime(), checkOut: '' },
        ],
      }));
    }
  };

  const printReceipt = (p) => {
    const w = window.open('', '_blank');
    if (!w) {
      setMsg({ type: 'warning', text: 'Allow pop-ups to print the receipt.' });
      return;
    }
    w.document.write(
      `<title>Receipt ${esc(p.id)}</title><body style="font-family:sans-serif;padding:2rem"><h2>${esc(CONFIG.brand)}</h2><h3>Receipt (demo)</h3>
      <p>No: ${esc(p.id)}<br>Date: ${esc(p.date)}<br>Member: ${esc(memberName(data, p.memberId))}<br>Plan: ${esc(planName(data, p.planId))}<br>Amount: ${money(p.amount)}<br>Method: ${esc(p.method)}<br>Status: ${esc(p.status)}</p></body>`
    );
    w.document.close();
    w.focus();
    w.print();
  };

  const handleReview = (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const text = form.text.value.trim();
    const rating = Number(form.rating.value);
    if (!text) return;
    updateData((prev) => ({
      ...prev,
      testimonials: [
        ...prev.testimonials,
        { id: uid('r'), name: member.name, text, rating, approved: false },
      ],
    }));
    form.reset();
    setMsg({
      type: 'success',
      text: 'Thanks. Your review is waiting for approval.',
    });
  };

  const handleLogout = () => {
    setSession(null);
    router.push('/login');
  };

  return (
    <>
      <div className="page-head">
        <div className="container">
          <h1>My membership</h1>
          <p className="mb-0">Profile, payments, attendance and plans</p>
        </div>
      </div>

      <section>
        <div className="container">
          {msg && (
            <div className={`alert alert-${msg.type}`} role="alert">
              {msg.text}
            </div>
          )}
          <div className="d-flex justify-content-between mb-3">
            <h2>Hello, {member.name}</h2>
            <button
              type="button"
              className="btn btn-outline-light"
              onClick={handleLogout}
            >
              Logout
            </button>
          </div>

          {active && left <= 7 && (
            <div className="alert alert-warning">
              Your membership expires in {left} day(s). Renew below.
            </div>
          )}

          <div className="row g-3">
            <div className="col-lg-4">
              <div className="card h-100">
                <div className="card-body">
                  <h3 className="h5">Profile</h3>
                  {[
                    ['Email', member.email],
                    ['Phone', member.phone],
                    ['Date of birth', member.dob],
                    ['Gender', member.gender],
                    ['Address', member.address],
                    ['Registered', member.registered],
                  ].map(([k, v]) => (
                    <div key={k}>
                      <strong>{k}:</strong> {v}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="col-lg-4">
              <div className="card kpi h-100">
                <div className="card-body">
                  <h3 className="h5">Membership</h3>
                  <p>
                    Plan: <strong>{planName(data, member.planId)}</strong>
                    <br />
                    Expiry: {member.expiry || 'Not started'}
                    <br />
                    Status:{' '}
                    <span
                      className={`badge text-bg-${active ? 'success' : 'danger'}`}
                    >
                      {active
                        ? 'Active'
                        : member.expiry
                          ? 'Expired'
                          : 'Payment pending'}
                    </span>
                    <br />
                    Last payment: {pays[0]?.status || 'None'}
                  </p>
                  <label className="form-label" htmlFor="buy">
                    Pay or renew
                  </label>
                  <select
                    id="buy"
                    className="form-select mb-2"
                    value={selectedPlan}
                    onChange={(e) => setSelectedPlan(e.target.value)}
                  >
                    {data.plans.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} – {money(p.price)}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    className="btn btn-accent"
                    onClick={handlePay}
                  >
                    Pay now
                  </button>
                </div>
              </div>
            </div>

            <div className="col-lg-4">
              <div className="card h-100">
                <div className="card-body">
                  <h3 className="h5">Attendance</h3>
                  <button
                    type="button"
                    className="btn btn-light mb-2"
                    disabled={!active}
                    onClick={handleCheck}
                  >
                    {openVisit ? 'Check out' : 'Check in'}
                  </button>
                  {visits.length > 0 ? (
                    visits.slice(0, 5).map((a) => (
                      <div key={a.id}>
                        {a.date}: {a.checkIn} – {a.checkOut || '…'}
                      </div>
                    ))
                  ) : (
                    <p>No visits yet.</p>
                  )}
                </div>
              </div>
            </div>

            <div className="col-md-6">
              <div className="card h-100">
                <div className="card-body">
                  <h3 className="h5">Workout plan</h3>
                  <p style={{ whiteSpace: 'pre-line' }}>
                    {member.workout || 'Not assigned yet.'}
                  </p>
                </div>
              </div>
            </div>

            <div className="col-md-6">
              <div className="card h-100">
                <div className="card-body">
                  <h3 className="h5">Diet plan</h3>
                  <p style={{ whiteSpace: 'pre-line' }}>
                    {member.diet || 'Not assigned yet.'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <h3 className="h5 mt-4">Payment history</h3>
          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th>Receipt</th>
                  <th>Date</th>
                  <th>Plan</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {pays.map((p) => (
                  <tr key={p.id}>
                    <td>{p.id}</td>
                    <td>{p.date}</td>
                    <td>{planName(data, p.planId)}</td>
                    <td>{money(p.amount)}</td>
                    <td>{p.status}</td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-light"
                        onClick={() => printReceipt(p)}
                      >
                        Print
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <a
            className="btn btn-success me-2"
            target="_blank"
            rel="noopener noreferrer"
            href={waLink(`Support request from ${member.name}`)}
          >
            WhatsApp support
          </a>

          <form id="review" className="mt-4" onSubmit={handleReview}>
            <h3 className="h5">Leave a review</h3>
            <textarea
              name="text"
              className="form-control mb-2"
              aria-label="Your review"
              required
              maxLength={300}
            />
            <select
              name="rating"
              className="form-select w-auto d-inline-block me-2"
              aria-label="Rating"
              defaultValue="5"
            >
              <option>5</option>
              <option>4</option>
              <option>3</option>
              <option>2</option>
              <option>1</option>
            </select>
            <button className="btn btn-light">Send for approval</button>
          </form>
        </div>
      </section>
    </>
  );
}
