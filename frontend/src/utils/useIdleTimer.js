// frontend/src/utils/useIdleTimer.js
import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

export default function useIdleTimer({ timeout = 1000 * 60 * 15 } = {}) {
  // default 15 minutes
  const timer = useRef(null);
  const navigate = useNavigate();

  const reset = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      // auto logout
      localStorage.removeItem('access_token');
      localStorage.removeItem('refresh_token');
      alert('Logged out due to inactivity.');
      navigate('/login');
    }, timeout);
  };

  useEffect(() => {
    const events = ['mousemove', 'keydown', 'wheel', 'touchstart'];
    events.forEach(e => window.addEventListener(e, reset));
    // start
    reset();
    return () => {
      if (timer.current) clearTimeout(timer.current);
      events.forEach(e => window.removeEventListener(e, reset));
    };
  }, []);

  return { reset };
}
