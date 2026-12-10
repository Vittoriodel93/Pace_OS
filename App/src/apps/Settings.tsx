import { useState } from 'react';
import { Monitor, Bluetooth, Wifi, Palette, AppWindow, User, ShieldCheck, RefreshCw, Sun, Moon, Gamepad2, Globe } from 'lucide-react';
import { useOs } from '@/store/os';

const ACCENTS = ['#2b6ef2', '#7c5cff', '#0e8a72', '#4caf50', '#e8a33d', '#e05d44', '#68707c'];

const PAGES = [
  { id: 'system', icon: <Monitor size={16} />, label: 'Sistema' },
  { id: 'bluetooth', icon: <Bluetooth size={16} />, label: 'Bluetooth' },
  { id: 'network', icon: <Wifi size={16} />, label: 'Rete e Internet' },
  { id: 'personalization', icon: <Palette size={16} />, label: 'Personalizzazione' },
  { id: 'apps', icon: <AppWindow size={16} />, label: 'App' },
  { id: 'accounts', icon: <User size={16} />, label: 'Account' },
  { id: 'privacy', icon: <ShieldCheck size={16} />, label: 'Privacy e sicurezza' },
  { id: 'updates', icon: <RefreshCw size={16} />, label: 'Aggiornamenti' },
] as const;

type PageId = (typeof PAGES)[number]['id'];

export function Settings() {
  const { s, d, t, notify } = useOs();
  const st = s.settings;
  const [page, setPage] = useState<PageId>('personalization');
  const [deviceName, setDeviceName] = useState('paceos-pc');

  const toggleGame = () => {
    const on = !st.gameMode;
    d({ type: 'SET', patch: { gameMode: on } });
    notify('Sistema', on ? t('gameMode') : 'Modalità Gaming', on ? t('gameOn') : t('gameOff'), 'gamepad');
  };

  return (
    <div className="st-root">
      <aside className="st-side">
        {PAGES.map((p) => (
          <button key={p.id} className={`st-side-item ${page === p.id ? 'active' : ''}`} onClick={() => setPage(p.id)}>
            {p.icon}{p.label}
          </button>
        ))}
      </aside>
      <div className="st-content">
        {page === 'personalization' && (
          <>
            <h2 className="st-h">{t('appearance')}</h2>
            <div className="st-themes">
              {(['light', 'dark'] as const).map((m) => (
                <button key={m} className={`st-theme ${st.mode === m ? 'active' : ''}`} onClick={() => d({ type: 'SET', patch: { mode: m } })}>
                  <span className={`st-theme-prev ${m}`}>{m === 'dark' ? <Moon size={18} /> : <Sun size={18} />}</span>
                  {t(m)}
                </button>
              ))}
            </div>
            <h3 className="st-sub">{t('accentColor')}</h3>
            <div className="st-accents">
              {ACCENTS.map((c) => (
                <button
                  key={c}
                  className="st-accent"
                  style={{ background: c }}
                  aria-label={`Accento ${c}`}
                  onClick={() => d({ type: 'SET', patch: { accent: c } })}
                >
                  {st.accent === c && <span className="st-accent-check">✓</span>}
                </button>
              ))}
            </div>
            <h3 className="st-sub">{t('transparency')}</h3>
            <div className="st-slider-row">
              <input
                type="range" min={40} max={95} value={Math.round(st.transparency * 100)}
                onChange={(e) => d({ type: 'SET', patch: { transparency: Number(e.target.value) / 100 } })}
                aria-label={t('transparency')}
              />
              <span>{Math.round(st.transparency * 100)}%</span>
            </div>
          </>
        )}
        {page === 'system' && (
          <>
            <h2 className="st-h">{t('system')}</h2>
            <div className="st-card">
              <div className="st-row">
                <span><Gamepad2 size={16} /> {t('gameMode')}</span>
                <button
                  role="switch" aria-checked={st.gameMode} aria-label={t('gameMode')}
                  className={`st-switch ${st.gameMode ? 'on' : ''}`}
                  onClick={toggleGame}
                ><span className="st-knob" /></button>
              </div>
              <p className="st-desc">{t('gameModeDesc')}</p>
              <div className="st-row">
                <span><Globe size={16} /> {t('language')}</span>
                <div className="st-langs">
                  <button className={st.lang === 'it' ? 'active' : ''} onClick={() => d({ type: 'SET', patch: { lang: 'it' } })}>Italiano</button>
                  <button className={st.lang === 'en' ? 'active' : ''} onClick={() => d({ type: 'SET', patch: { lang: 'en' } })}>English</button>
                </div>
              </div>
              <div className="st-row">
                <span><Monitor size={16} /> {t('deviceName')}</span>
                <input className="st-input" value={deviceName} onChange={(e) => setDeviceName(e.target.value)} />
              </div>
            </div>
            <h3 className="st-sub">{t('about')}</h3>
            <div className="st-card st-about">
              <div className="st-logo">P</div>
              <div>
                <strong>PaceOS</strong>
                <p>{t('version')}</p>
                <p>Kernel Linux · Shell Qt/QML (obiettivo) · Prototipo web</p>
              </div>
            </div>
          </>
        )}
        {page === 'bluetooth' && (
          <>
            <h2 className="st-h">Bluetooth</h2>
            <div className="st-card">
              <div className="st-row">
                <span>Bluetooth</span>
                <button
                  role="switch" aria-checked={st.bluetooth} aria-label="Bluetooth"
                  className={`st-switch ${st.bluetooth ? 'on' : ''}`}
                  onClick={() => { d({ type: 'SET', patch: { bluetooth: !st.bluetooth } }); notify('Bluetooth', 'Bluetooth', st.bluetooth ? t('btOff') : t('btOn'), 'bluetooth'); }}
                ><span className="st-knob" /></button>
              </div>
              {st.bluetooth && <p className="st-desc">Il dispositivo è visibile come «{deviceName}».</p>}
            </div>
          </>
        )}
        {page === 'network' && (
          <>
            <h2 className="st-h">Rete e Internet</h2>
            <div className="st-card">
              <div className="st-row">
                <span><Wifi size={16} /> Wi-Fi (PaceNet 5G)</span>
                <span className="st-pill">{st.wifi ? 'Connesso' : 'Disconnesso'}</span>
              </div>
              <div className="st-row">
                <span>Indirizzo IP</span><span className="st-dim">192.168.1.42</span>
              </div>
            </div>
          </>
        )}
        {(page === 'apps' || page === 'accounts' || page === 'privacy' || page === 'updates') && (
          <>
            <h2 className="st-h">{PAGES.find((p) => p.id === page)?.label}</h2>
            <div className="st-card st-placeholder">
              {PAGES.find((p) => p.id === page)?.icon}
              <p>Sezione in arrivo nel prossimo sprint del prototipo.</p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
