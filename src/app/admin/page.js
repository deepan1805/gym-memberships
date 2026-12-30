'use client';

import { useState } from 'react';
import { CONFIG } from '@/lib/config';
import { memberName, money, planName, waLink } from '@/lib/helpers';
import { addDays, hashPassword, today, uid } from '@/lib/store';
import { useStore } from '@/components/StoreProvider';

const SECTIONS = {
  members: {
    title: 'Members',
    cols: ['name', 'phone', 'planId', 'expiry'],
    fields: [
      ['name', 'Name', 'text', 1],
      ['username', 'Username', 'text', 1],
      ['email', 'Email', 'email', 1],
      ['phone', 'Phone (10 digits)', 'tel', 1],
      ['dob', 'Date of birth', 'date', 1],
      ['gender', 'Gender', ['Female', 'Male', 'Other', 'Prefer not to say'], 1],
      ['address', 'Address', 'textarea'],
      ['registered', 'Registration date', 'date', 1],
      ['planId', 'Plan', 'planOpts', 1],
      ['start', 'Start date', 'date'],
      ['expiry', 'Expiry date', 'date'],
      ['newPassword', 'Set password (8+, blank = keep)', 'password'],
      ['workout', 'Workout plan', 'textarea'],
      ['diet', 'Diet plan', 'textarea'],
    ],
  },
  trainers: {
    title: 'Trainers',
    cols: ['name', 'specialization', 'experience'],
    fields: [
      ['name', 'Name', 'text', 1],
      ['specialization', 'Specialization', 'text', 1],
      ['experience', 'Experience (years)', 'number', 1],
      ['qualifications', 'Qualifications', 'text', 1],
      ['photo', 'Photo path or URL', 'text'],
    ],
  },
  plans: {
    title: 'Plans',
    adminOnly: true,
    cols: ['name', 'price', 'days'],
    fields: [
      ['name', 'Name', 'text', 1],
      ['price', 'Price (₹)', 'number', 1],
      ['days', 'Duration (days)', 'number', 1],
      ['benefits', 'Benefits (separate with ;)', 'textarea', 1],
    ],
  },
  payments: {
    title: 'Payments',
    adminOnly: true,
    cols: ['date', 'memberId', 'planId', 'amount', 'method', 'status'],
    fields: [
      ['memberId', 'Member', 'memberOpts', 1],
      ['planId', 'Plan', 'planOpts', 1],
      ['amount', 'Amount (₹)', 'number', 1],
      ['date', 'Date', 'date', 1],
      ['method', 'Method', ['Cash', 'UPI', 'Card', 'Simulated', 'Razorpay test'], 1],
      ['status', 'Status', ['Paid', 'Pending', 'Failed', 'Refunded', 'Test (unverified)'], 1],
    ],
  },
  attendance: {
    title: 'Attendance',
    cols: ['date', 'memberId', 'checkIn', 'checkOut'],
    fields: [
      ['memberId', 'Member', 'memberOpts', 1],
      ['date', 'Date', 'date', 1],
      ['checkIn', 'Check-in', 'time', 1],
      ['checkOut', 'Check-out', 'time'],
    ],
  },
  enquiries: {
    title: 'Enquiries',
    cols: ['date', 'name', 'phone', 'subject', 'status'],
    fields: [
      ['name', 'Name', 'text', 1],
      ['phone', 'Phone', 'tel'],
      ['email', 'Email', 'email'],
      ['subject', 'Subject', 'text'],
      ['message', 'Message', 'textarea'],
      ['date', 'Date', 'date'],
      ['status', 'Status', ['New', 'Replied', 'Closed'], 1],
    ],
  },
  testimonials: {
    title: 'Reviews',
    cols: ['name', 'text', 'rating', 'approved'],
    fields: [
      ['name', 'Name', 'text', 1],
      ['text', 'Review', 'textarea', 1],
      ['rating', 'Rating (1-5)', 'number', 1],
      ['approved', 'Show on website', ['No', 'Yes'], 1],
    ],
  },
};

const LABELS = { planId: 'Plan', memberId: 'Member', checkIn: 'In', checkOut: 'Out' };

function formatCell(data, key, value) {
  if (key === 'planId') return planName(data, value);
  if (key === 'memberId') return memberName(data, value);
  if (key === 'price' || key === 'amount') return money(value);
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  return value ?? '';
}

function downloadCsv(name, rows) {
  // leading = + - @ is neutralised so spreadsheets do not run it as a formula
  const cell = (v) => {
    let s = String(v ?? '');
    if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
    return `"${s.replace(/"/g, '""')}"`;
  };
  const a = document.createElement('a');
  a.href = URL.createObjectURL(
    new Blob(['\ufeff' + rows.map((r) => r.map(cell).join(',')).join('\r\n')], {
      type: 'text/csv',
    })
  );
  a.download = `${name}-${today()}.csv`;
  a.click();
  URL.revokeObjectURL(a.href);
}

export default function AdminPage() {
  const { data, ready, session, updateData, setSession, resetDemo } = useStore();
  const [tab, setTab] = useState('overview');
  const [search, setSearch] = useState('');
  const [msg, setMsg] = useState(null);
  const [editor, setEditor] = useState(null); // { key, id, readOnly }
  const [editorMsg, setEditorMsg] = useState(null);
  const [editorValidated, setEditorValidated] = useState(false);

  const user =
    ready && data && session?.type === 'staff'
      ? data.staff.find((s) => s.username === session.id)
      : null;

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!data) return;
    const u = e.currentTarget.u.value.trim();
    const p = e.currentTarget.p.value;
    const account = data.staff.find((x) => x.username === u);
    if (!account || account.hash !== (await hashPassword(p, account.salt))) {
      setMsg({ type: 'danger', text: 'Incorrect username or password.' });
      return;
    }
    setMsg(null);
    setSession({ type: 'staff', id: account.username });
  };

  const openEditor = (key, id = null, readOnly = false) => {
    setEditorMsg(null);
    setEditorValidated(false);
    setEditor({ key, id, readOnly });
  };

  const closeEditor = () => {
    setEditor(null);
    setEditorMsg(null);
    setEditorValidated(false);
  };

  const handleEditorSubmit = async (e) => {
    e.preventDefault();
    if (!editor || !data) return;
    const form = e.currentTarget;
    setEditorValidated(true);
    if (!form.checkValidity()) return;

    const { key, id } = editor;
    const fd = Object.fromEntries(
      [...new FormData(form)].map(([k, v]) => [k, String(v).trim()])
    );
    const rid = id || uid(key[0]);

    ['price', 'days', 'amount', 'experience', 'rating'].forEach((k) => {
      if (k in fd) fd[k] = Number(fd[k]);
    });

    if (key === 'testimonials') {
      fd.approved = fd.approved === 'Yes';
      fd.rating = Math.min(5, Math.max(1, Math.round(fd.rating)));
    }
    if (key === 'plans' && fd.days < 1) {
      setEditorMsg({ type: 'danger', text: 'Duration must be at least 1 day.' });
      return;
    }
    if (key === 'members') {
      const clash = data.members.some(
        (m) =>
          m.id !== rid &&
          (m.username.toLowerCase() === fd.username.toLowerCase() ||
            m.email.toLowerCase() === fd.email.toLowerCase())
      );
      if (clash) {
        setEditorMsg({ type: 'danger', text: 'Username or email already in use.' });
        return;
      }
      const pw = form.newPassword.value;
      delete fd.newPassword;
      if (!id && !pw) {
        setEditorMsg({ type: 'danger', text: 'Set a password for a new member.' });
        return;
      }
      if (pw) {
        fd.salt = rid;
        fd.hash = await hashPassword(pw, rid);
      }
    }

    updateData((prev) => ({
      ...prev,
      [key]: id
        ? prev[key].map((item) => (item.id === id ? { ...item, ...fd } : item))
        : [...prev[key], { id: rid, ...fd }],
    }));
    closeEditor();
  };

  const handleDelete = (key, id) => {
    if (user?.role !== 'admin' || !window.confirm('Delete this record?')) return;
    if (key === 'plans' && data.members.some((m) => m.planId === id)) {
      setMsg({ type: 'warning', text: 'Members still use this plan.' });
      return;
    }
    updateData((prev) => ({
      ...prev,
      [key]: prev[key].filter((x) => x.id !== id),
      attendance:
        key === 'members'
          ? prev.attendance.filter((a) => a.memberId !== id)
          : prev.attendance,
    }));
  };

  const handleExport = (key) => {
    const cfg = SECTIONS[key];
    const fields = cfg.fields.filter((x) => x[2] !== 'password');
    downloadCsv(key, [
      fields.map((x) => x[1]),
      ...data[key].map((r) =>
        fields.map(([k]) =>
          k === 'planId'
            ? planName(data, r[k])
            : k === 'memberId'
              ? memberName(data, r[k])
              : r[k]
        )
      ),
    ]);
  };

  const renderOverview = () => {
    const t = today();
    const month = t.slice(0, 7);
    const paid = data.payments.filter((p) => p.status === 'Paid');
    const sum = (arr) => arr.reduce((acc, p) => acc + Number(p.amount), 0);
    const expiring = data.members.filter((m) => m.expiry && m.expiry <= addDays(t, 7));

    const kpis = [
      ['Active members', data.members.filter((m) => m.expiry >= t).length],
      ['Attendance today', data.attendance.filter((a) => a.date === t).length],
      ['Pending renewals', expiring.length],
    ];
    if (user.role === 'admin') {
      kpis.push(
        ['Revenue this month', money(sum(paid.filter((p) => p.date.startsWith(month))))],
        ['Total revenue', money(sum(paid))]
      );
    }

    return (
      <>
        <div className="row g-3 mb-4">
          {kpis.map(([label, val]) => (
            <div className="col-sm-6 col-lg" key={label}>
              <div className="card kpi">
                <div className="card-body">
                  <div className="text-muted">{label}</div>
                  <div className="price">{val}</div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <h3 className="h5">Renewal reminders (expired or due within 7 days)</h3>
        <div className="table-responsive">
          <table className="table">
            <thead>
              <tr>
                <th>Member</th>
                <th>Expiry</th>
                <th>Remind</th>
              </tr>
            </thead>
            <tbody>
              {expiring.length > 0 ? (
                expiring.map((m) => {
                  const text = `Hi ${m.name}, your ${CONFIG.brand} membership expiry date is ${m.expiry}. Please renew.`;
                  return (
                    <tr key={m.id}>
                      <td>{m.name}</td>
                      <td>{m.expiry}</td>
                      <td>
                        <a
                          className="btn btn-sm btn-success me-1"
                          target="_blank"
                          rel="noopener noreferrer"
                          href={waLink(text, `91${m.phone}`)}
                        >
                          WhatsApp
                        </a>
                        <a
                          className="btn btn-sm btn-outline-light"
                          href={`mailto:${m.email}?subject=Membership%20renewal&body=${encodeURIComponent(text)}`}
                        >
                          Email
                        </a>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={3}>Nothing due.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <h3 className="h5">Email queue (not sent: needs a server)</h3>
        {data.mailQueue.length > 0 ? (
          [...data.mailQueue]
            .slice(-5)
            .reverse()
            .map((q) => (
              <div key={q.id}>
                {q.date} · {q.to} · {q.subject}
              </div>
            ))
        ) : (
          <p>Empty.</p>
        )}

        {user.role === 'admin' && (
          <button
            type="button"
            className="btn btn-outline-danger mt-4 no-print"
            onClick={() => {
              if (window.confirm('Erase all demo changes?')) resetDemo();
            }}
          >
            Reset demo data
          </button>
        )}
      </>
    );
  };

  const renderTable = (key) => {
    const cfg = SECTIONS[key];
    const isAdmin = user.role === 'admin';
    const q = search.toLowerCase();
    const rows = [...data[key]].reverse().filter((r) => {
      if (!q) return true;
      return cfg.cols
        .map((col) => String(formatCell(data, col, r[col])))
        .join(' ')
        .toLowerCase()
        .includes(q);
    });

    return (
      <>
        <div className="d-flex flex-wrap gap-2 mb-3 no-print">
          <input
            className="form-control w-auto"
            id="search"
            placeholder="Search"
            aria-label="Search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button
            type="button"
            className="btn btn-accent"
            onClick={() => openEditor(key)}
          >
            Add
          </button>
          <button
            type="button"
            className="btn btn-outline-light"
            onClick={() => handleExport(key)}
          >
            Download CSV
          </button>
          <button
            type="button"
            className="btn btn-outline-light"
            onClick={() => window.print()}
          >
            Print
          </button>
        </div>

        <h2 className="h4">{cfg.title}</h2>
        <div className="table-responsive">
          <table className="table table-hover align-middle">
            <thead>
              <tr>
                {cfg.cols.map((k) => (
                  <th key={k}>{LABELS[k] || k[0].toUpperCase() + k.slice(1)}</th>
                ))}
                <th className="no-print">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  {cfg.cols.map((k) => (
                    <td key={k}>{String(formatCell(data, k, r[k]))}</td>
                  ))}
                  <td className="no-print text-nowrap">
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-secondary me-1"
                      onClick={() => openEditor(key, r.id, true)}
                    >
                      View
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-light me-1"
                      onClick={() => openEditor(key, r.id, false)}
                    >
                      Edit
                    </button>
                    {isAdmin && (
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => handleDelete(key, r.id)}
                      >
                        Delete
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </>
    );
  };

  const renderEditorModal = () => {
    if (!editor) return null;
    const cfg = SECTIONS[editor.key];
    const row = editor.id
      ? data[editor.key].find((x) => x.id === editor.id) || {}
      : { date: today(), registered: today() };

    const getOptions = (type) => {
      if (type === 'planOpts') return data.plans.map((p) => [p.id, p.name]);
      if (type === 'memberOpts') return data.members.map((m) => [m.id, m.name]);
      return type.map((o) => [o, o]);
    };

    return (
      <>
        <div
          className="modal-backdrop-react"
          onClick={closeEditor}
          aria-hidden="true"
        />
        <div
          className="modal fade show d-block"
          tabIndex={-1}
          role="dialog"
          aria-modal="true"
          aria-labelledby="eTitle"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeEditor();
          }}
        >
          <div className="modal-dialog modal-lg modal-dialog-scrollable">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title" id="eTitle">
                  {(editor.readOnly ? 'View ' : editor.id ? 'Edit ' : 'Add ') +
                    cfg.title}
                </h5>
                <button
                  type="button"
                  className="btn-close"
                  aria-label="Close"
                  onClick={closeEditor}
                />
              </div>
              <div className="modal-body">
                {editorMsg && (
                  <div className={`alert alert-${editorMsg.type}`} role="alert">
                    {editorMsg.text}
                  </div>
                )}
                <form
                  id="eForm"
                  className={`row g-3 ${editorValidated ? 'was-validated' : ''}`}
                  noValidate
                  onSubmit={handleEditorSubmit}
                >
                  {cfg.fields
                    .filter((f) => !(editor.readOnly && f[2] === 'password'))
                    .map(([k, label, type, req]) => {
                      let v = row[k] ?? '';
                      if (typeof v === 'boolean') v = v ? 'Yes' : 'No';
                      const isSelect =
                        Array.isArray(type) ||
                        type === 'planOpts' ||
                        type === 'memberOpts';

                      return (
                        <div
                          key={k}
                          className={type === 'textarea' ? 'col-12' : 'col-md-6'}
                        >
                          <label className="form-label" htmlFor={`f_${k}`}>
                            {label}
                          </label>
                          {isSelect ? (
                            <select
                              className="form-control"
                              id={`f_${k}`}
                              name={k}
                              required={Boolean(req)}
                              disabled={editor.readOnly}
                              defaultValue={String(v)}
                            >
                              <option value="">Choose…</option>
                              {getOptions(type).map(([val, text]) => (
                                <option key={val} value={val}>
                                  {text}
                                </option>
                              ))}
                            </select>
                          ) : type === 'textarea' ? (
                            <textarea
                              className="form-control"
                              id={`f_${k}`}
                              name={k}
                              rows={3}
                              required={Boolean(req)}
                              disabled={editor.readOnly}
                              defaultValue={String(v)}
                            />
                          ) : (
                            <input
                              className="form-control"
                              id={`f_${k}`}
                              name={k}
                              type={type}
                              required={Boolean(req)}
                              disabled={editor.readOnly}
                              defaultValue={String(v)}
                              min={type === 'number' ? 0 : undefined}
                              pattern={
                                type === 'tel' && editor.key === 'members'
                                  ? '[0-9]{10}'
                                  : undefined
                              }
                              minLength={type === 'password' ? 8 : undefined}
                              autoComplete={
                                type === 'password' ? 'new-password' : undefined
                              }
                            />
                          )}
                        </div>
                      );
                    })}
                  {!editor.readOnly && (
                    <div className="col-12">
                      <button className="btn btn-accent">Save</button>
                    </div>
                  )}
                </form>
              </div>
            </div>
          </div>
        </div>
      </>
    );
  };

  const tabs = user
    ? [
        'overview',
        ...Object.keys(SECTIONS).filter(
          (k) => user.role === 'admin' || !SECTIONS[k].adminOnly
        ),
      ]
    : [];

  return (
    <>
      <div className="page-head">
        <div className="container">
          <h1>Admin dashboard</h1>
          <p className="mb-0">
            Demo logins: admin / Admin@123 (full) · staff / Staff@123 (limited)
          </p>
        </div>
      </div>

      <section>
        <div className="container">
          {msg && (
            <div className={`alert alert-${msg.type}`} role="alert">
              {msg.text}
            </div>
          )}

          {!ready || !data ? (
            <div>Loading…</div>
          ) : !user ? (
            <form
              id="al"
              className="mx-auto"
              style={{ maxWidth: 360 }}
              onSubmit={handleLogin}
            >
              <label className="form-label" htmlFor="u">
                Username
              </label>
              <input id="u" name="u" className="form-control mb-3" required />
              <label className="form-label" htmlFor="p">
                Password
              </label>
              <input
                id="p"
                name="p"
                type="password"
                className="form-control mb-3"
                required
              />
              <button className="btn btn-accent w-100">Admin login</button>
            </form>
          ) : (
            <>
              <div className="d-flex justify-content-between mb-3 no-print">
                <span>
                  Signed in as <strong>{user.username}</strong> ({user.role})
                </span>
                <button
                  type="button"
                  className="btn btn-sm btn-outline-light"
                  onClick={() => setSession(null)}
                >
                  Logout
                </button>
              </div>

              <ul className="nav nav-pills mb-3">
                {tabs.map((t) => (
                  <li className="nav-item" key={t}>
                    <button
                      type="button"
                      className={`nav-link ${t === tab ? 'active' : 'text-body'}`}
                      onClick={() => {
                        setTab(t);
                        setSearch('');
                        setMsg(null);
                      }}
                    >
                      {t === 'overview' ? 'Overview' : SECTIONS[t].title}
                    </button>
                  </li>
                ))}
              </ul>

              {tab === 'overview' ? renderOverview() : renderTable(tab)}
            </>
          )}
        </div>
      </section>

      {renderEditorModal()}
    </>
  );
}
