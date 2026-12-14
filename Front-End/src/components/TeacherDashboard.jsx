import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  LogOut,
  Calendar,
  Clock,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Send,
  CheckCheck,
  Users,
  Loader2,
  GraduationCap,
} from 'lucide-react';
import { usePortal } from '../context/PortalContext';

const PERIODS = ['1', '2', '3', '4', '5'];
const SEMESTERS = ['ODD 2026-2027', 'EVEN 2026-2027'];
const SUBJECT_GROUPS = [
  {
    label: 'Semester 1 (ODD 2026-2027)',
    subjects: [
      'Modern Operating System',
      'Cryptography',
      'Fullstack Development',
    ],
  },
  {
    label: 'Semester 2 (EVEN 2026-2027)',
    subjects: [
      'Machine Learning',
      'Natural Language Processing',
      'UI UX Designing',
      'Smart Application Development (Android)',
      'Software Engineering',
    ],
  },
];

function getTodayDateString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export default function TeacherDashboard() {
  const {
    currentUser,
    students,
    fetchTeacherStudents,
    fetchTeacherAttendance,
    markAttendance,
    logout,
  } = usePortal();

  const [selectedSemester, setSelectedSemester] = useState(
    () => currentUser?.defaultSemester || 'EVEN 2026-2027'
  );
  const [selectedSubject, setSelectedSubject] = useState(
    () => currentUser?.defaultSubject || 'Machine Learning'
  );
  const [selectedDate, setSelectedDate] = useState(getTodayDateString);
  const [selectedPeriod, setSelectedPeriod] = useState('1');
  const [statusMap, setStatusMap] = useState({});
  const [hasExistingRecord, setHasExistingRecord] = useState(false);

  const [isLoadingStudents, setIsLoadingStudents] = useState(true);
  const [isLoadingAttendance, setIsLoadingAttendance] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    let active = true;
    const loadStudents = async () => {
      setIsLoadingStudents(true);
      try {
        await fetchTeacherStudents();
      } catch (err) {
        if (active) {
          setFeedback({
            type: 'error',
            text: err.message || 'Failed to load student list.',
          });
        }
      } finally {
        if (active) setIsLoadingStudents(false);
      }
    };
    loadStudents();
    return () => {
      active = false;
    };
  }, [fetchTeacherStudents]);

  useEffect(() => {
    if (isLoadingStudents) return;
    let active = true;

    const loadAttendance = async () => {
      setIsLoadingAttendance(true);
      setFeedback(null);
      try {
        const existing = await fetchTeacherAttendance(selectedDate, selectedPeriod);
        if (!active) return;

        const nextMap = {};
        students.forEach((student) => {
          nextMap[student.id] = existing?.records?.[student.id] || 'Present';
        });
        setStatusMap(nextMap);
        if (existing?.semester) {
          setSelectedSemester(existing.semester);
        }
        if (existing?.subject) {
          setSelectedSubject(existing.subject);
        } else if (currentUser?.defaultSubject) {
          setSelectedSubject(currentUser.defaultSubject);
        }
        setHasExistingRecord(Boolean(existing));
      } catch {
        if (!active) return;
        const fallbackMap = {};
        students.forEach((student) => {
          fallbackMap[student.id] = 'Present';
        });
        setStatusMap(fallbackMap);
        setHasExistingRecord(false);
      } finally {
        if (active) setIsLoadingAttendance(false);
      }
    };

    loadAttendance();
    return () => {
      active = false;
    };
  }, [selectedDate, selectedPeriod, students, isLoadingStudents, fetchTeacherAttendance]);

  const counts = useMemo(() => {
    let present = 0;
    let late = 0;
    let absent = 0;
    students.forEach((s) => {
      const st = statusMap[s.id] || 'Present';
      if (st === 'Absent') absent += 1;
      else if (st === 'Late') late += 1;
      else present += 1;
    });
    return { present, late, absent };
  }, [statusMap, students]);

  const setStudentStatus = (studentId, status) => {
    setStatusMap((prev) => ({ ...prev, [studentId]: status }));
    if (feedback) setFeedback(null);
  };

  const markAll = (status) => {
    const next = {};
    students.forEach((s) => {
      next[s.id] = status;
    });
    setStatusMap(next);
    if (feedback) setFeedback(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (students.length === 0) return;

    setIsSubmitting(true);
    setFeedback(null);
    try {
      const res = await markAttendance({
        date: selectedDate,
        period: selectedPeriod,
        semester: selectedSemester,
        subject: selectedSubject,
        records: statusMap,
      });
      setFeedback({
        type: res.success ? 'success' : 'error',
        text: res.message,
      });
      if (res.success) {
        setHasExistingRecord(true);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 bg-grid-mesh text-slate-100 relative overflow-hidden">
      <div className="pointer-events-none fixed -top-40 -left-40 h-96 w-96 rounded-full bg-indigo-600/15 blur-3xl animate-float-slow" />
      <div className="pointer-events-none fixed -bottom-40 -right-40 h-96 w-96 rounded-full bg-violet-600/15 blur-3xl animate-float-slow" />

      <header className="border-b border-white/10 bg-slate-900/60 backdrop-blur-xl sticky top-0 z-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-indigo-500/15 border border-indigo-400/30 text-indigo-400">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-white leading-tight">
                {currentUser?.name}
              </h1>
              <p className="text-xs text-slate-400">
                {currentUser?.staffRole || 'Teacher Dashboard'}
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

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 relative z-10 animate-fade-slide-up">
        <form
          onSubmit={handleSubmit}
          className="relative bg-slate-900/60 backdrop-blur-2xl border border-white/10 rounded-3xl p-6 sm:p-8 shadow-[0_20px_70px_rgba(0,0,0,0.5)] space-y-6 overflow-hidden"
        >
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-indigo-400/60 to-transparent" />
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-white/10 pb-5">
            <div>
              <h2 className="text-xl font-bold text-white">Mark Attendance</h2>
              <p className="text-sm text-slate-400 mt-0.5">
                Select semester, date, and period, then mark Present, Late, or Absent
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-cyan-500/10 text-cyan-300 border border-cyan-400/25">
                Marked By: {currentUser?.name}
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-violet-500/15 text-violet-200 border border-violet-400/25">
                {selectedSubject}
              </span>
              {isLoadingAttendance ? (
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium bg-white/[0.05] text-slate-300 border border-white/10">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Checking records...
                </span>
              ) : (
                hasExistingRecord && (
                  <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium bg-indigo-500/15 text-indigo-300 border border-indigo-400/30">
                    <CheckCheck className="w-3.5 h-3.5" />
                    Saved record loaded
                  </span>
                )
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            <div>
              <label
                htmlFor="attendance-semester"
                className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2"
              >
                <GraduationCap className="w-3.5 h-3.5 text-indigo-400" />
                <span>Semester</span>
              </label>
              <select
                id="attendance-semester"
                value={selectedSemester}
                onChange={(e) => setSelectedSemester(e.target.value)}
                className="w-full px-4 py-3 bg-slate-950/70 border border-white/10 rounded-2xl text-sm text-white focus:outline-none focus:border-indigo-400/70 focus:ring-2 focus:ring-indigo-500/25 transition-all"
              >
                {SEMESTERS.map((sem) => (
                  <option key={sem} value={sem} className="bg-slate-950 text-white">
                    {sem}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="attendance-subject"
                className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2"
              >
                <BookOpen className="w-3.5 h-3.5 text-cyan-400" />
                <span>Subject</span>
              </label>
              <select
                id="attendance-subject"
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value)}
                className="w-full px-4 py-3 bg-slate-950/70 border border-white/10 rounded-2xl text-sm text-white focus:outline-none focus:border-cyan-400/70 focus:ring-2 focus:ring-cyan-500/25 transition-all"
              >
                {SUBJECT_GROUPS.map((group) => (
                  <optgroup
                    key={group.label}
                    label={group.label}
                    className="bg-slate-950 text-slate-300"
                  >
                    {group.subjects.map((subj) => (
                      <option
                        key={subj}
                        value={subj}
                        className="bg-slate-950 text-white"
                      >
                        {subj}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="attendance-date"
                className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2"
              >
                <Calendar className="w-3.5 h-3.5 text-indigo-400" />
                <span>Date / Month / Year</span>
              </label>
              <input
                id="attendance-date"
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                required
                className="w-full px-4 py-3 bg-slate-950/70 border border-white/10 rounded-2xl text-sm text-white focus:outline-none focus:border-indigo-400/70 focus:ring-2 focus:ring-indigo-500/25 transition-all"
              />
            </div>

            <div>
              <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                <Clock className="w-3.5 h-3.5 text-indigo-400" />
                <span>Period</span>
              </span>
              <div
                role="radiogroup"
                aria-label="Select period"
                className="grid grid-cols-5 gap-2"
              >
                {PERIODS.map((period) => {
                  const active = selectedPeriod === period;
                  return (
                    <button
                      key={period}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setSelectedPeriod(period)}
                      className={`py-3 rounded-2xl text-sm font-bold border transition-all duration-200 cursor-pointer ${
                        active
                          ? 'bg-gradient-to-r from-indigo-600 to-violet-600 border-indigo-400/50 text-white shadow-[0_0_18px_rgba(99,102,241,0.4)] scale-[1.03]'
                          : 'bg-slate-950/70 border-white/10 text-slate-400 hover:text-slate-200 hover:border-white/20 hover:scale-[1.02]'
                      }`}
                    >
                      P{period}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <div className="flex flex-wrap items-center gap-2.5 text-xs font-medium">
              <span className="inline-flex items-center gap-1.5 text-slate-300 mr-1">
                <Users className="w-4 h-4 text-slate-400" />
                Total: {students.length}
              </span>
              <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-300">
                Present: {counts.present}
              </span>
              <span className="px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-300">
                Late: {counts.late}
              </span>
              <span className="px-2.5 py-1 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-300">
                Absent: {counts.absent}
              </span>
            </div>

            {students.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => markAll('Present')}
                  className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 transition-all hover:scale-[1.03] cursor-pointer"
                >
                  All Present
                </button>
                <button
                  type="button"
                  onClick={() => markAll('Late')}
                  className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/30 transition-all hover:scale-[1.03] cursor-pointer"
                >
                  All Late
                </button>
                <button
                  type="button"
                  onClick={() => markAll('Absent')}
                  className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/30 transition-all hover:scale-[1.03] cursor-pointer"
                >
                  All Absent
                </button>
              </div>
            )}
          </div>

          <div className="border border-white/10 rounded-2xl overflow-hidden divide-y divide-white/10 bg-slate-950/50">
            {isLoadingStudents ? (
              <div className="py-12 flex items-center justify-center gap-2 text-sm text-slate-400">
                <Loader2 className="w-5 h-5 animate-spin text-indigo-400" />
                <span>Loading student roster...</span>
              </div>
            ) : students.length === 0 ? (
              <div className="py-12 text-center text-sm text-slate-500">
                No students enrolled yet. Ask Admin to add students first.
              </div>
            ) : (
              students.map((student) => {
                const status = statusMap[student.id] || 'Present';
                const showCascadeBadge =
                  status === 'Late' &&
                  (selectedPeriod === '1' || selectedPeriod === '4');

                return (
                  <div
                    key={student.id}
                    className="px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-white/[0.03] transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold border shrink-0 transition-colors ${
                          status === 'Present'
                            ? 'bg-emerald-500/15 border-emerald-400/30 text-emerald-300'
                            : status === 'Late'
                            ? 'bg-amber-500/15 border-amber-400/30 text-amber-300'
                            : 'bg-rose-500/15 border-rose-400/30 text-rose-300'
                        }`}
                      >
                        {student.name.charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-sm font-semibold text-white truncate">
                            {student.name}
                          </p>
                          {showCascadeBadge && (
                            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-amber-500/15 text-amber-300 border border-amber-400/30">
                              {selectedPeriod === '1'
                                ? 'Auto-marks P2 & P3 Absent (Half Day)'
                                : 'Auto-marks P5 Absent (Half Day)'}
                            </span>
                          )}
                        </div>
                        <p className="text-xs font-mono text-slate-400">
                          {student.regNo}
                        </p>
                      </div>
                    </div>

                    <div className="inline-grid grid-cols-3 gap-1 p-1 bg-slate-900/80 border border-white/10 rounded-full self-end sm:self-auto shrink-0">
                      <button
                        type="button"
                        onClick={() => setStudentStatus(student.id, 'Present')}
                        className={`inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 cursor-pointer ${
                          status === 'Present'
                            ? 'bg-emerald-600 text-white shadow-[0_0_15px_rgba(16,185,129,0.4)] scale-[1.02]'
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Present</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setStudentStatus(student.id, 'Late')}
                        className={`inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 cursor-pointer ${
                          status === 'Late'
                            ? 'bg-amber-500 text-slate-950 shadow-[0_0_15px_rgba(245,158,11,0.45)] scale-[1.02]'
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        <Clock className="w-3.5 h-3.5" />
                        <span>Late</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setStudentStatus(student.id, 'Absent')}
                        className={`inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 cursor-pointer ${
                          status === 'Absent'
                            ? 'bg-rose-600 text-white shadow-[0_0_15px_rgba(244,63,94,0.4)] scale-[1.02]'
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Absent</span>
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {feedback && (
            <div
              role="status"
              className={`flex items-center gap-3 px-4 py-3.5 rounded-2xl border text-sm font-semibold animate-fade-in ${
                feedback.type === 'success'
                  ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-300'
                  : 'bg-red-950/60 border-red-500/40 text-red-300'
              }`}
            >
              {feedback.type === 'success' ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
              ) : (
                <AlertTriangle className="w-5 h-5 text-red-400 shrink-0" />
              )}
              <span>{feedback.text}</span>
            </div>
          )}

          <div className="flex justify-end pt-2 border-t border-white/10">
            <button
              type="submit"
              disabled={isSubmitting || isLoadingStudents || students.length === 0}
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-sm font-semibold shadow-lg shadow-indigo-600/25 hover:shadow-[0_0_25px_rgba(99,102,241,0.45)] hover:scale-[1.01] active:scale-[0.99] transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:scale-100"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Saving Attendance...</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>Submit Attendance</span>
                </>
              )}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
