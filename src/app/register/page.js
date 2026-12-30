'use client';

import { Suspense, useEffect, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { CONFIG } from '@/lib/config';
import { money } from '@/lib/helpers';
import { addDays, hashPassword, today, uid } from '@/lib/store';
import { useStore } from '@/components/StoreProvider';

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data, updateData, setSession } = useStore();
  const [planId, setPlanId] = useState('');
  const [regDate, setRegDate] = useState('');
  const [maxDob, setMaxDob] = useState('');
  const [validated, setValidated] = useState(false);
  const [msg, setMsg] = useState(null);
  const confirmRef = useRef(null);
  const passwordRef = useRef(null);

  useEffect(() => {
    const t = today();
    setRegDate(t);
    setMaxDob(addDays(t, -365 * 12));
    const preset = searchParams.get('plan');
    if (preset) setPlanId(preset);
  }, [searchParams]);

  const checkPasswordMatch = () => {
    if (!confirmRef.current || !passwordRef.current) return;
    confirmRef.current.setCustomValidity(
      confirmRef.current.value === passwordRef.current.value
        ? ''
        : 'Passwords do not match'
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    checkPasswordMatch();
    const form = e.currentTarget;
    setValidated(true);
    if (!form.checkValidity()) {
      setMsg({
        type: 'danger',
        text: 'Please correct the highlighted fields (age 12+, 10-digit phone, matching passwords).',
      });
      return;
    }
    const fd = Object.fromEntries(
      [...new FormData(form)].map(([k, v]) => [k, String(v).trim()])
    );
    const low = (s) => s.toLowerCase();
    const clash = (data?.members || []).some(
      (m) => low(m.username) === low(fd.username) || low(m.email) === low(fd.email)
    );
    if (clash) {
      setMsg({
        type: 'danger',
        text: 'That username or email is already registered.',
      });
      return;
    }
    const id = uid('m');
    const password = passwordRef.current.value;
    delete fd.password;
    delete fd.confirm;
    const hash = await hashPassword(password, id);

    updateData((prev) => ({
      ...prev,
      members: [
        ...prev.members,
        { ...fd, id, start: '', expiry: '', workout: '', diet: '', salt: id, hash },
      ],
      mailQueue: [
        ...prev.mailQueue,
        { id: uid('q'), to: fd.email, subject: `Welcome to ${CONFIG.brand}`, date: today() },
      ],
    }));
    setSession({ type: 'member', id });
    router.push('/member');
  };

  return (
    <div className="col-lg-9">
      {msg && (
        <div className={`alert alert-${msg.type}`} role="alert">
          {msg.text}
        </div>
      )}
      <form
        id="reg"
        className={`row g-3 ${validated ? 'was-validated' : ''}`}
        noValidate
        onInput={checkPasswordMatch}
        onSubmit={handleSubmit}
      >
        <div className="col-md-6">
          <label className="form-label" htmlFor="name">
            Full name
          </label>
          <input
            className="form-control"
            id="name"
            name="name"
            type="text"
            required
            minLength={2}
            maxLength={60}
            autoComplete="name"
          />
        </div>
        <div className="col-md-6">
          <label className="form-label" htmlFor="dob">
            Date of birth
          </label>
          <input
            className="form-control"
            id="dob"
            name="dob"
            type="date"
            max={maxDob}
            required
          />
        </div>
        <div className="col-md-6">
          <label className="form-label" htmlFor="gender">
            Gender
          </label>
          <select className="form-select" id="gender" name="gender" required defaultValue="">
            <option value="">Choose…</option>
            <option>Female</option>
            <option>Male</option>
            <option>Other</option>
            <option>Prefer not to say</option>
          </select>
        </div>
        <div className="col-md-6">
          <label className="form-label" htmlFor="phone">
            Phone number
          </label>
          <input
            className="form-control"
            id="phone"
            name="phone"
            type="tel"
            required
            pattern="[0-9]{10}"
            title="10 digits"
            autoComplete="tel"
          />
        </div>
        <div className="col-md-6">
          <label className="form-label" htmlFor="email">
            Email address
          </label>
          <input
            className="form-control"
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
          />
        </div>
        <div className="col-md-6">
          <label className="form-label" htmlFor="planId">
            Membership plan
          </label>
          <select
            className="form-select"
            id="planId"
            name="planId"
            required
            value={planId}
            onChange={(e) => setPlanId(e.target.value)}
          >
            <option value="">Choose…</option>
            {(data?.plans || []).map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} – {money(p.price)}
              </option>
            ))}
          </select>
        </div>
        <div className="col-12">
          <label className="form-label" htmlFor="address">
            Address
          </label>
          <textarea
            className="form-control"
            id="address"
            name="address"
            required
            maxLength={250}
          />
        </div>
        <div className="col-md-6">
          <label className="form-label" htmlFor="registered">
            Registration date
          </label>
          <input
            className="form-control"
            id="registered"
            name="registered"
            type="date"
            required
            readOnly
            value={regDate}
          />
        </div>
        <div className="col-md-6">
          <label className="form-label" htmlFor="username">
            Username
          </label>
          <input
            className="form-control"
            id="username"
            name="username"
            type="text"
            required
            pattern="[A-Za-z0-9_]{3,20}"
            title="3-20 letters, numbers or _"
            autoComplete="username"
          />
        </div>
        <div className="col-md-6">
          <label className="form-label" htmlFor="password">
            Password (8+ characters)
          </label>
          <input
            ref={passwordRef}
            className="form-control"
            id="password"
            name="password"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
          />
        </div>
        <div className="col-md-6">
          <label className="form-label" htmlFor="confirm">
            Confirm password
          </label>
          <input
            ref={confirmRef}
            className="form-control"
            id="confirm"
            name="confirm"
            type="password"
            required
            autoComplete="new-password"
          />
        </div>
        <div className="col-12">
          <button className="btn btn-accent btn-lg">Submit registration</button>
        </div>
      </form>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <>
      <div className="page-head">
        <div className="container">
          <h1>Online registration</h1>
          <p className="mb-0">
            Create your account, then pay from your member portal
          </p>
        </div>
      </div>
      <section>
        <div className="container">
          <div className="row justify-content-center">
            <Suspense fallback={<div className="col-lg-9">Loading form…</div>}>
              <RegisterForm />
            </Suspense>
          </div>
        </div>
      </section>
    </>
  );
}
