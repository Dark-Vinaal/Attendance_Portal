import { useEffect, useState } from 'react';
import {
  GraduationCap,
  LogOut,
  CheckCircle2,
  XCircle,
  Percent,
  AlertTriangle,
  ShieldCheck,
  Loader2,
} from 'lucide-react';
import { usePortal } from '../context/PortalContext';

export default function StudentDashboard() {
  const { currentUser, fetchStudentSummary, logout } = usePortal();

  const [summary, setSummary] = useState({
    totalPresent: 0,
    totalAbsent: 0,
    totalClasses: 0,
    percentage: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    const loadSummary = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const data = await fetchStudentSummary();
        if (active) {
          setSummary(data);
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Failed to load attendance summary.');
        }
      } finally {
        if (active) setIsLoading(false);
      }
    };
    loadSummary();
    return () => {
      active = false;
    };
  }, [fetchStudentSummary]);

  const isLowAttendance = summary.totalClasses > 0 && summary.percentage < 75;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 relative overflow-hidden">
      <div className="pointer-events-none fixed -top-40 -left-40 h-96 w-96 rounded-full bg-cyan-500/15 blur-3xl" />
      <div className="pointer-events-none fixed -bottom-40 -right-40 h-96 w-96 rounded-full bg-indigo-600/15 blur-3xl" />

      <header className="border-b border-white/10 bg-slate-900/60 backdrop-blur-xl sticky top-0 z-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-cyan-500/15 border border-cyan-400/30 text-cyan-400">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="text-lg font-bold text-white leading-tight">
                  {currentUser?.name}
                </h1>
                <span className="px-3 py-0.5 rounded-full text-xs font-mono bg-white/[0.06] text-cyan-300 border border-white/10">
                  {currentUser?.regNo}
                </span>
              </div>
              <p className="text-xs text-slate-400">Student Portal &bull; Read-Only</p>
            </div>
          </div>

          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-slate-200 text-sm font-medium transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6 relative z-10 animate-fade-slide-up">
        <div>
          <h2 className="text-xl font-bold text-white">
            Personal Attendance Summary
          </h2>
          <p className="text-sm text-slate-400 mt-0.5">
            {isLoading
              ? 'Loading your attendance records...'
              : `Overview of your recorded periods (${summary.totalClasses} total recorded)`}
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-center gap-3 p-4 rounded-3xl bg-red-950/60 border border-red-500/40 text-red-300 text-sm font-medium animate-fade-in"
          >
            <AlertTriangle className="w-5 h-5 text-red-400 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {isLoading ? (
          <div className="bg-slate-900/55 backdrop-blur-2xl border border-white/10 rounded-3xl p-12 flex items-center justify-center gap-3 text-sm text-slate-400">
            <Loader2 className="w-5 h-5 animate-spin text-cyan-400" />
            <span>Fetching your attendance summary...</span>
          </div>
        ) : (
          <>
            {isLowAttendance && (
              <div
                role="alert"
                className="flex items-start gap-3 p-4 rounded-3xl bg-amber-950/50 backdrop-blur-xl border border-amber-400/40 text-amber-200 shadow-lg shadow-amber-950/30 animate-fade-in"
              >
                <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-bold text-amber-300">
                    Low Attendance Warning (Below 75%)
                  </p>
                  <p className="text-xs text-amber-200/80 mt-0.5">
                    Your attendance is currently {summary.percentage}%. A minimum of
                    75% is recommended.
                  </p>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              <div className="bg-slate-900/55 backdrop-blur-2xl border border-white/10 rounded-3xl p-6 shadow-xl shadow-black/30 hover:border-emerald-400/30 transition-all">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Days / Periods Present
                  </span>
                  <div className="p-2.5 rounded-2xl bg-emerald-500/15 border border-emerald-400/30 text-emerald-400">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                </div>
                <p className="text-4xl font-extrabold text-white tracking-tight">
                  {summary.totalPresent}
                </p>
                <p className="text-xs text-emerald-400 mt-2 font-medium">
                  Attended sessions
                </p>
              </div>

              <div className="bg-slate-900/55 backdrop-blur-2xl border border-white/10 rounded-3xl p-6 shadow-xl shadow-black/30 hover:border-rose-400/30 transition-all">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Days / Periods Absent
                  </span>
                  <div className="p-2.5 rounded-2xl bg-rose-500/15 border border-rose-400/30 text-rose-400">
                    <XCircle className="w-5 h-5" />
                  </div>
                </div>
                <p className="text-4xl font-extrabold text-white tracking-tight">
                  {summary.totalAbsent}
                </p>
                <p className="text-xs text-rose-400 mt-2 font-medium">
                  Missed sessions
                </p>
              </div>

              <div
                className={`rounded-3xl p-6 shadow-xl shadow-black/30 backdrop-blur-2xl border transition-all ${
                  isLowAttendance
                    ? 'bg-amber-950/35 border-amber-400/40'
                    : 'bg-indigo-950/35 border-indigo-400/40'
                }`}
              >
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                    Attendance Percentage
                  </span>
                  <div
                    className={`p-2.5 rounded-2xl border ${
                      isLowAttendance
                        ? 'bg-amber-500/20 border-amber-400/40 text-amber-300'
                        : 'bg-emerald-500/20 border-emerald-400/40 text-emerald-300'
                    }`}
                  >
                    <Percent className="w-5 h-5" />
                  </div>
                </div>

                <div className="flex items-baseline gap-2">
                  <p
                    className={`text-4xl font-extrabold tracking-tight ${
                      isLowAttendance ? 'text-amber-300' : 'text-emerald-300'
                    }`}
                  >
                    {summary.percentage}%
                  </p>
                </div>

                <div className="mt-4">
                  <div className="w-full h-2.5 rounded-full bg-slate-950/80 border border-white/10 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        isLowAttendance ? 'bg-amber-400' : 'bg-emerald-400'
                      }`}
                      style={{ width: `${Math.min(100, summary.percentage)}%` }}
                    />
                  </div>
                  <div className="flex items-center gap-1.5 mt-2.5 text-xs font-medium">
                    {summary.totalClasses === 0 ? (
                      <span className="text-slate-400">
                        No periods recorded yet
                      </span>
                    ) : isLowAttendance ? (
                      <span className="text-amber-300 inline-flex items-center gap-1">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        Below 75% threshold
                      </span>
                    ) : (
                      <span className="text-emerald-300 inline-flex items-center gap-1">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        Good standing (&ge; 75%)
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
