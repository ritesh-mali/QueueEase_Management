import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Building2, Clock, MapPin, Phone, Search } from 'lucide-react';
import { centreApi } from '../api/endpoints';
import { getErrorMessage } from '../api/client';
import { CategoryBadge } from '../components/StatusBadge';
import { EmptyState, ErrorBanner, LoadingSpinner } from '../components/UiStates';

const CATEGORY_OPTIONS = [
  { value: '', label: 'All Categories' },
  { value: 'HOSPITAL', label: 'Hospitals & Clinics' },
  { value: 'SALON', label: 'Salons & Wellness' },
  { value: 'BANK', label: 'Banks' },
  { value: 'GOVERNMENT', label: 'Government Offices' },
  { value: 'OTHER', label: 'Other Centres' },
];

export default function BrowseCentresPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [city, setCity] = useState('');
  const [search, setSearch] = useState('');
  const [centres, setCentres] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function loadCentres() {
      setLoading(true);
      setError('');
      try {
        const params = {};
        if (category) params.category = category;
        if (city.trim()) params.city = city.trim();
        if (search.trim()) params.search = search.trim();
        const data = await centreApi.getAll(params);
        if (active) setCentres(data);
      } catch (err) {
        if (active) setError(getErrorMessage(err, 'Failed to load service centres.'));
      } finally {
        if (active) setLoading(false);
      }
    }
    loadCentres();
    return () => {
      active = false;
    };
  }, [category, city, search]);

  const handleCategoryChange = (value) => {
    setCategory(value);
    if (value) {
      setSearchParams({ category: value });
    } else {
      setSearchParams({});
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Browse Service Centres</h1>
          <p className="page-subtitle">
            Explore hospitals, salons, banks, and citizen centres with live digital queues
          </p>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 22 }}>
        <div className="grid-3">
          <div className="form-group">
            <label htmlFor="filter-search" className="form-label">
              Search Centre
            </label>
            <div style={{ position: 'relative' }}>
              <Search
                size={16}
                style={{
                  position: 'absolute',
                  left: 11,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--text-light)',
                }}
              />
              <input
                id="filter-search"
                type="text"
                className="form-input"
                style={{ paddingLeft: 34 }}
                placeholder="Search by name or service..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="filter-category" className="form-label">
              Category
            </label>
            <select
              id="filter-category"
              className="form-select"
              value={category}
              onChange={(e) => handleCategoryChange(e.target.value)}
            >
              {CATEGORY_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="filter-city" className="form-label">
              City
            </label>
            <input
              id="filter-city"
              type="text"
              className="form-input"
              placeholder="e.g. Bengaluru, Mumbai..."
              value={city}
              onChange={(e) => setCity(e.target.value)}
            />
          </div>
        </div>
      </div>

      <ErrorBanner message={error} onDismiss={() => setError('')} />

      {loading ? (
        <LoadingSpinner label="Loading service centres..." />
      ) : centres.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="No matching service centres found"
          description="Try clearing your filters or searching another city or category."
          action={
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                handleCategoryChange('');
                setCity('');
                setSearch('');
              }}
            >
              Reset Filters
            </button>
          }
        />
      ) : (
        <div className="grid-2">
          {centres.map((centre) => (
            <div key={centre.id} className="card card-hover" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                <div>
                  <CategoryBadge category={centre.category} />
                  <h2 className="card-title" style={{ marginTop: 8, fontSize: '1.18rem' }}>
                    {centre.name}
                  </h2>
                </div>
                <Link to={`/book/${centre.id}`} className="btn btn-primary btn-sm">
                  Book Appointment
                </Link>
              </div>

              {centre.description && (
                <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                  {centre.description}
                </p>
              )}

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <MapPin size={15} />
                  {centre.address}, {centre.city}
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <Clock size={15} />
                  {centre.openingTime?.slice(0, 5)} – {centre.closingTime?.slice(0, 5)}
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <Phone size={15} />
                  {centre.phone}
                </span>
              </div>

              {centre.services && centre.services.length > 0 && (
                <div style={{ borderTop: '1px solid var(--border)', paddingTop: 12 }}>
                  <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-light)', textTransform: 'uppercase', marginBottom: 8 }}>
                    Available Services ({centre.services.length})
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {centre.services.map((svc) => (
                      <Link
                        key={svc.id}
                        to={`/book/${centre.id}?serviceId=${svc.id}`}
                        style={{
                          padding: '6px 10px',
                          borderRadius: 8,
                          background: 'var(--surface-subtle)',
                          border: '1px solid var(--border)',
                          fontSize: '0.82rem',
                          fontWeight: 500,
                        }}
                      >
                        {svc.name} · <span style={{ color: 'var(--primary)' }}>{svc.estimatedDurationMinutes}m</span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
