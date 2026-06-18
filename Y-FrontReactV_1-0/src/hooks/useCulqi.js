// useCulqi.js
import { useEffect } from 'react';

export const useCulqi = (onToken) => {
  useEffect(() => {
    const existing = document.getElementById('culqi-script');
    if (existing) existing.remove();

    const script = document.createElement('script');
    script.id = 'culqi-script';
    script.src = 'https://js.culqi.com/checkout-js';
    script.async = true;
    document.body.appendChild(script);

    return () => script.remove();
  }, []);

  useEffect(() => {
    window.culqi = () => {
      if (window.Culqi?.token) onToken(window.Culqi.token);
      else console.error('[Culqi] error:', window.Culqi?.error);
    };
    return () => { window.culqi = null; };
  }, [onToken]);
};