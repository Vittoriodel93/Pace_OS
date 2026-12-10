import { useEffect, useRef, useState } from 'react';
import { useOs, findNode, FS } from '@/store/os';

interface Line { kind: 'in' | 'out'; text: string }

export function Terminal() {
  const { d, s } = useOs();
  const [lines, setLines] = useState<Line[]>([
    { kind: 'out', text: 'PaceOS Terminal — shell pace 1.0.0' },
    { kind: 'out', text: 'Digita "help" per l\'elenco dei comandi.' },
  ]);
  const [input, setInput] = useState('');
  const [cwd, setCwd] = useState<string[]>(['Questo PC']);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => { boxRef.current?.scrollTo({ top: boxRef.current.scrollHeight }); }, [lines]);

  const print = (...out: string[]) => setLines((l) => [...l, ...out.map((text) => ({ kind: 'out' as const, text }))]);

  const resolve = (arg: string): string[] => {
    if (arg === '..') return cwd.slice(0, -1).length ? cwd.slice(0, -1) : cwd;
    if (arg.startsWith('/')) return ['Questo PC', ...arg.slice(1).split('/')];
    return [...cwd, arg];
  };

  const run = (raw: string) => {
    const [cmd, ...args] = raw.trim().split(/\s+/);
    const arg = args.join(' ');
    switch (cmd) {
      case '': break;
      case 'help':
        print('Comandi disponibili:',
          '  ls            elenca i file della cartella corrente',
          '  cd <dir>      cambia cartella (es. cd Documenti, cd ..)',
          '  cat <file>    mostra il contenuto di un file di testo',
          '  echo <testo>  stampa un messaggio',
          '  open <app>    apre un\'app: explorer, settings, notepad, paceai',
          '  theme <m>     cambia tema: theme dark / theme light',
          '  game          attiva/disattiva la Modalità Gaming',
          '  neofetch      informazioni di sistema',
          '  whoami, date, clear');
        break;
      case 'ls': {
        const node = findNode(cwd) ?? FS;
        const kids = node.children ?? [];
        print(kids.length ? kids.map((k) => k.type === 'folder' ? k.name + '/' : k.name).join('   ') : '(vuoto)');
        break;
      }
      case 'cd': {
        if (!arg) { setCwd(['Questo PC']); break; }
        const p = resolve(arg);
        const node = findNode(p);
        if (node && (node.type === 'folder' || node.type === 'pc' || node.type === 'drive' || node.type === 'trash')) setCwd(p);
        else print(`cd: ${arg}: cartella inesistente`);
        break;
      }
      case 'cat': {
        const node = findNode(resolve(arg));
        if (node?.type === 'txt') print(node.content ?? '(vuoto)');
        else print(`cat: ${arg}: file di testo non trovato`);
        break;
      }
      case 'echo': print(arg); break;
      case 'whoami': print('vittorio'); break;
      case 'date': print(new Date().toLocaleString('it-IT')); break;
      case 'clear': setLines([]); break;
      case 'open': {
        const map: Record<string, 'explorer' | 'settings' | 'notepad' | 'paceai'> = { explorer: 'explorer', file: 'explorer', settings: 'settings', impostazioni: 'settings', notepad: 'notepad', note: 'notepad', paceai: 'paceai', ai: 'paceai' };
        const app = map[arg];
        if (app) { d({ type: 'OPEN', app }); print(`Apertura ${app}...`); }
        else print(`open: app sconosciuta "${arg}"`);
        break;
      }
      case 'theme': {
        if (arg === 'dark' || arg === 'light') { d({ type: 'SET', patch: { mode: arg } }); print(`Tema impostato: ${arg}`); }
        else print('Uso: theme dark | theme light');
        break;
      }
      case 'game': {
        const on = !s.settings.gameMode;
        d({ type: 'SET', patch: { gameMode: on } });
        print(on ? 'Modalità Gaming ATTIVA — prestazioni ottimizzate.' : 'Modalità Gaming disattivata.');
        break;
      }
      case 'neofetch':
        print(
          '   ____               ____  _____',
          '  |  _ \\ __ _ ___  __/ ___||___ /',
          '  | |_) / _` | \\ \\/ /\\___ \\  |_ \\',
          '  |  __/ (_| | >  <  ___) |___) |',
          '  |_|   \\__,_|/_/\\_\\|____/|____/',
          '',
          '  vittorio@paceos-pc',
          '  -------------------',
          '  OS: PaceOS 1.0.0 (web prototype)',
          `  Tema: ${s.settings.mode} · Accento: ${s.settings.accent}`,
          `  Modalità Gaming: ${s.settings.gameMode ? 'attiva' : 'inattiva'}`,
          '  Shell: pace 1.0.0 · Kernel: Linux (target)',
          '  Uptime: ' + Math.round(performance.now() / 1000) + 's',
        );
        break;
      default:
        print(`${cmd}: comando non trovato. Digita "help".`);
    }
  };

  return (
    <div className="term-root" ref={boxRef} onClick={() => (boxRef.current?.querySelector('input') as HTMLInputElement)?.focus()}>
      {lines.map((l, i) => <pre key={i} className={`term-line ${l.kind}`}>{l.text}</pre>)}
      <div className="term-line in term-input-row">
        <span className="term-ps1">vittorio@paceos:~/{cwd[cwd.length - 1]}$</span>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              setLines((l) => [...l, { kind: 'in', text: `vittorio@paceos:~/${cwd[cwd.length - 1]}$ ${input}` }]);
              run(input);
              setInput('');
            }
          }}
          aria-label="Riga di comando"
          spellCheck={false}
          autoFocus
        />
      </div>
    </div>
  );
}
