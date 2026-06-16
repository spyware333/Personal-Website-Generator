import React, { useState } from 'react';
import { Mail, Lock, User as UserIcon, LogIn, ArrowRight, CheckCircle } from 'lucide-react';

interface AuthScreenProps {
  onLoginSuccess: (token: string, user: { id: number; email: string; username: string }) => void;
}

export default function AuthScreen({ onLoginSuccess }: AuthScreenProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);

    // Basic client checks
    if (!email || !password) {
      setError('Please fill in all mandatory fields.');
      return;
    }

    if (!isLogin && !username) {
      setError('Please choose a unique handle / username.');
      return;
    }

    if (!isLogin && password.length < 6) {
      setError('Password must be at least 6 characters in length.');
      return;
    }

    setLoading(true);

    try {
      const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';
      const body = isLogin 
        ? { email, password } 
        : { email, password, username };

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Something went wrong conducting your request.');
      }

      if (!isLogin) {
        // Success registration - auto login or show success then redirect to login tab
        setSuccessMessage('Account registered successfully! Logging you in...');
        setTimeout(() => {
          onLoginSuccess(data.token, data.user);
        }, 1200);
      } else {
        onLoginSuccess(data.token, data.user);
      }

    } catch (err: any) {
      setError(err.message || 'Connecting to server failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-gray-50/50 px-4 py-12 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-8">
        
        {/* Brand Greeting Hero */}
        <div className="text-center">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-500 text-white shadow-md shadow-emerald-400/10 mb-4">
            <LogIn className="h-5.5 w-5.5" />
          </div>
          <h2 className="text-3xl font-extrabold tracking-tight text-gray-900">
            {isLogin ? 'Welcome back to Portfolioly' : 'Start your SaaS website'}
          </h2>
          <p className="mt-2 text-sm text-gray-500 max-w-sm mx-auto">
            {isLogin 
              ? 'Log in to customize, update, and deploy your personal websites & resume portfolios.' 
              : 'Create multiple developer portfolios and deploy them instantly to the web.'}
          </p>
        </div>

        {/* Tab Selection */}
        <div className="mt-6 flex rounded-xl bg-gray-100 p-1 border border-gray-200/50">
          <button
            onClick={() => { setIsLogin(true); setError(null); setSuccessMessage(null); }}
            className={`w-full py-2.5 text-sm font-semibold rounded-lg transition-all duration-200 ${
              isLogin 
                ? 'bg-white text-gray-900 shadow-xs' 
                : 'text-gray-500 hover:text-gray-800'
            }`}
            id="tab-select-login"
          >
            Sign In
          </button>
          <button
            onClick={() => { setIsLogin(false); setError(null); setSuccessMessage(null); }}
            className={`w-full py-2.5 text-sm font-semibold rounded-lg transition-all duration-200 ${
              !isLogin 
                ? 'bg-white text-gray-900 shadow-xs' 
                : 'text-gray-500 hover:text-gray-800'
            }`}
            id="tab-select-register"
          >
            Create Account
          </button>
        </div>

        {/* Form Container */}
        <div className="bg-white border border-gray-100 rounded-2xl p-8 shadow-sm">
          <form className="space-y-5" onSubmit={handleSubmit}>
            
            {/* Error notifications */}
            {error && (
              <div className="rounded-xl bg-red-50 p-4 border border-red-100 text-sm text-red-700 animate-shake">
                <div className="font-semibold text-red-800 mb-0.5">Authentication Issue</div>
                <p>{error}</p>
              </div>
            )}

            {/* Success notifications */}
            {successMessage && (
              <div className="rounded-xl bg-emerald-50 p-4 border border-emerald-100 text-sm text-emerald-800 flex items-start gap-2 animate-pulse">
                <CheckCircle className="h-4 w-4 mt-0.5 flex-shrink-0 text-emerald-600" />
                <div>
                  <div className="font-semibold text-emerald-900 mb-0.5">Success!</div>
                  <p>{successMessage}</p>
                </div>
              </div>
            )}

            {/* Username field (Sign up only) */}
            {!isLogin && (
              <div className="space-y-1.5" id="field-username-container">
                <label htmlFor="reg-username" className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                  Choose Username Handle
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-gray-400 font-mono text-xs">
                    site/
                  </span>
                  <input
                    id="reg-username"
                    name="username"
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, ''))}
                    className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-12 pr-3 text-sm font-medium text-gray-900 shadow-2xs placeholder-gray-400 focus:border-emerald-500 focus:outline-hidden focus:ring-1 focus:ring-emerald-500"
                    placeholder="richard"
                  />
                </div>
                <p className="text-[10px] text-gray-400 italic">
                  Creates your URL: site/your_username/site-uuid
                </p>
              </div>
            )}

            {/* Email Field */}
            <div className="space-y-1.5">
              <label htmlFor="field-email" className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                Email Address
              </label>
              <div className="relative">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-gray-400">
                  <Mail className="h-4 w-4" />
                </div>
                <input
                  id="field-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-10 pr-3 text-sm font-medium text-gray-900 shadow-2xs placeholder-gray-400 focus:border-emerald-500 focus:outline-hidden focus:ring-1 focus:ring-emerald-500"
                  placeholder="name@example.com"
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="space-y-1.5">
              <label htmlFor="field-password" className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                Secure Password
              </label>
              <div className="relative">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-gray-400">
                  <Lock className="h-4 w-4" />
                </div>
                <input
                  id="field-password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-10 pr-3 text-sm font-medium text-gray-900 shadow-2xs placeholder-gray-400 focus:border-emerald-500 focus:outline-hidden focus:ring-1 focus:ring-emerald-500"
                  placeholder="••••••••"
                />
              </div>
            </div>

            {/* Submission Button */}
            <button
              type="submit"
              disabled={loading}
              className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 py-3 text-sm font-semibold text-white shadow-xs hover:from-emerald-700 hover:to-teal-700 focus:outline-hidden focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 transition cursor-pointer"
              id="btn-auth-submit"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <svg className="h-4 w-4 animate-spin text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Processing...
                </span>
              ) : (
                <>
                  <span>{isLogin ? 'Sign In Securely' : 'Sign Up & Get Started'}</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>
        </div>
        
        {/* Footnote */}
        <div className="text-center text-xs font-mono text-gray-400">
          <span>SECURE JWT AUTHENTICATION ENGINE</span>
        </div>
      </div>
    </div>
  );
}
