import { useAuth } from '../../contexts/AuthContext';
import {
  LayoutDashboard,
  FileText,
  CheckSquare,
  Users,
  BarChart3,
  FileDown,
  Settings,
  BookOpen,
} from 'lucide-react';

interface NavItem {
  icon: React.ReactNode;
  label: string;
  path: string;
  roles: string[];
}

const navItems: NavItem[] = [
  {
    icon: <LayoutDashboard className="w-5 h-5" />,
    label: 'Dashboard',
    path: 'dashboard',
    roles: ['faculty', 'admin', 'principal'],
  },
  {
    icon: <FileText className="w-5 h-5" />,
    label: 'My Contributions',
    path: 'contributions',
    roles: ['faculty'],
  },
  {
    icon: <CheckSquare className="w-5 h-5" />,
    label: 'Approval Queue',
    path: 'approvals',
    roles: ['admin'],
  },
  {
    icon: <Users className="w-5 h-5" />,
    label: 'Faculty Directory',
    path: 'faculty',
    roles: ['admin', 'principal'],
  },
  {
    icon: <BarChart3 className="w-5 h-5" />,
    label: 'Analytics',
    path: 'analytics',
    roles: ['admin', 'principal'],
  },
  {
    icon: <FileDown className="w-5 h-5" />,
    label: 'Reports',
    path: 'reports',
    roles: ['admin', 'principal'],
  },
  {
    icon: <BookOpen className="w-5 h-5" />,
    label: 'Categories',
    path: 'categories',
    roles: ['admin'],
  },
  {
    icon: <Settings className="w-5 h-5" />,
    label: 'Settings',
    path: 'settings',
    roles: ['faculty', 'admin'],
  },
];

interface SidebarProps {
  currentView: string;
  onNavigate: (view: string) => void;
}

export default function Sidebar({ currentView, onNavigate }: SidebarProps) {
  const { profile } = useAuth();

  const visibleItems = navItems.filter((item) =>
    item.roles.includes(profile?.role || '')
  );

  return (
    <aside className="w-64 bg-white bg-opacity-10 backdrop-blur-xl border-r border-white border-opacity-10 flex-shrink-0">
      <nav className="p-4 space-y-2">
        {visibleItems.map((item) => (
          <button
            key={item.path}
            onClick={() => onNavigate(item.path)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg font-medium smooth-transition relative group ${
              currentView === item.path
                ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg shadow-blue-500/20'
                : 'text-blue-200 hover:bg-white hover:bg-opacity-10 hover:text-white'
            }`}
          >
            {currentView === item.path && (
              <div className="absolute left-0 top-0 bottom-0 w-1 bg-white rounded-r opacity-0 group-hover:opacity-100 smooth-transition"></div>
            )}
            <span>{item.icon}</span>
            <span>{item.label}</span>
          </button>
        ))}
      </nav>
    </aside>
  );
}
