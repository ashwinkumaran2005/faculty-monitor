import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { TrendingUp, Users, Award, Calendar, BarChart3 } from 'lucide-react';

interface AnalyticsData {
  totalFaculty: number;
  totalContributions: number;
  totalScore: number;
  avgScorePerFaculty: number;
  byCategory: { name: string; count: number; score: number }[];
  byDepartment: { name: string; count: number; score: number }[];
  recentTrend: { month: string; count: number }[];
}

export default function Analytics() {
  const [data, setData] = useState<AnalyticsData>({
    totalFaculty: 0,
    totalContributions: 0,
    totalScore: 0,
    avgScorePerFaculty: 0,
    byCategory: [],
    byDepartment: [],
    recentTrend: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    try {
      const { data: faculty } = await supabase
        .from('profiles')
        .select('id')
        .eq('role', 'faculty');

      const { data: contributions } = await supabase
        .from('contributions')
        .select(`
          *,
          category:contribution_categories(name),
          faculty:profiles(department:departments(name))
        `)
        .eq('status', 'approved');

      const totalScore = contributions?.reduce((sum, c) => sum + (c.score || 0), 0) || 0;

      const byCategory = contributions?.reduce((acc: any[], curr: any) => {
        const categoryName = curr.category?.name || 'Unknown';
        const existing = acc.find((item) => item.name === categoryName);
        if (existing) {
          existing.count += 1;
          existing.score += curr.score || 0;
        } else {
          acc.push({ name: categoryName, count: 1, score: curr.score || 0 });
        }
        return acc;
      }, []) || [];

      const byDepartment = contributions?.reduce((acc: any[], curr: any) => {
        const deptName = curr.faculty?.department?.name || 'Unknown';
        const existing = acc.find((item) => item.name === deptName);
        if (existing) {
          existing.count += 1;
          existing.score += curr.score || 0;
        } else {
          acc.push({ name: deptName, count: 1, score: curr.score || 0 });
        }
        return acc;
      }, []) || [];

      const last6Months = Array.from({ length: 6 }, (_, i) => {
        const date = new Date();
        date.setMonth(date.getMonth() - i);
        return date;
      }).reverse();

      const recentTrend = last6Months.map((date) => {
        const monthStart = new Date(date.getFullYear(), date.getMonth(), 1);
        const monthEnd = new Date(date.getFullYear(), date.getMonth() + 1, 0);
        const count = contributions?.filter((c) => {
          const cDate = new Date(c.contribution_date);
          return cDate >= monthStart && cDate <= monthEnd;
        }).length || 0;

        return {
          month: date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' }),
          count,
        };
      });

      setData({
        totalFaculty: faculty?.length || 0,
        totalContributions: contributions?.length || 0,
        totalScore,
        avgScorePerFaculty: (faculty?.length || 0) > 0 ? totalScore / faculty.length : 0,
        byCategory: byCategory.sort((a, b) => b.score - a.score),
        byDepartment: byDepartment.sort((a, b) => b.score - a.score),
        recentTrend,
      });
    } catch (error) {
      console.error('Error loading analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-4xl font-bold text-white mb-1">Analytics & Insights</h2>
        <p className="text-blue-200 font-light">Institutional performance overview</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white bg-opacity-10 backdrop-blur-xl rounded-2xl p-6 border border-white border-opacity-20 hover:border-opacity-40 smooth-transition group">
          <div className="flex items-start justify-between mb-4">
            <div className="p-3 bg-blue-500 bg-opacity-20 rounded-xl group-hover:scale-110 smooth-transition">
              <Users className="w-6 h-6 text-blue-300" />
            </div>
          </div>
          <p className="text-blue-200 text-sm font-medium mb-2">Total Faculty</p>
          <p className="text-3xl font-bold text-white">{data.totalFaculty}</p>
        </div>

        <div className="bg-white bg-opacity-10 backdrop-blur-xl rounded-2xl p-6 border border-white border-opacity-20 hover:border-opacity-40 smooth-transition group">
          <div className="flex items-start justify-between mb-4">
            <div className="p-3 bg-green-500 bg-opacity-20 rounded-xl group-hover:scale-110 smooth-transition">
              <TrendingUp className="w-6 h-6 text-green-300" />
            </div>
          </div>
          <p className="text-blue-200 text-sm font-medium mb-2">Contributions</p>
          <p className="text-3xl font-bold text-white">{data.totalContributions}</p>
        </div>

        <div className="bg-white bg-opacity-10 backdrop-blur-xl rounded-2xl p-6 border border-white border-opacity-20 hover:border-opacity-40 smooth-transition group">
          <div className="flex items-start justify-between mb-4">
            <div className="p-3 bg-orange-500 bg-opacity-20 rounded-xl group-hover:scale-110 smooth-transition">
              <Award className="w-6 h-6 text-orange-300" />
            </div>
          </div>
          <p className="text-blue-200 text-sm font-medium mb-2">Total Score</p>
          <p className="text-3xl font-bold text-white">{data.totalScore.toFixed(1)}</p>
        </div>

        <div className="bg-white bg-opacity-10 backdrop-blur-xl rounded-2xl p-6 border border-white border-opacity-20 hover:border-opacity-40 smooth-transition group">
          <div className="flex items-start justify-between mb-4">
            <div className="p-3 bg-amber-500 bg-opacity-20 rounded-xl group-hover:scale-110 smooth-transition">
              <Calendar className="w-6 h-6 text-amber-300" />
            </div>
          </div>
          <p className="text-blue-200 text-sm font-medium mb-2">Avg per Faculty</p>
          <p className="text-3xl font-bold text-white">{data.avgScorePerFaculty.toFixed(1)}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white bg-opacity-10 backdrop-blur-xl rounded-2xl p-8 border border-white border-opacity-20">
          <h3 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-blue-400" />
            Contributions by Category
          </h3>
          <div className="space-y-5">
            {data.byCategory.map((cat) => (
              <div key={cat.name}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-blue-100">{cat.name}</span>
                  <span className="text-sm text-blue-300">
                    {cat.count} ({cat.score.toFixed(1)} pts)
                  </span>
                </div>
                <div className="w-full bg-white bg-opacity-10 rounded-full h-2.5">
                  <div
                    className="bg-gradient-to-r from-blue-500 to-blue-400 h-2.5 rounded-full smooth-transition"
                    style={{
                      width: `${Math.min((cat.count / data.totalContributions) * 100, 100)}%`,
                    }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white bg-opacity-10 backdrop-blur-xl rounded-2xl p-8 border border-white border-opacity-20">
          <h3 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-green-400" />
            Performance by Department
          </h3>
          <div className="space-y-5">
            {data.byDepartment.map((dept) => (
              <div key={dept.name}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-blue-100">{dept.name}</span>
                  <span className="text-sm text-blue-300">
                    {dept.count} ({dept.score.toFixed(1)} pts)
                  </span>
                </div>
                <div className="w-full bg-white bg-opacity-10 rounded-full h-2.5">
                  <div
                    className="bg-gradient-to-r from-green-500 to-green-400 h-2.5 rounded-full smooth-transition"
                    style={{
                      width: `${Math.min((dept.count / data.totalContributions) * 100, 100)}%`,
                    }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white bg-opacity-10 backdrop-blur-xl rounded-2xl p-8 border border-white border-opacity-20">
        <h3 className="text-lg font-semibold text-white mb-8 flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-blue-400" />
          6-Month Trend
        </h3>
        <div className="flex items-end justify-between gap-2 h-56">
          {data.recentTrend.map((item, index) => (
            <div key={index} className="flex-1 flex flex-col items-center gap-3">
              <div
                className="w-full bg-gradient-to-t from-blue-500 to-blue-400 rounded-t-lg smooth-transition hover:from-blue-600 hover:to-blue-500 cursor-pointer"
                style={{ height: `${Math.max((item.count / Math.max(...data.recentTrend.map(t => t.count))) * 100, 5)}%` }}
                title={`${item.count} contributions`}
              ></div>
              <div className="text-center">
                <p className="text-xs font-semibold text-white">{item.count}</p>
                <p className="text-xs text-blue-300">{item.month}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
