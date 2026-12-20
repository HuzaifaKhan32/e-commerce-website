'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { signIn, useSession } from 'next-auth/react';
import { useRouter, useSearchParams } from 'next/navigation';
import { FiEye, FiEyeOff, FiArrowLeft, FiLock, FiCheckCircle } from 'react-icons/fi';

interface LoginPageProps {
  onLogin: (user: { name: string; email: string }) => void;
  callbackUrl?: string;
}

const LoginPage: React.FC<LoginPageProps> = ({ callbackUrl = '/dashboard' }) => {
  const { status } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();
  const authError = searchParams?.get('error');
  const isAdminLogin = callbackUrl.startsWith('/admin');

  const [activeTab, setActiveTab] = useState<'signin' | 'signup'>('signin');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [form, setForm] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    name: '',
  });
  const [verificationCode, setVerificationCode] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (status === 'authenticated') {
      setIsSuccess(true);
      const timer = setTimeout(() => {
        router.push(callbackUrl);
      }, 1200);
      return () => clearTimeout(timer);
    }
  }, [status, router, callbackUrl]);

  useEffect(() => {
    if (authError) {
      const errorMessages: Record<string, string> = {
        Callback: 'There was a problem completing the sign-in process. Please try again.',
        OAuthSignin: 'Error connecting to Google. Please check your connection and try again.',
        OAuthCallback: 'Failed to complete Google sign-in. The authentication was cancelled or timed out.',
        OAuthCreateAccount: 'Could not create your account with Google. Please try again.',
        EmailCreateAccount: 'Could not create an account with this email address.',
        OAuthAccountNotLinked: 'This email is already associated with another sign-in method.',
        SessionRequired: 'Please sign in to continue.',
        Default: 'An unexpected error occurred during authentication. Please try again.',
      };
      setError(errorMessages[authError] || errorMessages.Default);
      router.replace('/auth', { scroll: false });
    }
  }, [authError, router]);

  const handleSendCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    setError('');
    setIsLoading(true);
    try {
      const response = await fetch('/api/auth/send-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: form.email, name: form.name }),
      });
      const data = await response.json();
      if (response.ok) {
        setIsVerifying(true);
      } else {
        setError(data.error || data.message || 'Failed to send verification code');
      }
    } catch {
      setError('An error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    try {
      const response = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: form.email,
          password: form.password,
          name: form.name,
          code: verificationCode,
        }),
      });
      const data = await response.json();
      if (response.ok) {
        setIsSuccess(true);
        await signIn('credentials', {
          email: form.email,
          password: form.password,
          redirect: true,
          callbackUrl,
        });
      } else {
        setError(data.error || data.message || 'Signup failed');
      }
    } catch {
      setError('An error occurred during signup');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (activeTab === 'signup') {
      if (isVerifying) handleSignup(e);
      else handleSendCode(e);
      return;
    }
    setIsLoading(true);
    setError('');
    try {
      const result = await signIn('credentials', {
        email: form.email,
        password: form.password,
        redirect: false,
      });
      if (result?.error) {
        setError('Invalid email or password');
      } else {
        setIsSuccess(true);
        router.push(callbackUrl);
        router.refresh();
      }
    } catch {
      setError('An error occurred during sign in');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setIsLoading(true);
    try {
      await signIn('google', { callbackUrl });
    } catch {
      setError('An error occurred during Google sign in');
    } finally {
      setIsLoading(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="flex-1 bg-light-surface-container-low flex items-center justify-center p-gutter-xl min-h-[70vh]">
        <div className="w-full max-w-md bg-light-surface border border-light-outline-variant rounded-lg p-gutter-2xl shadow-sm text-center flex flex-col items-center gap-gutter-md">
          <div className="w-16 h-16 rounded-full bg-light-surface-container-low border border-forest-green flex items-center justify-center text-forest-green">
            <FiCheckCircle className="w-8 h-8" />
          </div>
          <h1 className="font-headline text-headline-sm text-brand-navy">Welcome back!</h1>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Authenticated successfully. Redirecting you now...
          </p>
          <div className="w-24 h-1 bg-light-surface-container rounded-full overflow-hidden">
            <div className="w-full h-full bg-brand-navy animate-progress" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 bg-light-surface-container-low flex items-center justify-center p-gutter-xl min-h-[75vh]">
      <div className="w-full max-w-md bg-light-surface border border-light-outline-variant rounded-lg p-gutter-2xl shadow-sm flex flex-col gap-gutter-xl">
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center gap-gutter-xs">
          <span className="font-headline text-headline-md text-brand-navy tracking-[0.12em] uppercase">
            Leather Land
          </span>
          <span className="font-label text-label-sm text-crimson-red uppercase">
            {isAdminLogin ? 'MERCHANT ADMIN PORTAL' : 'CUSTOMER ACCOUNT'}
          </span>
          <h1 className="font-headline text-title-lg text-light-on-surface mt-gutter-sm">
            {isVerifying
              ? 'Verify your email'
              : activeTab === 'signin'
                ? 'Sign in to your workspace'
                : 'Create your account'}
          </h1>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            {isVerifying
              ? `We sent a 6-digit code to ${form.email}`
              : isAdminLogin
                ? 'Manage holiday orders, lambskin inventory, and seasonal promotions.'
                : 'Track orders, save addresses, and check out faster.'}
          </p>
        </div>

        {/* Sign In / Sign Up Tabs */}
        {!isVerifying && (
          <div className="grid grid-cols-2 border border-light-outline-variant rounded-xs overflow-hidden">
            <button
              type="button"
              onClick={() => {
                setActiveTab('signin');
                setError('');
              }}
              className={`py-gutter-sm font-label text-label-md uppercase transition-colors ${
                activeTab === 'signin'
                  ? 'bg-brand-navy text-on-brand-navy'
                  : 'bg-light-surface text-light-on-surface-variant hover:text-brand-navy'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('signup');
                setError('');
              }}
              className={`py-gutter-sm font-label text-label-md uppercase transition-colors ${
                activeTab === 'signup'
                  ? 'bg-brand-navy text-on-brand-navy'
                  : 'bg-light-surface text-light-on-surface-variant hover:text-brand-navy'
              }`}
            >
              Sign Up
            </button>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-lg">
          {error && (
            <div
              role="alert"
              className="bg-light-surface-container-low border border-crimson-red text-crimson-red px-gutter-md py-gutter-sm rounded-xs font-body text-body-sm animate-shake"
            >
              {error}
            </div>
          )}

          {!isVerifying ? (
            <>
              {activeTab === 'signup' && (
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-light-on-surface">Full Name</span>
                  <input
                    id="name"
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Alex Morgan"
                    className="w-full bg-light-surface border border-light-outline-variant rounded-xs px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface focus:border-brand-navy focus:outline-none focus:ring-1 focus:ring-brand-navy"
                  />
                </label>
              )}

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-light-on-surface">
                  {isAdminLogin ? 'Work Email' : 'Email Address'}
                </span>
                <input
                  id="email"
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder={isAdminLogin ? 'you@leatherland.com' : 'name@example.com'}
                  className="w-full bg-light-surface border border-light-outline-variant rounded-xs px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface focus:border-brand-navy focus:outline-none focus:ring-1 focus:ring-brand-navy"
                />
              </label>

              <div className="flex flex-col gap-gutter-xs">
                <label htmlFor="password" className="font-label text-label-md text-light-on-surface">
                  Password
                </label>
                <div className="relative flex items-center">
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    placeholder="Enter your password"
                    className="w-full bg-light-surface border border-light-outline-variant rounded-xs pl-gutter-md pr-10 py-gutter-sm font-body text-body-md text-light-on-surface focus:border-brand-navy focus:outline-none focus:ring-1 focus:ring-brand-navy"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 text-light-on-surface-variant hover:text-brand-navy"
                  >
                    {showPassword ? <FiEyeOff className="w-4 h-4" /> : <FiEye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {activeTab === 'signup' && (
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-light-on-surface">
                    Confirm Password
                  </span>
                  <div className="relative flex items-center">
                    <input
                      id="confirmPassword"
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={form.confirmPassword}
                      onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                      placeholder="Confirm your password"
                      className="w-full bg-light-surface border border-light-outline-variant rounded-xs pl-gutter-md pr-10 py-gutter-sm font-body text-body-md text-light-on-surface focus:border-brand-navy focus:outline-none focus:ring-1 focus:ring-brand-navy"
                    />
                    <FiLock className="w-4 h-4 text-light-on-surface-variant absolute right-2.5 pointer-events-none" />
                  </div>
                </label>
              )}
            </>
          ) : (
            <div className="flex flex-col gap-gutter-md">
              <div className="flex justify-between gap-2">
                {[0, 1, 2, 3, 4, 5].map((index) => (
                  <input
                    key={index}
                    id={`code-${index}`}
                    type="text"
                    maxLength={1}
                    className="w-11 h-12 text-center font-headline text-title-lg bg-light-surface border border-light-outline-variant rounded-xs text-brand-navy focus:border-brand-navy focus:outline-none focus:ring-1 focus:ring-brand-navy tabular-nums"
                    value={verificationCode[index] || ''}
                    onPaste={(e) => {
                      e.preventDefault();
                      const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
                      if (pasted) {
                        setVerificationCode(pasted);
                        document.getElementById(`code-${Math.min(pasted.length, 5)}`)?.focus();
                      }
                    }}
                    onChange={(e) => {
                      const val = e.target.value.replace(/\D/g, '');
                      if (val) {
                        const arr = verificationCode.split('');
                        arr[index] = val;
                        setVerificationCode(arr.join('').slice(0, 6));
                        if (index < 5) document.getElementById(`code-${index + 1}`)?.focus();
                      }
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Backspace' && !verificationCode[index] && index > 0) {
                        const arr = verificationCode.split('');
                        arr[index - 1] = '';
                        setVerificationCode(arr.join(''));
                        document.getElementById(`code-${index - 1}`)?.focus();
                      }
                    }}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  setVerificationCode('');
                  setIsVerifying(false);
                }}
                className="font-label text-label-sm uppercase text-light-on-surface-variant hover:text-brand-navy text-center"
              >
                Resend code or change email
              </button>
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full inline-flex items-center justify-center bg-brand-navy text-on-brand-navy px-gutter-xl py-gutter-md rounded-xs font-headline text-label-lg uppercase tracking-wider hover:bg-footer-navy transition-colors duration-state-change disabled:opacity-60"
          >
            {isLoading
              ? 'PROCESSING...'
              : isVerifying
                ? 'VERIFY & CREATE ACCOUNT'
                : activeTab === 'signin'
                  ? isAdminLogin
                    ? 'SIGN IN TO ADMIN'
                    : 'SIGN IN'
                  : 'SEND VERIFICATION CODE'}
          </button>

          {!isVerifying && (
            <>
              <div className="relative py-gutter-xs">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-light-outline-variant" />
                </div>
                <div className="relative flex justify-center">
                  <span className="bg-light-surface px-gutter-sm font-label text-label-sm text-light-on-surface-variant uppercase">
                    Or
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleGoogleLogin}
                disabled={isLoading}
                className="w-full inline-flex items-center justify-center gap-gutter-sm bg-light-surface border border-light-outline-variant text-light-on-surface px-gutter-xl py-gutter-sm rounded-xs font-label text-label-md hover:border-brand-navy transition-colors"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.04-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                </svg>
                Continue with Google
              </button>
            </>
          )}
        </form>

        <div className="pt-gutter-md border-t border-light-outline-variant text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-gutter-xs font-body text-body-sm text-light-on-surface-variant hover:text-brand-navy"
          >
            <FiArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to Leather Land</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
