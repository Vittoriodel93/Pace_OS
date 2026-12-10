import { useEffect, useState } from 'react';
import type { Win } from '@/types';

export function Notepad({ win }: { win: Win }) {
  const name = win.payload?.name ?? 'Senza titolo.txt';
  const key = `paceos-notepad:${name}`;
  const [text, setText] = useState<string>(() => {
    if (win.payload?.content) return win.payload.content;
    return localStorage.getItem(key) ?? '';
  });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const id = setTimeout(() => {
      localStorage.setItem(key, text);
      setSaved(true);
      setTimeout(() => setSaved(false), 1200);
    }, 400);
    return () => clearTimeout(id);
  }, [text, key]);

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
