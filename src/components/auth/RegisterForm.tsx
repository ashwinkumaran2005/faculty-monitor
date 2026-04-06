import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import { Zap, User, Mail, Lock, ArrowRight } from 'lucide-react';
import type { Department } from '../../types/database';

export default function RegisterForm({ onToggle }: { onToggle: () => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState('faculty');
  const [departmentId, setDepartmentId] = useState('');
  const [departments, setDepartments] = useState<Department[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { signUp } = useAuth();

  useEffect(() => {
    loadDepartments();
  }, []);

  const loadDepartments = async () => {
    try {
      const { data, error } = await supabase
        .from('departments')
        .select('*')
        .order('name');

      if (error) throw error;
      setDepartments(data || []);
    } catch (err) {
      console.error('Error loading departments:', err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await signUp(email, password, fullName, role, departmentId);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to register');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-950 via-neutral-900 to-blue-900 flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-blue-600 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse animation-delay-2000"></div>
      </div>

      <div className="relative z-10 w-full max-w-md animate-fade-in">
        <div className="bg-white bg-opacity-10 backdrop-blur-2xl rounded-3xl border border-white border-opacity-20 p-8 shadow-2xl">
          <div className="mb-8 text-center">
            <div className="inline-flex items-center justify-center w-14 h-14 bg-gradient-to-br from-blue-400 to-blue-600 rounded-2xl mb-4 shadow-2xl">
              <Zap className="w-7 h-7 text-white" strokeWidth={2.5} />
            </div>
            <h2 className="text-3xl font-bold text-white mb-2">Create Account</h2>
            <p className="text-blue-200 font-light">Join Faculty Monitor</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="bg-red-500 bg-opacity-20 border border-red-400 text-red-200 px-4 py-3 rounded-xl text-sm font-medium animate-slide-in backdrop-blur-sm">
                {error}
              </div>
            )}

            <div className="space-y-2">
              <label htmlFor="fullName" className="block text-sm font-semibold text-blue-100">
                Full Name
              </label>
              <div className="relative group">
                <User className="absolute left-4 top-3.5 w-5 h-5 text-blue-300 pointer-events-none group-focus-within:text-blue-200 smooth-transition" />
                <input
                  id="fullName"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 bg-white bg-opacity-10 border border-white border-opacity-20 rounded-xl focus:border-opacity-40 focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50 focus:bg-opacity-20 focus:outline-none smooth-transition text-white placeholder-blue-300"
                  placeholder="Dr. John Smith"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="email" className="block text-sm font-semibold text-blue-100">
                Email Address
              </label>
              <div className="relative group">
                <Mail className="absolute left-4 top-3.5 w-5 h-5 text-blue-300 pointer-events-none group-focus-within:text-blue-200 smooth-transition" />
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 bg-white bg-opacity-10 border border-white border-opacity-20 rounded-xl focus:border-opacity-40 focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50 focus:bg-opacity-20 focus:outline-none smooth-transition text-white placeholder-blue-300"
                  placeholder="you@college.edu"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="password" className="block text-sm font-semibold text-blue-100">
                Password
              </label>
              <div className="relative group">
                <Lock className="absolute left-4 top-3.5 w-5 h-5 text-blue-300 pointer-events-none group-focus-within:text-blue-200 smooth-transition" />
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 bg-white bg-opacity-10 border border-white border-opacity-20 rounded-xl focus:border-opacity-40 focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50 focus:bg-opacity-20 focus:outline-none smooth-transition text-white placeholder-blue-300"
                  placeholder="Min. 6 characters"
                  required
                  minLength={6}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="role" className="block text-sm font-semibold text-blue-100">
                Role
              </label>
              <select
                id="role"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full px-4 py-3 bg-white bg-opacity-10 border border-white border-opacity-20 rounded-xl focus:border-opacity-40 focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50 focus:bg-opacity-20 focus:outline-none smooth-transition text-white placeholder-blue-300"
                required
              >
                <option value="faculty" className="text-neutral-900">Faculty</option>
                <option value="admin" className="text-neutral-900">Admin/HOD</option>
                <option value="principal" className="text-neutral-900">Principal</option>
              </select>
            </div>

            <div className="space-y-2">
              <label htmlFor="department" className="block text-sm font-semibold text-blue-100">
                Department
              </label>
              <select
                id="department"
                value={departmentId}
                onChange={(e) => setDepartmentId(e.target.value)}
                className="w-full px-4 py-3 bg-white bg-opacity-10 border border-white border-opacity-20 rounded-xl focus:border-opacity-40 focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50 focus:bg-opacity-20 focus:outline-none smooth-transition text-white placeholder-blue-300"
                required
              >
                <option value="" className="text-neutral-900">Select Department</option>
                {departments.map((dept) => (
                  <option key={dept.id} value={dept.id} className="text-neutral-900">
                    {dept.name}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white py-3 rounded-xl font-semibold smooth-transition flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl mt-6"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Creating Account...</span>
                </>
              ) : (
                <>
                  <span>Create Account</span>
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>
          </form>

          <div className="mt-8 pt-8 border-t border-white border-opacity-10">
            <p className="text-blue-200 text-center mb-4 text-sm font-light">
              Already have an account?
            </p>
            <button
              onClick={onToggle}
              className="w-full border-2 border-blue-400 text-blue-100 hover:bg-blue-500 hover:bg-opacity-10 py-3 rounded-xl font-semibold smooth-transition hover:border-blue-300"
            >
              Sign In
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
