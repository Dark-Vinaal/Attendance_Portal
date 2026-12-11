import { PortalProvider, usePortal } from './context/PortalContext';
import LoginPage from './components/LoginPage';
import AdminDashboard from './components/AdminDashboard';
import TeacherDashboard from './components/TeacherDashboard';
import StudentDashboard from './components/StudentDashboard';

function PortalRouter() {
  const { currentUser } = usePortal();

  if (!currentUser) {
    return <LoginPage />;
  }

  switch (currentUser.role) {
    case 'admin':
      return <AdminDashboard />;
    case 'teacher':
      return <TeacherDashboard />;
    case 'student':
      return <StudentDashboard />;
    default:
      return <LoginPage />;
  }
}

export default function App() {
  return (
    <PortalProvider>
      <PortalRouter />
    </PortalProvider>
  );
}
