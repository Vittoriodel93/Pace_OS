import { Wifi, WifiOff, Bluetooth, Gamepad2, Sun, Volume2, BellRing } from 'lucide-react';
import { useOs } from '@/store/os';

const NOTIF_ICONS: Record<string, React.ReactNode> = {
  sparkles: <span className="nc-ico ai"><BellRing size={14} /></span>,
  bluetooth: <span className="nc-ico bt"><Bluetooth size={14} /></span>,
  wifi: <span className="nc-ico wifi"><Wifi size={14} /></span>,
  gamepad: <span className="nc-ico game"><Gamepad2 size={14} /></span>,
  power: <span className="nc-ico sys">⏻</span>,
  bell: <span className="nc-ico sys"><BellRing size={14} /></span>,
};

export function NotificationCenter() {
  const { s, d, t, notify } = useOs();
  const st = s.settings;

  const toggle = (key: 'gameMode' | 'wifi' | 'bluetooth') => {
    const val = !st[key];
    d({ type: 'SET', patch: { [key]: val } });
    notify('Sistema', key === 'gameMode' ? 'Modalità Gaming demo' : key === 'wifi' ? 'Wi-Fi demo' : 'Bluetooth demo', val ? 'Indicatore attivato; il dispositivo host non viene modificato.' : 'Indicatore demo disattivato.', key === 'gameMode' ? 'gamepad' : key);
  };

  return (
    <aside className="notif-panel acrylic" role="complementary" aria-label="Centro notifiche">
      <div className="nc-head">
        <h4>{t('notifications')}</h4>
        <button onClick={() => d({ type: 'CLEAR_NOTIFS' })}>{t('clearAll')}</button>
      </div>
      <div className="nc-list">
        {s.notifs.length === 0 && <p className="nc-empty">Nessuna notifica</p>}
        {s.notifs.map((n) => (
          <article key={n.id} className="nc-item">
            <div className="nc-item-head">
              {NOTIF_ICONS[n.icon] ?? NOTIF_ICONS.bell}
              <span className="nc-app">{n.app}</span>
              <span className="nc-time">{n.time}</span>
            </div>
            <strong>{n.title}</strong>
            <p>{n.body}</p>
          </article>
        ))}
      </div>
      <h4 className="nc-quick-h">{t('quickSettings')}</h4>
      <div className="nc-grid">
        <button className={`nc-toggle ${st.wifi ? 'on' : ''}`} onClick={() => toggle('wifi')} aria-pressed={st.wifi} title="Interruttore dimostrativo: non controlla la radio reale">
          {st.wifi ? <Wifi size={17} /> : <WifiOff size={17} />}Wi-Fi demo
        </button>
        <button className={`nc-toggle ${st.bluetooth ? 'on' : ''}`} onClick={() => toggle('bluetooth')} aria-pressed={st.bluetooth} title="Interruttore dimostrativo: non controlla la radio reale">
          <Bluetooth size={17} />Bluetooth demo
        </button>
        <button className={`nc-toggle ${st.gameMode ? 'on' : ''}`} onClick={() => toggle('gameMode')} aria-pressed={st.gameMode}>
          <Gamepad2 size={17} />{t('gameMode')}
        </button>
        <button className={`nc-toggle on`} onClick={() => d({ type: 'OPEN', app: 'settings' })} aria-label={t('quickSettings')}>
          <Sun size={17} />{t('quickSettings')}
        </button>
      </div>
      <div className="nc-sliders">
        <label>
          <Volume2 size={15} />
          <input type="range" min={0} max={100} value={st.volume} aria-label="Volume demo" title="Preferenza grafica: non modifica il volume del sistema"
            onChange={(e) => d({ type: 'SET', patch: { volume: Number(e.target.value) } })} />
        </label>
        <label>
          <Sun size={15} />
          <input type="range" min={20} max={100} value={st.brightness} aria-label="Luminosità"
            onChange={(e) => d({ type: 'SET', patch: { brightness: Number(e.target.value) } })} />
        </label>
      </div>
    </aside>
  );
}
