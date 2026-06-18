import { useState, useEffect } from 'react';

const getTime = (hours) => {
  const diff = Math.max(
    0,
    hours * 3600000 - (Date.now() % (hours * 3600000))
  );
  return {
    h: Math.floor(diff / 3600000),
    m: Math.floor((diff % 3600000) / 60000),
    s: Math.floor((diff % 60000) / 1000),
  };
};

const useCountdown = (hours = 6) => {
  const [time, setTime] = useState(() => getTime(hours));

  useEffect(() => {
    const interval = setInterval(() => {
      setTime(getTime(hours));
    }, 1000);
    return () => clearInterval(interval);
  }, [hours]);

  return time;
};

export default useCountdown;