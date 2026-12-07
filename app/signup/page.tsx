'use client';

import { useState } from 'react';
import { supabase } from '../supabase';
import { useRouter } from 'next/navigation';

export default function SignupPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [providerName, setProviderName] = useState('');
  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'error' | 'success' | 'info';
    text: string;
  } | null>(null);
  const router = useRouter();

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setStatusMessage(null);

    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: email.trim(),
      password,
    });

    if (authError || !authData.user) {
      setStatusMessage({
        type: 'error',
        text: 'Signup Error: ' + (authError?.message || 'Unable to create user'),
      });
      setLoading(false);
      return;
    }

    const expiryDate = new Date();
    expiryDate.setDate(expiryDate.getDate() + 30);
    const formattedExpiry = expiryDate.toISOString().split('T')[0];

    const { error: profileError } = await supabase
      .from('profiles')
      .insert([
        {
          user_id: authData.user.id,
          email: email.trim(),
          provider_name: providerName.trim(),
          subscription_expires_at: formattedExpiry,
          is_pro: false,
          free_entries_used: 0,
        },
      ]);

    if (profileError) {
      setStatusMessage({
        type: 'error',
        text: 'Profile Error: ' + profileError.message,
      });
      setLoading(false);
      return;
    }

    // यदि तुरंत session मिल गया है तो सीधे डैशबोर्ड पर भेजें
    if (authData.session) {
      router.push('/');
      router.refresh();
      return;
    }

    // यदि email confirmation चालू है तो स्पष्ट जानकारी देकर login पर भेजें
    setStatusMessage({
      type: 'info',
      text: 'Account created! Please check your email to confirm your account, then login.',
    });
    setLoading(false);
    setTimeout(() => {
      router.push('/login');
    }, 1800);
  };

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-6">
      <div className="bg-slate-900 border border-slate-800 p-8 rounded-2xl shadow-2xl w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-2xl font-extrabold text-white">Join ServiceMitra Pro</h1>
          <p className="text-slate-400 text-xs">Create your vendor account &amp; start your free trial</p>
        </div>

        {statusMessage && (
          <div
            className={`rounded-xl px-4 py-3 text-xs font-medium border ${
              statusMessage.type === 'error'
                ? 'bg-red-950/60 border-red-800 text-red-200'
                : statusMessage.type === 'info'
                ? 'bg-cyan-950/60 border-cyan-800 text-cyan-200'
                : 'bg-emerald-950/60 border-emerald-800 text-emerald-200'
            }`}
          >
            {statusMessage.text}
          </div>
        )}

        <form onSubmit={handleSignup} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase text-slate-400 mb-1">Shop / Business Name</label>
            <input
              type="text"
              required
              value={providerName}
              onChange={(e) => setProviderName(e.target.value)}
              placeholder="e.g. Sharma Electricals"
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:border-cyan-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-400 mb-1">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:border-cyan-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-400 mb-1">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:border-cyan-500 outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-cyan-500 hover:bg-cyan-600 text-slate-950 font-bold py-3 rounded-xl transition shadow-lg shadow-cyan-500/20 disabled:opacity-50"
          >
            {loading ? 'Creating Account...' : 'Register Business'}
          </button>
        </form>

        <p className="text-center text-xs text-slate-400">
          Already have an account? <a href="/login" className="text-cyan-400 font-semibold hover:underline">Login here</a>
        </p>
      </div>
    </main>
  );
}
