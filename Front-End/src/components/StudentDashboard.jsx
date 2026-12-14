import { useEffect, useState } from 'react';
import {
  GraduationCap,
  LogOut,
  CheckCircle2,
  XCircle,
  Clock,
  AlertTriangle,
  ShieldCheck,
  Loader2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  Layers,
  LayoutDashboard,
  UserCheck,
} from 'lucide-react';
import { usePortal } from '../context/PortalContext';

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'daily', label: 'Daily Attendance', icon: CalendarDays },
  { id: 'semester', label: 'Semester-Wise View', icon: Layers },
];

const PAGE_SIZE = 10;

function getCondonationStyle(tier) {
  switch (tier) {
    case 'SAFE':
      return {
        card: 'bg-emerald-950/40 border-emerald-400/40 text-emerald-200',
        badge: 'bg-emerald-500/20 border-emerald-400/40 text-emerald-300',
        ring: '#34d399',
        bar: 'bg-emerald-400',
      };
    case 'TIER_1':
      return {
        card: 'bg-amber-950/45 border-amber-400/45 text-amber-200',
        badge: 'bg-amber-500/20 border-amber-400/40 text-amber-300',
        ring: '#fbbf24',
        bar: 'bg-amber-400',
      };
    case 'TIER_2':
      return {
        card: 'bg-orange-950/45 border-orange-400/45 text-orange-200',
        badge: 'bg-orange-500/20 border-orange-400/40 text-orange-300',
        ring: '#fb923c',
        bar: 'bg-orange-400',
      };
    case 'TIER_3':
      return {
        card: 'bg-rose-950/50 border-rose-500/50 text-rose-200',
        badge: 'bg-rose-500/20 border-rose-400/40 text-rose-300',
        ring: '#fb7185',
        bar: 'bg-rose-400',
      };
    default:
      return {
        card: 'bg-red-950/60 border-red-500/60 text-red-200',
        badge: 'bg-red-500/20 border-red-400/40 text-red-300',
        ring: '#f87171',
        bar: 'bg-red-500',
      };
  }
}

function getDayStatusBadge(dayStatus) {
  if (dayStatus === 'Present') {
    return 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30';
  }
  if (dayStatus === 'Half Day' || dayStatus === 'Late (Half Day)') {
    return 'bg-amber-500/15 text-amber-300 border-amber-400/30';
  }
  return 'bg-rose-500/15 text-rose-300 border-rose-400/30';
}

function getPeriodPillStyle(status) {
  if (status === 'Present') {
    return {
      label: 'P',
      cls: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40',
    };
  }
  if (status === 'Late') {
    return {
      label: 'L',
      cls: 'bg-amber-500/20 text-amber-300 border-amber-400/40',
    };
  }
  if (status === 'Absent') {
    return {
      label: 'A',
      cls: 'bg-rose-500/20 text-rose-300 border-rose-400/40',
    };
  }
  return {
    label: '—',
    cls: 'bg-white/[0.04] text-slate-500 border-white/10',
  };
}

function CircularGauge({ percentage, color, size = 132, stroke = 10 }) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, Number(percentage) || 0));
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="relative inline-flex items-center justify-center shrink-0">
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-700 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-extrabold text-white tracking-tight">
          {clamped}%
        </span>
        <span className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
          Effective
        </span>
      </div>
    </div>
  );
}

export default function StudentDashboard() {
  const { currentUser, fetchStudentSummary, logout } = usePortal();

  const [activeTab, setActiveTab] = useState('overview');
  const [selectedSemester, setSelectedSemester] = useState('ALL');
  const [expandedDate, setExpandedDate] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);

  const [summary, setSummary] = useState({
    totalWorkingDays: 0,
    fullPresentDays: 0,
    halfPresentDays: 0,
    fullAbsentDays: 0,
    halfAbsentDays: 0,
    totalLateMarks: 0,
    sameDayDoubleLateDays: 0,
    separateLateDays: 0,
    latePenaltyDays: 0,
    rawPresentDays: 0,
    effectivePresentDays: 0,
    effectiveAbsentDays: 0,
    attendancePercentage: 100,
    condonation: {
      status: 'SAFE / ELIGIBLE',
      tier: 'SAFE',
      feeAmount: 0,
      message: 'Eligible for Semester Examinations — No Condonation Fee',
    },
    dailyBreakdown: [],
    semesterSummary: [],
  });

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    const loadSummary = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const data = await fetchStudentSummary(selectedSemester);
        if (active) {
          setSummary(data);
          setCurrentPage(1);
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
  }, [fetchStudentSummary, selectedSemester]);

  const condonationStyle = getCondonationStyle(summary.condonation?.tier);
  const absentPercent = Number(
    Math.max(0, 100 - (summary.attendancePercentage || 0)).toFixed(1)
  );
  const lateProgress = summary.separateLateDays % 3;
  const latesRemaining = 3 - lateProgress;

  const totalPages = Math.max(
    1,
    Math.ceil((summary.dailyBreakdown?.length || 0) / PAGE_SIZE)
  );
  const paginatedDays = (summary.dailyBreakdown || []).slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  return (
    <div className="min-h-screen bg-slate-950 bg-grid-mesh text-slate-100 relative overflow-hidden">
      <div className="pointer-events-none fixed -top-40 -left-40 h-96 w-96 rounded-full bg-cyan-500/15 blur-3xl animate-float-slow" />
      <div className="pointer-events-none fixed -bottom-40 -right-40 h-96 w-96 rounded-full bg-indigo-600/15 blur-3xl animate-float-slow" />

      <header className="border-b border-white/10 bg-slate-900/60 backdrop-blur-xl sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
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
              <p className="text-xs text-slate-400">
                Ist MSC Computer Science - B &bull; Student Portal
              </p>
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

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6 relative z-10 animate-fade-slide-up">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div
            role="tablist"
            aria-label="Student dashboard sections"
            className="inline-flex flex-wrap gap-1.5 p-1.5 bg-slate-900/70 backdrop-blur-xl border border-white/10 rounded-full self-start"
          >
            {TABS.map(({ id, label, icon: Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(id)}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                    active
                      ? 'bg-gradient-to-r from-indigo-600 to-cyan-600 text-white shadow-[0_0_18px_rgba(99,102,241,0.35)]'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>

          <div
            role="group"
            aria-label="Filter by semester"
            className="inline-flex flex-wrap items-center gap-1 p-1.5 bg-slate-900/70 backdrop-blur-xl border border-white/10 rounded-full self-start md:self-auto"
          >
            {[
              { id: 'ALL', label: 'All Semesters' },
              { id: 'EVEN 2026-2027', label: 'EVEN 2026-2027' },
              { id: 'ODD 2026-2027', label: 'ODD 2026-2027' },
            ].map((semOpt) => {
              const active = selectedSemester === semOpt.id;
              return (
                <button
                  key={semOpt.id}
                  type="button"
                  onClick={() => setSelectedSemester(semOpt.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                    active
                      ? 'bg-gradient-to-r from-cyan-500 to-indigo-600 text-white shadow-[0_0_14px_rgba(34,211,238,0.35)]'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {semOpt.label}
                </button>
              );
            })}
          </div>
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
          <div className="bg-slate-900/55 backdrop-blur-2xl border border-white/10 rounded-3xl p-14 flex items-center justify-center gap-3 text-sm text-slate-400">
            <Loader2 className="w-5 h-5 animate-spin text-cyan-400" />
            <span>Fetching your attendance analytics...</span>
          </div>
        ) : activeTab === 'overview' ? (
          <div className="space-y-6 animate-fade-slide-up">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-7 relative bg-slate-900/60 backdrop-blur-2xl border border-white/10 rounded-3xl p-6 shadow-[0_20px_70px_rgba(0,0,0,0.45)] flex flex-col sm:flex-row items-center gap-6 overflow-hidden">
                <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-400/60 to-transparent" />
                <CircularGauge
                  percentage={summary.attendancePercentage}
                  color={condonationStyle.ring}
                />

                <div className="flex-1 w-full space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                        Effective Attendance
                      </p>
                      <h2 className="text-lg font-bold text-white">
                        {summary.effectivePresentDays} / {summary.totalWorkingDays}{' '}
                        Working Days
                      </h2>
                    </div>
                  </div>

                  <div className="w-full h-3 rounded-full bg-slate-950/80 border border-white/10 overflow-hidden flex">
                    <div
                      className={`h-full ${condonationStyle.bar} transition-all duration-700`}
                      style={{
                        width: `${Math.min(100, summary.attendancePercentage)}%`,
                      }}
                    />
                  </div>

                  <div className="flex items-center justify-between text-xs font-medium">
                    <span className="text-emerald-300">
                      Present: {summary.attendancePercentage}%
                    </span>
                    <span className="text-rose-300">
                      Absent: {absentPercent}%
                    </span>
                  </div>
                </div>
              </div>

              <div
                className={`lg:col-span-5 rounded-3xl p-6 backdrop-blur-2xl border shadow-xl shadow-black/30 flex flex-col justify-between gap-4 ${condonationStyle.card}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold border ${condonationStyle.badge}`}
                    >
                      {summary.condonation?.tier === 'SAFE' ? (
                        <ShieldCheck className="w-3.5 h-3.5" />
                      ) : (
                        <AlertTriangle className="w-3.5 h-3.5" />
                      )}
                      <span>{summary.condonation?.status}</span>
                    </span>
                    <p className="text-base font-bold text-white mt-3">
                      {summary.condonation?.message}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-white/10 text-xs">
                  <span className="text-slate-300">Condonation Fee</span>
                  <span className="text-lg font-extrabold text-white">
                    ₹{summary.condonation?.feeAmount?.toLocaleString('en-IN') || 0}
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="bg-slate-900/55 backdrop-blur-2xl border border-white/10 rounded-3xl p-6 shadow-xl shadow-black/30 hover:border-emerald-400/30 transition-all space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
                    Present
                  </span>
                  <div className="p-2.5 rounded-2xl bg-emerald-500/15 border border-emerald-400/30 text-emerald-400">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                </div>
                <div>
                  <p className="text-4xl font-extrabold text-white tracking-tight">
                    {summary.effectivePresentDays}
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    Effective Present Days
                  </p>
                </div>
                <div className="space-y-2 pt-3 border-t border-white/10 text-xs">
                  <div className="flex justify-between text-slate-300">
                    <span>Full Days</span>
                    <span className="font-semibold text-white">
                      {summary.fullPresentDays}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-300">
                    <span>Half-Day Credits (× 0.5)</span>
                    <span className="font-semibold text-white">
                      {summary.halfPresentDays} ({summary.halfPresentDays * 0.5})
                    </span>
                  </div>
                  <div className="flex justify-between text-amber-300">
                    <span>3-Late Penalty</span>
                    <span className="font-semibold">
                      -{summary.latePenaltyDays} days
                    </span>
                  </div>
                </div>
              </div>

              <div className="bg-slate-900/55 backdrop-blur-2xl border border-white/10 rounded-3xl p-6 shadow-xl shadow-black/30 hover:border-rose-400/30 transition-all space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-rose-300">
                    Absent
                  </span>
                  <div className="p-2.5 rounded-2xl bg-rose-500/15 border border-rose-400/30 text-rose-400">
                    <XCircle className="w-5 h-5" />
                  </div>
                </div>
                <div>
                  <p className="text-4xl font-extrabold text-white tracking-tight">
                    {summary.effectiveAbsentDays}
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    Total Absent Days
                  </p>
                </div>
                <div className="space-y-2 pt-3 border-t border-white/10 text-xs">
                  <div className="flex justify-between text-slate-300">
                    <span>Full Day Absents</span>
                    <span className="font-semibold text-white">
                      {summary.fullAbsentDays}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-300">
                    <span>Half-Day Absents (× 0.5)</span>
                    <span className="font-semibold text-white">
                      {summary.halfAbsentDays} ({summary.halfAbsentDays * 0.5})
                    </span>
                  </div>
                  <div className="flex justify-between text-rose-300">
                    <span>Converted Late Absents</span>
                    <span className="font-semibold">
                      +{summary.latePenaltyDays} days
                    </span>
                  </div>
                </div>
              </div>

              <div className="bg-slate-900/55 backdrop-blur-2xl border border-white/10 rounded-3xl p-6 shadow-xl shadow-black/30 hover:border-amber-400/30 transition-all space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-amber-300">
                    Late Attendance
                  </span>
                  <div className="p-2.5 rounded-2xl bg-amber-500/15 border border-amber-400/30 text-amber-400">
                    <Clock className="w-5 h-5" />
                  </div>
                </div>
                <div>
                  <p className="text-4xl font-extrabold text-white tracking-tight">
                    {summary.totalLateMarks}
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    Total Late Marks
                  </p>
                </div>
                <div className="space-y-2 pt-3 border-t border-white/10 text-xs">
                  <div className="flex justify-between text-slate-300">
                    <span>Same-Day Double Lates</span>
                    <span className="font-semibold text-rose-300">
                      {summary.sameDayDoubleLateDays} (Full Absent)
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-300">
                    <span>Separate-Day Lates</span>
                    <span className="font-semibold text-amber-300">
                      {summary.separateLateDays}
                    </span>
                  </div>
                  <div className="pt-1">
                    <div className="flex justify-between text-[11px] text-sky-300 mb-1">
                      <span>Next 3-Late Penalty</span>
                      <span>
                        {lateProgress} / 3 ({latesRemaining} more = -1.0 day)
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-950/80 border border-white/10 overflow-hidden">
                      <div
                        className="h-full bg-amber-400 transition-all duration-500"
                        style={{ width: `${(lateProgress / 3) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
                <div className="p-3 rounded-2xl bg-slate-950/60 border border-white/10 text-[11px] text-slate-400 leading-relaxed">
                  1 Late = Half Day Absent &bull; 2 Lates in 1 Day = Full Day
                  Absent &bull; 3 Separate-Day Lates = -1.0 Extra Full Day
                </div>
              </div>
            </div>
          </div>
        ) : activeTab === 'daily' ? (
          <div className="bg-slate-900/55 backdrop-blur-2xl border border-white/10 rounded-3xl p-6 shadow-2xl shadow-black/40 space-y-4 animate-fade-slide-up">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-white">
                Daily Attendance Log
              </h2>
              <span className="text-xs text-slate-400">
                {summary.dailyBreakdown?.length || 0} day(s) recorded
              </span>
            </div>

            {paginatedDays.length === 0 ? (
              <p className="py-12 text-center text-sm text-slate-500">
                No attendance records found for this selection.
              </p>
            ) : (
              <div className="divide-y divide-white/10 border border-white/10 rounded-2xl overflow-hidden bg-slate-950/50">
                {paginatedDays.map((day) => {
                  const isExpanded = expandedDate === day.date;
                  const semShort = day.semester?.startsWith('ODD') ? 'ODD' : 'EVEN';
                  const fractionNum = parseFloat(
                    String(day.periodsFraction).split('/')[0] || '0'
                  );
                  const miniPct = Math.min(100, (fractionNum / 5) * 100);

                  return (
                    <div key={day.date} className="transition-colors">
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedDate(isExpanded ? null : day.date)
                        }
                        className="w-full px-4 py-3.5 flex flex-wrap items-center justify-between gap-3 hover:bg-white/[0.03] text-left cursor-pointer"
                      >
                        <div className="flex items-center gap-3 min-w-[170px]">
                          <div>
                            <p className="text-sm font-semibold text-white">
                              {day.date}
                            </p>
                            <p className="text-xs text-slate-400">
                              {day.dayName}
                            </p>
                          </div>
                        </div>

                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-white/[0.06] text-cyan-300 border border-white/10">
                          {semShort}
                        </span>

                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold border ${getDayStatusBadge(
                            day.dayStatus
                          )}`}
                        >
                          {day.dayStatus}
                        </span>

                        <div className="flex items-center gap-3 min-w-[120px]">
                          <div className="w-16 h-2 rounded-full bg-slate-900 border border-white/10 overflow-hidden">
                            <div
                              className="h-full bg-indigo-400"
                              style={{ width: `${miniPct}%` }}
                            />
                          </div>
                          <span className="text-xs font-mono text-slate-300">
                            {day.periodsFraction}
                          </span>
                          <ChevronDown
                            className={`w-4 h-4 text-slate-400 transition-transform ${
                              isExpanded ? 'rotate-180' : ''
                            }`}
                          />
                        </div>
                      </button>

                      {isExpanded && (
                        <div className="px-4 pb-4 pt-3 bg-slate-900/50 border-t border-white/5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 animate-fade-in">
                          {['P1', 'P2', 'P3', 'P4', 'P5'].map((pKey) => {
                            const periodData = day.periods?.[pKey] || {
                              status: 'Not Marked',
                              subject: '—',
                              markedBy: '—',
                              isCascade: false,
                            };
                            const pill = getPeriodPillStyle(periodData.status);
                            return (
                              <div
                                key={pKey}
                                className="p-3 rounded-2xl bg-slate-950/70 border border-white/10 space-y-2"
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-xs font-bold text-slate-300">
                                    Period {pKey.slice(1)}
                                  </span>
                                  <span
                                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${pill.cls}`}
                                  >
                                    {periodData.status}
                                  </span>
                                </div>
                                <p
                                  className="text-xs font-semibold text-white truncate"
                                  title={periodData.subject}
                                >
                                  {periodData.subject}
                                </p>
                                <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                                  <UserCheck className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                                  <span className="truncate">
                                    {periodData.markedBy !== '—'
                                      ? `Marked by ${periodData.markedBy}`
                                      : 'Not marked'}
                                  </span>
                                </div>
                                {periodData.isCascade && (
                                  <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500/15 text-amber-300 border border-amber-400/30">
                                    Auto-Cascade
                                  </span>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {totalPages > 1 && (
              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  disabled={currentPage <= 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-white/[0.06] border border-white/10 text-slate-200 disabled:opacity-40 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Prev</span>
                </button>
                <span className="text-xs text-slate-400">
                  Page {currentPage} of {totalPages}
                </span>
                <button
                  type="button"
                  disabled={currentPage >= totalPages}
                  onClick={() =>
                    setCurrentPage((p) => Math.min(totalPages, p + 1))
                  }
                  className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-white/[0.06] border border-white/10 text-slate-200 disabled:opacity-40 cursor-pointer"
                >
                  <span>Next</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-6 animate-fade-slide-up">
            <div className="bg-slate-900/60 backdrop-blur-2xl border border-white/10 rounded-3xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-white">
                  Semester-Wise Attendance Comparison
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Ist MSC Computer Science - B &bull; Academic Year 2026-2027
                </p>
              </div>
              <span className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-cyan-500/10 text-cyan-300 border border-cyan-400/25 self-start sm:self-auto">
                {summary.semesterSummary?.length || 0} Semester(s) Recorded
              </span>
            </div>

            {summary.semesterSummary?.length === 0 ? (
              <div className="bg-slate-900/55 backdrop-blur-2xl border border-white/10 rounded-3xl p-12 text-center text-sm text-slate-500">
                No semester attendance data recorded yet.
              </div>
            ) : (
              <div
                className={
                  summary.semesterSummary.length === 1
                    ? 'max-w-3xl mx-auto w-full'
                    : 'grid grid-cols-1 md:grid-cols-2 gap-6'
                }
              >
                {summary.semesterSummary.map((sem) => {
                  const style = getCondonationStyle(sem.condonation?.tier);
                  return (
                    <div
                      key={sem.semester}
                      className="relative bg-gradient-to-br from-slate-900/80 via-indigo-950/35 to-slate-900/80 backdrop-blur-2xl border border-white/15 rounded-3xl p-6 sm:p-8 shadow-[0_24px_70px_rgba(0,0,0,0.55)] space-y-6 overflow-hidden hover:border-cyan-400/35 transition-all"
                    >
                      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-400/70 to-transparent" />
                      <div className="pointer-events-none absolute -top-24 -right-24 h-56 w-56 rounded-full bg-indigo-500/15 blur-3xl" />

                      <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                          <span className="text-[11px] font-semibold uppercase tracking-wider text-cyan-300/80">
                            Semester Summary
                          </span>
                          <h3 className="text-2xl font-extrabold bg-gradient-to-r from-white via-cyan-100 to-indigo-200 bg-clip-text text-transparent mt-0.5">
                            {sem.semester}
                          </h3>
                          <span
                            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border mt-2.5 ${style.badge}`}
                          >
                            {sem.condonation?.status}
                          </span>
                        </div>
                        <CircularGauge
                          percentage={sem.attendancePercentage}
                          color={style.ring}
                          size={116}
                          stroke={10}
                        />
                      </div>

                      <div className="w-full h-2.5 rounded-full bg-slate-950/80 border border-white/10 overflow-hidden">
                        <div
                          className={`h-full ${style.bar} transition-all duration-700`}
                          style={{
                            width: `${Math.min(100, sem.attendancePercentage)}%`,
                          }}
                        />
                      </div>

                      <div
                        className={`grid gap-3.5 text-xs ${
                          summary.semesterSummary.length === 1
                            ? 'grid-cols-2 sm:grid-cols-4'
                            : 'grid-cols-2'
                        }`}
                      >
                        <div className="p-4 rounded-2xl bg-indigo-950/35 border border-indigo-400/20">
                          <p className="text-indigo-200/80 font-medium">
                            Working Days
                          </p>
                          <p className="text-2xl font-extrabold text-white mt-1">
                            {sem.totalWorkingDays}
                          </p>
                        </div>
                        <div className="p-4 rounded-2xl bg-emerald-950/35 border border-emerald-400/25">
                          <p className="text-emerald-200/80 font-medium">
                            Effective Present
                          </p>
                          <p className="text-2xl font-extrabold text-emerald-300 mt-1">
                            {sem.effectivePresentDays}
                          </p>
                        </div>
                        <div className="p-4 rounded-2xl bg-rose-950/35 border border-rose-400/25">
                          <p className="text-rose-200/80 font-medium">
                            Absent Days
                          </p>
                          <p className="text-2xl font-extrabold text-rose-300 mt-1">
                            {sem.effectiveAbsentDays}
                          </p>
                        </div>
                        <div className="p-4 rounded-2xl bg-amber-950/35 border border-amber-400/25">
                          <p className="text-amber-200/80 font-medium">
                            Late Marks
                          </p>
                          <p className="text-2xl font-extrabold text-amber-300 mt-1">
                            {sem.totalLateMarks}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-white/10 text-xs">
                        <span className="text-slate-300">
                          Condonation Fee:{' '}
                          <strong className="text-white text-base ml-1">
                            ₹{sem.condonation?.feeAmount?.toLocaleString('en-IN') || 0}
                          </strong>
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedSemester(sem.semester);
                            setActiveTab('daily');
                          }}
                          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white font-semibold shadow-lg shadow-indigo-600/25 transition-all hover:scale-[1.03] cursor-pointer"
                        >
                          <span>View Daily Log</span>
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
