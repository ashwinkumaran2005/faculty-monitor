import { useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import LoginForm from './components/auth/LoginForm';
import RegisterForm from './components/auth/RegisterForm';
import MainLayout from './components/layout/MainLayout';
import Dashboard from './components/dashboard/Dashboard';
import Contributions from './components/contributions/Contributions';
import ApprovalQueue from './components/approvals/ApprovalQueue';
import FacultyDirectory from './components/faculty/FacultyDirectory';
import Analytics from './components/analytics/Analytics';
import Reports from './components/reports/Reports';
import Categories from './components/categories/Categories';
import Settings from './components/settings/Settings';

function AuthScreen() {
  const [showRegister, setShowRegister] = useState(false);

  if (showRegister) {
    return <RegisterForm onToggle={() => setShowRegister(false)} />;
  }

  return <LoginForm onToggle={() => setShowRegister(true)} />;
}

function AppContent() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!user) {
    return <AuthScreen />;
  }

  return (
    <MainLayout>
      {(view) => {
        switch (view) {
          case 'dashboard':
            return <Dashboard />;
          case 'contributions':
            return <Contributions />;
          case 'approvals':
            return <ApprovalQueue />;
          case 'faculty':
            return <FacultyDirectory />;
          case 'analytics':
            return <Analytics />;
          case 'reports':
            return <Reports />;
          case 'categories':
            return <Categories />;
          case 'settings':
            return <Settings />;
          default:
            return <Dashboard />;
        }
      }}
    </MainLayout>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
