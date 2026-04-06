import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { Search, User, Mail, Phone, Award } from 'lucide-react';
import type { Profile } from '../../types/database';

interface FacultyWithStats extends Profile {
  department?: { name: string };
  stats?: {
    total: number;
    approved: number;
    score: number;
  };
}

export default function FacultyDirectory() {
  const [faculty, setFaculty] = useState<FacultyWithStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDepartment, setFilterDepartment] = useState('all');

  useEffect(() => {
    loadFaculty();
  }, []);

  const loadFaculty = async () => {
    try {
      const { data: profiles, error } = await supabase
        .from('profiles')
        .select('*, department:departments(name)')
        .eq('role', 'faculty')
        .order('full_name');

      if (error) throw error;

      const facultyWithStats = await Promise.all(
        (profiles || []).map(async (profile: any) => {
          const { data: contributions } = await supabase
            .from('contributions')
            .select('status, score')
            .eq('faculty_id', profile.id);

          const stats = {
            total: contributions?.length || 0,
            approved: contributions?.filter((c) => c.status === 'approved').length || 0,
            score:
              contributions
                ?.filter((c) => c.status === 'approved')
                .reduce((sum, c) => sum + (c.score || 0), 0) || 0,
          };

          return {
            ...profile,
            department: profile.department,
            stats,
          };
        })
      );

      setFaculty(facultyWithStats);
    } catch (error) {
      console.error('Error loading faculty:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredFaculty = faculty.filter((f) => {
    const matchesSearch =
      f.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      f.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDepartment =
      filterDepartment === 'all' || f.department?.name === filterDepartment;
    return matchesSearch && matchesDepartment;
  });

  const uniqueDepartments = Array.from(
    new Set(faculty.map((f) => f.department?.name).filter(Boolean))
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Faculty Directory</h2>
        <p className="text-gray-600 mt-1">Browse faculty members and their contributions</p>
      </div>

      <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-200">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search faculty..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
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

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredFaculty.map((member) => (
          <div
            key={member.id}
            className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 hover:shadow-md transition"
          >
            <div className="flex items-start gap-4 mb-4">
              <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0">
                <User className="w-8 h-8 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-gray-900 truncate">{member.full_name}</h3>
                <p className="text-sm text-gray-600 truncate">{member.designation || 'Faculty'}</p>
                <p className="text-xs text-blue-600 mt-1">{member.department?.name}</p>
              </div>
            </div>

            <div className="space-y-2 mb-4">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Mail className="w-4 h-4" />
                <span className="truncate">{member.email}</span>
              </div>
              {member.phone && (
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Phone className="w-4 h-4" />
                  <span>{member.phone}</span>
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-gray-200">
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <p className="text-2xl font-bold text-gray-900">{member.stats?.total || 0}</p>
                  <p className="text-xs text-gray-600 mt-1">Total</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-green-600">
                    {member.stats?.approved || 0}
                  </p>
                  <p className="text-xs text-gray-600 mt-1">Approved</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-blue-600">
                    {member.stats?.score.toFixed(0) || 0}
                  </p>
                  <p className="text-xs text-gray-600 mt-1">Score</p>
                </div>
              </div>
            </div>

            {member.qualification && (
              <div className="mt-4 pt-4 border-t border-gray-200">
                <div className="flex items-center gap-2 text-sm text-gray-700">
                  <Award className="w-4 h-4 text-gray-400" />
                  <span>{member.qualification}</span>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
