import { useEffect, useState } from 'react';
import { Gamepad2, Cpu, MemoryStick, Activity } from 'lucide-react';
import { useOs } from '@/store/os';

export function GameModeOverlay() {
  const { s } = useOs();
  const [stats, setStats] = useState({ cpu: 22, gpu: 45, fps: 60, ram: 6.2 });

  useEffect(() => {
    if (!s.settings.gameMode) return;
    const id = setInterval(() => {
      setStats({
        cpu: 30 + Math.round(Math.random() * 25),
        gpu: 55 + Math.round(Math.random() * 35),
        fps: 58 + Math.round(Math.random() * 6),
        ram: 6 + Math.random() * 2,
      });
    }, 1000);
    return () => clearInterval(id);
  }, [s.settings.gameMode]);

  if (!s.settings.gameMode) return null;

  return (
    <div className="gm-overlay" role="status" aria-label="Modalità Gaming attiva">
      <div className="gm-head"><Gamepad2 size={13} /> GAME MODE</div>
      <div className="gm-row"><Activity size={11} /><span>FPS</span><strong>{stats.fps}</strong></div>
      <div className="gm-row"><Cpu size={11} /><span>CPU</span><strong>{stats.cpu}%</strong></div>
      <div className="gm-row"><Activity size={11} /><span>GPU</span><strong>{stats.gpu}%</strong></div>
      <div className="gm-row"><MemoryStick size={11} /><span>RAM</span><strong>{stats.ram.toFixed(1)} GB</strong></div>
    </div>
  );
}
