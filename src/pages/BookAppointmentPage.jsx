import { useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Calendar, CheckCircle2, Clock, Users } from 'lucide-react';
import { appointmentApi, centreApi, queueApi } from '../api/endpoints';
import { getErrorMessage } from '../api/client';
import { useAuth } from '../context/authContextValue';
import { StatusBadge } from '../components/StatusBadge';
import { ErrorBanner, LoadingSpinner } from '../components/UiStates';

function todayIso() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export default function BookAppointmentPage() {
  const { centreId: paramCentreId } = useParams();
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [centres, setCentres] = useState([]);
  const [selectedCentreId, setSelectedCentreId] = useState(paramCentreId || '');
  const [selectedServiceId, setSelectedServiceId] = useState(searchParams.get('serviceId') || '');
  const [appointmentDate, setAppointmentDate] = useState(todayIso());
  const [notes, setNotes] = useState('');

  const [queuePreview, setQueuePreview] = useState(null);
  const [loadingCentres, setLoadingCentres] = useState(true);
  const [loadingPreview, setLoadingPreview] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const queryServiceId = searchParams.get('serviceId') || '';

  useEffect(() => {
    let active = true;
    centreApi
      .getAll()
      .then((data) => {
        if (!active) return;
        setCentres(data);
        const initialCentre =
          paramCentreId || (data.length > 0 ? String(data[0].id) : '');
        setSelectedCentreId((prev) => prev || initialCentre);
        const targetCentre = data.find((c) => String(c.id) === String(initialCentre));
        const svcList = targetCentre?.services || [];
        if (svcList.length > 0) {
          const matchesQuery = svcList.some((s) => String(s.id) === String(queryServiceId));
          setSelectedServiceId(matchesQuery ? String(queryServiceId) : String(svcList[0].id));
        }
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err, 'Unable to load service centres.'));
      })
      .finally(() => {
        if (active) setLoadingCentres(false);
      });
    return () => {
      active = false;
    };
  }, [paramCentreId, queryServiceId]);

  const currentCentre = centres.find((c) => String(c.id) === String(selectedCentreId));
  const services = currentCentre?.services || [];

  const handleCentreChange = (newCentreId) => {
    setSelectedCentreId(newCentreId);
    const nextCentre = centres.find((c) => String(c.id) === String(newCentreId));
    const nextServices = nextCentre?.services || [];
    setSelectedServiceId(nextServices[0] ? String(nextServices[0].id) : '');
  };

  useEffect(() => {
    if (!selectedServiceId || !appointmentDate) {
      return;
    }
    let active = true;
    queueApi
      .getPublicStatus(selectedServiceId, appointmentDate)
      .then((data) => {
        if (active) setQueuePreview(data);
      })
      .catch(() => {
        if (active) setQueuePreview(null);
      })
      .finally(() => {
        if (active) setLoadingPreview(false);
      });
    return () => {
      active = false;
    };
  }, [selectedServiceId, appointmentDate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!user) {
      navigate('/login', { state: { from: `/book/${selectedCentreId}` } });
      return;
    }

    if (!selectedServiceId) {
      setError('Please select a service to book.');
      return;
    }
    if (!appointmentDate || appointmentDate < todayIso()) {
      setError('Please choose today or a future date.');
      return;
    }

    setSubmitting(true);
    try {
      const created = await appointmentApi.book({
        serviceId: Number(selectedServiceId),
        appointmentDate,
        notes: notes.trim() || null,
      });
      navigate(`/appointments/${created.id}/confirmation`, { state: { appointment: created } });
    } catch (err) {
      setError(getErrorMessage(err, 'Could not complete booking.'));
    } finally {
      setSubmitting(false);
    }
  };

  const selectedService = services.find((s) => String(s.id) === String(selectedServiceId));

  if (loadingCentres) {
    return <LoadingSpinner label="Loading booking options..." />;
  }

  return (
    <div style={{ maxWidth: 880, margin: '0 auto' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Book Appointment</h1>
          <p className="page-subtitle">
            Select a centre, service, and date to generate your digital queue token
          </p>
        </div>
      </div>

      <ErrorBanner message={error} onDismiss={() => setError('')} />

      {!user && (
        <div className="alert alert-info">
          You can preview live queue wait times below. Sign in as a customer when you are ready to
          confirm your token.
        </div>
      )}

      <div className="grid-2" style={{ alignItems: 'start' }}>
        <form onSubmit={handleSubmit} className="card form-grid">
          <div className="form-group">
            <label htmlFor="book-centre" className="form-label">
              Service Centre
            </label>
            <select
              id="book-centre"
              className="form-select"
              value={selectedCentreId}
              onChange={(e) => handleCentreChange(e.target.value)}
              required
            >
              <option value="">-- Select Service Centre --</option>
              {centres.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.city})
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="book-service" className="form-label">
              Service
            </label>
            <select
              id="book-service"
              className="form-select"
              value={selectedServiceId}
              onChange={(e) => setSelectedServiceId(e.target.value)}
              disabled={services.length === 0}
              required
            >
              {services.length === 0 ? (
                <option value="">No active services at this centre</option>
              ) : (
                services.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} (~{s.estimatedDurationMinutes} min)
                  </option>
                ))
              )}
            </select>
            {selectedService?.description && (
              <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                {selectedService.description}
              </span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="book-date" className="form-label">
              Appointment Date
            </label>
            <input
              id="book-date"
              type="date"
              className="form-input"
              min={todayIso()}
              value={appointmentDate}
              onChange={(e) => setAppointmentDate(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="book-notes" className="form-label">
              Notes (Optional)
            </label>
            <textarea
              id="book-notes"
              className="form-textarea"
              rows={3}
              maxLength={500}
              placeholder="Any details for the counter staff (optional)"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-lg"
            disabled={
              submitting ||
              !selectedServiceId ||
              (queuePreview && queuePreview.status === 'CLOSED')
            }
          >
            <CheckCircle2 size={18} />
            {submitting
              ? 'Generating Token...'
              : !user
              ? 'Sign In to Confirm Token'
              : queuePreview?.status === 'CLOSED'
              ? 'Queue Closed for Selected Date'
              : 'Confirm & Get Digital Token'}
          </button>
        </form>

        <div className="card">
          <h2 className="card-title" style={{ marginBottom: 14 }}>
            Live Queue Preview
          </h2>
          {loadingPreview ? (
            <LoadingSpinner label="Checking queue status..." />
          ) : !queuePreview ? (
            <p style={{ color: 'var(--text-muted)' }}>
              Select a service and date to preview live queue availability.
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontWeight: 600 }}>Queue Status</span>
                <StatusBadge status={queuePreview.status} />
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: 12,
                }}
              >
                <div
                  style={{
                    padding: 14,
                    borderRadius: 10,
                    background: 'var(--surface-subtle)',
                    border: '1px solid var(--border)',
                  }}
                >
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-light)', fontWeight: 700 }}>
                    SERVING NOW
                  </div>
                  <div style={{ fontSize: '1.35rem', fontWeight: 800, marginTop: 4, color: 'var(--info)' }}>
                    {queuePreview.currentlyServingToken || 'None yet'}
                  </div>
                </div>

                <div
                  style={{
                    padding: 14,
                    borderRadius: 10,
                    background: 'var(--surface-subtle)',
                    border: '1px solid var(--border)',
                  }}
                >
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-light)', fontWeight: 700 }}>
                    WAITING IN QUEUE
                  </div>
                  <div style={{ fontSize: '1.35rem', fontWeight: 800, marginTop: 4, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Users size={18} />
                    {queuePreview.waitingCount}
                  </div>
                </div>
              </div>

              <div
                style={{
                  padding: 14,
                  borderRadius: 10,
                  background: 'var(--primary-soft)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600, color: 'var(--primary)' }}>
                  <Clock size={18} />
                  Estimated Wait if Booked Now
                </span>
                <strong style={{ fontSize: '1.15rem', color: 'var(--primary)' }}>
                  ~{queuePreview.estimatedWaitMinutesForNewBooking} min
                </strong>
              </div>

              <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 6 }}>
                <Calendar size={15} />
                Tokens issued so far on {queuePreview.queueDate}: {queuePreview.lastTokenNumber} /{' '}
                {queuePreview.maxDailyTokens}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
