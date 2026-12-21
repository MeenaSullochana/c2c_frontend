import { useLocation } from 'react-router-dom';

/** Same pages are served in the admin panel (/admin) and the employee mobile app (/m). */
export function useAppBase(): '/m' | '/admin' {
  const { pathname } = useLocation();
  return pathname === '/m' || pathname.startsWith('/m/') ? '/m' : '/admin';
}
