import { createContext, useCallback, useContext, useState } from 'react';

const PortalContext = createContext(null);

const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000';

const TOKEN_KEY = 'sap_token';
const USER_KEY = 'sap_user';

function readStoredAuth() {
  try {
    const token = localStorage.getItem(TOKEN_KEY);
    const rawUser = localStorage.getItem(USER_KEY);
    const user = rawUser ? JSON.parse(rawUser) : null;
    if (token && user) {
      return { token, user };
    }
  } catch {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  }
  return { token: null, user: null };
}

export function PortalProvider({ children }) {
  const initialAuth = readStoredAuth();
  const [token, setToken] = useState(initialAuth.token);
  const [currentUser, setCurrentUser] = useState(initialAuth.user);
  const [teachers, setTeachers] = useState([]);
  const [students, setStudents] = useState([]);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setToken(null);
    setCurrentUser(null);
    setTeachers([]);
    setStudents([]);
  }, []);

  const apiFetch = useCallback(
    async (endpoint, options = {}) => {
      const headers = {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      };

      const activeToken = token || localStorage.getItem(TOKEN_KEY);
      if (activeToken) {
        headers.Authorization = `Bearer ${activeToken}`;
      }

      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers,
      });

      if (response.status === 401 && endpoint !== '/api/auth/login') {
        logout();
        throw new Error('Session expired. Please log in again.');
      }

      return response;
    },
    [token, logout]
  );

  const login = async (role, identifier, password) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role, identifier, password }),
      });

      if (!response.ok) {
        return { success: false };
      }

      const data = await response.json();
      localStorage.setItem(TOKEN_KEY, data.token);
      localStorage.setItem(USER_KEY, JSON.stringify(data.user));
      setToken(data.token);
      setCurrentUser(data.user);
      return { success: true };
    } catch {
      return { success: false };
    }
  };

  const fetchAdminUsers = useCallback(async () => {
    const response = await apiFetch('/api/admin/users');
    if (!response.ok) {
      throw new Error('Failed to load users.');
    }
    const data = await response.json();
    setTeachers(data.teachers || []);
    setStudents(data.students || []);
    return data;
  }, [apiFetch]);

  const addTeacher = async ({
    name,
    password,
    defaultSubject,
    defaultSemester,
  }) => {
    try {
      const response = await apiFetch('/api/admin/teachers', {
        method: 'POST',
        body: JSON.stringify({
          name,
          password,
          defaultSubject,
          defaultSemester,
        }),
      });
      const data = await response.json();

      if (!response.ok) {
        return {
          success: false,
          message: data.message || 'Failed to add teacher.',
        };
      }

      setTeachers((prev) => [...prev, data.teacher]);
      return {
        success: true,
        message: data.message || `Teacher "${data.teacher.name}" added successfully.`,
      };
    } catch (err) {
      return {
        success: false,
        message: err.message || 'Network error while adding teacher.',
      };
    }
  };

  const addStudent = async ({ name, regNo, password }) => {
    try {
      const response = await apiFetch('/api/admin/students', {
        method: 'POST',
        body: JSON.stringify({ name, regNo, password }),
      });
      const data = await response.json();

      if (!response.ok) {
        return {
          success: false,
          message: data.message || 'Failed to add student.',
        };
      }

      setStudents((prev) => [...prev, data.student]);
      return {
        success: true,
        message:
          data.message ||
          `Student "${data.student.name}" (${data.student.regNo}) added successfully.`,
      };
    } catch (err) {
      return {
        success: false,
        message: err.message || 'Network error while adding student.',
      };
    }
  };

  const deleteTeacher = async (teacherId) => {
    try {
      const response = await apiFetch(`/api/admin/teachers/${teacherId}`, {
        method: 'DELETE',
      });
      const data = await response.json();

      if (!response.ok) {
        return {
          success: false,
          message: data.message || 'Failed to delete teacher.',
        };
      }

      setTeachers((prev) => prev.filter((t) => t.id !== teacherId));
      return {
        success: true,
        message: data.message || 'Teacher deleted successfully.',
      };
    } catch (err) {
      return {
        success: false,
        message: err.message || 'Network error while deleting teacher.',
      };
    }
  };

  const deleteStudent = async (studentId) => {
    try {
      const response = await apiFetch(`/api/admin/students/${studentId}`, {
        method: 'DELETE',
      });
      const data = await response.json();

      if (!response.ok) {
        return {
          success: false,
          message: data.message || 'Failed to delete student.',
        };
      }

      setStudents((prev) => prev.filter((s) => s.id !== studentId));
      return {
        success: true,
        message: data.message || 'Student deleted successfully.',
      };
    } catch (err) {
      return {
        success: false,
        message: err.message || 'Network error while deleting student.',
      };
    }
  };

  const fetchTeacherStudents = useCallback(async () => {
    const response = await apiFetch('/api/teacher/students');
    if (!response.ok) {
      throw new Error('Failed to load student list.');
    }
    const data = await response.json();
    setStudents(data.students || []);
    return data.students || [];
  }, [apiFetch]);

  const fetchTeacherAttendance = useCallback(
    async (date, period) => {
      const params = new URLSearchParams({ date, period });
      const response = await apiFetch(`/api/teacher/attendance?${params.toString()}`);
      if (!response.ok) {
        throw new Error('Failed to load attendance record.');
      }
      return response.json();
    },
    [apiFetch]
  );

  const markAttendance = async ({
    date,
    period,
    semester,
    subject,
    records,
  }) => {
    try {
      const response = await apiFetch('/api/teacher/attendance', {
        method: 'POST',
        body: JSON.stringify({ date, period, semester, subject, records }),
      });

      if (!response.ok) {
        return {
          success: false,
          message: 'Error: Failed to save attendance. Network or database error.',
        };
      }

      const data = await response.json();
      return {
        success: true,
        message: data.message || 'Attendance marked successfully!',
      };
    } catch {
      return {
        success: false,
        message: 'Error: Failed to save attendance. Network or database error.',
      };
    }
  };

  const fetchStudentSummary = useCallback(
    async (semester = 'ALL') => {
      const params = new URLSearchParams();
      if (semester && semester !== 'ALL') {
        params.set('semester', semester);
      }
      const query = params.toString();
      const url = query
        ? `/api/student/summary?${query}`
        : '/api/student/summary';
      const response = await apiFetch(url);
      if (!response.ok) {
        throw new Error('Failed to load attendance summary.');
      }
      return response.json();
    },
    [apiFetch]
  );

  return (
    <PortalContext.Provider
      value={{
        teachers,
        students,
        currentUser,
        login,
        logout,
        fetchAdminUsers,
        addTeacher,
        addStudent,
        deleteTeacher,
        deleteStudent,
        fetchTeacherStudents,
        fetchTeacherAttendance,
        markAttendance,
        fetchStudentSummary,
      }}
    >
      {children}
    </PortalContext.Provider>
  );
}

export function usePortal() {
  const ctx = useContext(PortalContext);
  if (!ctx) {
    throw new Error('usePortal must be used within a PortalProvider');
  }
  return ctx;
}
