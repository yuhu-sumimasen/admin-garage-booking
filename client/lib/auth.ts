const AUTH_KEY = 'admin_authenticated';
const ADMIN_EMAIL_KEY = 'admin_email';

export const isAdminLoggedIn = (): boolean => {
  if (typeof window === 'undefined') return false;
  return localStorage.getItem(AUTH_KEY) === 'true';
};

export const login = (email: string, password: string): boolean => {
  const adminEmail = import.meta.env.VITE_ADMIN_EMAIL;
  const adminPassword = import.meta.env.VITE_ADMIN_PASSWORD;

  if (email === adminEmail && password === adminPassword) {
    localStorage.setItem(AUTH_KEY, 'true');
    localStorage.setItem(ADMIN_EMAIL_KEY, email);
    return true;
  }
  return false;
};

export const logout = (): void => {
  localStorage.removeItem(AUTH_KEY);
  localStorage.removeItem(ADMIN_EMAIL_KEY);
};

export const getAdminEmail = (): string | null => {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(ADMIN_EMAIL_KEY);
};
