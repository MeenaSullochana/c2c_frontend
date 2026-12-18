import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import './index.css';

/**
 * Public MoneyZone marketing site shell.
 * CSS is scoped under `.mz-site` so admin Tailwind styles stay intact.
 */
export function WebsiteShell() {
  const location = useLocation();

  useEffect(() => {
    document.documentElement.classList.add('mz-site-active');
    return () => {
      document.documentElement.classList.remove('mz-site-active');
      document.title = 'MoneyZone Financial Services';
    };
  }, []);

  useEffect(() => {
    if (location.hash) {
      const id = location.hash.slice(1);
      const target = document.getElementById(id);
      if (target) {
        target.scrollIntoView();
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [location.pathname, location.hash]);

  return (
    <div className="mz-site">
      <Outlet />
    </div>
  );
}
