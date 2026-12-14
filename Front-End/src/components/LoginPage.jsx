import { useState } from 'react';
import {
  ShieldCheck,
  GraduationCap,
  BookOpen,
  Lock,
  User,
  Hash,
  Eye,
  EyeOff,
  AlertOctagon,
  ArrowRight,
  Loader2,
} from 'lucide-react';
import { usePortal } from '../context/PortalContext';

const ROLES = [
  { id: 'admin', label: 'Admin', icon: ShieldCheck },
  { id: 'teacher', label: 'Teacher', icon: BookOpen },
  { id: 'student', label: 'Student', icon: GraduationCap },
];

export default function LoginPage() {
  const { login } = usePortal();
  const [role, setRole] = useState('admin');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const activeIndex = ROLES.findIndex((r) => r.id === role);

  const handleRoleChange = (nextRole) => {
    setRole(nextRole);
    setIdentifier('');
    setPassword('');
    setHasError(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setHasError(false);
    try {
      const result = await login(role, identifier, password);
      if (!result.success) {
        setHasError(true);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 bg-grid-mesh text-slate-100 flex flex-col items-center justify-center p-4 relative overflow-hidden">
      <div className="pointer-events-none absolute -top-44 -left-44 h-[28rem] w-[28rem] rounded-full bg-indigo-600/20 blur-3xl animate-float-slow" />
      <div className="pointer-events-none absolute -bottom-44 -right-44 h-[28rem] w-[28rem] rounded-full bg-cyan-500/15 blur-3xl animate-float-slow" />
      <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[22rem] w-[22rem] rounded-full bg-violet-600/10 blur-3xl" />

      <div className="w-full max-w-md relative z-10 animate-fade-slide-up">
        <div className="text-center mb-8">
          <div className="inline-flex items-center px-4 py-1.5 rounded-full bg-white/[0.05] backdrop-blur-md border border-white/10 text-indigo-300 text-xs font-medium mb-4 shadow-lg shadow-black/20">
            <span>Smart Attendance Portal</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight bg-gradient-to-r from-white via-indigo-200 to-cyan-200 bg-clip-text text-transparent">
            Welcome Back
          </h1>
          <p className="text-sm text-slate-400 mt-1.5">
            Select your role and sign in to continue
          </p>
        </div>

        <div className="relative bg-slate-900/60 backdrop-blur-2xl border border-white/10 rounded-3xl shadow-[0_24px_80px_rgba(0,0,0,0.65)] p-6 sm:p-8 overflow-hidden">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-indigo-400/60 to-transparent" />
          <div
            role="tablist"
            aria-label="Select user role"
            className="relative grid grid-cols-3 p-1.5 bg-slate-950/80 border border-white/10 rounded-full mb-7"
          >
            <div
              aria-hidden="true"
              className="absolute top-1.5 bottom-1.5 left-1.5 w-[calc((100%-0.75rem)/3)] rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 shadow-[0_0_20px_rgba(99,102,241,0.45)] transition-transform duration-300 ease-out"
              style={{ transform: `translateX(${activeIndex * 100}%)` }}
            />

            {ROLES.map(({ id, label, icon: Icon }) => {
              const active = role === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleRoleChange(id)}
                  className={`relative z-10 flex items-center justify-center gap-2 py-2.5 px-3 rounded-full text-sm font-semibold transition-colors duration-200 cursor-pointer ${
                    active ? 'text-white' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>

          {hasError && (
            <div
              role="alert"
              className="mb-6 rounded-2xl bg-red-950/60 backdrop-blur-md border border-red-500/40 p-4 text-center animate-fade-in"
            >
              <div className="inline-flex items-center justify-center gap-2 text-red-400 font-extrabold text-lg tracking-wider">
                <AlertOctagon className="w-5 h-5" />
                <span>INVALID!</span>
              </div>
              <p className="text-xs text-red-300 mt-1">
                wrong password try again later
              </p>
            </div>
          )}

          <form key={role} onSubmit={handleSubmit} className="space-y-4 animate-fade-slide-up">
            {role !== 'admin' && (
              <div>
                <label
                  htmlFor="login-identifier"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2"
                >
                  {role === 'teacher' ? 'Username' : 'Register Number'}
                </label>
                <div className="relative">
                  {role === 'teacher' ? (
                    <User className="w-4 h-4 text-slate-500 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                  ) : (
                    <Hash className="w-4 h-4 text-slate-500 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                  )}
                  <input
                    id="login-identifier"
                    type="text"
                    value={identifier}
                    onChange={(e) => {
                      setIdentifier(e.target.value);
                      if (hasError) setHasError(false);
                    }}
                    placeholder={
                      role === 'teacher'
                        ? 'Enter your name'
                        : 'Enter your register number'
                    }
                    autoComplete="username"
                    required
                    disabled={isLoading}
                    className="w-full pl-11 pr-4 py-3.5 bg-slate-950/70 border border-white/10 rounded-2xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-400/70 focus:ring-2 focus:ring-indigo-500/25 transition-all disabled:opacity-60"
                  />
                </div>
              </div>
            )}

            <div>
              <label
                htmlFor="login-password"
                className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (hasError) setHasError(false);
                  }}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                  disabled={isLoading}
                  className="w-full pl-11 pr-12 py-3.5 bg-slate-950/70 border border-white/10 rounded-2xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-400/70 focus:ring-2 focus:ring-indigo-500/25 transition-all disabled:opacity-60"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 p-1.5 rounded-xl transition cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-2 flex items-center justify-center gap-2 py-3.5 px-5 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-semibold text-sm shadow-lg shadow-indigo-600/30 hover:shadow-[0_0_25px_rgba(99,102,241,0.45)] hover:scale-[1.01] active:scale-[0.99] transition-all duration-200 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:scale-100"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Signing in...</span>
                </>
              ) : (
                <>
                  <span>Sign In as {ROLES.find((r) => r.id === role)?.label}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        </div>

        <p className="text-center text-xs text-slate-500 mt-6">
          Smart Attendance Portal &bull; Department of Computer Science
        </p>
      </div>
    </div>
  );
}
