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
  const detailList = Array.isArray(data?.errors) && data.errors.length > 0
    ? data.errors
    : Array.isArray(data?.details) && data.details.length > 0
      ? data.details
      : null;

  if (detailList) {
    const isGenericMessage =
      typeof data?.message !== 'string' ||
      !data.message.trim() ||
      /^(validation (error|failed)|bad request|invalid input)$/i.test(data.message.trim());
    if (isGenericMessage) {
      const first = detailList[0];
      const detailMsg = typeof first === 'string' ? first : first?.message || first?.msg;
      if (typeof detailMsg === 'string' && detailMsg.trim()) return detailMsg;
    }
  }

  if (typeof data?.message === 'string' && data.message.trim()) return data.message;
  if (typeof data?.error === 'string' && data.error.trim()) return data.error;
  if (typeof data?.error?.message === 'string' && data.error.message.trim()) return data.error.message;
  if (detailList) {
    const first = detailList[0];
    const detailMsg = typeof first === 'string' ? first : first?.msg || first?.message;
    if (typeof detailMsg === 'string' && detailMsg.trim()) return detailMsg;
  }
  if (error.code === 'ECONNABORTED') {
    return 'Request timed out. The server may be waking up — please try again.';
  }
  if (!error.response && error.message === 'Network Error') {
    return 'Unable to reach the server. Please check your connection and try again.';
  }
  if (typeof error.message === 'string' && error.message.trim()) return error.message;
  return fallback;
};

export const formatRoleLabel = (role) => {
  const r = normalizeRole(role);
  if (!r) return '';
  return r.charAt(0).toUpperCase() + r.slice(1);
};
