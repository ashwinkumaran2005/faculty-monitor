import { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import { Plus, CreditCard as Edit, Trash2, Send, FileText, Search } from 'lucide-react';
import type { Contribution, ContributionCategory } from '../../types/database';

interface ContributionWithCategory extends Contribution {
  contribution_categories?: ContributionCategory;
}

interface ContributionListProps {
  onAddNew: () => void;
  onEdit: (contribution: Contribution) => void;
}

export default function ContributionList({ onAddNew, onEdit }: ContributionListProps) {
  const { profile } = useAuth();
  const [contributions, setContributions] = useState<ContributionWithCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  useEffect(() => {
    loadContributions();
  }, [profile]);

  const loadContributions = async () => {
    if (!profile) return;

    try {
      const { data, error } = await supabase
        .from('contributions')
        .select('*, contribution_categories(*)')
        .eq('faculty_id', profile.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setContributions(data || []);
    } catch (error) {
      console.error('Error loading contributions:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this contribution?')) return;

    try {
      const { error } = await supabase.from('contributions').delete().eq('id', id);

      if (error) throw error;
      setContributions(contributions.filter((c) => c.id !== id));
    } catch (error) {
      console.error('Error deleting contribution:', error);
      alert('Failed to delete contribution');
    }
  };

  const handleSubmit = async (id: string) => {
    if (!confirm('Submit this contribution for review?')) return;

    try {
      const { error } = await supabase
        .from('contributions')
        .update({ status: 'submitted', submitted_at: new Date().toISOString() })
        .eq('id', id);

      if (error) throw error;
      loadContributions();
    } catch (error) {
      console.error('Error submitting contribution:', error);
      alert('Failed to submit contribution');
    }
  };

  const filteredContributions = contributions.filter((c) => {
    const matchesSearch =
      c.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.contribution_categories?.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterStatus === 'all' || c.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-4xl font-bold text-white mb-1">My Contributions</h2>
          <p className="text-blue-200 font-light">Manage your academic contributions</p>
        </div>
        <button
          onClick={onAddNew}
          className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-500 text-white rounded-lg hover:from-blue-700 hover:to-blue-600 smooth-transition font-medium"
        >
          <Plus className="w-5 h-5" />
          Add Contribution
        </button>
      </div>

      <div className="bg-white bg-opacity-10 backdrop-blur-xl rounded-2xl p-4 border border-white border-opacity-20">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-blue-300" />
            <input
              type="text"
              placeholder="Search contributions..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-white bg-opacity-10 border border-white border-opacity-20 rounded-lg text-white placeholder-blue-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent smooth-transition"
            />
          </div>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-4 py-2 bg-white bg-opacity-10 border border-white border-opacity-20 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent smooth-transition"
          >
            <option value="all" className="bg-neutral-900">All Status</option>
            <option value="draft" className="bg-neutral-900">Draft</option>
            <option value="submitted" className="bg-neutral-900">Submitted</option>
            <option value="approved" className="bg-neutral-900">Approved</option>
            <option value="rejected" className="bg-neutral-900">Rejected</option>
          </select>
        </div>
      </div>

      <div className="bg-white bg-opacity-10 backdrop-blur-xl rounded-2xl border border-white border-opacity-20 overflow-hidden">
        {filteredContributions.length === 0 ? (
          <div className="text-center py-12">
            <FileText className="w-16 h-16 mx-auto text-blue-400 opacity-50 mb-4" />
            <h3 className="text-lg font-medium text-white mb-2">No contributions found</h3>
            <p className="text-blue-300 mb-6">Start adding your academic contributions</p>
            <button
              onClick={onAddNew}
              className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-500 text-white rounded-lg hover:from-blue-700 hover:to-blue-600 smooth-transition"
            >
              <Plus className="w-5 h-5" />
              Add Your First Contribution
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-white bg-opacity-10 border-b border-white border-opacity-20">
                <tr>
                  <th className="text-left px-6 py-4 text-sm font-semibold text-white">
                    Title
                  </th>
                  <th className="text-left px-6 py-4 text-sm font-semibold text-white">
                    Category
                  </th>
                  <th className="text-left px-6 py-4 text-sm font-semibold text-white">
                    Date
                  </th>
                  <th className="text-left px-6 py-4 text-sm font-semibold text-white">
                    Score
                  </th>
                  <th className="text-left px-6 py-4 text-sm font-semibold text-white">
                    Status
                  </th>
                  <th className="text-right px-6 py-4 text-sm font-semibold text-white">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white divide-opacity-10">
                {filteredContributions.map((contribution) => (
                  <tr key={contribution.id} className="hover:bg-white hover:bg-opacity-5 smooth-transition">
                    <td className="px-6 py-4">
                      <div className="font-medium text-white">{contribution.title}</div>
                      {contribution.description && (
                        <div className="text-sm text-blue-300 mt-1 line-clamp-1">
                          {contribution.description}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm text-blue-200">
                      {contribution.contribution_categories?.name}
                    </td>
                    <td className="px-6 py-4 text-sm text-blue-300">
                      {new Date(contribution.contribution_date).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4">
                      <span className="font-semibold text-white">{contribution.score}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex px-3 py-1 rounded-full text-xs font-medium ${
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
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        {contribution.status === 'draft' && (
                          <>
                            <button
                              onClick={() => onEdit(contribution)}
                              className="p-2 text-blue-400 hover:bg-blue-500 hover:bg-opacity-20 rounded-lg smooth-transition"
                              title="Edit"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleSubmit(contribution.id)}
                              className="p-2 text-green-400 hover:bg-green-500 hover:bg-opacity-20 rounded-lg smooth-transition"
                              title="Submit for Review"
                            >
                              <Send className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDelete(contribution.id)}
                              className="p-2 text-red-400 hover:bg-red-500 hover:bg-opacity-20 rounded-lg smooth-transition"
                              title="Delete"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
