import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Clock, Radio, RefreshCw, Users } from 'lucide-react';
import { appointmentApi } from '../api/endpoints';
import { getErrorMessage } from '../api/client';
import { StatusBadge } from '../components/StatusBadge';
import { EmptyState, ErrorBanner, LoadingSpinner } from '../components/UiStates';

export default function QueueTrackingPage() {
  const { appointmentId } = useParams();
  const navigate = useNavigate();

  const [myAppointments, setMyAppointments] = useState([]);
  const [selectedAppt, setSelectedAppt] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [error, setError] = useState('');

  const fetchTrackingData = useCallback(async () => {
    const list = await appointmentApi.getMy();
    const target = appointmentId
      ? await appointmentApi.getById(appointmentId)
      : list.find((a) => a.status === 'SERVING' || a.status === 'WAITING') || list[0] || null;
    return { list, target };
  }, [appointmentId]);

  const loadData = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true);
      else setRefreshing(true);
      setError('');

      try {
        const { list, target } = await fetchTrackingData();
        setMyAppointments(list);
        setSelectedAppt(target);
      } catch (err) {
        setError(getErrorMessage(err, 'Failed to fetch live queue status.'));
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [fetchTrackingData]
  );

  useEffect(() => {
    let active = true;
    fetchTrackingData()
      .then(({ list, target }) => {
        if (!active) return;
        setMyAppointments(list);
        setSelectedAppt(target);
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err, 'Failed to fetch live queue status.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [fetchTrackingData]);

  useEffect(() => {
    if (!autoRefresh) return;
    const timer = setInterval(() => {
      loadData(true);
    }, 10000);
    return () => clearInterval(timer);
  }, [autoRefresh, loadData]);

  const activeList = myAppointments.filter(
    (a) => a.status === 'WAITING' || a.status === 'SERVING'
  );

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Live Queue Tracking</h1>
          <p className="page-subtitle">
            Real-time token status, people ahead, and estimated waiting time
          </p>
        </div>

        <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.88rem', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={autoRefresh}
              onChange={(e) => setAutoRefresh(e.target.checked)}
            />
            Auto-refresh (10s)
          </label>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => loadData(true)}
            disabled={refreshing}
          >
            <RefreshCw size={15} />
            {refreshing ? 'Refreshing...' : 'Refresh Now'}
          </button>
        </div>
      </div>

      <ErrorBanner message={error} onDismiss={() => setError('')} />

      {loading ? (
        <LoadingSpinner label="Connecting to live queue..." />
      ) : !selectedAppt ? (
        <EmptyState
          icon={Radio}
          title="No appointments to track"
          description="Book an appointment first to track your live digital token."
          action={
            <Link to="/book" className="btn btn-primary btn-sm">
              Book Appointment
            </Link>
          }
        />
      ) : (
        <div style={{ display: 'grid', gap: 20 }}>
          {activeList.length > 1 && (
            <div className="card">
              <div className="form-group">
                <label htmlFor="select-track-appt" className="form-label">
                  Select Appointment Token to Track
                </label>
                <select
                  id="select-track-appt"
                  className="form-select"
                  value={selectedAppt.id}
                  onChange={(e) => navigate(`/queue-tracking/${e.target.value}`)}
                >
                  {myAppointments.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.tokenNumber} — {a.serviceName} ({a.appointmentDate}) [{a.status}]
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          <div className="token-display-hero">
            <div style={{ display: 'flex', justifyContent: 'center', gap: 10, alignItems: 'center' }}>
              <span style={{ opacity: 0.88, fontSize: '0.9rem' }}>Token Number</span>
              <StatusBadge status={selectedAppt.status} />
            </div>
            <div className="token-display-number">{selectedAppt.tokenNumber}</div>
            <div style={{ fontSize: '1.05rem', fontWeight: 600 }}>{selectedAppt.serviceName}</div>
            <div style={{ opacity: 0.86, fontSize: '0.9rem', marginTop: 4 }}>
              {selectedAppt.serviceCentreName} · {selectedAppt.appointmentDate}
            </div>
          </div>

          <div className="grid-4">
            <div className="stat-card">
              <div>
                <div className="stat-label">Currently Serving</div>
                <div className="stat-value" style={{ color: 'var(--info)' }}>
                  {selectedAppt.currentlyServingToken || 'None'}
                </div>
              </div>
              <div className="stat-icon">
                <Radio size={20} />
              </div>
            </div>

            <div className="stat-card">
              <div>
                <div className="stat-label">Your Position</div>
                <div className="stat-value">
                  {selectedAppt.status === 'SERVING'
                    ? 'Now!'
                    : selectedAppt.queuePosition != null
                    ? `#${selectedAppt.queuePosition}`
                    : '—'}
                </div>
              </div>
              <div className="stat-icon">
                <Users size={20} />
              </div>
            </div>

            <div className="stat-card">
              <div>
                <div className="stat-label">People Ahead</div>
                <div className="stat-value">
                  {selectedAppt.peopleAhead != null ? selectedAppt.peopleAhead : '—'}
                </div>
              </div>
              <div className="stat-icon">
                <Users size={20} />
              </div>
            </div>

            <div className="stat-card">
              <div>
                <div className="stat-label">Est. Wait Time</div>
                <div className="stat-value" style={{ color: 'var(--primary)' }}>
                  {selectedAppt.estimatedWaitMinutes != null
                    ? `${selectedAppt.estimatedWaitMinutes}m`
                    : '—'}
                </div>
              </div>
              <div className="stat-icon">
                <Clock size={20} />
              </div>
            </div>
          </div>

          <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
            <div>
              <div style={{ fontWeight: 700 }}>
                Queue Status: <StatusBadge status={selectedAppt.queueStatus} />
              </div>
              <div style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginTop: 4 }}>
                Total customers currently waiting in this queue: {selectedAppt.totalWaitingInQueue}
              </div>
            </div>
            <Link to="/customer/appointments" className="btn btn-secondary btn-sm">
              Back to My Appointments
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
