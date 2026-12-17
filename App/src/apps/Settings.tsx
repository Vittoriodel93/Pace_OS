import { useEffect, useState } from 'react';
import { Monitor, Bluetooth, Wifi, Palette, AppWindow, User, ShieldCheck, RefreshCw, Sun, Moon, Gamepad2, Globe, Volume2, Bell, Clock, Languages, HardDrive, Battery, Keyboard, RotateCcw, Database, Info } from 'lucide-react';
import { useOs } from '@/store/os';

const ACCENTS = ['#2b6ef2', '#7c5cff', '#0e8a72', '#4caf50', '#e8a33d', '#e05d44', '#68707c'];

const PAGES = [
  { id: 'system', icon: <Monitor size={16} />, label: 'Sistema' },
  { id: 'about', icon: <Info size={16} />, label: 'Informazioni sistema' },
  { id: 'display', icon: <Sun size={16} />, label: 'Schermo' },
  { id: 'sound', icon: <Volume2 size={16} />, label: 'Audio' },
  { id: 'notifications', icon: <Bell size={16} />, label: 'Notifiche' },
  { id: 'network', icon: <Wifi size={16} />, label: 'Rete e Internet' },
  { id: 'bluetooth', icon: <Bluetooth size={16} />, label: 'Bluetooth e dispositivi' },
  { id: 'personalization', icon: <Palette size={16} />, label: 'Personalizzazione' },
  { id: 'apps', icon: <AppWindow size={16} />, label: 'App' },
  { id: 'accounts', icon: <User size={16} />, label: 'Account' },
  { id: 'time', icon: <Clock size={16} />, label: 'Data e ora' },
  { id: 'language', icon: <Languages size={16} />, label: 'Lingua' },
  { id: 'accessibility', icon: <Keyboard size={16} />, label: 'Accessibilità' },
  { id: 'privacy', icon: <ShieldCheck size={16} />, label: 'Privacy e sicurezza' },
  { id: 'storage', icon: <HardDrive size={16} />, label: 'Archiviazione' },
  { id: 'power', icon: <Battery size={16} />, label: 'Batteria e alimentazione' },
  { id: 'updates', icon: <RefreshCw size={16} />, label: 'Windows Update / PaceOS' },
  { id: 'recovery', icon: <RotateCcw size={16} />, label: 'Ripristino' },
] as const;

type PageId = (typeof PAGES)[number]['id'];

export function Settings() {
  const { s, d, t, notify } = useOs();
  const st = s.settings;
  const [page, setPage] = useState<PageId>('personalization');
  const [online, setOnline] = useState(() => typeof navigator !== 'undefined' ? navigator.onLine : false);
  type DemoPrefs = {
    displayName: string;
    location: boolean;
    diagnostics: boolean;
    personalizedTips: boolean;
  };
  const [prefs, setPrefs] = useState<DemoPrefs>(() => {
    const defaults: DemoPrefs = {
      displayName: 'Utente PaceOS', location: false, diagnostics: false, personalizedTips: false,
    };
    try {
      const saved = window.localStorage.getItem('paceos-settings-demo-v1');
      return saved ? { ...defaults, ...(JSON.parse(saved) as Partial<DemoPrefs>) } : defaults;
    } catch { return defaults; }
  });
  const [updateChecked, setUpdateChecked] = useState(false);
  const [updateStatus, setUpdateStatus] = useState<'idle' | 'checking' | 'unavailable'>('idle');
  const [battery, setBattery] = useState<{ level: number; charging: boolean; chargingTime: number; dischargingTime: number } | null>(null);
  const [powerSaver, setPowerSaver] = useState(false);

  useEffect(() => {
    let manager: (EventTarget & { level: number; charging: boolean; chargingTime: number; dischargingTime: number }) | null = null;
    let active = true;
    const updateBattery = () => {
      if (!manager || !active) return;
      setBattery({
        level: Math.round(manager.level * 100),
        charging: manager.charging,
        chargingTime: manager.chargingTime,
        dischargingTime: manager.dischargingTime,
      });
    };
    const getBattery = navigator as Navigator & { getBattery?: () => Promise<EventTarget & { level: number; charging: boolean; chargingTime: number; dischargingTime: number }> };
    if (getBattery.getBattery) {
      getBattery.getBattery().then((result) => {
        if (!active) return;
        manager = result;
        updateBattery();
        result.addEventListener('levelchange', updateBattery);
        result.addEventListener('chargingchange', updateBattery);
        result.addEventListener('chargingtimechange', updateBattery);
        result.addEventListener('dischargingtimechange', updateBattery);
      }).catch(() => { if (active) setBattery(null); });
    }
    return () => {
      active = false;
      if (manager) {
        manager.removeEventListener('levelchange', updateBattery);
        manager.removeEventListener('chargingchange', updateBattery);
        manager.removeEventListener('chargingtimechange', updateBattery);
        manager.removeEventListener('dischargingtimechange', updateBattery);
      }
    };
  }, []);
  const patchPrefs = (patch: Partial<DemoPrefs>) => setPrefs((current) => ({ ...current, ...patch }));
  useEffect(() => {
    try { window.localStorage.setItem('paceos-settings-demo-v1', JSON.stringify(prefs)); } catch { /* browser storage unavailable */ }
  }, [prefs]);


  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    return () => { window.removeEventListener('online', update); window.removeEventListener('offline', update); };
  }, []);

  const toggleGame = () => {
    const on = !st.gameMode;
    d({ type: 'SET', patch: { gameMode: on } });
    notify('Sistema', on ? t('gameMode') : 'Modalità Gaming', on ? t('gameOn') : t('gameOff'), 'gamepad');
  };

  return (
    <div className={`st-root ${st.highContrast ? "demo-high-contrast" : ""} ${st.reduceMotion ? "demo-reduce-motion" : ""} ${st.largerText ? "demo-larger-text" : ""}`}>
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
              <p className="st-desc">Modalità dimostrativa: non modifica le prestazioni, la CPU o la GPU del computer.</p>
              <div className="st-row">
                <span><Globe size={16} /> {t('language')}</span>
                <div className="st-langs">
                  <button className={st.lang === 'it' ? 'active' : ''} onClick={() => d({ type: 'SET', patch: { lang: 'it' } })}>Italiano</button>
                  <button className={st.lang === 'en' ? 'active' : ''} onClick={() => d({ type: 'SET', patch: { lang: 'en' } })}>English</button>
                </div>
              </div>
              <div className="st-row">
                <span><Monitor size={16} /> {t('deviceName')}</span>
                <span className="st-dim">Richiede il servizio di sistema PaceOS</span>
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
        {page === 'about' && (
          <>
            <h2 className="st-h">Informazioni sistema</h2>
            <p className="st-desc">Informazioni sul dispositivo e sulla versione di PaceOS, organizzate come nella pagina "Informazioni" di Windows.</p>
            <div className="st-card">
              <div className="st-about">
                <div className="st-logo">P</div>
                <div>
                  <strong>PaceOS</strong>
                  <p>Versione 0.1.2 · Edizione prototipo</p>
                  <p>Ambiente desktop Kimi · Interfaccia React</p>
                </div>
              </div>
            </div>
            <h3 className="st-sub">Specifiche dispositivo</h3>
            <div className="st-card">
              <div className="st-row"><span>Nome dispositivo</span><strong>PaceOS</strong></div>
              <div className="st-row"><span>Sistema host rilevato</span><span className="st-dim">{navigator.platform || 'Non disponibile'}</span></div>
              <div className="st-row"><span>Processori logici disponibili</span><strong>{navigator.hardwareConcurrency || 'Non comunicato dal browser'}</strong></div>
              <div className="st-row"><span>Memoria indicativa esposta al browser</span><strong>{(navigator as Navigator & { deviceMemory?: number }).deviceMemory ? `${(navigator as Navigator & { deviceMemory?: number }).deviceMemory} GB` : 'Non comunicata'}</strong></div>
              <div className="st-row"><span>Architettura / user agent</span><span className="st-dim">{navigator.userAgent}</span></div>
              <div className="st-row"><span>Risoluzione schermo</span><strong>{window.screen.width} × {window.screen.height}</strong></div>
              <div className="st-row"><span>Area finestra</span><strong>{window.innerWidth} × {window.innerHeight}</strong></div>
              <div className="st-row"><span>Tipo di visualizzazione</span><strong>{window.matchMedia('(pointer: coarse)').matches ? 'Touch / puntatore mobile' : 'Puntatore preciso'}</strong></div>
            </div>
            <h3 className="st-sub">Specifiche PaceOS</h3>
            <div className="st-card">
              <div className="st-row"><span>Interfaccia</span><strong>React + Vite</strong></div>
              <div className="st-row"><span>Lingua interfaccia</span><strong>{st.lang === 'it' ? 'Italiano' : 'English'}</strong></div>
              <div className="st-row"><span>Lingua browser</span><strong>{navigator.language || 'Non disponibile'}</strong></div>
              <div className="st-row"><span>Fuso orario</span><strong>{Intl.DateTimeFormat().resolvedOptions().timeZone || 'Non disponibile'}</strong></div>
              <div className="st-row"><span>Connessione</span><span className="st-pill">{online ? 'Online' : 'Offline'}</span></div>
              <div className="st-row"><span>Ambiente sicuro HTTPS</span><span className="st-pill">{window.isSecureContext ? 'Sì' : 'No'}</span></div>
            </div>
            <p className="st-desc">Nota: queste sono le informazioni che il browser rende disponibili alla demo. Modello esatto di CPU/GPU, RAM fisica completa, scheda madre, seriali, kernel Linux e versione dei driver saranno mostrati quando PaceOS sarà collegato al servizio di sistema nativo. I valori non disponibili non vengono inventati.</p>
          </>
        )}
        {page === 'display' && (
          <>
            <h2 className="st-h">Schermo</h2>
            <div className="st-card">
              <div className="st-row"><span>Luminosità della demo</span><strong>{st.brightness}%</strong></div>
              <input type="range" min={20} max={100} value={st.brightness} onChange={(e) => d({ type: 'SET', patch: { brightness: Number(e.target.value) } })} aria-label="Luminosità della demo" />
              <p className="st-desc">Regola l'overlay grafico della demo. La luminosità fisica del monitor richiede il servizio nativo PaceOS.</p>
            </div>
          </>
        )}
        {page === 'sound' && (
          <>
            <h2 className="st-h">Audio</h2>
            <div className="st-card">
              <div className="st-row"><span>Livello audio della demo</span><strong>{st.volume}%</strong></div>
              <input type="range" min={0} max={100} value={st.volume} onChange={(e) => d({ type: 'SET', patch: { volume: Number(e.target.value) } })} aria-label="Livello audio della demo" />
              <p className="st-desc">Il valore viene salvato come preferenza del prototipo. Il volume del sistema, i dispositivi di uscita e i microfoni richiedono PipeWire e il servizio nativo.</p>
            </div>
          </>
        )}
        {page === 'language' && (
          <>
            <h2 className="st-h">Lingua</h2>
            <div className="st-card">
              <div className="st-row"><span>Lingua dell'interfaccia demo</span><div className="st-langs">
                <button className={st.lang === 'it' ? 'active' : ''} onClick={() => d({ type: 'SET', patch: { lang: 'it' } })}>Italiano</button>
                <button className={st.lang === 'en' ? 'active' : ''} onClick={() => d({ type: 'SET', patch: { lang: 'en' } })}>English</button>
              </div></div>
              <p className="st-desc">Le impostazioni regionali e la lingua delle applicazioni native saranno gestite dal sistema Linux.</p>
            </div>
          </>
        )}
        {page === 'time' && (
          <>
            <h2 className="st-h">Data e ora</h2>
            <div className="st-card">
              <div className="st-row"><span>Data e ora del dispositivo</span><strong>{new Date().toLocaleString('it-IT')}</strong></div>
              <div className="st-row"><span>Fuso orario del browser</span><span className="st-dim">{Intl.DateTimeFormat().resolvedOptions().timeZone}</span></div>
              <p className="st-desc">La demo legge data e fuso orario esposti dal browser. Sincronizzazione NTP e modifica dell'orologio richiedono il servizio nativo.</p>
            </div>
          </>
        )}
        {page === 'storage' && (
          <>
            <h2 className="st-h">Archiviazione</h2>
            <div className="st-card">
              <div className="st-row"><span><Database size={16} /> Dati locali della demo</span><span className="st-pill">Browser</span></div>
              <p className="st-desc">Le impostazioni e i file virtuali sono conservati nello spazio locale del browser. Dischi, SMART, volumi, RAID e filesystem reali non sono ancora collegati.</p>
            </div>
          </>
        )}
        {page === 'power' && (
          <>
            <h2 className="st-h">Batteria e alimentazione</h2>
            <div className="st-card">
              <div className="st-row"><span><Battery size={16} /> Livello batteria</span><strong>{battery ? `${battery.level}%` : 'Non disponibile nel browser'}</strong></div>
              {battery && <div className="st-row"><span>Stato</span><span className="st-pill">{battery.charging ? 'In carica' : 'Alimentazione a batteria'}</span></div>}
              {battery && <div className="st-row"><span>Autonomia stimata</span><strong>{battery.charging ? (Number.isFinite(battery.chargingTime) ? (battery.chargingTime === 0 ? 'Carica completa' : `${Math.round(battery.chargingTime / 60)} min alla carica`) : 'Non comunicata') : (Number.isFinite(battery.dischargingTime) ? (battery.dischargingTime === Infinity ? 'Non comunicata' : `${Math.round(battery.dischargingTime / 60)} min rimanenti`) : 'Non comunicata')}</strong></div>}
              <p className="st-desc">{battery ? 'Dati letti dal Battery Status API del browser; possono essere limitati o non aggiornati dal dispositivo.' : 'Il browser o il dispositivo non espone informazioni batteria. Nella shell nativa useremo UPower per leggere batteria, alimentatore e stato energetico.'}</p>
            </div>
            <div className="st-card">
              <div className="st-row"><span>Risparmio energetico (preferenza demo)</span><button role="switch" aria-checked={powerSaver} className={`st-switch ${powerSaver ? 'on' : ''}`} onClick={() => setPowerSaver((value) => !value)}><span className="st-knob" /></button></div>
              <p className="st-desc">{powerSaver ? 'Preferenza demo attiva: nessuna limitazione hardware viene applicata.' : 'Attiva la preferenza di risparmio energetico del prototipo.'}</p>
              <div className="st-row"><span>Sospensione automatica</span><span className="st-pill">Servizio nativo richiesto</span></div>
              <div className="st-row"><span>Chiusura coperchio / pulsante di accensione</span><span className="st-pill">Servizio nativo richiesto</span></div>
              <p className="st-desc">Le opzioni sono mostrate come configurazione futura: il browser non può cambiare le politiche di alimentazione del computer.</p>
            </div>
          </>
        )}
        {page === 'updates' && (
          <>
            <h2 className="st-h">Aggiornamenti PaceOS</h2>
            <div className="st-card">
              <div className="st-about">
                <div className="st-logo"><RefreshCw size={22} /></div>
                <div><strong>PaceOS · Edizione prototipo</strong><p>Versione demo 0.1.2</p><p>Canale: prototipo web</p></div>
              </div>
              <div className="st-row"><span>Stato connessione</span><span className="st-pill">{online ? 'Browser online' : 'Offline'}</span></div>
              <div className="st-row"><span>Ultimo controllo</span><strong>{updateChecked ? 'Controllo eseguito in questa sessione' : 'Mai in questa sessione'}</strong></div>
              <button className="st-action" disabled={updateStatus === 'checking'} onClick={() => {
                setUpdateStatus('checking');
                setUpdateChecked(true);
                window.setTimeout(() => {
                  setUpdateStatus('unavailable');
                  notify('Aggiornamenti PaceOS', 'Controllo completato', 'Il feed ufficiale delle release non è ancora collegato alla demo. Nessun aggiornamento è stato installato.', 'bell');
                }, 650);
              }}><RefreshCw size={15} /> {updateStatus === 'checking' ? 'Controllo in corso…' : 'Controlla aggiornamenti'}</button>
              {updateStatus === 'unavailable' && <p className="st-desc">Controllo dimostrativo completato. Il catalogo release, il download verificato, la firma e l'installazione automatica saranno collegati al servizio aggiornamenti nativo. Non è stato scaricato né installato nulla.</p>}
              <p className="st-desc">Questa pagina prova l'esperienza di aggiornamento. Per distribuire aggiornamenti reali servono un feed di release firmate, verifica integrità, rollback e conferma dell'utente.</p>
            </div>
            <h3 className="st-sub">Cronologia aggiornamenti</h3>
            <div className="st-card"><p className="st-desc">Nessun aggiornamento installato registrato dalla demo.</p></div>
          </>
        )}
        {page === 'recovery' && (
          <>
            <h2 className="st-h">Ripristino</h2>
            <div className="st-card">
              <p className="st-desc">Ripristina i dati locali del prototipo nel browser. Questa operazione elimina file virtuali, preferenze e app fissate salvate nella demo; non modifica file del computer.</p>
              <button className="st-action" onClick={() => {
                if (window.confirm('Ripristinare la demo? I file virtuali e le preferenze salvate nel browser saranno eliminati.')) {
                  Object.keys(window.localStorage).filter((key) => key.startsWith('paceos-')).forEach((key) => window.localStorage.removeItem(key));
                  window.location.reload();
                }
              }}>Ripristina la demo</button>
            </div>
          </>
        )}
        {page === 'bluetooth' && (
          <>
            <h2 className="st-h">Bluetooth</h2>
            <div className="st-card">
              <div className="st-row">
                <span>Bluetooth (interruttore demo)</span>
                <button role="switch" aria-checked={st.bluetooth} className={`st-switch ${st.bluetooth ? 'on' : ''}`} onClick={() => { const bluetooth = !st.bluetooth; d({ type: 'SET', patch: { bluetooth } }); notify('Dispositivi', 'Bluetooth demo', bluetooth ? 'Indicatore Bluetooth attivato. La radio reale non viene modificata.' : 'Indicatore Bluetooth disattivato.', 'bluetooth'); }}><span className="st-knob" /></button>
              </div>
              <p className="st-desc">Il comando modifica e salva l’indicatore Bluetooth del prototipo. La radio Bluetooth reale e la ricerca dei dispositivi richiederanno il servizio nativo PaceOS.</p>
            </div>
          </>
        )}
        {page === 'network' && (
          <>
            <h2 className="st-h">Rete e Internet</h2>
            <div className="st-card">
              <div className="st-row">
                <span><Wifi size={16} /> Wi-Fi (interruttore demo)</span>
                <button role="switch" aria-checked={st.wifi} className={`st-switch ${st.wifi ? 'on' : ''}`} onClick={() => { const wifi = !st.wifi; d({ type: 'SET', patch: { wifi } }); notify('Rete', 'Wi-Fi demo', wifi ? 'Indicatore Wi-Fi attivato. La radio reale non viene modificata.' : 'Indicatore Wi-Fi disattivato.', 'wifi'); }}><span className="st-knob" /></button>
              </div>
              <div className="st-row">
                <span>Connettività del browser</span>
                <span className="st-pill">{online ? 'Online' : 'Offline'}</span>
              </div>
              <p className="st-desc">Il pulsante Wi-Fi modifica l’indicatore del prototipo; lo stato Online/Offline proviene dal browser. SSID, indirizzo IP, DNS, reti disponibili e radio reale richiedono il servizio nativo PaceOS.</p>
            </div>
          </>
        )}
        {page === 'notifications' && (
          <>
            <h2 className="st-h">Notifiche</h2>
            <div className="st-card">
              <div className="st-row"><span>Mostra notifiche nella demo</span><button role="switch" aria-checked={st.notifications} className={`st-switch ${st.notifications ? 'on' : ''}`} onClick={() => d({ type: 'SET', patch: { notifications: !st.notifications } })}><span className="st-knob" /></button></div>
              <div className="st-row"><span>Non disturbare</span><button role="switch" aria-checked={st.doNotDisturb} className={`st-switch ${st.doNotDisturb ? 'on' : ''}`} onClick={() => d({ type: 'SET', patch: { doNotDisturb: !st.doNotDisturb } })}><span className="st-knob" /></button></div>
              <p className="st-desc">Preferenze salvate nel browser. Non modificano il servizio notifiche del sistema host.</p>
            </div>
          </>
        )}
        {page === 'accounts' && (
          <>
            <h2 className="st-h">Account</h2>
            <div className="st-card">
              <div className="st-row"><span>Profilo locale dimostrativo</span><span className="st-pill">Solo demo</span></div>
              <label className="st-desc" htmlFor="paceos-display-name">Nome visualizzato</label>
              <input id="paceos-display-name" className="st-input" maxLength={32} value={prefs.displayName} onChange={(e) => patchPrefs({ displayName: e.target.value })} />
              <p className="st-desc">Il nome viene conservato nel browser. Non crea un account Linux, una password o un utente di sistema.</p>
            </div>
          </>
        )}
        {page === 'privacy' && (
          <>
            <h2 className="st-h">Privacy e sicurezza</h2>
            <div className="st-card">
              <div className="st-row"><span>Accesso alla posizione (preferenza demo)</span><button role="switch" aria-checked={prefs.location} className={`st-switch ${prefs.location ? 'on' : ''}`} onClick={() => patchPrefs({ location: !prefs.location })}><span className="st-knob" /></button></div>
              <div className="st-row"><span>Invio diagnostica (preferenza demo)</span><button role="switch" aria-checked={prefs.diagnostics} className={`st-switch ${prefs.diagnostics ? 'on' : ''}`} onClick={() => patchPrefs({ diagnostics: !prefs.diagnostics })}><span className="st-knob" /></button></div>
              <div className="st-row"><span>Suggerimenti personalizzati</span><button role="switch" aria-checked={prefs.personalizedTips} className={`st-switch ${prefs.personalizedTips ? 'on' : ''}`} onClick={() => patchPrefs({ personalizedTips: !prefs.personalizedTips })}><span className="st-knob" /></button></div>
              <p className="st-desc">Sono preferenze locali dimostrative: la demo non invia dati di posizione o diagnostica a PaceOS.</p>
            </div>
          </>
        )}
        {page === 'accessibility' && (
          <>
            <h2 className="st-h">Accessibilità</h2>
            <div className="st-card">
              <div className="st-row"><span>Contrasto elevato</span><button role="switch" aria-checked={st.highContrast} className={`st-switch ${st.highContrast ? 'on' : ''}`} onClick={() => d({ type: 'SET', patch: { highContrast: !st.highContrast } })}><span className="st-knob" /></button></div>
              <div className="st-row"><span>Riduci animazioni</span><button role="switch" aria-checked={st.reduceMotion} className={`st-switch ${st.reduceMotion ? 'on' : ''}`} onClick={() => d({ type: 'SET', patch: { reduceMotion: !st.reduceMotion } })}><span className="st-knob" /></button></div>
              <div className="st-row"><span>Testo più grande</span><button role="switch" aria-checked={st.largerText} className={`st-switch ${st.largerText ? 'on' : ''}`} onClick={() => d({ type: 'SET', patch: { largerText: !st.largerText } })}><span className="st-knob" /></button></div>
              <p className="st-desc">Le preferenze vengono salvate nel browser. Il supporto completo a livello di sessione e applicazioni richiederà la shell nativa.</p>
            </div>
          </>
        )}
        {page === 'apps' && (
          <>
            <h2 className="st-h">App</h2>
            <div className="st-card">
              {['Esplora File', 'Impostazioni', 'Gestione attività', 'Pace App Center', 'Terminale', 'PaceAI', 'Blocco note', 'Foto', 'Lettore audio', 'Snake', 'Solitario'].map((name) => <div className="st-row" key={name}><span>{name}</span><span className="st-pill">Inclusa nella demo</span></div>)}
              <p className="st-desc">Queste applicazioni sono incluse nel prototipo. Installazione, disinstallazione e aggiornamento richiedono Pace App Center e il servizio pacchetti nativo.</p>
            </div>
          </>
        )}
        {page === 'updates' && (
          <>
            <h2 className="st-h">Aggiornamenti</h2>
            <div className="st-card">
              <div className="st-row"><span>Canale</span><span className="st-pill">Prototipo web</span></div>
              <p className="st-desc">{updateChecked ? 'Controllo dimostrativo completato: non è collegato alcun server di aggiornamento.' : 'La demo non scarica né installa aggiornamenti. Il sistema aggiornamenti sarà collegato a repository verificati nella versione nativa.'}</p>
              <button className="st-action" onClick={() => setUpdateChecked(true)}>Simula controllo aggiornamenti</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
