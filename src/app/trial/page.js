'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { CONFIG } from '@/lib/config';
import { today, uid } from '@/lib/store';
import { useStore } from '@/components/StoreProvider';

const CLASS_NAMES = [...new Set(CONFIG.timetable.map((c) => c[2])), 'Gym floor'];

function TrialForm() {
  const searchParams = useSearchParams();
  const { updateData } = useStore();
  const [cls, setCls] = useState('');
  const [validated, setValidated] = useState(false);
  const [msg, setMsg] = useState(null);
  const [minDate, setMinDate] = useState('');

  useEffect(() => {
    setMinDate(today());
    const preset = searchParams.get('class');
    if (preset) setCls(preset);
  }, [searchParams]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    setValidated(true);
    if (!form.checkValidity()) {
      setMsg({
        type: 'danger',
        text: 'Please complete every field with a 10-digit phone and a date from today.',
      });
      return;
    }
    const fd = Object.fromEntries(
      [...new FormData(form)].map(([k, v]) => [k, String(v).trim()])
    );
    updateData((prev) => ({
      ...prev,
      enquiries: [
        ...prev.enquiries,
        {
          id: uid('e'),
          date: today(),
          status: 'New',
          name: fd.name,
          phone: fd.phone,
          email: fd.email,
          subject: `Free trial: ${fd.cls}`,
          message: `Preferred date: ${fd.visit}`,
        },
      ],
    }));
    form.reset();
    setCls('');
    setValidated(false);
    setMsg({
      type: 'success',
      text: 'Trial request saved. In this demo it shows under Enquiries in this browser only.',
    });
  };

  return (
    <div className="col-lg-8">
      {msg && (
        <div className={`alert alert-${msg.type}`} role="alert">
          {msg.text}
        </div>
      )}
      <form
        id="trial"
        className={`row g-3 ${validated ? 'was-validated' : ''}`}
        noValidate
        onSubmit={handleSubmit}
      >
        <div className="col-md-6">
          <label className="form-label" htmlFor="name">
            Name
          </label>
          <input
            className="form-control"
            id="name"
            name="name"
            type="text"
            required
            maxLength={60}
          />
        </div>
        <div className="col-md-6">
          <label className="form-label" htmlFor="phone">
            Phone (10 digits)
          </label>
          <input
            className="form-control"
            id="phone"
            name="phone"
            type="tel"
            required
            pattern="[0-9]{10}"
          />
        </div>
        <div className="col-md-6">
          <label className="form-label" htmlFor="email">
            Email
          </label>
          <input
            className="form-control"
            id="email"
            name="email"
            type="email"
            required
          />
        </div>
        <div className="col-md-6">
          <label className="form-label" htmlFor="visit">
            Preferred date
          </label>
          <input
            className="form-control"
            id="visit"
            name="visit"
            type="date"
            min={minDate}
            required
          />
        </div>
        <div className="col-12">
          <label className="form-label" htmlFor="cls">
            Class or area
          </label>
          <select
            className="form-select"
            id="cls"
            name="cls"
            required
            value={cls}
            onChange={(e) => setCls(e.target.value)}
          >
            <option value="">Choose…</option>
            {CLASS_NAMES.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </div>
        <div className="col-12">
          <button className="btn btn-accent btn-lg">Request my trial</button>
        </div>
      </form>
    </div>
  );
}

export default function TrialPage() {
  return (
    <>
      <div className="page-head">
        <div className="container">
          <h1>Book a free trial</h1>
          <p className="mb-0">Pick a class and a day, and visit us</p>
        </div>
      </div>
      <section>
        <div className="container">
          <div className="row justify-content-center">
            <Suspense fallback={<div className="col-lg-8">Loading form…</div>}>
              <TrialForm />
            </Suspense>
          </div>
        </div>
      </section>
    </>
  );
}
