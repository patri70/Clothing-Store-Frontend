const API_BASE = import.meta.env.VITE_API_URL || `https://${window.location.hostname}:8443`;

export const apiFetch = async (endpoint: string, options: RequestInit = {}) => {
  const token = localStorage.getItem('vanes_token');
  
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  if (response.status === 401) {
    // Handle unauthorized - maybe trigger logout or redirect
    localStorage.removeItem('vanes_user');
    localStorage.removeItem('vanes_token');
    window.location.href = '/login';
  }

  return response;
};

export default API_BASE;
