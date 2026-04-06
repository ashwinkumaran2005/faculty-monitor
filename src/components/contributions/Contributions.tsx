import { useState } from 'react';
import ContributionList from './ContributionList';
import ContributionForm from './ContributionForm';
import type { Contribution } from '../../types/database';

export default function Contributions() {
  const [showForm, setShowForm] = useState(false);
  const [editingContribution, setEditingContribution] = useState<Contribution | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const handleAddNew = () => {
    setEditingContribution(null);
    setShowForm(true);
  };

  const handleEdit = (contribution: Contribution) => {
    setEditingContribution(contribution);
    setShowForm(true);
  };

  const handleClose = () => {
    setShowForm(false);
    setEditingContribution(null);
  };

  const handleSave = () => {
    setRefreshKey((prev) => prev + 1);
  };

  return (
    <>
      <ContributionList key={refreshKey} onAddNew={handleAddNew} onEdit={handleEdit} />
      {showForm && (
        <ContributionForm
          contribution={editingContribution}
          onClose={handleClose}
          onSave={handleSave}
        />
      )}
    </>
  );
}
