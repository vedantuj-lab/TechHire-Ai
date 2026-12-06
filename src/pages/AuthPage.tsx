import { useState } from 'react';
import { Camera, CheckCircle2, Eye, EyeOff, KeyRound, ShieldCheck, Trash2 } from 'lucide-react';
import { UserAvatar } from '../components/UserAvatar';
import { UserRole } from '../types/assessment';
import { ALLOWED_ROLES, processAvatarUpload } from '../utils/auth';

interface AuthPageProps {
  onLogin: (input: { identifier: string; password: string; rememberMe: boolean }) => Promise<unknown>;
  onSignUp: (input: {
    fullName: string;
    email: string;
    username: string;
    password: string;
    confirmPassword: string;
    photoDataUrl?: string;
    organization: string;
    role: UserRole;
    rememberMe: boolean;
  }) => Promise<unknown>;
  onResetPassword: (input: {
    identifier: string;
    newPassword: string;
    confirmPassword: string;
  }) => Promise<void>;
  onSuccessNavigate: () => void;
}

type AuthTab = 'login' | 'signup' | 'reset';

export function AuthPage({
  onLogin,
  onSignUp,
  onResetPassword,
  onSuccessNavigate,
}: AuthPageProps) {
  const [tab, setTab] = useState<AuthTab>('login');
  const [error, setError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Login state
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);

  // Sign up state
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [organization, setOrganization] = useState('');
  const [role, setRole] = useState<UserRole>('Developer');
  const [photoDataUrl, setPhotoDataUrl] = useState<string | undefined>(undefined);

  // Reset Password simulation state
  const [resetIdentifier, setResetIdentifier] = useState('');
  const [resetCodeSent, setResetCodeSent] = useState(false);
  const [resetNewPassword, setResetNewPassword] = useState('');
  const [resetConfirmPassword, setResetConfirmPassword] = useState('');

  const switchTab = (next: AuthTab) => {
    setTab(next);
    setError('');
    setStatusMessage('');
  };

  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    try {
      const processed = await processAvatarUpload(file);
      setPhotoDataUrl(processed);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to process profile photo.');
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await onLogin({ identifier: loginIdentifier, password: loginPassword, rememberMe });
      onSuccessNavigate();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign in failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleSignUpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await onSignUp({
        fullName,
        email,
        username,
        password,
        confirmPassword,
        photoDataUrl,
        organization,
        role,
        rememberMe,
      });
      onSuccessNavigate();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!resetCodeSent) {
      if (!resetIdentifier.trim()) {
        setError('Enter your email or username first.');
        return;
      }
      setResetCodeSent(true);
      setStatusMessage(
        'Verification simulated for demo account. Enter your new password below.'
      );
      return;
    }

    setBusy(true);
    try {
      await onResetPassword({
        identifier: resetIdentifier,
        newPassword: resetNewPassword,
        confirmPassword: resetConfirmPassword,
      });
      setStatusMessage('Password updated successfully. You can now sign in.');
      setResetCodeSent(false);
      setResetNewPassword('');
      setResetConfirmPassword('');
      setTab('login');
      setLoginIdentifier(resetIdentifier);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Password reset failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1040px] px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        {/* Left Context Column */}
        <div className="lg:col-span-5">
          <p className="text-xs font-medium text-[#7C3AED] dark:text-[#00E5FF]">
            Candidate Workspace Access
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Save Every Assessment, Badge & Career Milestone
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-[#A3AEC2]">
            Sign in or create a local candidate profile to track XP levels, claim daily login
            streaks, resume paused assessments, and generate verifiable engineering certificates.
          </p>

          <div className="mt-6 space-y-3 border-t border-slate-200 pt-6 text-xs text-slate-600 dark:border-white/10 dark:text-[#A3AEC2]">
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="mt-0.5 h-4 w-4 text-[#22C55E] shrink-0" aria-hidden="true" />
              <span>Salted SHA-256 credential hashing stored locally in your browser.</span>
            </div>
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 text-[#7C3AED] dark:text-[#00E5FF] shrink-0" aria-hidden="true" />
              <span>Automatic Welcome Badge awarded on your first login.</span>
            </div>
            <div className="flex items-start gap-2.5">
              <KeyRound className="mt-0.5 h-4 w-4 text-[#FBBF24] shrink-0" aria-hidden="true" />
              <span>Multi-profile support so teams or students can test separate accounts.</span>
            </div>
          </div>
        </div>

        {/* Right Auth Card */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 lg:col-span-7 dark:border-white/10 dark:bg-[#111827]">
          {/* Mode Tabs */}
          <div className="grid grid-cols-3 gap-1 rounded-lg bg-slate-100 p-1 dark:bg-[#182134]">
            <button
              type="button"
              onClick={() => switchTab('login')}
              className={`rounded-md py-2 text-xs font-semibold transition-colors ${
                tab === 'login'
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-[#111827] dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-[#A3AEC2] dark:hover:text-white'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => switchTab('signup')}
              className={`rounded-md py-2 text-xs font-semibold transition-colors ${
                tab === 'signup'
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-[#111827] dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-[#A3AEC2] dark:hover:text-white'
              }`}
            >
              Create Account
            </button>
            <button
              type="button"
              onClick={() => switchTab('reset')}
              className={`rounded-md py-2 text-xs font-semibold transition-colors ${
                tab === 'reset'
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-[#111827] dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-[#A3AEC2] dark:hover:text-white'
              }`}
            >
              Reset Password
            </button>
          </div>

          {error && (
            <div
              role="alert"
              className="mt-4 rounded-lg border border-[#EF4444]/40 bg-[#EF4444]/10 px-3.5 py-2.5 text-xs font-medium text-[#EF4444]"
            >
              {error}
            </div>
          )}

          {statusMessage && (
            <div
              role="status"
              className="mt-4 rounded-lg border border-[#22C55E]/40 bg-[#22C55E]/10 px-3.5 py-2.5 text-xs font-medium text-[#22C55E]"
            >
              {statusMessage}
            </div>
          )}

          {/* LOGIN FORM */}
          {tab === 'login' && (
            <form onSubmit={handleLoginSubmit} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="login-identifier"
                  className="block text-xs font-medium text-slate-700 dark:text-[#A3AEC2]"
                >
                  Email or Username
                </label>
                <input
                  id="login-identifier"
                  type="text"
                  required
                  value={loginIdentifier}
                  onChange={(e) => setLoginIdentifier(e.target.value)}
                  placeholder="you@example.com or dev_handle"
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#7C3AED] focus:outline-none dark:border-white/15 dark:bg-[#182134] dark:text-white"
                />
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="block text-xs font-medium text-slate-700 dark:text-[#A3AEC2]"
                >
                  Password
                </label>
                <div className="relative mt-1.5">
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-3.5 pr-10 text-sm text-slate-900 focus:border-[#7C3AED] focus:outline-none dark:border-white/15 dark:bg-[#182134] dark:text-white"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-white"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <label className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-[#A3AEC2]">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 accent-[#7C3AED]"
                  />
                  <span>Remember me on this device</span>
                </label>

                <button
                  type="button"
                  onClick={() => switchTab('reset')}
                  className="text-xs font-medium text-[#7C3AED] hover:underline dark:text-[#00E5FF]"
                >
                  Forgot password?
                </button>
              </div>

              <button
                type="submit"
                disabled={busy}
                className="w-full rounded-lg bg-[#7C3AED] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#6D28D9] disabled:opacity-50"
              >
                {busy ? 'Signing In...' : 'Sign In to Dashboard'}
              </button>
            </form>
          )}

          {/* SIGN UP FORM */}
          {tab === 'signup' && (
            <form onSubmit={handleSignUpSubmit} className="mt-6 space-y-4">
              {/* Profile Photo Upload */}
              <div className="flex items-center gap-4 rounded-lg border border-slate-200 bg-slate-50 p-3.5 dark:border-white/10 dark:bg-[#182134]">
                <UserAvatar name={fullName || 'New Candidate'} photoDataUrl={photoDataUrl} size="lg" />
                <div className="flex-1">
                  <p className="text-xs font-semibold text-slate-900 dark:text-white">
                    Profile Photo (Optional)
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-500 dark:text-[#A3AEC2]">
                    JPG, PNG, or WebP up to 2MB. Displayed on your Dashboard & Leaderboard.
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-white/15 dark:bg-[#111827] dark:text-slate-200">
                      <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Upload Photo</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/gif"
                        onChange={handlePhotoChange}
                        className="sr-only"
                      />
                    </label>
                    {photoDataUrl && (
                      <button
                        type="button"
                        onClick={() => setPhotoDataUrl(undefined)}
                        className="inline-flex items-center gap-1 text-xs text-[#EF4444] hover:underline"
                      >
                        <Trash2 className="h-3 w-3" aria-hidden="true" />
                        <span>Remove</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="signup-fullname"
                    className="block text-xs font-medium text-slate-700 dark:text-[#A3AEC2]"
                  >
                    Full Name
                  </label>
                  <input
                    id="signup-fullname"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Jordan Rivera"
                    className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-[#7C3AED] focus:outline-none dark:border-white/15 dark:bg-[#182134] dark:text-white"
                  />
                </div>
                <div>
                  <label
                    htmlFor="signup-username"
                    className="block text-xs font-medium text-slate-700 dark:text-[#A3AEC2]"
                  >
                    Username
                  </label>
                  <input
                    id="signup-username"
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="jordan_dev"
                    className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-[#7C3AED] focus:outline-none dark:border-white/15 dark:bg-[#182134] dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="signup-email"
                  className="block text-xs font-medium text-slate-700 dark:text-[#A3AEC2]"
                >
                  Email Address
                </label>
                <input
                  id="signup-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="jordan@university.edu"
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-[#7C3AED] focus:outline-none dark:border-white/15 dark:bg-[#182134] dark:text-white"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="signup-org"
                    className="block text-xs font-medium text-slate-700 dark:text-[#A3AEC2]"
                  >
                    College / Organization
                  </label>
                  <input
                    id="signup-org"
                    type="text"
                    required
                    value={organization}
                    onChange={(e) => setOrganization(e.target.value)}
                    placeholder="MIT / Acme Tech"
                    className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-[#7C3AED] focus:outline-none dark:border-white/15 dark:bg-[#182134] dark:text-white"
                  />
                </div>
                <div>
                  <label
                    htmlFor="signup-role"
                    className="block text-xs font-medium text-slate-700 dark:text-[#A3AEC2]"
                  >
                    Role
                  </label>
                  <select
                    id="signup-role"
                    value={role}
                    onChange={(e) => setRole(e.target.value as UserRole)}
                    className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-[#7C3AED] focus:outline-none dark:border-white/15 dark:bg-[#182134] dark:text-white"
                  >
                    {ALLOWED_ROLES.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="signup-password"
                    className="block text-xs font-medium text-slate-700 dark:text-[#A3AEC2]"
                  >
                    Password (min 8 characters)
                  </label>
                  <input
                    id="signup-password"
                    type="password"
                    required
                    minLength={8}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-[#7C3AED] focus:outline-none dark:border-white/15 dark:bg-[#182134] dark:text-white"
                  />
                </div>
                <div>
                  <label
                    htmlFor="signup-confirm"
                    className="block text-xs font-medium text-slate-700 dark:text-[#A3AEC2]"
                  >
                    Confirm Password
                  </label>
                  <input
                    id="signup-confirm"
                    type="password"
                    required
                    minLength={8}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-[#7C3AED] focus:outline-none dark:border-white/15 dark:bg-[#182134] dark:text-white"
                  />
                </div>
              </div>

              <label className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-[#A3AEC2]">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 accent-[#7C3AED]"
                />
                <span>Keep me signed in (Remember Me)</span>
              </label>

              <button
                type="submit"
                disabled={busy}
                className="w-full rounded-lg bg-[#7C3AED] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#6D28D9] disabled:opacity-50"
              >
                {busy ? 'Creating Account...' : 'Create Account & Start'}
              </button>
            </form>
          )}

          {/* RESET PASSWORD SIMULATION */}
          {tab === 'reset' && (
            <form onSubmit={handleResetSubmit} className="mt-6 space-y-4">
              <p className="text-xs leading-relaxed text-slate-600 dark:text-[#A3AEC2]">
                UI Simulation: Enter your registered email or username to verify ownership and set a
                new password locally.
              </p>

              <div>
                <label
                  htmlFor="reset-identifier"
                  className="block text-xs font-medium text-slate-700 dark:text-[#A3AEC2]"
                >
                  Registered Email or Username
                </label>
                <input
                  id="reset-identifier"
                  type="text"
                  required
                  value={resetIdentifier}
                  onChange={(e) => setResetIdentifier(e.target.value)}
                  placeholder="you@example.com or dev_handle"
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#7C3AED] focus:outline-none dark:border-white/15 dark:bg-[#182134] dark:text-white"
                />
              </div>

              {resetCodeSent && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="reset-new-pw"
                      className="block text-xs font-medium text-slate-700 dark:text-[#A3AEC2]"
                    >
                      New Password
                    </label>
                    <input
                      id="reset-new-pw"
                      type="password"
                      required
                      minLength={8}
                      value={resetNewPassword}
                      onChange={(e) => setResetNewPassword(e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-[#7C3AED] focus:outline-none dark:border-white/15 dark:bg-[#182134] dark:text-white"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="reset-confirm-pw"
                      className="block text-xs font-medium text-slate-700 dark:text-[#A3AEC2]"
                    >
                      Confirm New Password
                    </label>
                    <input
                      id="reset-confirm-pw"
                      type="password"
                      required
                      minLength={8}
                      value={resetConfirmPassword}
                      onChange={(e) => setResetConfirmPassword(e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-[#7C3AED] focus:outline-none dark:border-white/15 dark:bg-[#182134] dark:text-white"
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={busy}
                className="w-full rounded-lg bg-[#7C3AED] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#6D28D9] disabled:opacity-50"
              >
                {resetCodeSent ? 'Update Password' : 'Simulate Verification Link'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
