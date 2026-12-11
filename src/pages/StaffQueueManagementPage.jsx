import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { CheckCircle2, ClipboardList, PhoneCall, RefreshCw, SkipForward, Users } from 'lucide-react';
import { staffApi } from '../api/endpoints';
import { getErrorMessage } from '../api/client';
import { StatusBadge } from '../components/StatusBadge';
import {
  EmptyState,
  ErrorBanner,
  LoadingSpinner,
  SuccessBanner,
} from '../components/UiStates';

function todayIso() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    now.getDate()
  ).padStart(2, '0')}`;
}

export default function StaffQueueManagementPage() {
  const { queueId } = useParams();
  const navigate = useNavigate();

  const [date, setDate] = useState(todayIso());
  const [queues, setQueues] = useState([]);
  const [activeQueueId, setActiveQueueId] = useState(queueId || '');
  const [detail, setDetail] = useState(null);

  const [loadingList, setLoadingList] = useState(true);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [acting, setActing] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadQueueDetail = useCallback(async (id) => {
    if (!id) {
      setDetail(null);
      return;
    }
    setLoadingDetail(true);
    try {
      const data = await staffApi.getQueueDetails(id);
      setDetail(data);
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to load queue details.'));
    } finally {
      setLoadingDetail(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    staffApi
      .getQueues(date)
      .then((list) => {
        if (!active) return;
        setQueues(list);
        if (queueId) {
          setActiveQueueId(queueId);
        } else if (list.length > 0) {
          setActiveQueueId(String(list[0].id));
        } else {
          setActiveQueueId('');
          setDetail(null);
        }
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err, 'Failed to load service queues.'));
      })
      .finally(() => {
        if (active) setLoadingList(false);
      });
    return () => {
      active = false;
    };
  }, [date, queueId]);

  useEffect(() => {
    if (!activeQueueId) return;
    let active = true;
    staffApi
      .getQueueDetails(activeQueueId)
      .then((data) => {
        if (active) setDetail(data);
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err, 'Unable to load queue details.'));
      })
      .finally(() => {
        if (active) setLoadingDetail(false);
      });
    return () => {
      active = false;
    };
  }, [activeQueueId]);

  const handleCallNext = async () => {
    if (!activeQueueId) return;
    setError('');
    setSuccess('');
    setActing(true);
    try {
      const updated = await staffApi.callNext(activeQueueId);
      setDetail(updated);
      setSuccess(
        `Now serving token ${updated.currentlyServing?.tokenNumber || ''} (${updated.currentlyServing?.customerName || ''}).`
      );
    } catch (err) {
      setError(getErrorMessage(err, 'Could not call next customer.'));
    } finally {
      setActing(false);
    }
  };

  const handleComplete = async (appointmentId, tokenNumber) => {
    setError('');
    setSuccess('');
    setActing(true);
    try {
      const updated = await staffApi.completeAppointment(appointmentId);
      setDetail(updated);
      setSuccess(`Token ${tokenNumber} marked as completed.`);
    } catch (err) {
      setError(getErrorMessage(err, 'Could not complete appointment.'));
    } finally {
      setActing(false);
    }
  };

  const handleSkip = async (appointmentId, tokenNumber) => {
    setError('');
    setSuccess('');
    setActing(true);
    try {
      const updated = await staffApi.skipAppointment(appointmentId);
      setDetail(updated);
      setSuccess(`Token ${tokenNumber} has been skipped.`);
    } catch (err) {
      setError(getErrorMessage(err, 'Could not skip customer.'));
    } finally {
      setActing(false);
    }
  };

  const serving = detail?.currentlyServing;
  const waiting = detail?.waitingAppointments || [];
  const history = detail?.historyAppointments || [];
  const summary = detail?.summary;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Queue Management Console</h1>
          <p className="page-subtitle">
            Call the next customer, complete visits, or skip absent tokens
          </p>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          <input
            type="date"
            className="form-input"
            style={{ width: 'auto' }}
            value={date}
            onChange={(e) => {
              setDate(e.target.value);
              if (queueId) navigate('/staff/queues');
            }}
          />
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => loadQueueDetail(activeQueueId)}
            disabled={!activeQueueId || loadingDetail}
          >
            <RefreshCw size={15} />
            Refresh
          </button>
        </div>
      </div>

      <ErrorBanner message={error} onDismiss={() => setError('')} />
      <SuccessBanner message={success} onDismiss={() => setSuccess('')} />

      {loadingList ? (
        <LoadingSpinner label="Loading queues..." />
      ) : queues.length === 0 && !queueId ? (
        <EmptyState
          icon={ClipboardList}
          title="No queues available for this date"
          description="Select another date or ask an administrator to open or assign a queue."
        />
      ) : (
        <div style={{ display: 'grid', gap: 20 }}>
          {queues.length > 0 && (
            <div className="card">
              <div className="form-group">
                <label htmlFor="staff-queue-select" className="form-label">
                  Active Service Queue
                </label>
                <select
                  id="staff-queue-select"
                  className="form-select"
                  value={activeQueueId}
                  onChange={(e) => navigate(`/staff/queues/${e.target.value}`)}
                >
                  {queues.map((q) => (
                    <option key={q.id} value={q.id}>
                      {q.serviceCentreName} — {q.serviceName} ({q.queueDate}) [{q.status}] ·{' '}
                      {q.waitingCount} waiting
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {loadingDetail ? (
            <LoadingSpinner label="Loading queue counter..." />
          ) : detail ? (
            <>
              {/* Currently Serving + Call Next */}
              <div className="grid-2">
                <div className="card" style={{ borderColor: serving ? 'var(--info)' : 'var(--border)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                    <span className="stat-label">Currently Serving</span>
                    <StatusBadge status={summary?.status} />
                  </div>

                  {serving ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                        <div
                          style={{
                            padding: '12px 18px',
                            borderRadius: 12,
                            background: 'var(--info-soft)',
                            color: '#0369a1',
                            fontWeight: 800,
                            fontSize: '1.75rem',
                          }}
                        >
                          {serving.tokenNumber}
                        </div>
                        <div>
                          <div style={{ fontWeight: 700, fontSize: '1.1rem' }}>
                            {serving.customerName}
                          </div>
                          <div style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>
                            {serving.customerPhone}
                          </div>
                          {serving.notes && (
                            <div style={{ fontSize: '0.82rem', color: 'var(--text-light)', marginTop: 2 }}>
                              Note: {serving.notes}
                            </div>
                          )}
                        </div>
                      </div>

                      <div style={{ display: 'flex', gap: 10 }}>
                        <button
                          type="button"
                          className="btn btn-success"
                          style={{ flex: 1 }}
                          disabled={acting}
                          onClick={() => handleComplete(serving.id, serving.tokenNumber)}
                        >
                          <CheckCircle2 size={17} />
                          Mark Completed
                        </button>
                        <button
                          type="button"
                          className="btn btn-warning"
                          disabled={acting}
                          onClick={() => handleSkip(serving.id, serving.tokenNumber)}
                        >
                          <SkipForward size={17} />
                          Skip
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div style={{ padding: '18px 0', color: 'var(--text-muted)' }}>
                      No customer is currently being served at this counter.
                    </div>
                  )}
                </div>

                <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 14 }}>
                  <div>
                    <div className="stat-label">Queue Controls</div>
                    <h2 className="card-title" style={{ marginTop: 6 }}>
                      {summary?.serviceName}
                    </h2>
                    <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                      {waiting.length} customer(s) waiting · {summary?.completedCount || 0} completed
                      · {summary?.skippedCount || 0} skipped
                    </p>
                  </div>

                  <button
                    type="button"
                    className="btn btn-primary btn-lg"
                    disabled={
                      acting ||
                      Boolean(serving) ||
                      waiting.length === 0 ||
                      summary?.status !== 'OPEN'
                    }
                    onClick={handleCallNext}
                  >
                    <PhoneCall size={18} />
                    {serving
                      ? `Complete or Skip ${serving.tokenNumber} First`
                      : summary?.status !== 'OPEN'
                      ? 'Queue is Closed'
                      : waiting.length === 0
                      ? 'No Waiting Customers'
                      : `Call Next Customer (${waiting[0].tokenNumber})`}
                  </button>
                </div>
              </div>

              {/* Waiting List */}
              <div className="card">
                <h2 className="card-title" style={{ marginBottom: 12 }}>
                  Waiting Customers ({waiting.length})
                </h2>
                {waiting.length === 0 ? (
                  <EmptyState
                    icon={Users}
                    title="Waiting queue is empty"
                    description="New customer bookings will appear here automatically in token order."
                  />
                ) : (
                  <div className="table-wrap">
                    <table className="table">
                      <thead>
                        <tr>
                          <th>Token</th>
                          <th>Customer</th>
                          <th>Phone</th>
                          <th>Notes</th>
                          <th>Est. Wait</th>
                          <th>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {waiting.map((item) => (
                          <tr key={item.id}>
                            <td>
                              <span className="token-chip">{item.tokenNumber}</span>
                            </td>
                            <td style={{ fontWeight: 600 }}>{item.customerName}</td>
                            <td>{item.customerPhone}</td>
                            <td style={{ color: 'var(--text-muted)' }}>{item.notes || '—'}</td>
                            <td>~{item.estimatedWaitMinutes} min</td>
                            <td>
                              <button
                                type="button"
                                className="btn btn-secondary btn-sm"
                                disabled={acting}
                                onClick={() => handleSkip(item.id, item.tokenNumber)}
                              >
                                <SkipForward size={14} />
                                Skip
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Processed History */}
              {history.length > 0 && (
                <div className="card">
                  <h2 className="card-title" style={{ marginBottom: 12 }}>
                    Processed &amp; Cancelled Tokens ({history.length})
                  </h2>
                  <div className="table-wrap">
                    <table className="table">
                      <thead>
                        <tr>
                          <th>Token</th>
                          <th>Customer</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {history.map((item) => (
                          <tr key={item.id}>
                            <td>
                              <span className="token-chip">{item.tokenNumber}</span>
                            </td>
                            <td>{item.customerName}</td>
                            <td>
                              <StatusBadge status={item.status} />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </>
          ) : null}
        </div>
      )}
    </div>
  );
}
