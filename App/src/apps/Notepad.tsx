import { useEffect, useState } from 'react';
import type { Win } from '@/types';
import { useOs } from '@/store/os';

export function Notepad({ win }: { win: Win }) {
  const { d } = useOs();
  const name = win.payload?.name ?? 'Senza titolo.txt';
  const key = `paceos-notepad:${name}`;
  const [text, setText] = useState<string>(() => {
    if (win.payload?.content) return win.payload.content;
    return localStorage.getItem(key) ?? '';
  });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const id = window.setTimeout(() => {
      try {
        localStorage.setItem(key, text);
      } catch {
        // Keep editing available if browser storage is unavailable.
      }
      if (win.payload?.path) {
        try {
          d({ type: 'FS_WRITE', path: JSON.parse(win.payload.path) as string[], content: text });
        } catch {
          // A malformed or stale virtual path must not break the editor.
        }
      }
      setSaved(true);
      window.setTimeout(() => setSaved(false), 1200);
    }, 400);
    return () => window.clearTimeout(id);
  }, [text, key, win.payload?.path, d]);

  return (
    <div className="np-root">
      <div className="np-bar">
        <span className="np-name">{name}</span>
        <span className="np-saved">{saved ? 'Salvato' : ''}</span>
      </div>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Inizia a scrivere..."
        spellCheck={false}
        aria-label="Area di testo"
      />
    </div>
  );
}
