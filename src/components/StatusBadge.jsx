export function StatusBadge({ status }) {
  if (!status) return null;
  const normalized = String(status).toUpperCase();
  const classMap = {
    WAITING: 'badge badge-waiting',
    SERVING: 'badge badge-serving',
    COMPLETED: 'badge badge-completed',
    CANCELLED: 'badge badge-cancelled',
    SKIPPED: 'badge badge-skipped',
    OPEN: 'badge badge-open',
    CLOSED: 'badge badge-closed',
    ACTIVE: 'badge badge-active',
    INACTIVE: 'badge badge-inactive',
  };
  return <span className={classMap[normalized] || 'badge badge-neutral'}>{normalized}</span>;
}

export function CategoryBadge({ category }) {
  if (!category) return null;
  const labels = {
    HOSPITAL: 'Hospital & Clinic',
    SALON: 'Salon & Wellness',
    BANK: 'Banking',
    GOVERNMENT: 'Government Office',
    OTHER: 'Service Centre',
  };
  return <span className="badge badge-category">{labels[category] || category}</span>;
}
