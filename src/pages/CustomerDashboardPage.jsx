import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarCheck, Clock, PlusCircle, Radio, Ticket } from 'lucide-react';
import { appointmentApi } from '../api/endpoints';
import { getErrorMessage } from '../api/client';
import { useAuth } from '../context/authContextValue';
import { StatusBadge } from '../components/StatusBadge';
import { EmptyState, ErrorBanner, LoadingSpinner, StatCard } from '../components/UiStates';

export default function CustomerDashboardPage() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    appointmentApi
      .getMy()
      .then((data) => {
        if (active) setAppointments(data);
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err, 'Failed to load your appointments.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const activeAppointments = appointments.filter(
    (a) => a.status === 'WAITING' || a.status === 'SERVING'
  );
  const completedCount = appointments.filter((a) => a.status === 'COMPLETED').length;
  const nextAppt = activeAppointments[0];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Hello, {user?.fullName}</h1>
          <p className="page-subtitle">
            Track your active digital tokens, waiting times, and recent bookings
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <Link to="/centres" className="btn btn-secondary">
            Browse Centres
          </Link>
          <Link to="/book" className="btn btn-primary">
            <PlusCircle size={17} />
            Book Appointment
          </Link>
        </div>
      </div>

      <ErrorBanner message={error} onDismiss={() => setError('')} />

      {loading ? (
        <LoadingSpinner label="Loading your dashboard..." />
      ) : (
        <>
          <div className="grid-4" style={{ marginBottom: 24 }}>
            <StatCard
              label="Active Tokens"
              value={activeAppointments.length}
              icon={Ticket}
              hint="Waiting or serving now"
            />
            <StatCard
              label="Total Bookings"
              value={appointments.length}
              icon={CalendarCheck}
            />
            <StatCard label="Completed Visits" value={completedCount} icon={Clock} />
            <StatCard
              label="Next Queue Position"
              value={
                nextAppt
                  ? nextAppt.status === 'SERVING'
                    ? 'Serving!'
                    : `#${nextAppt.queuePosition}`
                  : '—'
              }
              icon={Radio}
              hint={nextAppt ? nextAppt.tokenNumber : 'No active queue'}
            />
          </div>

          <div className="card" style={{ marginBottom: 24 }}>
            <div className="page-header" style={{ marginBottom: 14 }}>
              <div>
                <h2 className="card-title">Active Digital Tokens</h2>
                <p className="page-subtitle">Live queue status for your upcoming visits</p>
              </div>
              <Link to="/queue-tracking" className="btn btn-secondary btn-sm">
                Open Live Tracker
              </Link>
            </div>

            {activeAppointments.length === 0 ? (
              <EmptyState
                icon={Ticket}
                title="No active appointments"
                description="Book an appointment at a hospital, salon, bank, or government office to receive a digital token."
                action={
                  <Link to="/book" className="btn btn-primary btn-sm">
                    Book New Appointment
                  </Link>
                }
              />
            ) : (
              <div className="grid-2">
                {activeAppointments.map((appt) => (
                  <div
                    key={appt.id}
                    className="card"
                    style={{
                      background: 'var(--surface-subtle)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 12,
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span className="token-chip">{appt.tokenNumber}</span>
                      <StatusBadge status={appt.status} />
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '1.02rem' }}>
                        {appt.serviceName}
                      </div>
                      <div style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
                        {appt.serviceCentreName} · {appt.appointmentDate}
                      </div>
                    </div>
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(3, 1fr)',
                        gap: 8,
                        padding: '10px 12px',
                        background: '#fff',
                        borderRadius: 10,
                        border: '1px solid var(--border)',
                        textAlign: 'center',
                      }}
                    >
                      <div>
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-light)', fontWeight: 600 }}>
                          SERVING NOW
                        </div>
                        <div style={{ fontWeight: 800, color: 'var(--info)' }}>
                          {appt.currentlyServingToken || '—'}
                        </div>
                      </div>
                      <div>
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-light)', fontWeight: 600 }}>
                          POSITION
                        </div>
                        <div style={{ fontWeight: 800 }}>
                          {appt.status === 'SERVING' ? 'Your Turn' : `#${appt.queuePosition}`}
                        </div>
                      </div>
                      <div>
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-light)', fontWeight: 600 }}>
                          EST. WAIT
                        </div>
                        <div style={{ fontWeight: 800, color: 'var(--primary)' }}>
                          {appt.estimatedWaitMinutes ?? 0} min
                        </div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <Link
                        to={`/queue-tracking/${appt.id}`}
                        className="btn btn-primary btn-sm"
                        style={{ flex: 1 }}
                      >
                        Track Live Queue
                      </Link>
                      <Link
                        to={`/appointments/${appt.id}/confirmation`}
                        className="btn btn-secondary btn-sm"
                      >
                        Token Pass
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card">
            <div className="page-header" style={{ marginBottom: 14 }}>
              <h2 className="card-title">Recent Appointment History</h2>
              <Link to="/customer/appointments" className="btn btn-secondary btn-sm">
                View All Appointments
              </Link>
            </div>
            {appointments.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', margin: 0 }}>No appointment history yet.</p>
            ) : (
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Token</th>
                      <th>Service Centre</th>
                      <th>Service</th>
                      <th>Date</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {appointments.slice(0, 5).map((appt) => (
                      <tr key={appt.id}>
                        <td>
                          <span className="token-chip">{appt.tokenNumber}</span>
                        </td>
                        <td>{appt.serviceCentreName}</td>
                        <td>{appt.serviceName}</td>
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
        </>
      )}
    </div>
  );
}
