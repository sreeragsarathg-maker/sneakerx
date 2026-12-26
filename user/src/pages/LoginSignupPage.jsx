import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import Layout from '../components/Layout';
import {
  logUserActivity,
  registerOrSignInUser,
  selectUser,
} from '../store/slices/userSlice';
import { showToast } from '../store/slices/uiSlice';

export default function LoginSignupPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, profile } = useSelector(selectUser);

  const [mode, setMode] = useState('login');
  const [loginEmail, setLoginEmail] = useState('sreeragsarathg@gmail.com');
  const [loginPassword, setLoginPassword] = useState('sreerag321');
  const [signupName, setSignupName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    try {
      const user = await dispatch(
        registerOrSignInUser({ email: loginEmail, password: loginPassword })
      ).unwrap();
      dispatch(
        logUserActivity({
          type: 'login',
          userId: user?.id,
          userName: user?.name || loginEmail,
          userEmail: user?.email || loginEmail,
          detail: 'Signed in via Member Portal',
        })
      );
      setSubmitted(true);
      dispatch(showToast(`Signed in as ${user?.name || loginEmail}`));
    } catch (err) {
      setSubmitted(false);
      setAuthError(err?.message || 'Invalid email or password.');
    }
  };

  const handleSignupSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    try {
      const user = await dispatch(
        registerOrSignInUser({
          name: signupName,
          email: signupEmail,
          password: signupPassword,
          isSignup: true,
        })
      ).unwrap();
      dispatch(
        logUserActivity({
          type: 'login',
          userId: user?.id,
          userName: signupName,
          userEmail: signupEmail,
          detail: 'Created account & signed in',
        })
      );
      setSubmitted(true);
      dispatch(showToast(`Welcome to SNEAKERX, ${signupName}`));
    } catch (err) {
      setSubmitted(false);
      setAuthError(err?.message || 'Could not create account.');
    }
  };

  const handleGoogleAuth = async () => {
    setAuthError('');
    const user = await dispatch(
      registerOrSignInUser({
        name: profile.name || 'Sreerag',
        email: profile.email || 'sreeragsarathg@gmail.com',
        skipPassword: true,
      })
    ).unwrap();
    dispatch(
      logUserActivity({
        type: 'login',
        userId: user?.id,
        userName: user?.name,
        userEmail: user?.email,
        detail: 'Signed in via Google OAuth',
      })
    );
    dispatch(showToast('Signed in with Google'));
    navigate('/profile');
  };

  return (
    <Layout hideChrome>
      <div className="min-h-screen flex flex-col justify-between bg-surface-container-low text-on-surface p-gutter-md md:p-gutter-xl">
        <header className="relative z-10 max-w-[1440px] w-full mx-auto flex items-center justify-between gap-3">
          <Link to="/" aria-label="SNEAKERX Home" className="flex items-center shrink-0">
            <img
              src="/images/sneakerx-logo.png"
              alt="SNEAKERX"
              className="h-9 sm:h-12 w-auto object-contain"
            />
          </Link>
          <Link
            to="/"
            className="font-label text-label-sm sm:text-label-md uppercase text-on-surface-variant hover:text-on-surface whitespace-nowrap"
          >
            Back to Store
          </Link>
        </header>

        <main className="relative z-10 w-full max-w-md mx-auto my-gutter-lg sm:my-gutter-xl">
          <div className="rounded-xl bg-surface border border-outline-variant p-4 sm:p-gutter-xl flex flex-col gap-gutter-lg shadow-sm">
            <div className="grid grid-cols-2 border-b border-outline-variant">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setSubmitted(false);
                }}
                className={`pb-gutter-sm font-label text-label-lg uppercase tracking-wider border-b-2 ${
                  mode === 'login'
                    ? 'text-on-surface border-primary'
                    : 'text-on-surface-variant border-transparent hover:text-on-surface'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('signup');
                  setSubmitted(false);
                }}
                className={`pb-gutter-sm font-label text-label-lg uppercase tracking-wider border-b-2 ${
                  mode === 'signup'
                    ? 'text-on-surface border-primary'
                    : 'text-on-surface-variant border-transparent hover:text-on-surface'
                }`}
              >
                Create Account
              </button>
            </div>

            {mode === 'login' ? (
              <form onSubmit={handleLoginSubmit} className="flex flex-col gap-gutter-md">
                <div>
                  <h1 className="font-headline text-headline-md text-on-surface uppercase">
                    Welcome Back
                  </h1>
                  <p className="font-body text-body-sm text-on-surface-variant mt-1">
                    Access your saved rotation, drop alerts, and orders.
                  </p>
                </div>

                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-on-surface">
                    Email
                  </span>
                  <input
                    type="email"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="sreeragsarathg@gmail.com"
                    className="rounded border border-outline-variant px-gutter-md py-gutter-sm font-body text-body-md focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  />
                </label>

                <label className="flex flex-col gap-gutter-xs">
                  <div className="flex justify-between items-center">
                    <span className="font-label text-label-md text-on-surface">
                      Password
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        dispatch(showToast('Reset link sent to your email'))
                      }
                      className="font-label text-label-sm text-accent-light hover:underline"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <input
                    type="password"
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="••••••••"
                    className="rounded border border-outline-variant px-gutter-md py-gutter-sm font-body text-body-md focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  />
                </label>

                <button
                  type="submit"
                  className="w-full rounded-full bg-primary text-on-primary py-gutter-md font-label text-label-lg uppercase tracking-wider hover:bg-primary-hover transition-colors duration-state-change"
                >
                  Sign In
                </button>

                {authError && (
                  <p className="rounded bg-red-50 border border-red-200 px-gutter-md py-gutter-sm font-body text-body-sm text-red-700">
                    {authError}
                  </p>
                )}

                <div className="relative flex items-center py-gutter-xs">
                  <div className="flex-grow border-t border-outline-variant" />
                  <span className="px-gutter-sm font-label text-label-sm uppercase text-on-surface-variant">
                    Or
                  </span>
                  <div className="flex-grow border-t border-outline-variant" />
                </div>

                <button
                  type="button"
                  onClick={handleGoogleAuth}
                  className="w-full inline-flex items-center justify-center gap-gutter-sm rounded-full border border-outline-variant bg-surface py-gutter-sm font-label text-label-md text-on-surface hover:bg-surface-container-low"
                >
                  <span className="font-headline text-title-md text-accent-light">
                    G
                  </span>
                  <span>Continue with Google</span>
                </button>
              </form>
            ) : (
              <form onSubmit={handleSignupSubmit} className="flex flex-col gap-gutter-md">
                <div>
                  <h1 className="font-headline text-headline-md text-on-surface uppercase">
                    Join SNEAKERX.
                  </h1>
                  <p className="font-body text-body-sm text-on-surface-variant mt-1">
                    Unlock early access to drops and free express shipping.
                  </p>
                </div>

                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-on-surface">
                    Full Name
                  </span>
                  <input
                    type="text"
                    required
                    value={signupName}
                    onChange={(e) => setSignupName(e.target.value)}
                    placeholder="Sreerag"
                    className="rounded border border-outline-variant px-gutter-md py-gutter-sm font-body text-body-md focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  />
                </label>

                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-on-surface">
                    Email
                  </span>
                  <input
                    type="email"
                    required
                    value={signupEmail}
                    onChange={(e) => setSignupEmail(e.target.value)}
                    placeholder="sreeragsarathg@gmail.com"
                    className="rounded border border-outline-variant px-gutter-md py-gutter-sm font-body text-body-md focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  />
                </label>

                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-on-surface">
                    Password
                  </span>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={signupPassword}
                    onChange={(e) => setSignupPassword(e.target.value)}
                    placeholder="Minimum 8 characters"
                    className="rounded border border-outline-variant px-gutter-md py-gutter-sm font-body text-body-md focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  />
                </label>

                <button
                  type="submit"
                  className="w-full rounded-full bg-primary text-on-primary py-gutter-md font-label text-label-lg uppercase tracking-wider hover:bg-primary-hover transition-colors duration-state-change"
                >
                  Create Account
                </button>

                {authError && (
                  <p className="rounded bg-red-50 border border-red-200 px-gutter-md py-gutter-sm font-body text-body-sm text-red-700">
                    {authError}
                  </p>
                )}

                <button
                  type="button"
                  onClick={handleGoogleAuth}
                  className="w-full inline-flex items-center justify-center gap-gutter-sm rounded-full border border-outline-variant bg-surface py-gutter-sm font-label text-label-md text-on-surface hover:bg-surface-container-low"
                >
                  <span className="font-headline text-title-md text-accent-light">
                    G
                  </span>
                  <span>Sign up with Google</span>
                </button>
              </form>
            )}

            {(submitted || isAuthenticated) && (
              <div className="rounded-md bg-accent-soft text-on-accent-soft p-gutter-md flex items-center justify-between gap-gutter-sm">
                <span className="font-body text-body-sm">
                  Signed in as {profile.name}.
                </span>
                <Link
                  to="/profile"
                  className="font-label text-label-sm uppercase underline shrink-0"
                >
                  Go to Profile
                </Link>
              </div>
            )}
          </div>
        </main>

        <footer className="relative z-10 text-center font-body text-body-sm text-on-surface-variant">
          STEP INTO YOUR STYLE. · © 2026 SNEAKERX
        </footer>
      </div>
    </Layout>
  );
}
