import { useCallback, useEffect, useMemo, useState } from 'react';
import api from '../api/api';
import CitizenModal from '../components/CitizenModal';
import CitizenTable from '../components/CitizenTable';
import ConfirmModal from '../components/ConfirmModal';
import Toast from '../components/Toast';

function Citizens() {
  const [citizens, setCitizens] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const [isCitizenModalOpen, setCitizenModalOpen] = useState(false);
  const [isConfirmOpen, setConfirmOpen] = useState(false);
  const [selectedCitizen, setSelectedCitizen] = useState(null);

  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (type, message) => {
    setToast({ type, message, id: Date.now() });
  };

  const fetchCitizens = useCallback(async (showLoading = true) => {
    try {
      if (showLoading) {
        setLoading(true);
      }

      const response = await api.get('/citizens');
      setCitizens(response.data);
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to load citizens data.';
      showToast('error', message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCitizens();
  }, [fetchCitizens]);

  const filteredCitizens = useMemo(() => {
    const query = search.trim().toLowerCase();

    return citizens.filter((citizen) => {
      const matchesSearch =
        !query ||
        citizen.full_name?.toLowerCase().includes(query) ||
        citizen.nik?.toLowerCase().includes(query);
      const matchesStatus = statusFilter === 'all' || citizen.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [citizens, search, statusFilter]);

  const handleAddCitizen = async (payload) => {
    try {
      setSubmitting(true);
      await api.post('/citizens', payload);
      setCitizenModalOpen(false);
      await fetchCitizens(false);
      showToast('success', 'Citizen added successfully.');
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to add citizen.';
      showToast('error', message);
    } finally {
      setSubmitting(false);
    }
  };

  const openDeleteConfirm = (citizen) => {
    setSelectedCitizen(citizen);
    setConfirmOpen(true);
  };

  const handleDeleteCitizen = async () => {
    if (!selectedCitizen) return;

    try {
      setDeleting(true);
      await api.delete(`/citizens/${selectedCitizen.id}`);
      setConfirmOpen(false);
      setSelectedCitizen(null);
      await fetchCitizens(false);
      showToast('success', 'Citizen deleted successfully.');
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to delete citizen.';
      showToast('error', message);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">Citizens Management</h2>
          <p className="mt-1 text-sm text-slate-500">Manage village population records in a clean, searchable view.</p>
        </div>

        <button
          type="button"
          onClick={() => setCitizenModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700"
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 5v14M5 12h14" />
          </svg>
          Add Citizen
        </button>
      </div>

      <article className="surface-card p-4 sm:p-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <span className="pointer-events-none absolute inset-y-0 left-3 grid place-items-center text-slate-400">
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
            </span>
            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="input-base pl-10"
              placeholder="Search by full name or NIK..."
            />
          </div>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="input-base md:max-w-[220px]"
          >
            <option value="all">All Statuses</option>
            <option value="active">Active</option>
            <option value="deceased">Deceased</option>
            <option value="migrated_out">Migrated Out</option>
          </select>
        </div>
      </article>

      <CitizenTable citizens={filteredCitizens} loading={loading} onDelete={openDeleteConfirm} />

      {isCitizenModalOpen && (
        <CitizenModal
          onClose={() => setCitizenModalOpen(false)}
          onSubmit={handleAddCitizen}
          submitting={submitting}
        />
      )}

      <ConfirmModal
        open={isConfirmOpen}
        title="Delete Citizen"
        message={`Are you sure you want to delete "${selectedCitizen?.full_name || 'this citizen'}"? This action will perform a soft delete.`}
        confirmText="Delete"
        confirming={deleting}
        onClose={() => {
          setConfirmOpen(false);
          setSelectedCitizen(null);
        }}
        onConfirm={handleDeleteCitizen}
      />

      <Toast toast={toast} onClose={() => setToast(null)} />
    </section>
  );
}

export default Citizens;
