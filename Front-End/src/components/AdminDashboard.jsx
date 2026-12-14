import { useEffect, useState } from 'react';
import {
  ShieldCheck,
  LogOut,
  UserPlus,
  BookOpen,
  GraduationCap,
  CheckCircle2,
  AlertCircle,
  Users,
  Hash,
  Lock,
  User,
  Loader2,
  Trash2,
} from 'lucide-react';
import { usePortal } from '../context/PortalContext';

export default function AdminDashboard() {
  const {
    teachers,
    students,
    fetchAdminUsers,
    addTeacher,
    addStudent,
    deleteTeacher,
    deleteStudent,
    logout,
  } = usePortal();

  const [activeTab, setActiveTab] = useState('teacher');

  const [teacherName, setTeacherName] = useState('');
  const [teacherPassword, setTeacherPassword] = useState('');
  const [teacherSubject, setTeacherSubject] = useState('');
  const [teacherSemester, setTeacherSemester] = useState('EVEN 2026-2027');

  const [studentName, setStudentName] = useState('');
  const [studentRegNo, setStudentRegNo] = useState('');
  const [studentPassword, setStudentPassword] = useState('');

  const [isLoadingUsers, setIsLoadingUsers] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setIsLoadingUsers(true);
      try {
        await fetchAdminUsers();
      } catch (err) {
        if (active) {
          setFeedback({
            type: 'error',
            text: err.message || 'Failed to load staff and students.',
          });
        }
      } finally {
        if (active) setIsLoadingUsers(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [fetchAdminUsers]);

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setFeedback(null);
  };

  const handleConfirmDelete = async (type, id) => {
    setDeletingId(id);
    setFeedback(null);
    try {
      const res =
        type === 'teacher' ? await deleteTeacher(id) : await deleteStudent(id);
      setFeedback({ type: res.success ? 'success' : 'error', text: res.message });
    } finally {
      setDeletingId(null);
      setConfirmDelete(null);
    }
  };

  const handleTeacherSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setFeedback(null);
    try {
      const res = await addTeacher({
        name: teacherName,
        password: teacherPassword,
        defaultSubject: teacherSubject,
        defaultSemester: teacherSemester,
      });
      setFeedback({ type: res.success ? 'success' : 'error', text: res.message });
      if (res.success) {
        setTeacherName('');
        setTeacherPassword('');
        setTeacherSubject('');
        setTeacherSemester('EVEN 2026-2027');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStudentSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setFeedback(null);
    try {
      const res = await addStudent({
        name: studentName,
        regNo: studentRegNo,
        password: studentPassword,
      });
      setFeedback({ type: res.success ? 'success' : 'error', text: res.message });
      if (res.success) {
        setStudentName('');
        setStudentRegNo('');
        setStudentPassword('');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 bg-grid-mesh text-slate-100 relative overflow-hidden">
      <div className="pointer-events-none fixed -top-40 -left-40 h-96 w-96 rounded-full bg-indigo-600/15 blur-3xl animate-float-slow" />
      <div className="pointer-events-none fixed -bottom-40 -right-40 h-96 w-96 rounded-full bg-cyan-500/10 blur-3xl animate-float-slow" />

      <header className="border-b border-white/10 bg-slate-900/60 backdrop-blur-xl sticky top-0 z-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-indigo-500/15 border border-indigo-400/30 text-indigo-400 shadow-inner">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-white leading-tight">
                Admin Portal
              </h1>
              <p className="text-xs text-slate-400">User Management</p>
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

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8 relative z-10 animate-fade-slide-up">
        <section className="relative bg-slate-900/60 backdrop-blur-2xl border border-white/10 rounded-3xl p-6 sm:p-8 shadow-[0_20px_70px_rgba(0,0,0,0.5)] overflow-hidden">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-indigo-400/60 to-transparent" />
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-2xl bg-indigo-500/15 border border-indigo-400/30 text-indigo-400">
                <UserPlus className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">Add New User</h2>
                <p className="text-sm text-slate-400">
                  Create teacher or student accounts for portal access
                </p>
              </div>
            </div>

            <div
              role="tablist"
              aria-label="User type"
              className="relative inline-grid grid-cols-2 p-1.5 bg-slate-950/80 border border-white/10 rounded-full self-start sm:self-auto"
            >
              <div
                aria-hidden="true"
                className="absolute top-1.5 bottom-1.5 left-1.5 w-[calc((100%-0.75rem)/2)] rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 shadow-[0_0_18px_rgba(99,102,241,0.4)] transition-transform duration-300 ease-out"
                style={{
                  transform: `translateX(${activeTab === 'teacher' ? 0 : 100}%)`,
                }}
              />
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'teacher'}
                onClick={() => handleTabChange('teacher')}
                className={`relative z-10 inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition-colors duration-200 cursor-pointer ${
                  activeTab === 'teacher'
                    ? 'text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <BookOpen className="w-4 h-4" />
                <span>Add Teacher</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'student'}
                onClick={() => handleTabChange('student')}
                className={`relative z-10 inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition-colors duration-200 cursor-pointer ${
                  activeTab === 'student'
                    ? 'text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <GraduationCap className="w-4 h-4" />
                <span>Add Student</span>
              </button>
            </div>
          </div>

          {feedback && (
            <div
              role="status"
              className={`mb-6 flex items-center gap-3 px-4 py-3.5 rounded-2xl border text-sm font-medium animate-fade-in ${
                feedback.type === 'success'
                  ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-300'
                  : 'bg-red-950/60 border-red-500/40 text-red-300'
              }`}
            >
              {feedback.type === 'success' ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
              ) : (
                <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />
              )}
              <span>{feedback.text}</span>
            </div>
          )}

          {activeTab === 'teacher' ? (
            <form
              key="add-teacher-form"
              onSubmit={handleTeacherSubmit}
              className="grid grid-cols-1 sm:grid-cols-2 gap-4 animate-fade-slide-up"
            >
              <div>
                <label
                  htmlFor="teacher-name"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2"
                >
                  Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-500 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="teacher-name"
                    type="text"
                    value={teacherName}
                    onChange={(e) => setTeacherName(e.target.value)}
                    placeholder="Enter your name"
                    required
                    disabled={isSubmitting}
                    className="w-full pl-11 pr-4 py-3 bg-slate-950/70 border border-white/10 rounded-2xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-400/70 focus:ring-2 focus:ring-indigo-500/25 transition-all disabled:opacity-60"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="teacher-password"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-500 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="teacher-password"
                    type="password"
                    value={teacherPassword}
                    onChange={(e) => setTeacherPassword(e.target.value)}
                    placeholder="Enter your password"
                    required
                    disabled={isSubmitting}
                    className="w-full pl-11 pr-4 py-3 bg-slate-950/70 border border-white/10 rounded-2xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-400/70 focus:ring-2 focus:ring-indigo-500/25 transition-all disabled:opacity-60"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="teacher-subject"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2"
                >
                  Default Subject (Optional)
                </label>
                <input
                  id="teacher-subject"
                  type="text"
                  value={teacherSubject}
                  onChange={(e) => setTeacherSubject(e.target.value)}
                  placeholder="Enter default subject"
                  disabled={isSubmitting}
                  className="w-full px-4 py-3 bg-slate-950/70 border border-white/10 rounded-2xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-400/70 focus:ring-2 focus:ring-indigo-500/25 transition-all disabled:opacity-60"
                />
              </div>

              <div>
                <label
                  htmlFor="teacher-semester"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2"
                >
                  Default Semester
                </label>
                <select
                  id="teacher-semester"
                  value={teacherSemester}
                  onChange={(e) => setTeacherSemester(e.target.value)}
                  disabled={isSubmitting}
                  className="w-full px-4 py-3 bg-slate-950/70 border border-white/10 rounded-2xl text-sm text-white focus:outline-none focus:border-indigo-400/70 focus:ring-2 focus:ring-indigo-500/25 transition-all disabled:opacity-60"
                >
                  <option value="EVEN 2026-2027" className="bg-slate-950">
                    EVEN 2026-2027
                  </option>
                  <option value="ODD 2026-2027" className="bg-slate-950">
                    ODD 2026-2027
                  </option>
                </select>
              </div>

              <div className="sm:col-span-2 pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-sm font-semibold shadow-lg shadow-indigo-600/25 hover:shadow-[0_0_24px_rgba(99,102,241,0.4)] hover:scale-[1.01] active:scale-[0.99] transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:scale-100"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Adding Teacher...</span>
                    </>
                  ) : (
                    <>
                      <UserPlus className="w-4 h-4" />
                      <span>Add Teacher</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          ) : (
            <form
              key="add-student-form"
              onSubmit={handleStudentSubmit}
              className="grid grid-cols-1 sm:grid-cols-3 gap-4 animate-fade-slide-up"
            >
              <div>
                <label
                  htmlFor="student-name"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2"
                >
                  Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-500 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="student-name"
                    type="text"
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    placeholder="Enter your name"
                    required
                    disabled={isSubmitting}
                    className="w-full pl-11 pr-4 py-3 bg-slate-950/70 border border-white/10 rounded-2xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-400/70 focus:ring-2 focus:ring-indigo-500/25 transition-all disabled:opacity-60"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="student-regno"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2"
                >
                  Reg No
                </label>
                <div className="relative">
                  <Hash className="w-4 h-4 text-slate-500 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="student-regno"
                    type="text"
                    value={studentRegNo}
                    onChange={(e) => setStudentRegNo(e.target.value)}
                    placeholder="Enter your register number"
                    required
                    disabled={isSubmitting}
                    className="w-full pl-11 pr-4 py-3 bg-slate-950/70 border border-white/10 rounded-2xl text-sm text-white placeholder-slate-500 uppercase focus:outline-none focus:border-indigo-400/70 focus:ring-2 focus:ring-indigo-500/25 transition-all disabled:opacity-60"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="student-password"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-500 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="student-password"
                    type="password"
                    value={studentPassword}
                    onChange={(e) => setStudentPassword(e.target.value)}
                    placeholder="Enter your password"
                    required
                    disabled={isSubmitting}
                    className="w-full pl-11 pr-4 py-3 bg-slate-950/70 border border-white/10 rounded-2xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-400/70 focus:ring-2 focus:ring-indigo-500/25 transition-all disabled:opacity-60"
                  />
                </div>
              </div>

              <div className="sm:col-span-3 pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-sm font-semibold shadow-lg shadow-indigo-600/25 hover:shadow-[0_0_24px_rgba(99,102,241,0.4)] hover:scale-[1.01] active:scale-[0.99] transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:scale-100"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Adding Student...</span>
                    </>
                  ) : (
                    <>
                      <UserPlus className="w-4 h-4" />
                      <span>Add Student</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </section>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <section className="bg-slate-900/55 backdrop-blur-2xl border border-white/10 rounded-3xl p-6 shadow-xl shadow-black/30">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <BookOpen className="w-5 h-5 text-indigo-400" />
                <h3 className="text-base font-bold text-white">Staff Directory</h3>
              </div>
              <span className="px-3 py-0.5 rounded-full text-xs font-semibold bg-white/[0.06] text-slate-300 border border-white/10">
                {teachers.length}
              </span>
            </div>

            {isLoadingUsers ? (
              <div className="py-8 flex items-center justify-center gap-2 text-sm text-slate-400">
                <Loader2 className="w-4 h-4 animate-spin text-indigo-400" />
                <span>Loading staff directory...</span>
              </div>
            ) : teachers.length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-500">
                No staff members found. Add a teacher above to get started.
              </p>
            ) : (
              <ul className="divide-y divide-white/10">
                {teachers.map((teacher, idx) => (
                  <li
                    key={teacher.id}
                    className="py-3.5 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-full bg-indigo-500/15 border border-indigo-400/30 text-indigo-300 flex items-center justify-center text-xs font-bold shrink-0">
                        {idx + 1}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-white truncate">
                          {teacher.name}
                        </p>
                        <p className="text-xs text-slate-400 truncate">
                          {teacher.role || 'Lecturer'}
                        </p>
                        {teacher.defaultSubject && (
                          <span className="inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-cyan-500/10 text-cyan-300 border border-cyan-400/20">
                            {teacher.defaultSubject}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {confirmDelete?.type === 'teacher' &&
                      confirmDelete?.id === teacher.id ? (
                        <div className="inline-flex items-center gap-1.5 animate-fade-in">
                          <span className="text-xs text-rose-300 font-medium mr-0.5">
                            Delete?
                          </span>
                          <button
                            type="button"
                            disabled={deletingId === teacher.id}
                            onClick={() =>
                              handleConfirmDelete('teacher', teacher.id)
                            }
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-600 hover:bg-rose-500 text-white transition cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                          >
                            {deletingId === teacher.id ? (
                              <Loader2 className="w-3 h-3 animate-spin" />
                            ) : (
                              'Yes'
                            )}
                          </button>
                          <button
                            type="button"
                            disabled={deletingId === teacher.id}
                            onClick={() => setConfirmDelete(null)}
                            className="px-2.5 py-1 rounded-full text-xs font-medium bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-slate-300 transition cursor-pointer disabled:opacity-60"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <>
                          <span className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-indigo-500/10 text-indigo-300 border border-indigo-400/20">
                            Staff
                          </span>
                          <button
                            type="button"
                            disabled={deletingId !== null}
                            onClick={() =>
                              setConfirmDelete({ type: 'teacher', id: teacher.id })
                            }
                            aria-label={`Delete ${teacher.name}`}
                            className="p-2 rounded-full bg-white/[0.04] hover:bg-rose-500/20 border border-white/10 hover:border-rose-400/40 text-slate-400 hover:text-rose-300 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="bg-slate-900/55 backdrop-blur-2xl border border-white/10 rounded-3xl p-6 shadow-xl shadow-black/30">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <Users className="w-5 h-5 text-cyan-400" />
                <h3 className="text-base font-bold text-white">Students</h3>
              </div>
              <span className="px-3 py-0.5 rounded-full text-xs font-semibold bg-white/[0.06] text-slate-300 border border-white/10">
                {students.length}
              </span>
            </div>

            {isLoadingUsers ? (
              <div className="py-8 flex items-center justify-center gap-2 text-sm text-slate-400">
                <Loader2 className="w-4 h-4 animate-spin text-cyan-400" />
                <span>Loading students...</span>
              </div>
            ) : students.length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-500">
                No students found. Add a student above to get started.
              </p>
            ) : (
              <ul className="divide-y divide-white/10">
                {students.map((student) => (
                  <li
                    key={student.id}
                    className="py-3.5 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-full bg-cyan-500/15 border border-cyan-400/30 text-cyan-300 flex items-center justify-center text-xs font-bold shrink-0">
                        {student.name.charAt(0).toUpperCase()}
                      </div>
                      <span className="text-sm font-semibold text-white truncate">
                        {student.name}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {confirmDelete?.type === 'student' &&
                      confirmDelete?.id === student.id ? (
                        <div className="inline-flex items-center gap-1.5 animate-fade-in">
                          <span className="text-xs text-rose-300 font-medium mr-0.5">
                            Delete?
                          </span>
                          <button
                            type="button"
                            disabled={deletingId === student.id}
                            onClick={() =>
                              handleConfirmDelete('student', student.id)
                            }
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-600 hover:bg-rose-500 text-white transition cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                          >
                            {deletingId === student.id ? (
                              <Loader2 className="w-3 h-3 animate-spin" />
                            ) : (
                              'Yes'
                            )}
                          </button>
                          <button
                            type="button"
                            disabled={deletingId === student.id}
                            onClick={() => setConfirmDelete(null)}
                            className="px-2.5 py-1 rounded-full text-xs font-medium bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-slate-300 transition cursor-pointer disabled:opacity-60"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <>
                          <span className="px-3 py-1 rounded-full text-xs font-mono bg-slate-950/80 text-cyan-300 border border-white/10">
                            {student.regNo}
                          </span>
                          <button
                            type="button"
                            disabled={deletingId !== null}
                            onClick={() =>
                              setConfirmDelete({ type: 'student', id: student.id })
                            }
                            aria-label={`Delete ${student.name}`}
                            className="p-2 rounded-full bg-white/[0.04] hover:bg-rose-500/20 border border-white/10 hover:border-rose-400/40 text-slate-400 hover:text-rose-300 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
