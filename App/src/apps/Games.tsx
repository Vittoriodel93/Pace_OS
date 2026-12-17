import React, { useCallback, useEffect, useMemo, useState } from 'react';

const directions = [{x:0,y:-1},{x:1,y:0},{x:0,y:1},{x:-1,y:0}];

export function SnakeGame() {
  const [snake,setSnake]=useState([{x:8,y:8},{x:7,y:8},{x:6,y:8}]);
  const [food,setFood]=useState({x:13,y:8});
  const [dir,setDir]=useState(1);
  const [running,setRunning]=useState(false);
  const [score,setScore]=useState(0);
  const [over,setOver]=useState(false);
  const reset=useCallback(()=>{setSnake([{x:8,y:8},{x:7,y:8},{x:6,y:8}]);setFood({x:13,y:8});setDir(1);setScore(0);setOver(false);setRunning(true);},[]);
  useEffect(()=>{const key=(e:KeyboardEvent)=>{const k=e.key.toLowerCase();const next=k==='arrowup'||k==='w'?0:k==='arrowright'||k==='d'?1:k==='arrowdown'||k==='s'?2:k==='arrowleft'||k==='a'?3:-1;if(next>=0){e.preventDefault();setDir(old=>(next+2)%4===old?old:next);}if(k===' '){e.preventDefault();setRunning(v=>!v);}};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key);},[]);
  useEffect(()=>{if(!running||over)return;const timer=window.setInterval(()=>{setSnake(old=>{const head={x:old[0].x+directions[dir].x,y:old[0].y+directions[dir].y};const ate=head.x===food.x&&head.y===food.y;const body=ate?old:[...old.slice(0,-1)];if(head.x<0||head.x>=18||head.y<0||head.y>=14||body.some(p=>p.x===head.x&&p.y===head.y)){setOver(true);setRunning(false);return old;}const next=[head,...old].slice(0,ate?old.length+1:old.length);if(ate){setScore(s=>s+10);setFood({x:Math.floor(Math.random()*18),y:Math.floor(Math.random()*14)});}return next;});},145);return()=>window.clearInterval(timer);},[running,over,dir,food]);
  return <div className="game-root"><div className="game-top"><div><h2>Snake</h2><p>Raccogli i frutti e non urtare i bordi o la coda.</p></div><strong className="game-score">Punteggio: {score}</strong></div><div className="snake-board" role="img" aria-label="Campo di gioco Snake">{Array.from({length:252},(_,i)=>{const x=i%18,y=Math.floor(i/18),isHead=snake[0]?.x===x&&snake[0]?.y===y,isBody=snake.slice(1).some(p=>p.x===x&&p.y===y),isFood=food.x===x&&food.y===y;return <span key={i} className={isHead?'snake-head':isBody?'snake-body':isFood?'snake-food':''}/>})}</div><div className="game-actions"><button onClick={reset}>{over?'Rigioca':'Nuova partita'}</button><button onClick={()=>setRunning(v=>!v)} disabled={over}>{running?'Pausa':'Continua'}</button><span>{over?'Partita terminata':running?'In gioco':'In pausa'} · Frecce o WASD</span></div><div className="snake-pad"><button onClick={()=>setDir(0)}>↑</button><div><button onClick={()=>setDir(3)}>←</button><button onClick={()=>setDir(2)}>↓</button><button onClick={()=>setDir(1)}>→</button></div></div></div>;
}

type Card={suit:string;rank:number};
const suits=['♠','♥','♦','♣'];
const red=(c:Card)=>c.suit==='♥'||c.suit==='♦';
const label=(c:Card)=>c.rank===1?'A':c.rank===11?'J':c.rank===12?'Q':c.rank===13?'K':String(c.rank);
const deck=()=>suits.flatMap(suit=>Array.from({length:13},(_,i)=>({suit,rank:i+1}))).sort(()=>Math.random()-.5);

export function SolitaireGame(){
  const [stock,setStock]=useState<Card[]>([]),[waste,setWaste]=useState<Card[]>([]),[cols,setCols]=useState<Card[][]>(Array.from({length:7},()=>[])),[found,setFound]=useState<Card[][]>(Array.from({length:4},()=>[])),[selected,setSelected]=useState<{col:number;index:number}|null>(null),[moves,setMoves]=useState(0),[won,setWon]=useState(false);
  const deal=useCallback(()=>{const cards=deck();let at=0;const next=Array.from({length:7},(_,i)=>{const c=cards.slice(at,at+i+1);at+=i+1;return c;});setCols(next);setStock(cards.slice(at));setWaste([]);setFound([[],[],[] ,[]]);setSelected(null);setMoves(0);setWon(false);},[]);
  useEffect(()=>{deal();},[deal]);
  const topWaste=waste[waste.length-1];
  const draw=()=>{if(stock.length){setWaste(w=>[...w,stock[stock.length-1]]);setStock(s=>s.slice(0,-1));}else{setStock([...waste].reverse());setWaste([]);}setSelected(null);setMoves(m=>m+1);};
  const moveToFoundation=(card:Card,from:'waste'|number,index:number)=>{const f=found.findIndex(p=>p.length? p[p.length-1].suit===card.suit&&p[p.length-1].rank===card.rank-1:card.rank===1);if(f<0)return false;setFound(old=>old.map((p,i)=>i===f?[...p,card]:p));if(from==='waste')setWaste(w=>w.slice(0,-1));else setCols(old=>old.map((p,i)=>i===from?p.slice(0,index):p));setSelected(null);setMoves(m=>m+1);return true;};
  const clickColumn=(i:number,index:number)=>{const col=cols[i];if(selected){const moving='waste' in selected?(topWaste?[topWaste]:[]):cols[selected.col].slice(selected.index);const card=moving[0];const target=col[col.length-1];const valid=!!card&&(target?red(target)!==red(card)&&target.rank===card.rank+1:card.rank===13);if(valid&&(!('col' in selected)||selected.col!==i)){if('waste' in selected)setWaste(w=>w.slice(0,-1));else setCols(old=>old.map((p,j)=>j===selected.col?p.slice(0,selected.index):p));setCols(old=>old.map((p,j)=>j===i?[...p,...moving]:p));setSelected(null);setMoves(m=>m+1);return;}}const card=col[index];if(card&&index===col.length-1&&moveToFoundation(card,i,index))return;if(card){setSelected({col:i,index});}else setSelected(null);};
  useEffect(()=>{if(found.every(p=>p.length===13))setWon(true);},[found]);
  const show=(c:Card,active=false)=><span className={'sol-card '+(red(c)?'red':'')+(active?' chosen':'')} key={c.suit+c.rank}>{label(c)}<small>{c.suit}</small></span>;
  return <div className="game-root solitaire-root"><div className="game-top"><div><h2>Solitario</h2><p>Klondike · pesca una carta e costruisci le scale alternate.</p></div><strong className="game-score">Mosse: {moves}</strong></div><div className="sol-top"><button className="sol-card back" onClick={draw}>{stock.length?'Pesca':'↻'}</button><div className="sol-waste">{topWaste?<button className="sol-card-button" onClick={()=>{if(!moveToFoundation(topWaste,'waste',0))setSelected({waste:true});}}>{show(topWaste,!!selected&&'waste' in selected)}</button>:<span className="sol-empty"/>}</div><div className="sol-foundations">{found.map((p,i)=><div className="sol-slot" key={i}>{p.length?show(p[p.length-1]):suits[i]}</div>)}</div></div><div className="sol-columns">{cols.map((col,i)=><div className="sol-column" key={i}>{col.map((c,j)=>show(c,selected?.col===i&&selected.index===j) && <button className="sol-card-button" key={c.suit+c.rank} onClick={()=>clickColumn(i,j)}>{show(c,selected?.col===i&&selected.index===j)}</button>)}{!col.length&&<button className="sol-slot" onClick={()=>clickColumn(i,0)}>K</button>}</div>)}</div>{won&&<h3 className="sol-won">Hai vinto! Complimenti 🎉</h3>}<div className="game-actions"><button onClick={deal}>Nuova partita</button><span>Seleziona una carta e poi la colonna di destinazione. Gli assi vanno nelle basi.</span></div></div>;
}
