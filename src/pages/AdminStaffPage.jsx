import { useEffect, useState } from 'react';
import { Edit2, Plus, Users } from 'lucide-react';
import { adminApi } from '../api/endpoints';
import { getErrorMessage } from '../api/client';
import { StatusBadge } from '../components/StatusBadge';
import {
  EmptyState,
  ErrorBanner,
  LoadingSpinner,
  SuccessBanner,
} from '../components/UiStates';

export default function AdminStaffPage() {
  const [staffList, setStaffList] = useState([]);
  const [centres, setCentres] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState(null);
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    assignedCentreId: '',
    active: true,
  });
  const [saving, setSaving] = useState(false);

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [staffData, centreData] = await Promise.all([
        adminApi.getStaff(),
        adminApi.getCentres(),
      ]);
      setStaffList(staffData);
      setCentres(centreData);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load staff list.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    Promise.all([adminApi.getStaff(), adminApi.getCentres()])
      .then(([staffData, centreData]) => {
        if (!active) return;
        setStaffList(staffData);
        setCentres(centreData);
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err, 'Failed to load staff list.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const openCreateModal = () => {
    setEditingStaff(null);
    setForm({
      fullName: '',
      email: '',
      phone: '',
      password: '',
      assignedCentreId: centres[0] ? String(centres[0].id) : '',
      active: true,
    });
    setModalOpen(true);
  };

  const openEditModal = (staff) => {
    setEditingStaff(staff);
    setForm({
      fullName: staff.fullName,
      email: staff.email,
      phone: staff.phone,
      password: '',
      assignedCentreId: staff.assignedCentreId ? String(staff.assignedCentreId) : '',
      active: staff.active,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);
    try {
      if (editingStaff) {
        await adminApi.updateStaff(editingStaff.id, {
          fullName: form.fullName,
          phone: form.phone,
          assignedCentreId: form.assignedCentreId ? Number(form.assignedCentreId) : null,
          active: form.active,
        });
        setSuccess('Staff member updated successfully.');
      } else {
        await adminApi.createStaff({
          fullName: form.fullName,
          email: form.email,
          phone: form.phone,
          password: form.password,
          assignedCentreId: form.assignedCentreId ? Number(form.assignedCentreId) : null,
        });
        setSuccess('Staff account created successfully.');
      }
      setModalOpen(false);
      await loadData();
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to save staff member.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Manage Staff</h1>
          <p className="page-subtitle">
            Create staff accounts and assign them to service centres
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreateModal}>
          <Plus size={17} />
          Add Staff Member
        </button>
      </div>

      <ErrorBanner message={error} onDismiss={() => setError('')} />
      <SuccessBanner message={success} onDismiss={() => setSuccess('')} />

      {loading ? (
        <LoadingSpinner label="Loading staff directory..." />
      ) : staffList.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No staff members registered"
          description="Add front-desk staff members to manage live queues."
        />
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Assigned Centre</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {staffList.map((st) => (
                <tr key={st.id}>
                  <td style={{ fontWeight: 700 }}>{st.fullName}</td>
                  <td>{st.email}</td>
                  <td>{st.phone}</td>
                  <td>{st.assignedCentreName || <span style={{ color: 'var(--text-light)' }}>Unassigned</span>}</td>
                  <td>
                    <StatusBadge status={st.active ? 'ACTIVE' : 'INACTIVE'} />
                  </td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => openEditModal(st)}
                    >
                      <Edit2 size={14} />
                      Edit
                    </button>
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
              {editingStaff ? 'Edit Staff Member' : 'Create Staff Account'}
            </h2>
            <form onSubmit={handleSubmit} className="form-grid">
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input
                  type="text"
                  className="form-input"
                  value={form.fullName}
                  onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))}
                  required
                />
              </div>

              {!editingStaff && (
                <div className="form-group">
                  <label className="form-label">Email</label>
                  <input
                    type="email"
                    className="form-input"
                    value={form.email}
                    onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                    required
                  />
                </div>
              )}

              <div className="form-row">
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

                <div className="form-group">
                  <label className="form-label">Assigned Centre</label>
                  <select
                    className="form-select"
                    value={form.assignedCentreId}
                    onChange={(e) => setForm((p) => ({ ...p, assignedCentreId: e.target.value }))}
                  >
                    <option value="">Unassigned</option>
                    {centres.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {!editingStaff ? (
                <div className="form-group">
                  <label className="form-label">Temporary Password</label>
                  <input
                    type="password"
                    minLength={6}
                    className="form-input"
                    value={form.password}
                    onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
                    required
                  />
                </div>
              ) : (
                <div className="form-group">
                  <label className="form-label">Account Status</label>
                  <select
                    className="form-select"
                    value={String(form.active)}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, active: e.target.value === 'true' }))
                    }
                  >
                    <option value="true">Active</option>
                    <option value="false">Inactive</option>
                  </select>
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Saving...' : editingStaff ? 'Save Changes' : 'Create Staff'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
