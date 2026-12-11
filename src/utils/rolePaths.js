export function getDashboardPath(role) {
  if (role === 'ADMIN') return '/admin/dashboard';
  if (role === 'STAFF') return '/staff/dashboard';
  return '/customer/dashboard';
}
