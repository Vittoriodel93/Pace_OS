import { useEffect, useRef, useState } from 'react';
import { Send, Sparkles, Settings, FolderSearch, Lightbulb, Moon } from 'lucide-react';
import { useOs } from '@/store/os';

interface Msg { from: 'user' | 'ai'; text: string }

const QUICK = [
  { icon: <Settings size={14} />, label: 'Apri le impostazioni', action: 'open settings' },
  { icon: <FolderSearch size={14} />, label: 'Cerca i miei documenti', action: 'open explorer' },
  { icon: <Lightbulb size={14} />, label: 'Cosa puoi fare?', action: 'help' },
  { icon: <Moon size={14} />, label: 'Attiva il tema scuro', action: 'theme dark' },
];

export function PaceAI() {
  const { d, t, s } = useOs();
  const [msgs, setMsgs] = useState<Msg[]>([{ from: 'ai', text: t('aiGreeting') }]);
  const [input, setInput] = useState('');
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => { listRef.current?.scrollTo({ top: listRef.current.scrollHeight }); }, [msgs]);

  const reply = (text: string): string => {
    const q = text.toLowerCase();
    if (/(ciao|buongiorno|buonasera|hey)/.test(q)) return 'Ciao! Sono PaceAI, integrata in tutto il sistema. Posso aprire app, cambiare tema, attivare la Modalità Gaming e molto altro.';
    if (/(apri|open).*(impostazioni|settings)/.test(q)) { d({ type: 'OPEN', app: 'settings' }); return 'Ho aperto le Impostazioni per te.'; }
    if (/(apri|open).*(file|esplora|explorer|documenti)/.test(q)) { d({ type: 'OPEN', app: 'explorer' }); return 'Ecco l\'Esplora File. Trovi i tuoi documenti nella cartella Documenti.'; }
    if (/(apri|open).*(terminale|terminal)/.test(q)) { d({ type: 'OPEN', app: 'terminal' }); return 'Terminale aperto. Prova il comando "neofetch".'; }
    if (/(apri|open).*(note|blocco)/.test(q)) { d({ type: 'OPEN', app: 'notepad' }); return 'Blocco note aperto. Buona scrittura!'; }
    if (/(tema|theme).*(scuro|dark)/.test(q)) { d({ type: 'SET', patch: { mode: 'dark' } }); return 'Fatto — ho impostato il tema scuro in tutto il sistema.'; }
    if (/(tema|theme).*(chiaro|light)/.test(q)) { d({ type: 'SET', patch: { mode: 'light' } }); return 'Fatto — tema chiaro attivo.'; }
    if (/(gaming|gioco|game)/.test(q)) { const on = !s.settings.gameMode; d({ type: 'SET', patch: { gameMode: on } }); return on ? 'Modalità Gaming ATTIVATA. Prestazioni ottimizzate per i giochi.' : 'Modalità Gaming disattivata.'; }
    if (/(wifi|rete|internet)/.test(q)) return `Il Wi-Fi è attualmente ${s.settings.wifi ? 'attivo' : 'disattivo'} e sei connesso a «PaceNet 5G». Puoi gestirlo dal Centro Notifiche o da Impostazioni → Rete.`;
    if (/(ora|che ore|orario)/.test(q)) return `Sono le ${new Date().toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' })}.`;
    if (/(data|che giorno|oggi)/.test(q)) return `Oggi è ${new Date().toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}.`;
    if (/help|aiut|puoi fare|cosa sai/.test(q)) return 'Nel prototipo posso: aprire app (impostazioni, file, terminale...), cambiare tema, attivare la Modalità Gaming, controllare Wi-Fi e dirti ora e data. Tutto dal vivo, sul vero sistema.';
    if (/(grazie|perfetto|ottimo|bravo)/.test(q)) return 'Di niente! Sono qui per aiutarti, in ogni finestra del sistema.';
    return t('aiFallback');
  };

  const send = (text: string) => {
    if (!text.trim()) return;
    setMsgs((m) => [...m, { from: 'user', text }]);
    setInput('');
    setTimeout(() => setMsgs((m) => [...m, { from: 'ai', text: reply(text) }]), 450);
  };

  return (
    <div className="ai-root">
      <aside className="ai-rail">
        <button className="ai-rail-btn active" title="Chat"><Sparkles size={18} /></button>
        <button className="ai-rail-btn" title="Chat" onClick={() => setMsgs([{ from: 'ai', text: t('aiGreeting') }])}><span className="ai-rail-new">+</span></button>
      </aside>
      <div className="ai-main">
        <div className="ai-msgs" ref={listRef}>
          {msgs.map((m, i) => (
            <div key={i} className={`ai-msg ${m.from}`}>
              {m.from === 'ai' && <span className="ai-avatar"><Sparkles size={14} /></span>}
              <p>{m.text}</p>
            </div>
          ))}
        </div>
        {msgs.length === 1 && (
          <div className="ai-quick">
            {QUICK.map((q) => (
              <button key={q.label} onClick={() => send(q.action)}>{q.icon}{q.label}</button>
            ))}
          </div>
        )}
        <form className="ai-input" onSubmit={(e) => { e.preventDefault(); send(input); }}>
          <input value={input} onChange={(e) => setInput(e.target.value)} placeholder={t('typeMessage')} aria-label="Messaggio per PaceAI" />
          <button type="submit" className="ai-send" aria-label="Invia" disabled={!input.trim()}><Send size={16} /></button>
        </form>
      </div>
    </div>
  );
}
