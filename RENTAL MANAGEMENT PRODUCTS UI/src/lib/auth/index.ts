import { storage } from '@/lib/storage';

export const getToken = () => storage.get('token');
export const setToken = (token: string) => storage.set('token', token);
export const removeToken = () => storage.remove('token');
export const isTokenAvailable = () => !!getToken();

export const getRole = (): 'admin' | 'client' | null => {
  const role = storage.get('role');
  return ['admin', 'client'].includes(role || '') ? (role as any) : null;
};

export const setRole = (role: string) => storage.set('role', role);
export const removeRole = () => storage.remove('role');

export const getUsername = () => storage.get('username');
export const setUsername = (username: string) => storage.set('username', username);
export const removeUsername = () => storage.remove('username');

// Clear everything related to auth
export const clearAuth = () => {
  removeToken();
  removeRole();
  removeUsername();
};
