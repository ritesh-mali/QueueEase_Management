import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  Calendar,
  CheckCircle,
  ClipboardList,
  Layers,
  Play,
  Plus,
  RefreshCw,
  Square,
  Users,
} from 'lucide-react';
import { adminApi } from '../api/endpoints';
import { getErrorMessage } from '../api/client';
import { StatusBadge } from '../components/StatusBadge';
import {
  EmptyState,
  ErrorBanner,
  LoadingSpinner,
  StatCard,
  SuccessBanner,
} from '../components/UiStates';

function todayIso() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    now.getDate()
  ).padStart(2, '0')}`;
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [queues, setQueues] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [centres, setCentres] = useState([]);
  const [services, setServices] = useState([]);
  const [staffList, setStaffList] = useState([]);

  const [queueDateFilter, setQueueDateFilter] = useState(todayIso());
  const [apptDateFilter, setApptDateFilter] = useState(todayIso());
  const [apptStatusFilter, setApptStatusFilter] = useState('');

  const [openModal, setOpenModal] = useState(false);
  const [newQueueForm, setNewQueueForm] = useState({
    serviceId: '',
    queueDate: todayIso(),
    assignedStaffId: '',
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchDashboard = useCallback(async () => {
    const [statsData, centresData, servicesData, staffData, queuesData, apptsData] =
      await Promise.all([
        adminApi.getStats(),
        adminApi.getCentres(),
        adminApi.getServices(),
        adminApi.getStaff(),
        adminApi.getQueues({ date: queueDateFilter || undefined }),
        adminApi.getAppointments({
          date: apptDateFilter || undefined,
          status: apptStatusFilter || undefined,
        }),
      ]);
    return { statsData, centresData, servicesData, staffData, queuesData, apptsData };
  }, [queueDateFilter, apptDateFilter, apptStatusFilter]);

  const loadAll = useCallback(async () => {
    setError('');
    try {
      const data = await fetchDashboard();
      setStats(data.statsData);
      setCentres(data.centresData);
      setServices(data.servicesData);
      setStaffList(data.staffData);
      setQueues(data.queuesData);
      setAppointments(data.apptsData);
      setNewQueueForm((prev) =>
        prev.serviceId || data.servicesData.length === 0
          ? prev
          : { ...prev, serviceId: String(data.servicesData[0].id) }
      );
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load admin dashboard data.'));
    } finally {
      setLoading(false);
    }
  }, [fetchDashboard]);

  useEffect(() => {
    let active = true;
    fetchDashboard()
      .then((data) => {
        if (!active) return;
        setStats(data.statsData);
        setCentres(data.centresData);
        setServices(data.servicesData);
        setStaffList(data.staffData);
        setQueues(data.queuesData);
        setAppointments(data.apptsData);
        setNewQueueForm((prev) =>
          prev.serviceId || data.servicesData.length === 0
            ? prev
            : { ...prev, serviceId: String(data.servicesData[0].id) }
        );
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err, 'Failed to load admin dashboard data.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [fetchDashboard]);

  const handleToggleQueue = async (queue) => {
    setError('');
    setSuccess('');
    try {
      if (queue.status === 'OPEN') {
        await adminApi.closeQueue(queue.id);
        setSuccess(`Closed queue for ${queue.serviceName} (${queue.queueDate}).`);
      } else {
        await adminApi.openQueue(queue.id);
        setSuccess(`Opened queue for ${queue.serviceName} (${queue.queueDate}).`);
      }
      loadAll();
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to update queue status.'));
    }
  };

  const handleAssignStaff = async (queueId, staffId) => {
    setError('');
    setSuccess('');
    try {
      await adminApi.assignStaff(queueId, staffId ? Number(staffId) : null);
      setSuccess('Staff assignment updated.');
      loadAll();
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to assign staff to queue.'));
    }
  };

  const handleOpenNewQueue = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await adminApi.openOrCreateQueue({
        serviceId: Number(newQueueForm.serviceId),
        queueDate: newQueueForm.queueDate,
        assignedStaffId: newQueueForm.assignedStaffId
          ? Number(newQueueForm.assignedStaffId)
          : null,
      });
      setOpenModal(false);
      setSuccess('Queue opened successfully.');
      loadAll();
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to open queue.'));
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading admin dashboard..." />;
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Admin Dashboard</h1>
          <p className="page-subtitle">
            Overview of service centres, live queues, staff assignments, and appointments
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Link to="/admin/centres" className="btn btn-secondary btn-sm">
            Manage Centres
          </Link>
          <Link to="/admin/services" className="btn btn-secondary btn-sm">
            Manage Services
          </Link>
          <Link to="/admin/staff" className="btn btn-secondary btn-sm">
            Manage Staff
          </Link>
          <button type="button" className="btn btn-primary btn-sm" onClick={loadAll}>
            <RefreshCw size={15} />
            Refresh
          </button>
        </div>
      </div>

      <ErrorBanner message={error} onDismiss={() => setError('')} />
      <SuccessBanner message={success} onDismiss={() => setSuccess('')} />

      {stats && (
        <div className="grid-4" style={{ marginBottom: 24 }}>
          <StatCard
            label="Service Centres"
            value={stats.activeCentres}
            hint={`${stats.totalCentres} total registered`}
            icon={Building2}
          />
          <StatCard
            label="Active Services"
            value={stats.activeServices}
            hint={`${stats.totalServices} total services`}
            icon={Layers}
          />
          <StatCard
            label="Today's Bookings"
            value={stats.todayAppointments}
            hint={`${stats.todayWaiting} waiting · ${stats.todayServing} serving`}
            icon={Calendar}
          />
          <StatCard
            label="Open Queues Today"
            value={stats.openQueuesToday}
            hint={`${stats.todayCompleted} completed · ${stats.totalStaff} staff`}
            icon={CheckCircle}
          />
        </div>
      )}

      {/* Queue Monitor & Control */}
      <div className="card" style={{ marginBottom: 24 }}>
        <div className="page-header" style={{ marginBottom: 14 }}>
          <div>
            <h2 className="card-title">Monitor &amp; Control Queues</h2>
            <p className="page-subtitle">Open/close daily queues and assign front-desk staff</p>
          </div>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
            <input
              type="date"
              className="form-input"
              style={{ width: 'auto' }}
              value={queueDateFilter}
              onChange={(e) => setQueueDateFilter(e.target.value)}
            />
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => setOpenModal(true)}
            >
              <Plus size={15} />
              Open Queue
            </button>
          </div>
        </div>

        {queues.length === 0 ? (
          <EmptyState
            icon={ClipboardList}
            title="No queues found for this date"
            description="Queues are created automatically when customers book, or you can open one manually."
          />
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Centre &amp; Service</th>
                  <th>Date</th>
                  <th>Serving</th>
                  <th>Waiting / Done</th>
                  <th>Assigned Staff</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {queues.map((q) => (
                  <tr key={q.id}>
                    <td>
                      <div style={{ fontWeight: 700 }}>{q.serviceName}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        {q.serviceCentreName}
                      </div>
                    </td>
                    <td>{q.queueDate}</td>
                    <td>
                      {q.currentlyServingToken ? (
                        <span className="token-chip">{q.currentlyServingToken}</span>
                      ) : (
                        <span style={{ color: 'var(--text-light)' }}>—</span>
                      )}
                    </td>
                    <td>
                      <strong>{q.waitingCount}</strong> waiting · {q.completedCount} done
                    </td>
                    <td>
                      <select
                        className="form-select"
                        style={{ minWidth: 160, padding: '6px 8px', fontSize: '0.84rem' }}
                        value={q.assignedStaffId || ''}
                        onChange={(e) => handleAssignStaff(q.id, e.target.value)}
                      >
                        <option value="">Unassigned</option>
                        {staffList.map((st) => (
                          <option key={st.id} value={st.id}>
                            {st.fullName}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <StatusBadge status={q.status} />
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button
                          type="button"
                          className={`btn btn-sm ${
                            q.status === 'OPEN' ? 'btn-danger-outline' : 'btn-success'
                          }`}
                          onClick={() => handleToggleQueue(q)}
                        >
                          {q.status === 'OPEN' ? (
                            <>
                              <Square size={13} /> Close
                            </>
                          ) : (
                            <>
                              <Play size={13} /> Open
                            </>
                          )}
                        </button>
                        <Link to={`/staff/queues/${q.id}`} className="btn btn-secondary btn-sm">
                          Manage
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Appointments Table */}
      <div className="card">
        <div className="page-header" style={{ marginBottom: 14 }}>
          <div>
            <h2 className="card-title">All Appointments ({appointments.length})</h2>
            <p className="page-subtitle">Filter bookings across centres and statuses</p>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <input
              type="date"
              className="form-input"
              style={{ width: 'auto' }}
              value={apptDateFilter}
              onChange={(e) => setApptDateFilter(e.target.value)}
            />
            <select
              className="form-select"
              style={{ width: 'auto' }}
              value={apptStatusFilter}
              onChange={(e) => setApptStatusFilter(e.target.value)}
            >
              <option value="">All Statuses</option>
              <option value="WAITING">WAITING</option>
              <option value="SERVING">SERVING</option>
              <option value="COMPLETED">COMPLETED</option>
              <option value="SKIPPED">SKIPPED</option>
              <option value="CANCELLED">CANCELLED</option>
            </select>
          </div>
        </div>

        {appointments.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No appointments match your filter"
            description="Try selecting a different date or status filter."
          />
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Token</th>
                  <th>Customer</th>
                  <th>Centre &amp; Service</th>
                  <th>Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {appointments.map((appt) => (
                  <tr key={appt.id}>
                    <td>
                      <span className="token-chip">{appt.tokenNumber}</span>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{appt.customerName}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        {appt.customerPhone}
                      </div>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{appt.serviceName}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        {appt.serviceCentreName}
                      </div>
                    </td>
                    <td>{appt.appointmentDate}</td>
                    <td>
                      <StatusBadge status={appt.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {openModal && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-card">
            <h2 className="card-title" style={{ marginBottom: 14 }}>
              Open or Create Service Queue
            </h2>
            <form onSubmit={handleOpenNewQueue} className="form-grid">
              <div className="form-group">
                <label className="form-label">Service</label>
                <select
                  className="form-select"
                  value={newQueueForm.serviceId}
                  onChange={(e) =>
                    setNewQueueForm((prev) => ({ ...prev, serviceId: e.target.value }))
                  }
                  required
                >
                  {services.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.serviceCentreName} — {s.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Queue Date</label>
                <input
                  type="date"
                  className="form-input"
                  value={newQueueForm.queueDate}
                  onChange={(e) =>
                    setNewQueueForm((prev) => ({ ...prev, queueDate: e.target.value }))
                  }
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Assign Staff (Optional)</label>
                <select
                  className="form-select"
                  value={newQueueForm.assignedStaffId}
                  onChange={(e) =>
                    setNewQueueForm((prev) => ({ ...prev, assignedStaffId: e.target.value }))
                  }
                >
                  <option value="">Unassigned</option>
                  {staffList.map((st) => (
                    <option key={st.id} value={st.id}>
                      {st.fullName}
                    </option>
                  ))}
                </select>
              </div>
              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 6 }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setOpenModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={centres.length === 0}>
                  Open Queue
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
