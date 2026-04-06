import { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Mail, Lock, Zap, ArrowRight, Eye, EyeOff, CheckCircle2 } from 'lucide-react';

export default function LoginForm({ onToggle }: { onToggle: () => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { signIn } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await signIn(email, password);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to sign in');
    } finally {
      setLoading(false);
    }
  };

  const features = [
    { icon: CheckCircle2, label: 'Track Contributions' },
    { icon: CheckCircle2, label: 'Real-time Approvals' },
    { icon: CheckCircle2, label: 'Analytics Dashboard' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-950 via-neutral-900 to-blue-900 flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-blue-600 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse animation-delay-2000"></div>
      </div>

      <div className="relative z-10 w-full max-w-6xl">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="hidden lg:block text-white space-y-8 animate-fade-in">
            <div>
              <div className="inline-flex items-center justify-center w-14 h-14 bg-gradient-to-br from-blue-400 to-blue-600 rounded-2xl mb-6 shadow-2xl">
                <Zap className="w-7 h-7 text-white" strokeWidth={2.5} />
              </div>
              <h1 className="text-5xl font-bold mb-4 leading-tight">
                Faculty Monitor
              </h1>
              <p className="text-xl text-blue-200 font-light">
                Streamline academic contributions and track performance with real-time analytics
              </p>
            </div>

            <div className="space-y-4 pt-8">
              {features.map((feature, index) => (
                <div key={index} className="flex items-center gap-4 text-lg group cursor-pointer">
                  <div className="p-2.5 bg-blue-500 bg-opacity-20 rounded-lg group-hover:bg-opacity-30 smooth-transition">
                    <feature.icon className="w-5 h-5 text-blue-300" />
                  </div>
                  <span className="text-blue-100 group-hover:text-white smooth-transition">{feature.label}</span>
                </div>
              ))}
            </div>

            <div className="pt-12 border-t border-blue-800">
              <p className="text-sm text-blue-300">
                Transform how your institution manages and celebrates faculty achievements
              </p>
            </div>
          </div>

          <div className="animate-fade-in" style={{ animationDelay: '100ms' }}>
            <div className="bg-white bg-opacity-10 backdrop-blur-2xl rounded-3xl border border-white border-opacity-20 p-8 lg:p-10 shadow-2xl">
              <div className="mb-8">
                <h2 className="text-3xl font-bold text-white mb-2">Welcome Back</h2>
                <p className="text-blue-200 font-light">Sign in to your faculty account</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                {error && (
                  <div className="bg-red-500 bg-opacity-20 border border-red-400 text-red-200 px-4 py-3 rounded-xl text-sm font-medium animate-slide-in backdrop-blur-sm">
                    {error}
                  </div>
                )}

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
                      placeholder="you@example.com"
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
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full pl-12 pr-12 py-3 bg-white bg-opacity-10 border border-white border-opacity-20 rounded-xl focus:border-opacity-40 focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50 focus:bg-opacity-20 focus:outline-none smooth-transition text-white placeholder-blue-300"
                      placeholder="Enter your password"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-3.5 text-blue-300 hover:text-blue-200 smooth-transition"
                    >
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white py-3 rounded-xl font-semibold smooth-transition flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl"
                >
                  {loading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Signing in...</span>
                    </>
                  ) : (
                    <>
                      <span>Sign In</span>
                      <ArrowRight className="w-5 h-5" />
                    </>
                  )}
                </button>
              </form>

              <div className="mt-8 pt-8 border-t border-white border-opacity-10">
                <p className="text-blue-200 text-center mb-4 text-sm font-light">
                  Don't have an account?
                </p>
                <button
                  onClick={onToggle}
                  className="w-full border-2 border-blue-400 text-blue-100 hover:bg-blue-500 hover:bg-opacity-10 py-3 rounded-xl font-semibold smooth-transition hover:border-blue-300"
                >
                  Create Account
                </button>
              </div>

              <div className="mt-8 pt-8 border-t border-white border-opacity-10">
                <p className="text-xs text-blue-300 text-center mb-3 font-semibold">
                  
                </p>
                <div className="space-y-2 text-xs text-blue-200 font-light">
                  <p><span className="text-blue-100 font-medium"></span> <span className="text-blue-100 font-medium"></span></p>
                  <p> <span className="text-blue-100 font-medium"></span>  <span className="text-blue-100 font-medium"></span></p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
