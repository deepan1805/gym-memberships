'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { hashPassword } from '@/lib/store';
import { useStore } from '@/components/StoreProvider';

export default function LoginPage() {
  const router = useRouter();
  const { data, ready, session, updateData, setSession } = useStore();
  const [msg, setMsg] = useState(null);
  const [showReset, setShowReset] = useState(false);
  const [fails, setFails] = useState(0);
  const [loginValidated, setLoginValidated] = useState(false);
  const [resetValidated, setResetValidated] = useState(false);

  useEffect(() => {
    if (!ready || !data) return;
    if (
      session?.type === 'member' &&
      data.members.some((m) => m.id === session.id)
    ) {
      router.replace('/member');
    }
  }, [ready, data, session, router]);

  const handleLogin = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    setLoginValidated(true);
    if (!form.checkValidity() || !data) return;
    if (fails >= 5) {
      setMsg({
        type: 'danger',
        text: 'Too many attempts. Reload the page and try again.',
      });
      return;
    }
    const user = form.user.value.trim().toLowerCase();
    const m = data.members.find(
      (x) =>
        x.username.toLowerCase() === user || x.email.toLowerCase() === user
    );
    if (m && m.hash === (await hashPassword(form.pass.value, m.salt))) {
      setSession({ type: 'member', id: m.id });
      router.push('/member');
    } else {
      setFails((n) => n + 1);
      setMsg({ type: 'danger', text: 'Incorrect username or password.' });
    }
  };

  const handleReset = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    setResetValidated(true);
    if (!form.checkValidity() || !data) return;
    const email = form.email.value.trim().toLowerCase();
    const dob = form.dob.value;
    const m = data.members.find(
      (x) => x.email.toLowerCase() === email && x.dob === dob
    );
    if (!m) {
      setMsg({ type: 'danger', text: 'Those details do not match.' });
      return;
    }
    const newHash = await hashPassword(form.password.value, m.salt);
    updateData((prev) => ({
      ...prev,
      members: prev.members.map((item) =>
        item.id === m.id ? { ...item, hash: newHash } : item
      ),
    }));
    form.reset();
    setResetValidated(false);
    setShowReset(false);
    setMsg({ type: 'success', text: 'Password changed. You can log in now.' });
  };

  return (
    <>
      <div className="page-head">
        <div className="container">
          <h1>Member login</h1>
          <p className="mb-0">Demo account: member / Member@123</p>
        </div>
      </div>

      <section>
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-md-6 col-lg-5">
              {msg && (
                <div className={`alert alert-${msg.type}`} role="alert">
                  {msg.text}
                </div>
              )}
              <form
                id="login"
                className={loginValidated ? 'was-validated' : ''}
                noValidate
                onSubmit={handleLogin}
              >
                <label className="form-label" htmlFor="user">
                  Username or email
                </label>
                <input
                  id="user"
                  name="user"
                  className="form-control mb-3"
                  required
                  autoComplete="username"
                />
                <label className="form-label" htmlFor="pass">
                  Password
                </label>
                <input
                  id="pass"
                  name="pass"
                  type="password"
                  className="form-control mb-3"
                  required
                  autoComplete="current-password"
                />
                <button className="btn btn-accent w-100">Login</button>
              </form>

              <button
                type="button"
                className="btn btn-link px-0 mt-2"
                onClick={() => setShowReset((s) => !s)}
              >
                Forgot password?
              </button>

              {showReset && (
                <form
                  id="reset"
                  className={`border rounded p-3 ${resetValidated ? 'was-validated' : ''}`}
                  noValidate
                  onSubmit={handleReset}
                >
                  <p className="small">
                    Demo reset: confirm your email and date of birth. A live
                    site must email a one-time link instead.
                  </p>
                  <input
                    name="email"
                    type="email"
                    className="form-control mb-2"
                    placeholder="Email"
                    aria-label="Email"
                    required
                  />
                  <input
                    name="dob"
                    type="date"
                    className="form-control mb-2"
                    aria-label="Date of birth"
                    required
                  />
                  <input
                    name="password"
                    type="password"
                    className="form-control mb-2"
                    placeholder="New password (8+ characters)"
                    aria-label="New password"
                    minLength={8}
                    required
                  />
                  <button className="btn btn-light">Reset password</button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
