/**
 * Configuración del backend.
 *
 * Para pasar a producción solo cambia BACKEND_URL por la URL pública del
 * servidor (por ejemplo: 'https://api.tudominio.com').
 * Todo el resto de la app consume API_URL, así que no hay que tocar nada más.
 */
export const BACKEND_URL = 'http://mandados.test';

export const API_URL = `${BACKEND_URL}/api`;

export const AUTH_ENDPOINTS = {
  login: `${API_URL}/auth/login`,
  register: `${API_URL}/auth/register`,
  logout: `${API_URL}/auth/logout`,
  me: `${API_URL}/auth/me`,
} as const;
