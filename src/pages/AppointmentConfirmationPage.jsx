import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { CheckCircle2, Clock, MapPin, Radio, Ticket } from 'lucide-react';
import { appointmentApi } from '../api/endpoints';
import { getErrorMessage } from '../api/client';
import { StatusBadge } from '../components/StatusBadge';
import { ErrorBanner, LoadingSpinner } from '../components/UiStates';

export default function AppointmentConfirmationPage() {
  const { id } = useParams();
  const location = useLocation();
  const [appointment, setAppointment] = useState(location.state?.appointment || null);
  const [loading, setLoading] = useState(!location.state?.appointment);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    appointmentApi
      .getById(id)
      .then((data) => {
        if (active) setAppointment(data);
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err, 'Unable to load appointment confirmation.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) return <LoadingSpinner label="Loading your digital token..." />;
  if (error) return <ErrorBanner message={error} />;
  if (!appointment) return null;

  return (
    <div style={{ maxWidth: 620, margin: '0 auto' }}>
      <div style={{ textAlign: 'center', marginBottom: 20 }}>
        <div
          style={{
            width: 56,
            height: 56,
            borderRadius: '50%',
            background: 'var(--success-soft)',
            color: 'var(--success)',
            display: 'inline-grid',
            placeItems: 'center',
            marginBottom: 10,
          }}
        >
          <CheckCircle2 size={30} />
        </div>
        <h1 className="page-title">Appointment Confirmed!</h1>
        <p className="page-subtitle">
          Your digital token has been generated. No need to wait physically in line.
        </p>
      </div>

      <div className="token-display-hero" style={{ marginBottom: 20 }}>
        <div style={{ fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.08em', opacity: 0.85 }}>
          Your Digital Token
        </div>
        <div className="token-display-number">{appointment.tokenNumber}</div>
        <div style={{ fontSize: '0.95rem', opacity: 0.92 }}>
          {appointment.serviceName} · {appointment.appointmentDate}
        </div>
      </div>

      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ color: 'var(--text-muted)' }}>Status</span>
          <StatusBadge status={appointment.status} />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 6 }}>
            <MapPin size={16} /> Service Centre
          </span>
          <strong>{appointment.serviceCentreName}</strong>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 6 }}>
            <Ticket size={16} /> Current Queue Position
          </span>
          <strong>
            {appointment.status === 'WAITING'
              ? `#${appointment.queuePosition} (${appointment.peopleAhead} ahead)`
              : appointment.status}
          </strong>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 6 }}>
            <Clock size={16} /> Estimated Waiting Time
          </span>
          <strong style={{ color: 'var(--primary)' }}>
            {appointment.estimatedWaitMinutes != null
              ? `~${appointment.estimatedWaitMinutes} minutes`
              : '—'}
          </strong>
        </div>
        {appointment.notes && (
          <div style={{ borderTop: '1px solid var(--border)', paddingTop: 10, fontSize: '0.9rem', color: 'var(--text-muted)' }}>
            <strong>Notes:</strong> {appointment.notes}
          </div>
        )}

        <div style={{ display: 'flex', gap: 10, marginTop: 8, flexWrap: 'wrap' }}>
          <Link to={`/queue-tracking/${appointment.id}`} className="btn btn-primary" style={{ flex: 1 }}>
            <Radio size={17} />
            Track Live Queue
          </Link>
          <Link to="/customer/appointments" className="btn btn-secondary" style={{ flex: 1 }}>
            My Appointments
          </Link>
        </div>
      </div>
    </div>
  );
}
