'use client';

import { useState } from 'react';
import Link from 'next/link';
import Logo from '@/components/Logo';
import { createClient, isSupabaseConfigured } from '@/lib/supabase/client';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const configured = isSupabaseConfigured();

  async function signInWithEmail() {
    setError(null);
    setLoading(true);
    try {
      const supabase = createClient();
      if (!supabase) throw new Error('Auth is not configured yet.');
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: { emailRedirectTo: `${window.location.origin}/app` },
      });
      if (error) throw error;
      setSent(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not send the link.');
    } finally {
      setLoading(false);
    }
  }

  async function signInWithGoogle() {
    setError(null);
    try {
      const supabase = createClient();
      if (!supabase) throw new Error('Auth is not configured yet.');
      await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: `${window.location.origin}/app` },
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not start Google sign in.');
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      <header className="mx-auto w-full max-w-6xl px-4 py-5">
        <Logo />
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-10">
        <div className="card w-full max-w-md">
          <h1 className="text-2xl font-bold text-navy">Sign in</h1>
          <p className="mt-1 text-sm text-navy-500">
            Save your parsed payslips and comparisons. The calculator and
            compare tools work without an account.
          </p>

          {!configured && (
            <div className="mt-4 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-800">
              Authentication is not configured on this deployment yet. Add your
              Supabase keys to enable sign in.
            </div>
          )}

          {sent ? (
            <div className="mt-6 rounded-xl bg-emerald-50 px-4 py-4 text-sm text-emerald-700">
              Check your inbox for a magic link to finish signing in.
            </div>
          ) : (
            <div className="mt-6 space-y-4">
              <div>
                <label className="label" htmlFor="email">
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="input"
                  disabled={!configured}
                />
              </div>
              <button
                onClick={signInWithEmail}
                disabled={!configured || loading || !email}
                className="btn-primary w-full"
              >
                {loading ? 'Sending...' : 'Email me a magic link'}
              </button>

              <div className="flex items-center gap-3 text-xs text-navy-300">
                <span className="h-px flex-1 bg-navy-100" />
                or
                <span className="h-px flex-1 bg-navy-100" />
              </div>

              <button
                onClick={signInWithGoogle}
                disabled={!configured}
                className="btn-ghost w-full"
              >
                Continue with Google
              </button>
            </div>
          )}

          {error && (
            <p className="mt-4 text-sm text-sgred">{error}</p>
          )}

          <p className="mt-6 text-center text-sm text-navy-400">
            <Link href="/app" className="font-medium text-navy hover:underline">
              Skip and use the tools
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
