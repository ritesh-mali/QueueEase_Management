import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, PlusCircle, Radio, XCircle } from 'lucide-react';
import { appointmentApi } from '../api/endpoints';
import { getErrorMessage } from '../api/client';
import { StatusBadge } from '../components/StatusBadge';
import {
  EmptyState,
  ErrorBanner,
  LoadingSpinner,
  SuccessBanner,
} from '../components/UiStates';

const STATUS_FILTERS = ['ALL', 'WAITING', 'SERVING', 'COMPLETED', 'SKIPPED', 'CANCELLED'];

export default function MyAppointmentsPage() {
  const [appointments, setAppointments] = useState([]);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [cancellingId, setCancellingId] = useState(null);

  useEffect(() => {
    let active = true;
    appointmentApi
      .getMy()
      .then((data) => {
        if (active) setAppointments(data);
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err, 'Failed to fetch your appointments.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleCancel = async (appt) => {
    setError('');
    setSuccess('');
    setCancellingId(appt.id);
    try {
      const updated = await appointmentApi.cancel(appt.id);
      setAppointments((prev) => prev.map((item) => (item.id === appt.id ? updated : item)));
      setSuccess(`Appointment ${appt.tokenNumber} has been cancelled.`);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to cancel appointment.'));
    } finally {
      setCancellingId(null);
    }
  };

  const filtered =
    statusFilter === 'ALL'
      ? appointments
      : appointments.filter((a) => a.status === statusFilter);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">My Appointments</h1>
          <p className="page-subtitle">
            View your digital tokens, track live wait times, or cancel eligible bookings
          </p>
        </div>
        <Link to="/book" className="btn btn-primary">
          <PlusCircle size={17} />
          Book Appointment
        </Link>
      </div>

      <ErrorBanner message={error} onDismiss={() => setError('')} />
      <SuccessBanner message={success} onDismiss={() => setSuccess('')} />

      <div className="toolbar">
        {STATUS_FILTERS.map((st) => (
          <button
            key={st}
            type="button"
            className={`btn btn-sm ${statusFilter === st ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setStatusFilter(st)}
          >
            {st}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingSpinner label="Loading appointments..." />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title="No appointments found"
          description={
            statusFilter === 'ALL'
              ? 'You have not booked any appointments yet.'
              : `You have no appointments with status ${statusFilter}.`
          }
          action={
            <Link to="/centres" className="btn btn-primary btn-sm">
              Browse Service Centres
            </Link>
          }
        />
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Token</th>
                <th>Centre &amp; Service</th>
                <th>Date</th>
                <th>Position / Wait</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((appt) => (
                <tr key={appt.id}>
                  <td>
                    <span className="token-chip">{appt.tokenNumber}</span>
                  </td>
                  <td>
                    <div style={{ fontWeight: 700 }}>{appt.serviceName}</div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                      {appt.serviceCentreName}
                    </div>
                  </td>
                  <td>{appt.appointmentDate}</td>
                  <td>
                    {appt.status === 'WAITING' ? (
                      <div>
                        <strong>#{appt.queuePosition}</strong> in line ·{' '}
                        <span style={{ color: 'var(--primary)', fontWeight: 600 }}>
                          ~{appt.estimatedWaitMinutes} min
                        </span>
                      </div>
                    ) : appt.status === 'SERVING' ? (
                      <strong style={{ color: 'var(--info)' }}>Serving Now!</strong>
                    ) : (
                      <span style={{ color: 'var(--text-light)' }}>—</span>
                    )}
                  </td>
                  <td>
                    <StatusBadge status={appt.status} />
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      {(appt.status === 'WAITING' || appt.status === 'SERVING') && (
                        <Link
                          to={`/queue-tracking/${appt.id}`}
                          className="btn btn-secondary btn-sm"
                        >
                          <Radio size={14} />
                          Track
                        </Link>
                      )}
                      {appt.status === 'WAITING' && (
                        <button
                          type="button"
                          className="btn btn-danger-outline btn-sm"
                          disabled={cancellingId === appt.id}
                          onClick={() => handleCancel(appt)}
                        >
                          <XCircle size={14} />
                          {cancellingId === appt.id ? 'Cancelling...' : 'Cancel'}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
