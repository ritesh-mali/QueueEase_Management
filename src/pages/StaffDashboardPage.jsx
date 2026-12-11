import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle, ClipboardList, Radio, RefreshCw, Users } from 'lucide-react';
import { staffApi } from '../api/endpoints';
import { getErrorMessage } from '../api/client';
import { useAuth } from '../context/authContextValue';
import { StatusBadge } from '../components/StatusBadge';
import { EmptyState, ErrorBanner, LoadingSpinner, StatCard } from '../components/UiStates';

function todayIso() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    now.getDate()
  ).padStart(2, '0')}`;
}

export default function StaffDashboardPage() {
  const { user } = useAuth();
  const [date, setDate] = useState(todayIso());
  const [queues, setQueues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadQueues = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await staffApi.getQueues(date);
      setQueues(data);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load your assigned service queues.'));
    } finally {
      setLoading(false);
    }
  }, [date]);

  useEffect(() => {
    let active = true;
    staffApi
      .getQueues(date)
      .then((data) => {
        if (active) setQueues(data);
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err, 'Failed to load your assigned service queues.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [date]);

  const totalWaiting = queues.reduce((sum, q) => sum + (q.waitingCount || 0), 0);
  const totalCompleted = queues.reduce((sum, q) => sum + (q.completedCount || 0), 0);
  const activeServing = queues.filter((q) => Boolean(q.currentlyServingToken)).length;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Staff Dashboard</h1>
          <p className="page-subtitle">
            Welcome, {user?.fullName}
            {user?.assignedCentreName ? ` · ${user.assignedCentreName}` : ''}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <input
            type="date"
            className="form-input"
            style={{ width: 'auto' }}
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
          <button type="button" className="btn btn-secondary btn-sm" onClick={loadQueues}>
            <RefreshCw size={15} />
            Refresh
          </button>
        </div>
      </div>

      <ErrorBanner message={error} onDismiss={() => setError('')} />

      {loading ? (
        <LoadingSpinner label="Loading assigned queues..." />
      ) : (
        <>
          <div className="grid-4" style={{ marginBottom: 24 }}>
            <StatCard label="Assigned Queues" value={queues.length} icon={ClipboardList} />
            <StatCard label="Customers Waiting" value={totalWaiting} icon={Users} />
            <StatCard label="Counters Serving" value={activeServing} icon={Radio} />
            <StatCard label="Completed Today" value={totalCompleted} icon={CheckCircle} />
          </div>

          {queues.length === 0 ? (
            <EmptyState
              icon={ClipboardList}
              title="No queues assigned for this date"
              description="Queues appear once assigned to you or your service centre when customers book."
            />
          ) : (
            <div className="grid-2">
              {queues.map((q) => (
                <div
                  key={q.id}
                  className="card card-hover"
                  style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <StatusBadge status={q.status} />
                    <span style={{ fontSize: '0.84rem', color: 'var(--text-light)' }}>
                      {q.queueDate}
                    </span>
                  </div>

                  <div>
                    <h2 className="card-title">{q.serviceName}</h2>
                    <div style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                      {q.serviceCentreName}
                    </div>
                  </div>

                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(3, 1fr)',
                      gap: 8,
                      padding: 12,
                      borderRadius: 10,
                      background: 'var(--surface-subtle)',
                      border: '1px solid var(--border)',
                      textAlign: 'center',
                    }}
                  >
                    <div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-light)', fontWeight: 700 }}>
                        SERVING
                      </div>
                      <div style={{ fontWeight: 800, color: 'var(--info)' }}>
                        {q.currentlyServingToken || '—'}
                      </div>
                    </div>
                    <div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-light)', fontWeight: 700 }}>
                        WAITING
                      </div>
                      <div style={{ fontWeight: 800 }}>{q.waitingCount}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-light)', fontWeight: 700 }}>
                        COMPLETED
                      </div>
                      <div style={{ fontWeight: 800, color: 'var(--success)' }}>
                        {q.completedCount}
                      </div>
                    </div>
                  </div>

                  <Link to={`/staff/queues/${q.id}`} className="btn btn-primary">
                    Manage Queue
                    <ArrowRight size={16} />
                  </Link>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
