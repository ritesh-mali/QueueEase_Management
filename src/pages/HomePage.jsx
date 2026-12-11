import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  Clock,
  Hospital,
  Landmark,
  Scissors,
  ShieldCheck,
  Sparkles,
  Ticket,
} from 'lucide-react';
import { centreApi } from '../api/endpoints';
import { useAuth } from '../context/authContextValue';
import { CategoryBadge } from '../components/StatusBadge';
import { getDashboardPath } from '../utils/rolePaths';

const CATEGORIES = [
  { key: 'HOSPITAL', label: 'Hospitals & Clinics', icon: Hospital, desc: 'OPD, labs & consultations' },
  { key: 'SALON', label: 'Salons & Wellness', icon: Scissors, desc: 'Hair, grooming & spa' },
  { key: 'BANK', label: 'Banks & Finance', icon: Landmark, desc: 'KYC, loans & teller desks' },
  { key: 'GOVERNMENT', label: 'Government Offices', icon: Building2, desc: 'Passports, licenses & civic desks' },
  { key: 'OTHER', label: 'Service Centres', icon: Sparkles, desc: 'Tech support & warranty hubs' },
];

export default function HomePage() {
  const { user } = useAuth();
  const [centres, setCentres] = useState([]);
  const [loadingCentres, setLoadingCentres] = useState(true);

  useEffect(() => {
    let active = true;
    centreApi
      .getAll()
      .then((data) => {
        if (active) setCentres(data.slice(0, 3));
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingCentres(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      <section className="hero">
        <span
          className="badge"
          style={{
            background: 'rgba(255,255,255,0.14)',
            color: '#e0e7ff',
            marginBottom: 8,
          }}
        >
          Smart Digital Queue &amp; Appointment Platform
        </span>
        <h1 className="hero-title">Skip the physical waiting room with QueueEase</h1>
        <p className="hero-subtitle">
          Book appointments online across hospitals, salons, banks, and government offices. Receive
          an instant digital token, track your live queue position, and arrive right on time.
        </p>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <Link to="/centres" className="btn btn-primary btn-lg">
            Browse Service Centres
            <ArrowRight size={18} />
          </Link>
          {user ? (
            <Link to={getDashboardPath(user.role)} className="btn btn-secondary btn-lg">
              Go to My Dashboard
            </Link>
          ) : (
            <Link to="/register" className="btn btn-secondary btn-lg">
              Create Free Account
            </Link>
          )}
        </div>
      </section>

      <section style={{ marginBottom: 34 }}>
        <div className="page-header" style={{ marginBottom: 16 }}>
          <div>
            <h2 style={{ margin: 0, fontSize: '1.3rem', fontWeight: 700 }}>
              Supported Service Sectors
            </h2>
            <p className="page-subtitle">Choose a category to explore available centres</p>
          </div>
        </div>
        <div className="grid-3">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            return (
              <Link
                key={cat.key}
                to={`/centres?category=${cat.key}`}
                className="card card-hover"
                style={{ display: 'flex', alignItems: 'center', gap: 14 }}
              >
                <div className="stat-icon">
                  <Icon size={22} />
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '1rem' }}>{cat.label}</div>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.86rem' }}>{cat.desc}</div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <section style={{ marginBottom: 34 }}>
        <div className="grid-3">
          <div className="card">
            <div className="stat-icon" style={{ marginBottom: 12 }}>
              <Ticket size={20} />
            </div>
            <h3 className="card-title">Instant Digital Tokens</h3>
            <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              Sequential tokens like T-001 and T-002 generated safely per service and date with zero
              duplicates.
            </p>
          </div>
          <div className="card">
            <div className="stat-icon" style={{ marginBottom: 12 }}>
              <Clock size={20} />
            </div>
            <h3 className="card-title">Live Wait-Time Estimates</h3>
            <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              Monitor currently serving tokens, people ahead of you, and accurate estimated waiting
              times in real time.
            </p>
          </div>
          <div className="card">
            <div className="stat-icon" style={{ marginBottom: 12 }}>
              <ShieldCheck size={20} />
            </div>
            <h3 className="card-title">Role-Based Operations</h3>
            <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              Dedicated portals for Customers, Front-Desk Staff, and Centre Administrators powered
              by JWT security.
            </p>
          </div>
        </div>
      </section>

      <section>
        <div className="page-header" style={{ marginBottom: 16 }}>
          <div>
            <h2 style={{ margin: 0, fontSize: '1.3rem', fontWeight: 700 }}>Featured Centres</h2>
            <p className="page-subtitle">Book your slot in under 30 seconds</p>
          </div>
          <Link to="/centres" className="btn btn-secondary btn-sm">
            View All Centres
          </Link>
        </div>

        {loadingCentres ? (
          <div className="card" style={{ color: 'var(--text-muted)' }}>
            Loading featured service centres...
          </div>
        ) : centres.length === 0 ? (
          <div className="card" style={{ color: 'var(--text-muted)' }}>
            No active service centres available right now.
          </div>
        ) : (
          <div className="grid-3">
            {centres.map((centre) => (
              <div key={centre.id} className="card card-hover" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 14 }}>
                <div>
                  <CategoryBadge category={centre.category} />
                  <h3 className="card-title" style={{ marginTop: 10 }}>
                    {centre.name}
                  </h3>
                  <p style={{ margin: '0 0 10px', color: 'var(--text-muted)', fontSize: '0.88rem' }}>
                    {centre.description}
                  </p>
                  <div style={{ fontSize: '0.83rem', color: 'var(--text-light)' }}>
                    {centre.address}, {centre.city}
                  </div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 10, borderTop: '1px solid var(--border)' }}>
                  <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-muted)' }}>
                    {centre.serviceCount} services
                  </span>
                  <Link to={`/book/${centre.id}`} className="btn btn-primary btn-sm">
                    Book Token
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
