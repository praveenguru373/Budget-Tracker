import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Shield, Lock, Bell, Moon, Sun, LogOut, Database, HelpCircle } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { BubbleCard } from '@/components/BubbleCard';
import { Badge, Button, Input, Select } from '@/components/ui/Primitives';
import { formatDateDisplay } from '@/lib/utils';
import type { CurrencyCode, DateFormatPreference } from '@/types';

export function UserProfilePage() {
  const { user, updateProfile, addToast, isDemoMode } = useApp();
  const [fullName, setFullName] = useState(user?.full_name || '');
  const [university, setUniversity] = useState(user?.university || '');
  const [currency, setCurrency] = useState<CurrencyCode>(user?.currency || 'INR');
  const [dateFormat, setDateFormat] = useState<DateFormatPreference>(user?.date_format || 'DD/MM/YYYY');
  const [budgetLimit, setBudgetLimit] = useState(String(user?.monthly_budget_limit || 12000));

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateProfile({
      full_name: fullName.trim(),
      university: university.trim(),
      currency,
      date_format: dateFormat,
      monthly_budget_limit: Number(budgetLimit) || 12000,
    });
    addToast('Profile updated.');
  };

  return (
    <div className="max-w-2xl mx-auto flex flex-col gap-5">
      <h1 className="text-2xl font-bold">Profile</h1>

      <BubbleCard id="profile-header" className="flex items-center gap-4 p-6">
        <div className="w-16 h-16 rounded-2xl bg-[#111111] text-white dark:bg-white dark:text-[#111111] flex items-center justify-center text-xl font-bold">
          {user?.avatar_initials || 'ST'}
        </div>
        <div>
          <h2 className="text-xl font-bold">{user?.full_name}</h2>
          <p className="text-sm text-[#737373]">{user?.email}</p>
          <div className="flex items-center gap-2 mt-1.5">
            <Badge variant={isDemoMode ? 'warning' : 'success'}>
              {isDemoMode ? 'Local Mode' : 'Supabase Connected'}
            </Badge>
            <span className="text-[11px] text-[#737373]">
              Joined {formatDateDisplay((user?.created_at || '').slice(0, 10), user?.date_format || 'DD/MM/YYYY')}
            </span>
          </div>
        </div>
      </BubbleCard>

      <div className="rounded-2xl border border-[#EAEAEA] bg-white p-6 dark:bg-[#111111] dark:border-[#262626]">
        <form onSubmit={handleSave} className="flex flex-col gap-4">
          <Input label="Full name" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
          <Input label="University / College" value={university} onChange={(e) => setUniversity(e.target.value)} placeholder="Your college name" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select label="Preferred currency" value={currency} onChange={(e) => setCurrency(e.target.value as CurrencyCode)}>
              <option value="INR">Indian Rupee (₹)</option>
              <option value="USD">US Dollar ($)</option>
              <option value="EUR">Euro (€)</option>
              <option value="GBP">British Pound (£)</option>
            </Select>
            <Select label="Preferred date format" value={dateFormat} onChange={(e) => setDateFormat(e.target.value as DateFormatPreference)}>
              <option value="DD/MM/YYYY">DD/MM/YYYY (Default)</option>
              <option value="MM/DD/YYYY">MM/DD/YYYY</option>
              <option value="YYYY-MM-DD">YYYY-MM-DD</option>
            </Select>
          </div>
          <Input label="Default monthly budget limit (₹)" type="number" min="0" value={budgetLimit} onChange={(e) => setBudgetLimit(e.target.value)} />
          <div className="flex justify-end mt-2">
            <Button type="submit">Save profile</Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function SettingsPage() {
  const { darkMode, toggleDarkMode, logout, isDemoMode, user, updateProfile, addToast } = useApp();
  const navigate = useNavigate();

  const handleNotifToggle = async () => {
    await updateProfile({ notifications_enabled: !user?.notifications_enabled });
    addToast('Notification preference updated.', 'info');
  };

  return (
    <div className="max-w-2xl mx-auto flex flex-col gap-5">
      <h1 className="text-2xl font-bold">Settings</h1>

      <div className="flex flex-col gap-3">
        <BubbleCard id="set-theme" className="flex items-center justify-between p-5">
          <div className="flex items-center gap-3">
            {darkMode ? <Moon size={19} /> : <Sun size={19} />}
            <div>
              <p className="font-semibold text-sm">Appearance</p>
              <p className="text-xs text-[#737373]">{darkMode ? 'Dark mode enabled' : 'Minimalist White & Black (Default)'}</p>
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={toggleDarkMode}>
            Switch to {darkMode ? 'Light' : 'Dark'}
          </Button>
        </BubbleCard>

        <BubbleCard id="set-notif" className="flex items-center justify-between p-5">
          <div className="flex items-center gap-3">
            <Bell size={19} />
            <div>
              <p className="font-semibold text-sm">Budget &amp; Subscription Alerts</p>
              <p className="text-xs text-[#737373]">Alert at 50%, 75%, 90%, and 100% budget usage</p>
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={handleNotifToggle}>
            {user?.notifications_enabled ? 'Enabled' : 'Disabled'}
          </Button>
        </BubbleCard>

        <BubbleCard id="set-db" className="flex items-center justify-between p-5">
          <div className="flex items-center gap-3">
            <Database size={19} />
            <div>
              <p className="font-semibold text-sm">Backend Storage</p>
              <p className="text-xs text-[#737373]">
                {isDemoMode
                  ? 'Local browser storage (configure VITE_SUPABASE_URL & ANON KEY in .env to connect Supabase)'
                  : 'Connected to Supabase PostgreSQL'}
              </p>
            </div>
          </div>
          <Badge variant={isDemoMode ? 'warning' : 'success'}>{isDemoMode ? 'Local' : 'Live'}</Badge>
        </BubbleCard>

        <BubbleCard id="set-sec" className="flex items-center justify-between p-5">
          <div className="flex items-center gap-3">
            <Shield size={19} />
            <div>
              <p className="font-semibold text-sm">Security &amp; Privacy</p>
              <p className="text-xs text-[#737373]">RLS policies, password reset, and data isolation</p>
            </div>
          </div>
          <Link to="/security"><Button variant="outline" size="sm">Manage</Button></Link>
        </BubbleCard>

        <BubbleCard id="set-logout" className="flex items-center justify-between p-5">
          <div className="flex items-center gap-3">
            <LogOut size={19} className="text-[#DC2626]" />
            <div>
              <p className="font-semibold text-sm">Sign out</p>
              <p className="text-xs text-[#737373]">Securely end your current session</p>
            </div>
          </div>
          <Button
            variant="danger"
            size="sm"
            onClick={async () => {
              await logout();
              navigate('/login');
            }}
          >
            Logout
          </Button>
        </BubbleCard>
      </div>
    </div>
  );
}

export function SecurityPrivacyPage() {
  const { user, sendPasswordReset, addToast } = useApp();

  const handleReset = async () => {
    if (!user?.email) return;
    await sendPasswordReset(user.email);
    addToast('Password reset link requested.', 'info');
  };

  return (
    <div className="max-w-2xl mx-auto flex flex-col gap-5">
      <h1 className="text-2xl font-bold">Security &amp; Privacy</h1>

      <BubbleCard id="sec-rls" className="flex items-start gap-3 p-5">
        <Lock size={19} className="text-[#16A34A] mt-0.5" />
        <div>
          <p className="font-semibold text-sm">Row Level Security (RLS)</p>
          <p className="text-xs text-[#737373] mt-1">
            All Supabase database tables and receipt storage buckets enforce strict per-user `auth.uid()` RLS policies so each student can only access their own records.
          </p>
        </div>
      </BubbleCard>

      <BubbleCard id="sec-pw" className="flex items-center justify-between p-5">
        <div>
          <p className="font-semibold text-sm">Password reset</p>
          <p className="text-xs text-[#737373]">Send a reset link to {user?.email}</p>
        </div>
        <Button variant="outline" size="sm" onClick={handleReset}>Send reset email</Button>
      </BubbleCard>
    </div>
  );
}

export function HelpSupportPage() {
  return (
    <div className="max-w-2xl mx-auto flex flex-col gap-5">
      <div className="flex items-center gap-2.5">
        <HelpCircle size={22} />
        <h1 className="text-2xl font-bold">Help &amp; Support</h1>
      </div>

      <BubbleCard id="help-1">
        <h2 className="text-base font-bold">How does Clarity 2.0 calculate my balance?</h2>
        <p className="text-sm text-[#737373] mt-1.5">
          Total Balance = Total Income − Total Expenses. Savings goal contributions and withdrawals are tracked separately so your expenses are never double-counted.
        </p>
      </BubbleCard>

      <BubbleCard id="help-2">
        <h2 className="text-base font-bold">How do I connect Supabase?</h2>
        <p className="text-sm text-[#737373] mt-1.5">
          Run `supabase/migrations/001_initial_schema.sql` and `002_clarity_2_schema.sql` in your Supabase SQL Editor, then add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to your `.env` file.
        </p>
      </BubbleCard>
    </div>
  );
}

export function NotFoundPage() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center gap-3">
      <p className="text-5xl font-bold">404</p>
      <h1 className="text-xl font-bold">Page not found</h1>
      <p className="text-sm text-[#737373]">The page you&apos;re looking for doesn&apos;t exist.</p>
      <Link to="/dashboard"><Button>Go to Dashboard</Button></Link>
    </div>
  );
}
