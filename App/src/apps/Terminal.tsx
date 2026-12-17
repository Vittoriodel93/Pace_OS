import { useEffect, useRef, useState } from 'react';
import { useOs, findNode } from '@/store/os';

interface Line { kind: 'in' | 'out'; text: string }

export function Terminal() {
  const { d, s } = useOs();
  const [lines, setLines] = useState<Line[]>([
    { kind: 'out', text: 'PaceOS Terminal — demo 0.1.1' },
    { kind: 'out', text: 'Digita "help" per l\'elenco dei comandi.' },
  ]);
  const [input, setInput] = useState('');
  const [cwd, setCwd] = useState<string[]>(['Questo PC']);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => { boxRef.current?.scrollTo({ top: boxRef.current.scrollHeight }); }, [lines]);

  const print = (...out: string[]) => setLines((l) => [...l, ...out.map((text) => ({ kind: 'out' as const, text }))]);

  const resolve = (arg: string): string[] => {
    const target = arg.trim();
    if (!target || target === '.') return cwd;
    const base = target.startsWith('/') ? ['Questo PC'] : [...cwd];
    for (const part of target.split('/').filter(Boolean)) {
      if (part === '.') continue;
      if (part === '..') { if (base.length > 1) base.pop(); }
      else base.push(part);
    }
    return base;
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
          '  pwd           mostra il percorso corrente',
          '  mkdir <nome>  crea una cartella virtuale',
          '  touch <file>  crea un file di testo virtuale',
          '  write <file> <testo>  scrive in un file di testo',
          '  cp <src> <dir> copia un elemento nella cartella',
          '  mv <src> <dir> sposta un elemento nella cartella',
          '  rm <nome>     sposta un elemento nel Cestino',
          '  echo <testo>  stampa un messaggio',
          '  open <app>    apre un\'app: explorer, settings, notepad, paceai',
          '  theme <m>     cambia tema: theme dark / theme light',
          '  game          attiva/disattiva la Modalità Gaming',
          '  neofetch      informazioni di sistema',
          '  whoami, date, clear');
        break;
      case 'pwd': print('/' + cwd.slice(1).join('/')); break;
      case 'mkdir': {
        if (!arg) { print('Uso: mkdir <nome>'); break; }
        if (findNode([...cwd, arg], s.fs)) print('mkdir: esiste già: ' + arg);
        else { d({ type: 'FS_CREATE', parentPath: cwd, node: { name: arg, type: 'folder', children: [] } }); print('Cartella creata: ' + arg); }
        break;
      }
      case 'touch': {
        if (!arg) { print('Uso: touch <file.txt>'); break; }
        if (findNode([...cwd, arg], s.fs)) print('touch: esiste già: ' + arg);
        else { d({ type: 'FS_CREATE', parentPath: cwd, node: { name: arg, type: 'txt', content: '' } }); print('File creato: ' + arg); }
        break;
      }
      case 'write': {
        const name = args[0];
        const content = args.slice(1).join(' ');
        if (!name || !content) { print('Uso: write <file.txt> <testo>'); break; }
        const target = resolve(name);
        const file = findNode(target, s.fs);
        if (file?.type !== 'txt') print('write: file di testo non trovato: ' + name);
        else { d({ type: 'FS_WRITE', path: target, content }); print('File aggiornato: ' + name); }
        break;
      }
      case 'cp':
      case 'mv': {
        const source = args[0];
        const destination = args[1] ? resolve(args[1]) : cwd;
        const sourcePath = source ? resolve(source) : [];
        const sourceNode = source ? findNode(sourcePath, s.fs) : null;
        const destinationNode = findNode(destination, s.fs);
        if (!source || !sourceNode || !destinationNode || destinationNode.type !== 'folder') print('Uso: ' + cmd + ' <elemento> <cartella-destinazione>');
        else { d({ type: 'FS_TRANSFER', paths: [sourcePath], destination, mode: cmd === 'cp' ? 'copy' : 'move' }); print((cmd === 'cp' ? 'Copiato: ' : 'Spostato: ') + source); }
        break;
      }
      case 'rm': {
        if (!arg) { print('Uso: rm <elemento>'); break; }
        const target = resolve(arg);
        if (target.length <= 1 || !findNode(target, s.fs)) print('rm: elemento non trovato: ' + arg);
        else { d({ type: 'FS_TRASH', path: target }); print('Spostato nel Cestino: ' + arg); }
        break;
      }
      case 'ls': {
        const node = findNode(cwd, s.fs) ?? s.fs;
        const kids = node.children ?? [];
        print(kids.length ? kids.map((k) => k.type === 'folder' ? k.name + '/' : k.name).join('   ') : '(vuoto)');
        break;
      }
      case 'cd': {
        if (!arg) { setCwd(['Questo PC']); break; }
        const p = resolve(arg);
        const node = findNode(p, s.fs);
        if (node && (node.type === 'folder' || node.type === 'pc' || node.type === 'drive' || node.type === 'trash')) setCwd(p);
        else print(`cd: ${arg}: cartella inesistente`);
        break;
      }
      case 'cat': {
        const node = findNode(resolve(arg), s.fs);
        if (node?.type === 'txt') print(node.content ?? '(vuoto)');
        else print(`cat: ${arg}: file di testo non trovato`);
        break;
      }
      case 'echo': print(arg); break;
      case 'whoami': print('paceos-demo'); break;
      case 'date': print(new Date().toLocaleString('it-IT')); break;
      case 'clear': setLines([]); break;
      case 'open': {
        const map: Record<string, 'explorer' | 'settings' | 'notepad' | 'paceai' | 'taskmanager'> = { explorer: 'explorer', file: 'explorer', settings: 'settings', impostazioni: 'settings', notepad: 'notepad', note: 'notepad', paceai: 'paceai', ai: 'paceai', taskmanager: 'taskmanager', taskmgr: 'taskmanager', attivita: 'taskmanager' };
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
        print(on ? 'Modalità Gaming demo attiva: indicatore visuale, nessuna modifica alle prestazioni hardware.' : 'Modalità Gaming demo disattivata.');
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
          '  paceos@paceos-demo',
          '  -------------------',
          '  OS: PaceOS Web Demo 0.1.2',
          `  Tema: ${s.settings.mode} · Accento: ${s.settings.accent}`,
          `  Modalità Gaming: ${s.settings.gameMode ? 'attiva' : 'inattiva'}`,
          '  Shell: terminale dimostrativo · Kernel host: non accessibile dal browser',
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
        <span className="term-ps1">paceos@paceos-demo:~/{cwd[cwd.length - 1]}$</span>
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
