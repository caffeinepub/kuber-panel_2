// Auth state management using localStorage for session persistence
const USER_ID_KEY = 'kuber_user_id';
const USER_EMAIL_KEY = 'kuber_user_email';
const IS_ADMIN_KEY = 'kuber_is_admin';

export function saveSession(userId: string, email: string, isAdmin: boolean) {
  localStorage.setItem(USER_ID_KEY, userId);
  localStorage.setItem(USER_EMAIL_KEY, email);
  localStorage.setItem(IS_ADMIN_KEY, isAdmin ? 'true' : 'false');
}

export function clearSession() {
  localStorage.removeItem(USER_ID_KEY);
  localStorage.removeItem(USER_EMAIL_KEY);
  localStorage.removeItem(IS_ADMIN_KEY);
}

export function getSession(): { userId: string | null; email: string | null; isAdmin: boolean } {
  return {
    userId: localStorage.getItem(USER_ID_KEY),
    email: localStorage.getItem(USER_EMAIL_KEY),
    isAdmin: localStorage.getItem(IS_ADMIN_KEY) === 'true',
  };
}

export function isLoggedIn(): boolean {
  return !!localStorage.getItem(USER_ID_KEY);
}
