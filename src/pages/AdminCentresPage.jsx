import { useEffect, useState } from 'react';
import { Building2, Edit2, Plus, Power } from 'lucide-react';
import { adminApi } from '../api/endpoints';
import { getErrorMessage } from '../api/client';
import { CategoryBadge, StatusBadge } from '../components/StatusBadge';
import {
  EmptyState,
  ErrorBanner,
  LoadingSpinner,
  SuccessBanner,
} from '../components/UiStates';

const EMPTY_FORM = {
  name: '',
  category: 'HOSPITAL',
  description: '',
  address: '',
  city: '',
  phone: '',
  openingTime: '09:00',
  closingTime: '18:00',
  active: true,
};

export default function AdminCentresPage() {
  const [centres, setCentres] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const loadCentres = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await adminApi.getCentres();
      setCentres(data);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load service centres.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    adminApi
      .getCentres()
      .then((data) => {
        if (active) setCentres(data);
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err, 'Failed to load service centres.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const openCreateModal = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEditModal = (centre) => {
    setEditingId(centre.id);
    setForm({
      name: centre.name || '',
      category: centre.category || 'HOSPITAL',
      description: centre.description || '',
      address: centre.address || '',
      city: centre.city || '',
      phone: centre.phone || '',
      openingTime: centre.openingTime ? centre.openingTime.slice(0, 5) : '09:00',
      closingTime: centre.closingTime ? centre.closingTime.slice(0, 5) : '18:00',
      active: centre.active,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);
    try {
      if (editingId) {
        await adminApi.updateCentre(editingId, form);
        setSuccess('Service centre updated successfully.');
      } else {
        await adminApi.createCentre(form);
        setSuccess('New service centre created successfully.');
      }
      setModalOpen(false);
      await loadCentres();
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to save service centre.'));
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (centre) => {
    setError('');
    setSuccess('');
    try {
      await adminApi.toggleCentreStatus(centre.id, !centre.active);
      setSuccess(
        `${centre.name} has been ${centre.active ? 'deactivated' : 'activated'}.`
      );
      loadCentres();
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to change centre status.'));
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Manage Service Centres</h1>
          <p className="page-subtitle">
            Add, edit, activate, or deactivate hospitals, salons, banks, and offices
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreateModal}>
          <Plus size={17} />
          Add Service Centre
        </button>
      </div>

      <ErrorBanner message={error} onDismiss={() => setError('')} />
      <SuccessBanner message={success} onDismiss={() => setSuccess('')} />

      {loading ? (
        <LoadingSpinner label="Loading service centres..." />
      ) : centres.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="No service centres yet"
          description="Create your first service centre to start offering digital queue bookings."
          action={
            <button type="button" className="btn btn-primary btn-sm" onClick={openCreateModal}>
              Add Service Centre
            </button>
          }
        />
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Centre Name</th>
                <th>Category</th>
                <th>City &amp; Address</th>
                <th>Hours</th>
                <th>Services</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {centres.map((centre) => (
                <tr key={centre.id}>
                  <td>
                    <div style={{ fontWeight: 700 }}>{centre.name}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {centre.phone}
                    </div>
                  </td>
                  <td>
                    <CategoryBadge category={centre.category} />
                  </td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{centre.city}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {centre.address}
                    </div>
                  </td>
                  <td>
                    {centre.openingTime?.slice(0, 5)} – {centre.closingTime?.slice(0, 5)}
                  </td>
                  <td>{centre.serviceCount}</td>
                  <td>
                    <StatusBadge status={centre.active ? 'ACTIVE' : 'INACTIVE'} />
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => openEditModal(centre)}
                      >
                        <Edit2 size={14} />
                        Edit
                      </button>
                      <button
                        type="button"
                        className={`btn btn-sm ${
                          centre.active ? 'btn-danger-outline' : 'btn-success'
                        }`}
                        onClick={() => handleToggleStatus(centre)}
                      >
                        <Power size={14} />
                        {centre.active ? 'Deactivate' : 'Activate'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modalOpen && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-card">
            <h2 className="card-title" style={{ marginBottom: 14 }}>
              {editingId ? 'Edit Service Centre' : 'Add New Service Centre'}
            </h2>
            <form onSubmit={handleSubmit} className="form-grid">
              <div className="form-group">
                <label className="form-label">Centre Name</label>
                <input
                  type="text"
                  className="form-input"
                  value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Category</label>
                  <select
                    className="form-select"
                    value={form.category}
                    onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                  >
                    <option value="HOSPITAL">HOSPITAL</option>
                    <option value="SALON">SALON</option>
                    <option value="BANK">BANK</option>
                    <option value="GOVERNMENT">GOVERNMENT</option>
                    <option value="OTHER">OTHER</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Phone</label>
                  <input
                    type="tel"
                    className="form-input"
                    value={form.phone}
                    onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                    required
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">City</label>
                  <input
                    type="text"
                    className="form-input"
                    value={form.city}
                    onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Address</label>
                  <input
                    type="text"
                    className="form-input"
                    value={form.address}
                    onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
                    required
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Opening Time</label>
                  <input
                    type="time"
                    className="form-input"
                    value={form.openingTime}
                    onChange={(e) => setForm((p) => ({ ...p, openingTime: e.target.value }))}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Closing Time</label>
                  <input
                    type="time"
                    className="form-input"
                    value={form.closingTime}
                    onChange={(e) => setForm((p) => ({ ...p, closingTime: e.target.value }))}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea
                  className="form-textarea"
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Centre'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
