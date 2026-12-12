import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { birthday } from '../config/birthday.js';
import './memoryLane.css';
import { isSolved, moveTile, rotateTile, scorePuzzle, shuffleBoard, validMoves } from './memoryLaneEngine.js';

const defaultChapters = [
  { name: 'Childhood', chapter: 'Chapter 1: The Cute Years', size: 3, title: 'Little legend', roast: 'Small shoes, enormous main-character energy.' },
  { name: 'College Days', chapter: 'Chapter 2: The Questionable Decisions', size: 4, title: 'Academic era', roast: 'Somehow graduated with that sleep schedule.' },
  { name: 'Present Day', chapter: 'Chapter 3: Current Version', size: 5, title: 'Current version', roast: 'Same chaos, now with calendar reminders.' },
];
const chapters = birthday.puzzleLevels || defaultChapters;
const fallback = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><rect width="400" height="400" fill="#ffdc89"/><text x="50%" y="48%" text-anchor="middle" font-size="90">🎂</text><text x="50%" y="68%" text-anchor="middle" font-family="sans-serif" font-size="20" fill="#30272b">Photo coming soon</text></svg>');

export default function MemoryLane({ onCapture, sound = false }) {
  const [level, setLevel] = useState(0), [board, setBoard] = useState(null), [moves, setMoves] = useState(0), [seconds, setSeconds] = useState(0), [peeks, setPeeks] = useState(0), [peek, setPeek] = useState(false), [preview, setPreview] = useState(true), [selected, setSelected] = useState(-1), [done, setDone] = useState([]), [expired, setExpired] = useState(false), [revealed, setRevealed] = useState(false), [emptyTaps, setEmptyTaps] = useState(0), [egg, setEgg] = useState(false), [tutorial, setTutorial] = useState(false), [loading, setLoading] = useState(true), [imageSrc, setImageSrc] = useState(fallback);
  const reduce = useReducedMotion(), lastTap = useRef({ at: 0, index: -1 }), touch = useRef(null), finalCapture = useRef(false), active = board && !done.some((item) => item.level === level) && !expired && !revealed;
  const photo = birthday.puzzlePhotos?.[level] || { src: fallback, title: chapters[level].title, caption: '[EDIT ME] A treasured moment.', year: '20XX', unlockMessage: 'Memory unlocked! [EDIT ME]' };
  const size = chapters[level].size;
  const start = useCallback((index, first = false) => {
    const next = shuffleBoard(chapters[index].size, Math.random, index === 2);
    setLevel(index); setBoard(next); setMoves(0); setSeconds(0); setPeeks(0); setPeek(false); setSelected(-1); setExpired(false); setRevealed(false); setPreview(true); setLoading(true);
    if (index === 2) setTimeout(() => setPreview(false), 5000);
    if (first) setTutorial(true);
  }, []);
  useEffect(() => { start(0, true); }, [start]);
  useEffect(() => { if (!photo.src) return; let disposed = false; setLoading(true); const img = new Image(); img.crossOrigin = 'anonymous'; img.onload = () => { if (disposed) return; try { const side = Math.min(img.naturalWidth, img.naturalHeight), canvas = document.createElement('canvas'); canvas.width = canvas.height = Math.min(1000, side); canvas.getContext('2d').drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, canvas.width, canvas.height); setImageSrc(canvas.toDataURL('image/jpeg', .88)); } catch { setImageSrc(photo.src); } setLoading(false); }; img.onerror = () => { setImageSrc(fallback); setLoading(false); }; img.src = photo.src; return () => { disposed = true; }; }, [photo.src]);
  useEffect(() => { if (!active) return; const timer = setInterval(() => setSeconds((s) => { if (level === 2 && s + 1 >= (birthday.puzzleTimerSeconds || 300)) { setExpired(true); return s + 1; } return s + 1; }), 1000); return () => clearInterval(timer); }, [active, level]);
  useEffect(() => { if (!peek) return; const timer = setTimeout(() => setPeek(false), 3000); return () => clearTimeout(timer); }, [peek]);
  useEffect(() => { if (done.length === 3 && !finalCapture.current) { finalCapture.current = true; onCapture?.(); } }, [done, onCapture]);
  const complete = useCallback((next, moveCount) => {
    if (!isSolved(next)) return;
    const score = scorePuzzle(level, moveCount, seconds, peeks, revealed);
    setDone((current) => current.some((item) => item.level === level) ? current : [...current, { level, score, moves: moveCount, seconds, peeks }]);
    onCapture?.();
    if (sound) { const Audio = window.AudioContext || window.webkitAudioContext; if (Audio) { const ctx = new Audio(); const osc = ctx.createOscillator(); osc.frequency.value = 784; osc.connect(ctx.destination); osc.start(); osc.stop(ctx.currentTime + .15); } }
    if (!reduce) confetti({ particleCount: 90, spread: 75, origin: { y: .62 } });
  }, [level, seconds, peeks, revealed, onCapture, sound, reduce]);
  const act = useCallback((index) => {
    if (!active || !board) return;
    if (board[index] === null) { setEmptyTaps((count) => { if (count + 1 >= 5) setEgg(true); return count + 1; }); return; }
    const now = Date.now(), twice = lastTap.current.index === index && now - lastTap.current.at < 350;
    lastTap.current = { at: now, index };
    if (twice && level === 2) { const next = rotateTile(board, index); setBoard(next); setMoves((m) => m + 1); complete(next, moves + 1); return; }
    if (validMoves(board, size).includes(index)) { const next = moveTile(board, index, size); setBoard(next); setMoves((m) => m + 1); setSelected(-1); complete(next, moves + 1); }
    else setSelected(index);
  }, [active, board, level, size, moves, complete]);
  function rotate() { if (selected < 0 || level !== 2) return; const next = rotateTile(board, selected); setBoard(next); setMoves((m) => m + 1); complete(next, moves + 1); }
  function keyboard(e) { if (e.key.toLowerCase() === 'r') { rotate(); return; } if (e.key === 'Enter' && selected >= 0) { act(selected); return; } const empty = board?.indexOf(null); if (empty == null) return; const row = Math.floor(empty / size), col = empty % size; const index = { ArrowUp: row < size - 1 ? empty + size : -1, ArrowDown: row > 0 ? empty - size : -1, ArrowLeft: col < size - 1 ? empty + 1 : -1, ArrowRight: col > 0 ? empty - 1 : -1 }[e.key]; if (index >= 0) { e.preventDefault(); act(index); } }
  function finishReveal() { setRevealed(true); setExpired(false); setDone((current) => current.some((item) => item.level === level) ? current : [...current, { level, score: scorePuzzle(level, moves, seconds, peeks, true), moves, seconds, peeks }]); }
  const total = done.reduce((sum, item) => sum + item.score, 0), allDone = done.length === 3;
  return <section className="memoryLane" aria-label="Memory Lane Photo Puzzle" onKeyDown={keyboard} tabIndex={0}>
    <header className="memoryHeading"><span className="eyebrow">A LITTLE WALK THROUGH TIME</span><h2>Memory <em>Lane</em></h2><p>Three photos. Three eras. One very lovable puzzle.</p></header>
    <nav className="memoryPath" aria-label="Chapters">{chapters.map((c, i) => <button key={c.name} className={i === level ? 'current' : ''} disabled={i > done.length && !done.some((item) => item.level === i)} onClick={() => i <= done.length && start(i)}>{done.some((item) => item.level === i) ? '✓ ' : ''}{c.chapter}</button>)}</nav>
    {allDone ? <div className="memoryComplete"><span className="eyebrow">THE WHOLE STORY, PIECED TOGETHER</span><h3>Memory Lane Complete 🏅</h3><p>Your birthday certificate: Memory Lane complete • {total} points</p><p>Memory Lane Complete</p><div className="timeline">{chapters.map((c, i) => <figure key={c.name}><img src={birthday.puzzlePhotos?.[i]?.src || fallback} alt={`${c.name} memory`} /><figcaption><b>{birthday.puzzlePhotos?.[i]?.title || c.title}</b><br />{birthday.puzzlePhotos?.[i]?.year || '20XX'} · {birthday.puzzlePhotos?.[i]?.caption || '[EDIT ME]'}</figcaption></figure>)}</div></div> : done.some((item) => item.level === level) ? <div className="memoryWin"><div className="developedPhoto"><img src={photo.src || fallback} onError={(e) => { e.currentTarget.src = fallback; }} alt={`${chapters[level].name} memory`} /><span>✦ DEVELOPED ✦</span></div><span className="eyebrow">CHAPTER COMPLETE</span><h3>{photo.title || chapters[level].title} · {photo.year || '20XX'}</h3><p>{photo.caption || '[EDIT ME] A treasured moment.'}</p><p className="roast">{chapters[level].roast}</p>{photo.unlockMessage && <p className="unlock">{photo.unlockMessage}</p>}<p>{done.find((d) => d.level === level)?.score} points · {moves} moves · {Math.max(1, 3 - Math.floor(moves / (size * size)))} stars</p><button onClick={() => start(level + 1)}>Continue the story →</button></div> : expired ? <div className="memoryExpired"><h3>{(birthday.puzzleJokes?.slow || 'Even [NAME] assembled faster in 2012. [EDIT ME]').replaceAll('[NAME]', birthday.name)}</h3><button onClick={() => start(level)}>Try again</button><button className="secondary" onClick={finishReveal}>Reveal the photo anyway</button></div> : <div className="memoryPlay">
      <div className="memoryMeta"><b>{chapters[level].chapter}</b><span>Moves: {moves}</span><span>Time: {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}</span>{level === 2 && <span>{Math.max(0, (birthday.puzzleTimerSeconds || 300) - seconds)}s left</span>}</div>
      <div className="memoryTools">{level === 1 && <button onClick={() => peeks < (birthday.puzzlePeekLimit || 3) && (setPeeks(peeks + 1), setPeek(true))} disabled={peeks >= (birthday.puzzlePeekLimit || 3)}>Peek ({(birthday.puzzlePeekLimit || 3) - peeks} left)</button>}{level === 2 && <button onClick={rotate} disabled={selected < 0}>Rotate selected ↻</button>}{level === 2 && preview && <span>Memorise this mirrored photo!</span>}</div>
      {loading && <div className="memorySkeleton" aria-label="Loading photo" />}
      {(preview || peek) && !loading && <img className={`memoryPreview ${level === 2 ? 'mirror' : ''}`} src={imageSrc} onError={(e) => { e.currentTarget.src = fallback; }} alt={`Reference photo for ${chapters[level].name}`} />}
      <div className="puzzleBoard" style={{ '--size': size }} onTouchStart={(e) => { const t = e.touches[0]; touch.current = { x: t.clientX, y: t.clientY }; }} onTouchEnd={(e) => { if (!touch.current) return; const dx = e.changedTouches[0].clientX - touch.current.x, dy = e.changedTouches[0].clientY - touch.current.y; if (Math.max(Math.abs(dx), Math.abs(dy)) > 28) { const empty = board.indexOf(null), r = Math.floor(empty / size), c = empty % size, index = Math.abs(dx) > Math.abs(dy) ? c + (dx < 0 ? 1 : -1) >= 0 && c + (dx < 0 ? 1 : -1) < size ? empty + (dx < 0 ? 1 : -1) : -1 : r + (dy < 0 ? 1 : -1) >= 0 && r + (dy < 0 ? 1 : -1) < size ? empty + (dy < 0 ? 1 : -1) * size : -1; if (index >= 0) act(index); } touch.current = null; }}>
        {board?.map((tile, index) => tile ? <motion.button key={tile.id} layout animate={{ rotate: tile.rotation || 0 }} transition={{ duration: reduce ? 0 : .16 }} className={`puzzleTile ${selected === index ? 'selected' : ''}`} aria-label={`Tile ${tile.id}, row ${Math.floor(index / size) + 1} column ${index % size + 1}`} aria-pressed={selected === index} style={{ backgroundImage: `url("${imageSrc}")`, backgroundSize: `${size * 100}% ${size * 100}%`, backgroundPosition: `${((tile.id - 1) % size) / Math.max(1, size - 1) * 100}% ${Math.floor((tile.id - 1) / size) / Math.max(1, size - 1) * 100}%` }} onClick={() => act(index)} /> : <button key="empty" aria-label="Empty slot" className="puzzleEmpty" onClick={() => act(index)} />)}
      </div><p className="memoryHint">Tap a tile beside the gap to slide it. {level === 2 && 'Double-tap or select and Rotate to orient tiles.'}</p>
      {tutorial && <div className="memoryTutorial" onClick={() => setTutorial(false)}><div><span className="tutorialHand">👆</span><b>One little puzzle lesson</b><p>Slide tiles into the empty space. On the final chapter, tap a tile twice or select it and press R to rotate it. Ready?</p><button autoFocus onClick={(e) => { e.stopPropagation(); setTutorial(false); }}>Let's go</button></div></div>}
      {egg && <div className="memoryEgg" role="status">{(birthday.puzzleJokes?.emptySlot || "Even [NAME] leaves some gaps for mystery. [EDIT ME]").replaceAll('[NAME]', birthday.name)} ({emptyTaps} taps)<button onClick={() => setEgg(false)}>Ha!</button></div>}
    </div>}
  </section>;
}
