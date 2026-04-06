import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { FileDown, Filter, Calendar } from 'lucide-react';

interface ReportData {
  faculty_name: string;
  department: string;
  email: string;
  total_contributions: number;
  approved_contributions: number;
  total_score: number;
  latest_contribution: string;
}

export default function Reports() {
  const [reportData, setReportData] = useState<ReportData[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterYear, setFilterYear] = useState(new Date().getFullYear().toString());
  const [filterDepartment, setFilterDepartment] = useState('all');

  useEffect(() => {
    loadReportData();
  }, [filterYear, filterDepartment]);

  const loadReportData = async () => {
    setLoading(true);
    try {
      const { data: faculty } = await supabase
        .from('profiles')
        .select('*, department:departments(name)')
        .eq('role', 'faculty');

      const reportPromises = (faculty || []).map(async (member: any) => {
        let query = supabase
          .from('contributions')
          .select('*')
          .eq('faculty_id', member.id);

        if (filterYear !== 'all') {
          const yearStart = `${filterYear}-01-01`;
          const yearEnd = `${filterYear}-12-31`;
          query = query.gte('contribution_date', yearStart).lte('contribution_date', yearEnd);
        }

        const { data: contributions } = await query;

        const totalContributions = contributions?.length || 0;
        const approvedContributions =
          contributions?.filter((c) => c.status === 'approved').length || 0;
        const totalScore =
          contributions
            ?.filter((c) => c.status === 'approved')
            .reduce((sum, c) => sum + (c.score || 0), 0) || 0;

        const latestContribution = contributions?.length
          ? new Date(
              Math.max(...contributions.map((c) => new Date(c.contribution_date).getTime()))
            ).toLocaleDateString()
          : 'N/A';

        return {
          faculty_name: member.full_name,
          department: member.department?.name || 'N/A',
          email: member.email,
          total_contributions: totalContributions,
          approved_contributions: approvedContributions,
          total_score: totalScore,
          latest_contribution: latestContribution,
        };
      });

      let data = await Promise.all(reportPromises);

      if (filterDepartment !== 'all') {
        data = data.filter((item) => item.department === filterDepartment);
      }

      setReportData(data.sort((a, b) => b.total_score - a.total_score));
    } catch (error) {
      console.error('Error loading report data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleExport = () => {
    const headers = [
      'Faculty Name',
      'Department',
      'Email',
      'Total Contributions',
      'Approved',
      'Total Score',
      'Latest Contribution',
    ];

    const csvContent = [
      headers.join(','),
      ...reportData.map((row) =>
        [
          row.faculty_name,
          row.department,
          row.email,
          row.total_contributions,
          row.approved_contributions,
          row.total_score.toFixed(1),
          row.latest_contribution,
        ].join(',')
      ),
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `faculty-report-${filterYear}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const uniqueDepartments = Array.from(new Set(reportData.map((r) => r.department)));

  const years = Array.from({ length: 5 }, (_, i) => (new Date().getFullYear() - i).toString());

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">NAAC Reports</h2>
          <p className="text-gray-600 mt-1">Generate and export faculty contribution reports</p>
        </div>
        <button
          onClick={handleExport}
          className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-medium"
        >
          <FileDown className="w-5 h-5" />
          Export CSV
        </button>
      </div>

      <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-200">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-gray-400" />
            <select
              value={filterYear}
              onChange={(e) => setFilterYear(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">All Years</option>
              {years.map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <Filter className="w-5 h-5 text-gray-400" />
            <select
              value={filterDepartment}
              onChange={(e) => setFilterDepartment(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">All Departments</option>
              {uniqueDepartments.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-6 py-4 text-sm font-semibold text-gray-900">Rank</th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-gray-900">
                  Faculty Name
                </th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-gray-900">
                  Department
                </th>
                <th className="text-right px-6 py-4 text-sm font-semibold text-gray-900">
                  Total
                </th>
                <th className="text-right px-6 py-4 text-sm font-semibold text-gray-900">
                  Approved
                </th>
                <th className="text-right px-6 py-4 text-sm font-semibold text-gray-900">
                  Score
                </th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-gray-900">
                  Latest Activity
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {reportData.map((row, index) => (
                <tr key={row.email} className="hover:bg-gray-50 transition">
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex items-center justify-center w-8 h-8 rounded-full font-semibold text-sm ${
                        index === 0
                          ? 'bg-yellow-100 text-yellow-700'
                          : index === 1
                          ? 'bg-gray-100 text-gray-700'
                          : index === 2
                          ? 'bg-orange-100 text-orange-700'
                          : 'bg-blue-50 text-blue-700'
                      }`}
                    >
                      {index + 1}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="font-medium text-gray-900">{row.faculty_name}</div>
                    <div className="text-sm text-gray-600">{row.email}</div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">{row.department}</td>
                  <td className="px-6 py-4 text-right font-semibold text-gray-900">
                    {row.total_contributions}
                  </td>
                  <td className="px-6 py-4 text-right font-semibold text-green-600">
                    {row.approved_contributions}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <span className="font-bold text-blue-600 text-lg">
                      {row.total_score.toFixed(1)}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">{row.latest_contribution}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
