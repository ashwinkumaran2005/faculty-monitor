import { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import {
  TrendingUp,
  FileText,
  CheckCircle,
  Clock,
  Award,
  Calendar,
  ArrowUpRight,
  Zap,
} from 'lucide-react';

interface Stats {
  total: number;
  approved: number;
  pending: number;
  rejected: number;
  totalScore: number;
  thisMonth: number;
}

interface RecentContribution {
  id: string;
  title: string;
  category: string;
  status: string;
  created_at: string;
  score: number;
}

export default function Dashboard() {
  const { profile } = useAuth();
  const [stats, setStats] = useState<Stats>({
    total: 0,
    approved: 0,
    pending: 0,
    rejected: 0,
    totalScore: 0,
    thisMonth: 0,
  });
  const [recentContributions, setRecentContributions] = useState<RecentContribution[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, [profile]);

  const loadDashboardData = async () => {
    if (!profile) return;

    try {
      const query = supabase
        .from('contributions')
        .select('*, contribution_categories(name)');

      if (profile.role === 'faculty') {
        query.eq('faculty_id', profile.id);
      }

      const { data, error } = await query;

      if (error) throw error;

      const contributions = data || [];
      const now = new Date();
      const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

      const statsData: Stats = {
        total: contributions.length,
        approved: contributions.filter((c) => c.status === 'approved').length,
        pending: contributions.filter((c) => c.status === 'submitted').length,
        rejected: contributions.filter((c) => c.status === 'rejected').length,
        totalScore: contributions
          .filter((c) => c.status === 'approved')
          .reduce((sum, c) => sum + (c.score || 0), 0),
        thisMonth: contributions.filter(
          (c) => new Date(c.created_at) >= firstDayOfMonth
        ).length,
      };

      setStats(statsData);

      const recent = contributions
        .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
        .slice(0, 5)
        .map((c) => ({
          id: c.id,
          title: c.title,
          category: c.contribution_categories?.name || 'Unknown',
          status: c.status,
          created_at: c.created_at,
          score: c.score,
        }));

      setRecentContributions(recent);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      icon: <FileText className="w-6 h-6" />,
      label: 'Total Contributions',
      value: stats.total,
      gradient: 'from-blue-500 to-blue-600',
      darkBg: 'bg-blue-500 bg-opacity-20',
    },
    {
      icon: <CheckCircle className="w-6 h-6" />,
      label: 'Approved',
      value: stats.approved,
      gradient: 'from-green-500 to-green-600',
      darkBg: 'bg-green-500 bg-opacity-20',
    },
    {
      icon: <Clock className="w-6 h-6" />,
      label: 'Pending Review',
      value: stats.pending,
      gradient: 'from-amber-500 to-amber-600',
      darkBg: 'bg-amber-500 bg-opacity-20',
    },
    {
      icon: <Award className="w-6 h-6" />,
      label: 'Total Score',
      value: stats.totalScore.toFixed(1),
      gradient: 'from-orange-500 to-orange-600',
      darkBg: 'bg-orange-500 bg-opacity-20',
    },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="animate-fade-in">
        <h2 className="text-4xl font-bold text-white mb-1">
          Welcome back, {profile?.full_name}
        </h2>
        <p className="text-blue-200 font-light">
          Here's an overview of your academic contributions
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((card, index) => (
          <div
            key={index}
            className="bg-white bg-opacity-10 backdrop-blur-xl rounded-2xl p-6 border border-white border-opacity-20 hover:border-opacity-40 smooth-transition group animate-fade-in cursor-pointer"
            style={{ animationDelay: `${index * 50}ms` }}
          >
            <div className="flex items-start justify-between mb-4">
              <div className={`${card.darkBg} p-3 rounded-xl group-hover:scale-110 smooth-transition`}>
                <div className="text-white">{card.icon}</div>
              </div>
              <ArrowUpRight className="w-5 h-5 text-white opacity-40 group-hover:opacity-100 smooth-transition" />
            </div>
            <p className="text-blue-200 text-sm font-medium mb-2">{card.label}</p>
            <p className="text-3xl font-bold text-white">{card.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white bg-opacity-10 backdrop-blur-xl rounded-2xl border border-white border-opacity-20 p-8 animate-fade-in">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xl font-semibold text-white flex items-center gap-2">
              <Zap className="w-5 h-5 text-blue-400" />
              Recent Activity
            </h3>
            <button className="text-sm text-blue-400 hover:text-blue-300 font-semibold smooth-transition">
              View All
            </button>
          </div>

          <div className="space-y-3">
            {recentContributions.length === 0 ? (
              <div className="text-center py-12 text-blue-300">
                <FileText className="w-12 h-12 mx-auto mb-3 text-blue-400 opacity-50" />
                <p className="font-medium">No contributions yet</p>
              </div>
            ) : (
              recentContributions.map((contribution) => (
                <div
                  key={contribution.id}
                  className="flex items-center justify-between p-4 bg-white bg-opacity-5 rounded-xl hover:bg-opacity-10 smooth-transition group border border-white border-opacity-10 hover:border-opacity-30"
                >
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-white group-hover:text-blue-300 smooth-transition truncate">{contribution.title}</h4>
                    <p className="text-sm text-blue-300 mt-1">{contribution.category}</p>
                  </div>
                  <div className="flex items-center gap-4 ml-4">
                    <div className="text-right">
                      <p className="text-sm font-semibold text-white">
                        {contribution.score} pts
                      </p>
                      <p className="text-xs text-blue-300 font-medium">
                        {new Date(contribution.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${
                        contribution.status === 'approved'
                          ? 'bg-green-500 bg-opacity-20 text-green-200 border border-green-500 border-opacity-30'
                          : contribution.status === 'submitted'
                          ? 'bg-amber-500 bg-opacity-20 text-amber-200 border border-amber-500 border-opacity-30'
                          : contribution.status === 'rejected'
                          ? 'bg-red-500 bg-opacity-20 text-red-200 border border-red-500 border-opacity-30'
                          : 'bg-blue-500 bg-opacity-20 text-blue-200 border border-blue-500 border-opacity-30'
                      }`}
                    >
                      {contribution.status}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="bg-white bg-opacity-10 backdrop-blur-xl rounded-2xl border border-white border-opacity-20 p-8 animate-fade-in">
          <h3 className="text-lg font-semibold text-white mb-8 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-blue-400" />
            Quick Stats
          </h3>

          <div className="space-y-6">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-medium text-blue-200">This Month</span>
                <span className="text-sm font-semibold text-white">
                  {stats.thisMonth} contributions
                </span>
              </div>
              <div className="w-full bg-white bg-opacity-10 rounded-full h-2.5 overflow-hidden">
                <div
                  className="bg-gradient-to-r from-blue-500 to-blue-400 h-2.5 rounded-full smooth-transition"
                  style={{ width: `${Math.min((stats.thisMonth / 10) * 100, 100)}%` }}
                ></div>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-medium text-blue-200">Approval Rate</span>
                <span className="text-sm font-semibold text-white">
                  {stats.total > 0
                    ? ((stats.approved / stats.total) * 100).toFixed(0)
                    : 0}%
                </span>
              </div>
              <div className="w-full bg-white bg-opacity-10 rounded-full h-2.5 overflow-hidden">
                <div
                  className="bg-gradient-to-r from-green-500 to-green-400 h-2.5 rounded-full smooth-transition"
                  style={{
                    width: `${stats.total > 0 ? (stats.approved / stats.total) * 100 : 0}%`,
                  }}
                ></div>
              </div>
            </div>

            <div className="pt-6 border-t border-white border-opacity-20">
              <div className="flex items-center gap-3 text-sm">
                <div className="p-2.5 bg-blue-500 bg-opacity-20 rounded-lg">
                  <Calendar className="w-5 h-5 text-blue-300" />
                </div>
                <div>
                  <p className="text-blue-300 font-medium">Academic Year</p>
                  <p className="font-semibold text-white">2024-2025</p>
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-white border-opacity-20">
              <div className="flex items-center gap-3 text-sm">
                <div className="p-2.5 bg-green-500 bg-opacity-20 rounded-lg">
                  <TrendingUp className="w-5 h-5 text-green-300" />
                </div>
                <div>
                  <p className="text-blue-300 font-medium">Performance</p>
                  <p className="font-semibold text-green-300">On Track</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
