import { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import { Check, X, Eye, ExternalLink, FileText, Filter } from 'lucide-react';

interface ContributionWithDetails {
  id: string;
  title: string;
  description: string;
  contribution_date: string;
  venue: string;
  evidence_url: string;
  score: number;
  status: string;
  submitted_at: string;
  faculty: {
    full_name: string;
    email: string;
    department: {
      name: string;
    };
  };
  category: {
    name: string;
    weightage: number;
  };
}

export default function ApprovalQueue() {
  const { profile } = useAuth();
  const [contributions, setContributions] = useState<ContributionWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedContribution, setSelectedContribution] = useState<ContributionWithDetails | null>(null);
  const [remarks, setRemarks] = useState('');
  const [processing, setProcessing] = useState(false);
  const [filterDepartment, setFilterDepartment] = useState('all');

  useEffect(() => {
    loadPendingContributions();
  }, []);

  const loadPendingContributions = async () => {
    try {
      const { data, error } = await supabase
        .from('contributions')
        .select(`
          *,
          faculty:profiles!contributions_faculty_id_fkey(
            full_name,
            email,
            department:departments(name)
          ),
          category:contribution_categories!contributions_category_id_fkey(
            name,
            weightage
          )
        `)
        .eq('status', 'submitted')
        .order('submitted_at', { ascending: true });

      if (error) throw error;

      const formattedData: ContributionWithDetails[] = (data || []).map((item: any) => ({
        id: item.id,
        title: item.title,
        description: item.description,
        contribution_date: item.contribution_date,
        venue: item.venue,
        evidence_url: item.evidence_url,
        score: item.score,
        status: item.status,
        submitted_at: item.submitted_at,
        faculty: {
          full_name: item.faculty.full_name,
          email: item.faculty.email,
          department: {
            name: item.faculty.department?.name || 'N/A',
          },
        },
        category: {
          name: item.category.name,
          weightage: item.category.weightage,
        },
      }));

      setContributions(formattedData);
    } catch (error) {
      console.error('Error loading contributions:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (contributionId: string) => {
    if (!profile) return;
    setProcessing(true);

    try {
      const { error: updateError } = await supabase
        .from('contributions')
        .update({ status: 'approved' })
        .eq('id', contributionId);

      if (updateError) throw updateError;

      const { error: approvalError } = await supabase
        .from('contribution_approvals')
        .insert({
          contribution_id: contributionId,
          reviewer_id: profile.id,
          action: 'approved',
          remarks: remarks || null,
        });

      if (approvalError) throw approvalError;

      setContributions(contributions.filter((c) => c.id !== contributionId));
      setSelectedContribution(null);
      setRemarks('');
    } catch (error) {
      console.error('Error approving contribution:', error);
      alert('Failed to approve contribution');
    } finally {
      setProcessing(false);
    }
  };

  const handleReject = async (contributionId: string) => {
    if (!profile || !remarks.trim()) {
      alert('Please provide remarks for rejection');
      return;
    }
    setProcessing(true);

    try {
      const { error: updateError } = await supabase
        .from('contributions')
        .update({ status: 'rejected' })
        .eq('id', contributionId);

      if (updateError) throw updateError;

      const { error: approvalError } = await supabase
        .from('contribution_approvals')
        .insert({
          contribution_id: contributionId,
          reviewer_id: profile.id,
          action: 'rejected',
          remarks: remarks,
        });

      if (approvalError) throw approvalError;

      setContributions(contributions.filter((c) => c.id !== contributionId));
      setSelectedContribution(null);
      setRemarks('');
    } catch (error) {
      console.error('Error rejecting contribution:', error);
      alert('Failed to reject contribution');
    } finally {
      setProcessing(false);
    }
  };

  const filteredContributions = contributions.filter((c) => {
    if (filterDepartment === 'all') return true;
    return c.faculty.department.name === filterDepartment;
  });

  const uniqueDepartments = Array.from(
    new Set(contributions.map((c) => c.faculty.department.name))
  );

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
          <h2 className="text-4xl font-bold text-white mb-1">Approval Queue</h2>
          <p className="text-blue-200 font-light">Review and approve faculty contributions</p>
        </div>
        <div className="flex items-center gap-3">
          <Filter className="w-5 h-5 text-blue-300" />
          <select
            value={filterDepartment}
            onChange={(e) => setFilterDepartment(e.target.value)}
            className="px-4 py-2 bg-white bg-opacity-10 backdrop-blur-xl border border-white border-opacity-20 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all" className="bg-neutral-900">All Departments</option>
            {uniqueDepartments.map((dept) => (
              <option key={dept} value={dept} className="bg-neutral-900">
                {dept}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filteredContributions.length === 0 ? (
        <div className="bg-white bg-opacity-10 backdrop-blur-xl rounded-2xl p-12 text-center border border-white border-opacity-20">
          <FileText className="w-16 h-16 mx-auto text-blue-400 opacity-50 mb-4" />
          <h3 className="text-lg font-medium text-white mb-2">No pending approvals</h3>
          <p className="text-blue-300">All contributions have been reviewed</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1 space-y-3">
            {filteredContributions.map((contribution) => (
              <div
                key={contribution.id}
                onClick={() => setSelectedContribution(contribution)}
                className={`bg-white bg-opacity-10 backdrop-blur-xl rounded-xl p-4 border cursor-pointer smooth-transition ${
                  selectedContribution?.id === contribution.id
                    ? 'border-blue-400 border-opacity-100 ring-2 ring-blue-500 ring-opacity-30'
                    : 'border-white border-opacity-20 hover:border-opacity-40'
                }`}
              >
                <div className="flex items-start justify-between mb-2">
                  <h3 className="font-semibold text-white line-clamp-2">
                    {contribution.title}
                  </h3>
                  <Eye className="w-5 h-5 text-blue-300 flex-shrink-0 ml-2 opacity-60" />
                </div>
                <p className="text-sm text-blue-200 mb-2">{contribution.faculty.full_name}</p>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-blue-300">{contribution.category.name}</span>
                  <span className="font-semibold text-blue-300">{contribution.score} pts</span>
                </div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-2">
            {selectedContribution ? (
              <div className="bg-white bg-opacity-10 backdrop-blur-xl rounded-2xl p-8 border border-white border-opacity-20">
                <div className="space-y-6">
                  <div>
                    <h3 className="text-2xl font-bold text-white mb-2">
                      {selectedContribution.title}
                    </h3>
                    <div className="flex items-center gap-4 text-sm text-blue-200">
                      <span>{selectedContribution.faculty.full_name}</span>
                      <span className="opacity-50">•</span>
                      <span>{selectedContribution.faculty.department.name}</span>
                      <span className="opacity-50">•</span>
                      <span>
                        {new Date(selectedContribution.submitted_at).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 p-4 bg-white bg-opacity-10 rounded-lg border border-white border-opacity-10">
                    <div>
                      <p className="text-sm text-blue-300 mb-1">Category</p>
                      <p className="font-semibold text-white">
                        {selectedContribution.category.name}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-blue-300 mb-1">Score</p>
                      <p className="font-semibold text-white">
                        {selectedContribution.score} points
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-blue-300 mb-1">Date</p>
                      <p className="font-semibold text-white">
                        {new Date(selectedContribution.contribution_date).toLocaleDateString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-blue-300 mb-1">Venue</p>
                      <p className="font-semibold text-white">
                        {selectedContribution.venue || 'N/A'}
                      </p>
                    </div>
                  </div>

                  {selectedContribution.description && (
                    <div>
                      <h4 className="font-semibold text-white mb-2">Description</h4>
                      <p className="text-blue-100 leading-relaxed">
                        {selectedContribution.description}
                      </p>
                    </div>
                  )}

                  {selectedContribution.evidence_url && (
                    <div>
                      <h4 className="font-semibold text-white mb-2">Evidence</h4>
                      <a
                        href={selectedContribution.evidence_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 text-blue-400 hover:text-blue-300 smooth-transition"
                      >
                        <ExternalLink className="w-4 h-4" />
                        View Evidence Document
                      </a>
                    </div>
                  )}

                  <div>
                    <label className="block text-sm font-medium text-white mb-2">
                      Remarks {remarks.trim() === '' && <span className="text-red-400">(Required for rejection)</span>}
                    </label>
                    <textarea
                      value={remarks}
                      onChange={(e) => setRemarks(e.target.value)}
                      rows={3}
                      className="w-full px-4 py-3 bg-white bg-opacity-10 border border-white border-opacity-20 rounded-lg text-white placeholder-blue-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Add your comments here..."
                    />
                  </div>

                  <div className="flex gap-3 pt-4 border-t border-white border-opacity-20">
                    <button
                      onClick={() => handleReject(selectedContribution.id)}
                      disabled={processing}
                      className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-red-600 bg-opacity-80 hover:bg-opacity-100 text-white rounded-lg smooth-transition font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <X className="w-5 h-5" />
                      Reject
                    </button>
                    <button
                      onClick={() => handleApprove(selectedContribution.id)}
                      disabled={processing}
                      className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-green-600 bg-opacity-80 hover:bg-opacity-100 text-white rounded-lg smooth-transition font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Check className="w-5 h-5" />
                      Approve
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-white bg-opacity-10 backdrop-blur-xl rounded-2xl p-12 text-center border border-white border-opacity-20">
                <Eye className="w-16 h-16 mx-auto text-blue-400 opacity-50 mb-4" />
                <h3 className="text-lg font-medium text-white mb-2">
                  Select a contribution to review
                </h3>
                <p className="text-blue-300">Click on any contribution from the list</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
