export const normalizeRole = (role) => {
  if (!role || typeof role !== 'string') return '';
  return role.trim().toLowerCase();
};

export const hasAllowedRole = (userRole, allowedRoles = []) => {
  if (!allowedRoles || allowedRoles.length === 0) return true;
  const normalizedUserRole = normalizeRole(userRole);
  return allowedRoles.some((r) => normalizeRole(r) === normalizedUserRole);
};

export const getDashboardPathForRole = (role) => {
  switch (normalizeRole(role)) {
    case 'admin':
    case 'super admin':
      return '/admin/dashboard';
    case 'teacher':
      return '/teacher/dashboard';
    case 'parent':
      return '/parent';
    case 'student':
    default:
      return '/student/dashboard';
  }
};

export const extractApiError = (error, fallback = 'Something went wrong. Please try again.') => {
  if (!error) return fallback;
  const data = error.response?.data;
  if (typeof data?.message === 'string' && data.message.trim()) return data.message;
  if (typeof data?.error === 'string' && data.error.trim()) return data.error;
  if (Array.isArray(data?.errors) && data.errors.length > 0) {
    const first = data.errors[0];
    return typeof first === 'string' ? first : first?.msg || first?.message || fallback;
  }
  if (typeof error.message === 'string' && error.message.trim()) return error.message;
  return fallback;
};

export const formatRoleLabel = (role) => {
  const r = normalizeRole(role);
  if (!r) return '';
  return r.charAt(0).toUpperCase() + r.slice(1);
};
