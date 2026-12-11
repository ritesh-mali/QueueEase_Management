import { useEffect, useState } from 'react';
import { Edit2, Layers, Plus, Power } from 'lucide-react';
import { adminApi } from '../api/endpoints';
import { getErrorMessage } from '../api/client';
import { StatusBadge } from '../components/StatusBadge';
import {
  EmptyState,
  ErrorBanner,
  LoadingSpinner,
  SuccessBanner,
} from '../components/UiStates';

const EMPTY_FORM = {
  serviceCentreId: '',
  name: '',
  description: '',
  estimatedDurationMinutes: 15,
  maxDailyTokens: 100,
  active: true,
};

export default function AdminServicesPage() {
  const [centres, setCentres] = useState([]);
  const [services, setServices] = useState([]);
  const [filterCentreId, setFilterCentreId] = useState('');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [centreData, serviceData] = await Promise.all([
        adminApi.getCentres(),
        adminApi.getServices(filterCentreId || undefined),
      ]);
      setCentres(centreData);
      setServices(serviceData);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load services.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    Promise.all([
      adminApi.getCentres(),
      adminApi.getServices(filterCentreId || undefined),
    ])
      .then(([centreData, serviceData]) => {
        if (!active) return;
        setCentres(centreData);
        setServices(serviceData);
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err, 'Failed to load services.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [filterCentreId]);

  const openCreateModal = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      serviceCentreId: filterCentreId || (centres[0] ? String(centres[0].id) : ''),
    });
    setModalOpen(true);
  };

  const openEditModal = (svc) => {
    setEditingId(svc.id);
    setForm({
      serviceCentreId: String(svc.serviceCentreId),
      name: svc.name,
      description: svc.description || '',
      estimatedDurationMinutes: svc.estimatedDurationMinutes,
      maxDailyTokens: svc.maxDailyTokens,
      active: svc.active,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);
    try {
      const payload = {
        ...form,
        serviceCentreId: Number(form.serviceCentreId),
        estimatedDurationMinutes: Number(form.estimatedDurationMinutes),
        maxDailyTokens: Number(form.maxDailyTokens),
      };
      if (editingId) {
        await adminApi.updateService(editingId, payload);
        setSuccess('Service updated successfully.');
      } else {
        await adminApi.createService(payload);
        setSuccess('Service created successfully.');
      }
      setModalOpen(false);
      await loadData();
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to save service.'));
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (svc) => {
    setError('');
    setSuccess('');
    try {
      await adminApi.toggleServiceStatus(svc.id, !svc.active);
      setSuccess(`${svc.name} is now ${svc.active ? 'inactive' : 'active'}.`);
      loadData();
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to update service status.'));
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Manage Services</h1>
          <p className="page-subtitle">
            Configure services, duration estimates, and daily token capacities
          </p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          disabled={centres.length === 0}
          onClick={openCreateModal}
        >
          <Plus size={17} />
          Add Service
        </button>
      </div>

      <ErrorBanner message={error} onDismiss={() => setError('')} />
      <SuccessBanner message={success} onDismiss={() => setSuccess('')} />

      <div className="toolbar">
        <select
          className="form-select"
          style={{ maxWidth: 320 }}
          value={filterCentreId}
          onChange={(e) => setFilterCentreId(e.target.value)}
        >
          <option value="">All Service Centres</option>
          {centres.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading services..." />
      ) : services.length === 0 ? (
        <EmptyState
          icon={Layers}
          title="No services found"
          description="Add services under a centre so customers can book digital tokens."
        />
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Service Name</th>
                <th>Service Centre</th>
                <th>Est. Duration</th>
                <th>Daily Cap</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {services.map((svc) => (
                <tr key={svc.id}>
                  <td>
                    <div style={{ fontWeight: 700 }}>{svc.name}</div>
                    {svc.description && (
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        {svc.description}
                      </div>
                    )}
                  </td>
                  <td>{svc.serviceCentreName}</td>
                  <td>{svc.estimatedDurationMinutes} min</td>
                  <td>{svc.maxDailyTokens} tokens/day</td>
                  <td>
                    <StatusBadge status={svc.active ? 'ACTIVE' : 'INACTIVE'} />
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => openEditModal(svc)}
                      >
                        <Edit2 size={14} />
                        Edit
                      </button>
                      <button
                        type="button"
                        className={`btn btn-sm ${
                          svc.active ? 'btn-danger-outline' : 'btn-success'
                        }`}
                        onClick={() => handleToggleStatus(svc)}
                      >
                        <Power size={14} />
                        {svc.active ? 'Deactivate' : 'Activate'}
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
              {editingId ? 'Edit Service' : 'Add Service'}
            </h2>
            <form onSubmit={handleSubmit} className="form-grid">
              <div className="form-group">
                <label className="form-label">Service Centre</label>
                <select
                  className="form-select"
                  value={form.serviceCentreId}
                  onChange={(e) => setForm((p) => ({ ...p, serviceCentreId: e.target.value }))}
                  required
                >
                  {centres.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Service Name</label>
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
                  <label className="form-label">Estimated Duration (minutes)</label>
                  <input
                    type="number"
                    min={1}
                    max={480}
                    className="form-input"
                    value={form.estimatedDurationMinutes}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, estimatedDurationMinutes: e.target.value }))
                    }
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Max Daily Tokens</label>
                  <input
                    type="number"
                    min={1}
                    max={1000}
                    className="form-input"
                    value={form.maxDailyTokens}
                    onChange={(e) => setForm((p) => ({ ...p, maxDailyTokens: e.target.value }))}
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
                  {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Service'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
