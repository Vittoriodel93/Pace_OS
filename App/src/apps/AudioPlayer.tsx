export function AudioPlayer({ win }: { win: { payload?: Record<string,string> } }) {
  const src=win.payload?.src ?? '';
  const name=win.payload?.name ?? 'Audio';
  return <div style={{display:'grid',placeItems:'center',gap:18,padding:28,minHeight:220}}>
    <div style={{fontSize:54}}>♫</div><h2>{name}</h2><audio controls autoPlay src={src} style={{width:'min(420px,100%)'}} />
    <p style={{fontSize:12,opacity:.65}}>File audio di esempio incluso nella demo PaceOS.</p>
  </div>;
}
