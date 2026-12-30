import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { motion } from 'framer-motion';
import { useApp } from '@/context/AppContext';
import { Button, Input } from '@/components/ui/Primitives';

/* Splash Screen */
export function SplashPage() {
  const navigate = useNavigate();
  const { user, authLoading } = useApp();

  useEffect(() => {
    if (authLoading) return;
    const timer = setTimeout(() => {
      navigate(user ? '/dashboard' : '/login', { replace: true });
    }, 900);
    return () => clearTimeout(timer);
  }, [navigate, user, authLoading]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-white dark:bg-[#0A0A0A] p-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-col items-center text-center"
      >
        <div className="w-14 h-14 rounded-2xl bg-[#111111] text-white dark:bg-white dark:text-[#111111] flex items-center justify-center font-bold text-2xl mb-4 shadow-sm">
          C
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-[#111111] dark:text-white">CLARITY 2.0</h1>
        <p className="mt-1.5 text-sm text-[#737373]">Take control of your money.</p>
        <div className="mt-6 w-36 h-1 rounded-full bg-[#EAEAEA] dark:bg-[#262626] overflow-hidden">
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: '0%' }}
            transition={{ duration: 0.85, ease: 'easeInOut' }}
            className="h-full bg-[#111111] dark:bg-white rounded-full"
          />
        </div>
      </motion.div>
    </div>
  );
}

/* Split-Screen White & Black Login */
export function LoginPage() {
  const { login, loginWithGoogle, addToast } = useApp();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!password) {
      setError('Please enter your password.');
      return;
    }
    setLoading(true);
    const res = await login(email, password);
    setLoading(false);
    if (!res.ok) {
      setError(res.error || 'Authentication failed.');
      return;
    }
    addToast('Welcome back to Clarity 2.0');
    navigate('/dashboard');
  };

  const handleGoogle = async () => {
    setError('');
    const res = await loginWithGoogle();
    if (!res.ok && res.error) {
      setError(res.error);
    }
  };

  return (
    <AuthSplitLayout>
      <div className="w-full max-w-sm">
        <div className="mb-7">
          <h2 className="text-2xl font-bold tracking-tight text-[#111111] dark:text-white">Welcome back</h2>
          <p className="mt-1.5 text-sm text-[#737373]">Sign in to manage your money with clarity.</p>
        </div>

        {error && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-[#DC2626]"
          >
            {error}
          </motion.div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Input
            label="Email address"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="aarav@college.edu"
            required
          />

          <div className="relative">
            <Input
              label="Password"
              type={showPass ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
            <button
              type="button"
              onClick={() => setShowPass((s) => !s)}
              aria-label={showPass ? 'Hide password' : 'Show password'}
              className="absolute right-3 top-[32px] text-[#737373] hover:text-[#111111] dark:hover:text-white"
            >
              {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>

          <div className="flex items-center justify-between text-xs">
            <label className="flex items-center gap-2 text-[#737373] cursor-pointer">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="rounded border-[#EAEAEA] text-[#111111] focus:ring-[#111111]"
              />
              Remember me
            </label>
            <Link to="/forgot-password" className="font-semibold text-[#111111] dark:text-white hover:underline">
              Forgot password?
            </Link>
          </div>

          <Button type="submit" size="lg" disabled={loading} className="w-full mt-1">
            {loading ? 'Signing in...' : 'Sign in'}
            <ArrowRight size={16} />
          </Button>
        </form>

        <div className="my-5 flex items-center gap-3">
          <div className="h-px flex-1 bg-[#EAEAEA] dark:bg-[#262626]" />
          <span className="text-xs text-[#737373]">or</span>
          <div className="h-px flex-1 bg-[#EAEAEA] dark:bg-[#262626]" />
        </div>

        <Button type="button" variant="outline" size="lg" className="w-full" onClick={handleGoogle}>
          <svg width="18" height="18" viewBox="0 0 24 24">
            <path fill="#EA4335" d="M12 10.2v3.6h5.1c-.2 1.2-.9 2.2-1.9 2.9l3.1 2.4c1.8-1.7 2.8-4.2 2.8-7.2 0-.7-.1-1.3-.2-1.9H12z" />
            <path fill="#34A853" d="M5.3 14.3l-.8.6-2.5 1.9C3.7 19.5 7.6 22 12 22c2.7 0 5-1 6.6-2.6l-3.1-2.4c-.9.6-2 1-3.5 1-2.7 0-5-1.8-5.8-4.3z" />
            <path fill="#FBBC05" d="M5.3 9.7c-.2.6-.3 1.2-.3 1.9s.1 1.3.3 1.9l-3.3 2.5C1.3 14.6 1 13.3 1 12s.3-2.6.7-3.7l3.6 1.4z" />
            <path fill="#4285F4" d="M12 5.4c1.5 0 2.8.5 3.8 1.5l2.8-2.8C16.9 2.3 14.7 1.4 12 1.4 7.6 1.4 3.7 3.9 2 7.8l3.3 2.5C6 7.2 8.3 5.4 12 5.4z" />
          </svg>
          Continue with Google
        </Button>

        <p className="mt-6 text-center text-xs text-[#737373]">
          Don&apos;t have an account?{' '}
          <Link to="/register" className="font-semibold text-[#111111] dark:text-white hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </AuthSplitLayout>
  );
}

/* Registration Page */
export function RegisterPage() {
  const { register, loginWithGoogle, addToast } = useApp();
  const navigate = useNavigate();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [needsVerify, setNeedsVerify] = useState(false);

  const strength =
    password.length === 0
      ? 0
      : (password.length >= 8 ? 1 : 0) +
        (/[A-Z]/.test(password) ? 1 : 0) +
        (/[0-9]/.test(password) ? 1 : 0) +
        (/[^A-Za-z0-9]/.test(password) ? 1 : 0);

  const strengthLabel = ['Weak', 'Weak', 'Fair', 'Good', 'Strong'][strength];
  const strengthColor = ['#EAEAEA', '#DC2626', '#F59E0B', '#2563EB', '#16A34A'][strength];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (!acceptedTerms) {
      setError('Please accept the Terms of Service and Privacy Policy.');
      return;
    }
    setLoading(true);
    const res = await register(fullName, email, password);
    setLoading(false);
    if (!res.ok) {
      setError(res.error || 'Registration failed.');
      return;
    }
    if (res.needsVerification) {
      setNeedsVerify(true);
      return;
    }
    addToast('Account created! Complete your student setup.');
    navigate('/setup');
  };

  if (needsVerify) {
    return (
      <AuthSplitLayout>
        <div className="w-full max-w-sm text-center flex flex-col items-center gap-3">
          <CheckCircle2 size={44} className="text-[#16A34A]" />
          <h2 className="text-xl font-bold">Verify your email</h2>
          <p className="text-sm text-[#737373]">
            We sent a verification link to <strong>{email}</strong>. Please verify your email before signing in.
          </p>
          <Link to="/login" className="mt-2 w-full">
            <Button className="w-full">Go to login</Button>
          </Link>
        </div>
      </AuthSplitLayout>
    );
  }

  return (
    <AuthSplitLayout>
      <div className="w-full max-w-sm">
        <div className="mb-6">
          <h2 className="text-2xl font-bold tracking-tight text-[#111111] dark:text-white">Create your account</h2>
          <p className="mt-1.5 text-sm text-[#737373]">Start building better financial habits today.</p>
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-[#DC2626]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
          <Input label="Full name" value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Aarav Sharma" required />
          <Input label="Email address" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="aarav@college.edu" required />
          <div className="relative">
            <Input
              label="Password"
              type={showPass ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              required
            />
            <button
              type="button"
              onClick={() => setShowPass((s) => !s)}
              className="absolute right-3 top-[32px] text-[#737373] hover:text-[#111111]"
            >
              {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
            {password.length > 0 && (
              <div className="mt-1.5 flex items-center gap-2">
                <div className="flex-1 h-1.5 rounded-full bg-[#EAEAEA] overflow-hidden">
                  <div className="h-full transition-all" style={{ width: `${(strength / 4) * 100}%`, backgroundColor: strengthColor }} />
                </div>
                <span className="text-[11px] font-semibold" style={{ color: strengthColor }}>{strengthLabel}</span>
              </div>
            )}
          </div>
          <Input
            label="Confirm password"
            type={showPass ? 'text' : 'password'}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Re-enter password"
            required
          />

          <label className="flex items-start gap-2 text-xs text-[#737373] cursor-pointer mt-1">
            <input
              type="checkbox"
              checked={acceptedTerms}
              onChange={(e) => setAcceptedTerms(e.target.checked)}
              className="mt-0.5 rounded border-[#EAEAEA] text-[#111111]"
            />
            <span>I agree to Clarity&apos;s Terms of Service and Privacy Policy.</span>
          </label>

          <Button type="submit" size="lg" disabled={loading} className="w-full mt-1">
            {loading ? 'Creating account...' : 'Create account'}
            <ArrowRight size={16} />
          </Button>
        </form>

        <Button
          type="button"
          variant="outline"
          size="lg"
          className="w-full mt-3"
          onClick={async () => {
            const res = await loginWithGoogle();
            if (!res.ok && res.error) setError(res.error);
          }}
        >
          Sign up with Google
        </Button>

        <p className="mt-5 text-center text-xs text-[#737373]">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-[#111111] dark:text-white hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </AuthSplitLayout>
  );
}

/* Forgot Password */
export function ForgotPasswordPage() {
  const { sendPasswordReset } = useApp();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.includes('@')) {
      setError('Enter a valid email address.');
      return;
    }
    const res = await sendPasswordReset(email);
    if (!res.ok) setError(res.error || 'Could not send reset email.');
    else setSent(true);
  };

  return (
    <AuthSplitLayout>
      <div className="w-full max-w-sm">
        <h2 className="text-2xl font-bold mb-1">Reset password</h2>
        <p className="text-sm text-[#737373] mb-6">Enter your email to receive a password recovery link.</p>
        {sent ? (
          <div className="flex flex-col items-center text-center gap-3 py-4">
            <CheckCircle2 size={44} className="text-[#16A34A]" />
            <p className="text-sm font-semibold">Reset link sent</p>
            <p className="text-xs text-[#737373]">Check {email} for instructions to reset your password.</p>
            <Link to="/login" className="mt-2"><Button variant="outline">Back to login</Button></Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {error && <div className="rounded-xl bg-red-50 px-3.5 py-2.5 text-xs text-[#DC2626]">{error}</div>}
            <Input label="Email address" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="aarav@college.edu" required />
            <Button type="submit" size="lg" className="w-full">Send reset link</Button>
            <Link to="/login" className="text-center text-xs font-semibold text-[#111111] dark:text-white hover:underline">Back to login</Link>
          </form>
        )}
      </div>
    </AuthSplitLayout>
  );
}

/* Reset Password (after clicking email link) */
export function ResetPasswordPage() {
  const { updatePassword, addToast } = useApp();
  const navigate = useNavigate();
  const [pw, setPw] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pw.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (pw !== confirm) {
      setError('Passwords do not match.');
      return;
    }
    const res = await updatePassword(pw);
    if (!res.ok) {
      setError(res.error || 'Could not update password.');
      return;
    }
    setDone(true);
    addToast('Password updated successfully.');
  };

  return (
    <AuthSplitLayout>
      <div className="w-full max-w-sm">
        <h2 className="text-2xl font-bold mb-1">Choose a new password</h2>
        <p className="text-sm text-[#737373] mb-6">Enter your new password below.</p>
        {done ? (
          <div className="flex flex-col items-center text-center gap-3">
            <CheckCircle2 size={44} className="text-[#16A34A]" />
            <p className="text-sm font-semibold">Password updated</p>
            <Button onClick={() => navigate('/login')}>Return to login</Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {error && <div className="rounded-xl bg-red-50 px-3.5 py-2.5 text-xs text-[#DC2626]">{error}</div>}
            <Input label="New password" type="password" value={pw} onChange={(e) => setPw(e.target.value)} required />
            <Input label="Confirm new password" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} required />
            <Button type="submit" size="lg" className="w-full">Update password</Button>
          </form>
        )}
      </div>
    </AuthSplitLayout>
  );
}

/* OAuth Callback */
export function OAuthCallbackPage() {
  const navigate = useNavigate();
  const { user, authLoading } = useApp();

  useEffect(() => {
    if (!authLoading) {
      navigate(user ? '/dashboard' : '/login', { replace: true });
    }
  }, [authLoading, user, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-white text-sm text-[#737373]">
      Completing sign-in...
    </div>
  );
}

/* Financial Setup Onboarding */
export function FinancialSetupPage() {
  const { user, updateProfile, addToast } = useApp();
  const navigate = useNavigate();
  const [incomeGoal, setIncomeGoal] = useState(String(user?.monthly_income_goal || 15000));
  const [budgetLimit, setBudgetLimit] = useState(String(user?.monthly_budget_limit || 12000));
  const [savingsTarget, setSavingsTarget] = useState(String(user?.savings_target || 3000));
  const [university, setUniversity] = useState(user?.university || '');

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateProfile({
      monthly_income_goal: Number(incomeGoal) || 0,
      monthly_budget_limit: Number(budgetLimit) || 12000,
      savings_target: Number(savingsTarget) || 0,
      university: university.trim(),
      onboarding_completed: true,
    });
    addToast('Student financial setup complete!');
    navigate('/dashboard');
  };

  return (
    <AuthSplitLayout>
      <div className="w-full max-w-sm">
        <h2 className="text-2xl font-bold mb-1">Student financial setup</h2>
        <p className="text-sm text-[#737373] mb-6">Configure your monthly pocket money and spending limits.</p>
        <form onSubmit={handleSave} className="flex flex-col gap-4">
          <Input label="College / University (optional)" value={university} onChange={(e) => setUniversity(e.target.value)} placeholder="e.g. IIT Delhi" />
          <Input label="Monthly pocket money / income (₹)" type="number" min="0" value={incomeGoal} onChange={(e) => setIncomeGoal(e.target.value)} required />
          <Input label="Monthly spending budget limit (₹)" type="number" min="0" value={budgetLimit} onChange={(e) => setBudgetLimit(e.target.value)} required />
          <Input label="Monthly savings target (₹)" type="number" min="0" value={savingsTarget} onChange={(e) => setSavingsTarget(e.target.value)} />
          <div className="flex gap-3 mt-2">
            <Button type="button" variant="outline" className="flex-1" onClick={() => navigate('/dashboard')}>Skip</Button>
            <Button type="submit" className="flex-1">Continue</Button>
          </div>
        </form>
      </div>
    </AuthSplitLayout>
  );
}

/* Mobile-App Frame Auth Layout */
function AuthSplitLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#F7F7F7] dark:bg-[#050505] flex justify-center">
      <div className="w-full max-w-[468px] min-h-screen bg-white dark:bg-[#0A0A0A] border-x border-[#EAEAEA] dark:border-[#262626] flex flex-col justify-between p-6 shadow-sm">
        <div className="flex items-center gap-2.5 pt-2">
          <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-[#111111] text-white font-bold dark:bg-white dark:text-[#111111]">
            C
          </span>
          <div>
            <span className="font-bold text-sm tracking-tight block">CLARITY 2.0</span>
            <span className="text-[11px] text-[#737373] block">Take control of your money.</span>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="w-full flex flex-col items-center my-auto py-6"
        >
          {children}
        </motion.div>

        <div className="flex items-center justify-center gap-2 text-[11px] text-[#737373] pb-2">
          <ShieldCheck size={14} className="text-[#16A34A]" />
          <span>Protected by Supabase Row Level Security</span>
        </div>
      </div>
    </div>
  );
}
