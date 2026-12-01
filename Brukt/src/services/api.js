import { getToken, logout } from './auth.js';
import { BASE_URL } from '../config/api.js';
export { BASE_URL } from '../config/api.js';
export async function apiRequest(endpoint, options = {}) {
  const response = await fetch(`${BASE_URL}${endpoint}`, { ...options, headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}`, ...options.headers } });
  const data = await response.json().catch(() => ({}));
  if (response.status === 401) { logout(); window.location.assign('/login'); throw new Error('Sesión expirada'); }
  if (!response.ok) throw new Error(data.error || 'Error al comunicarse con el servidor');
  return data;
}
