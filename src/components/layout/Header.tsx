import { useAuth } from '../../contexts/AuthContext';
import { LogOut, User, Bell, Zap } from 'lucide-react';

export default function Header() {
  const { profile, signOut } = useAuth();

  return (
    <header className="bg-white bg-opacity-10 backdrop-blur-xl border-b border-white border-opacity-10 sticky top-0 z-40">
      <div className="px-8 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
              <Zap className="w-6 h-6 text-white" strokeWidth={2.5} />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">
                Faculty Monitor
              </h1>
              <p className="text-xs text-blue-200 mt-0.5 font-medium">
                {profile?.role === 'faculty' && 'Faculty Portal'}
                {profile?.role === 'admin' && 'Admin Dashboard'}
                {profile?.role === 'principal' && 'Principal Dashboard'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <button className="relative p-2.5 text-blue-300 hover:text-blue-200 hover:bg-white hover:bg-opacity-10 rounded-lg smooth-transition group">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-red-500 rounded-full group-hover:scale-110 smooth-transition"></span>
            </button>

            <div className="flex items-center gap-3 pl-6 border-l border-white border-opacity-20">
              <div className="text-right">
                <p className="text-sm font-semibold text-white">{profile?.full_name}</p>
                <p className="text-xs text-blue-300 capitalize font-medium">{profile?.role}</p>
              </div>
              <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center flex-shrink-0 shadow-lg">
                <User className="w-5 h-5 text-white" />
              </div>
              <button
                onClick={() => signOut()}
                className="p-2 text-blue-300 hover:text-blue-200 hover:bg-white hover:bg-opacity-10 rounded-lg smooth-transition"
                title="Sign Out"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
