import { useEffect, useState } from 'react';
import { useOs } from '@/store/os';

function useClock() {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  return now;
}

export function LockScreen() {
  const { d } = useOs();
  const now = useClock();
  const time = now.toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' });
  const date = now.toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <div className="lock-screen" onClick={() => d({ type: 'UNLOCK' })} role="button" aria-label="Sblocca">
      <div className="lock-inner">
        <div className="lock-clock">{time}</div>
        <div className="lock-date">{date}</div>
        <div className="lock-user">
          <div className="lock-avatar">V</div>
          <div className="lock-name">Vittorio</div>
          <div className="lock-hint">Clicca ovunque per accedere</div>
        </div>
      </div>
    </div>
  );
}
