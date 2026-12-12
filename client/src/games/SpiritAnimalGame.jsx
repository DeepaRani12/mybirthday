import { useEffect, useMemo, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { birthday } from '../config/birthday.js';
import './spiritAnimal.css';
import './spiritAnimalMotion.css';

const config = birthday.spiritAnimal;
const shuffle = (items) => {
  const next = [...items];
  for (let index = next.length - 1; index > 0; index -= 1) {
    const target = Math.floor(Math.random() * (index + 1));
    [next[index], next[target]] = [next[target], next[index]];
  }
  return next;
};

export default function SpiritAnimalGame({ onCapture, sound = false }) {
  const reduce = useReducedMotion();
  const [order, setOrder] = useState(() => shuffle(config.animals));
  const [chosen, setChosen] = useState(null);
  const [name, setName] = useState('');
  const [nameInput, setNameInput] = useState('');
  const [revealed, setRevealed] = useState([]);
  const [again, setAgain] = useState(0);
  const [status, setStatus] = useState('');
  const [eggTaps, setEggTaps] = useState({});
  const [, setTouchedCards] = useState([]);
  const [egg, setEgg] = useState('');
  const resultCard = useRef(null);
  const gameRef = useRef(null);
  const [hasEntered, setHasEntered] = useState(false);
  const captureOnce = useRef(false);
  const [chosenCard, setChosenCard] = useState(null);
  const [compatibility, setCompatibility] = useState(0);
  const meterValue = useMemo(() => chosen?.id === 'sloth' ? 100 : 55 + Math.floor(Math.random() * 45), [chosen]);

  useEffect(() => {
    if (!gameRef.current) return undefined;
    if (!('IntersectionObserver' in window)) { setHasEntered(true); return undefined; }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setOrder((current) => shuffle(current)); setHasEntered(true); observer.disconnect();
      }
    }, { threshold: .15 });
    observer.observe(gameRef.current);
    return () => observer.disconnect();
  }, []);
  const birthdayAnimal = useMemo(() => config.animals.find((animal) => animal.id === config.birthdayAnimal) || config.animals[3], []);

  useEffect(() => {
    if (!chosen) return;
    const rest = order.filter((animal) => animal.id !== chosen.id);
    const timers = [];
    rest.forEach((animal, index) => {
      const timer = setTimeout(() => { setRevealed((items) => items.includes(animal.id) ? items : [...items, animal.id]); playTone(720); }, 650 + index * 430);
      timers.push(timer);
    });
    return () => timers.forEach(clearTimeout);
  }, [chosen, order]);

  function playTone(frequency = 660) {
    if (!sound) return;
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    const context = new Audio(), oscillator = context.createOscillator(), gain = context.createGain();
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(.035, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(.001, context.currentTime + .16);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start(); oscillator.stop(context.currentTime + .17);
  }

  function choose(animal) {
    if (chosen) return;
    const override = config.nameOverrides?.[nameInput.trim().toLowerCase()];
    const pick = config.animals.find((entry) => entry.id === override) ||
      (config.revealMode === 'rigged' ? config.animals.find((entry) => entry.id === config.riggedAnimal) : animal);
    const result = Math.random() < (config.secretChance || 0) ? config.secretAnimal : pick;
    setName(nameInput.trim());
    setChosen(result);
    setChosenCard(animal.id);
    setStatus(`${nameInput.trim() ? `${nameInput.trim()} is a ` : 'Your spirit animal is '}${result.name}: ${result.line}`);
    playTone(523);
    if (!captureOnce.current) { captureOnce.current = true; onCapture?.(); }
    setCompatibility(result.id === birthdayAnimal.id ? 100 : 65 + Math.floor(Math.random() * 26));
    if (!reduce) confetti({ particleCount: 80, spread: 70, origin: { y: .68 } });
  }

  function restart() {
    if (again >= config.maxPickAgain) { setStatus('Even the cards are tired of you.'); return; }
    setAgain((n) => n + 1); setOrder(shuffle(config.animals)); setChosen(null); setChosenCard(null); setRevealed([]); setStatus(''); setEgg('');
  }

  async function share() {
    const animal = chosen;
    if (!animal || !resultCard.current) return;
    const canvas = document.createElement('canvas'); canvas.width = 900; canvas.height = 600;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fffaf2'; ctx.fillRect(0, 0, 900, 600);
    ctx.fillStyle = '#ffdc89'; ctx.beginPath(); ctx.roundRect(55, 45, 790, 510, 34); ctx.fill();
    ctx.textAlign = 'center'; ctx.fillStyle = '#a15a47'; ctx.font = 'bold 24px sans-serif'; ctx.fillText(`${name ? `${name}'s ` : ''}Birthday Bash`, 450, 115);
    ctx.font = '100px sans-serif'; ctx.fillText(animal.emoji, 450, 260);
    ctx.fillStyle = '#30272b'; ctx.font = 'bold 54px sans-serif'; ctx.fillText(animal.name, 450, 355);
    ctx.font = '30px sans-serif'; ctx.fillText(animal.line, 450, 415);
    ctx.font = '22px sans-serif'; ctx.fillText('PICK YOUR SPIRIT ANIMAL', 450, 500);
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
    if (!blob) return;
    const file = new File([blob], 'spirit-animal.png', { type: 'image/png' });
    if (navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file], title: 'My spirit animal' });
    else { const url = URL.createObjectURL(blob), link = document.createElement('a'); link.href = url; link.download = 'spirit-animal.png'; link.click(); URL.revokeObjectURL(url); }
  }

  return <div className="spiritGame" ref={gameRef}>
    <span className="eyebrow">PICK YOUR SPIRIT ANIMAL</span>
    <h2>Which creature <em>gets you?</em></h2>
    <p className="spiritIntro">Five cards. One truth. Choose wisely.</p>
    <label className="spiritName">Your name? <input value={nameInput} maxLength={32} onChange={(event) => setNameInput(event.target.value)} placeholder="Optional" /></label>
    <div className={`spiritCards ${hasEntered ? 'ready' : ''}`} aria-label="Choose a spirit animal">
      {order.map((animal, index) => {
        const faceUp = chosenCard === animal.id || revealed.includes(animal.id);
        const faceAnimal = chosenCard === animal.id ? chosen : animal;
        return <button key={`${animal.id}-${index}`} className={`spiritCard ${faceUp ? 'flipped' : ''} ${chosen && chosenCard !== animal.id ? 'settled' : ''}`} onClick={() => { if (!chosen) choose(animal); }} disabled={!!chosen} aria-label={`Card ${index + 1} of 5, ${faceUp ? faceAnimal.name : 'face down'}`}>
          <span className="spiritFlip">
            <span className="spiritFace spiritBack"><span className="spiritQuestion" onClick={() => { setTouchedCards((old) => { const nextTouched = old.includes(index) ? old : [...old, index]; if (nextTouched.length === 5) setEgg('Greedy, are we? Pick one!'); return nextTouched; }); const next = (eggTaps[index] || 0) + 1; setEggTaps((old) => ({ ...old, [index]: next })); if (next >= 5) setEgg('The cards demand snacks.'); }}>{'?'}</span></span>
            <span className="spiritFace spiritFront"><span className="spiritEmoji">{faceAnimal.emoji}</span><b>{faceAnimal.name}</b><span>{faceAnimal.line}</span></span>
          </span>
        </button>;
      })}
    </div>
    {/* <p className="spiritCaptureNote">If you allowed camera access at the party start, this reveal may take one photo. Camera off? The game works exactly the same.</p> */}
    <div className="spiritLive" aria-live="polite">{status}</div>
    {egg && <p className="spiritEgg" role="status">{egg}</p>}
    {chosen && <>
      <div className="spiritResult" ref={resultCard}>
        <div className="spiritResultEmoji">{chosen.emoji}</div><span className="eyebrow">YOUR SPIRIT ANIMAL</span>
        <h3>{name ? `${name} is a ${chosen.name}` : chosen.name}</h3><p>{chosen.line}</p>
        <label>{chosen.meter}: <b>{meterValue}%</b><progress max="100" value={meterValue} /></label>
      </div>
      <p className="spiritOtherLabel">What you could have been</p>
      {revealed.length === order.length - 1 && <>
        <div className="spiritBonus"><span className="eyebrow">AND THE GUEST OF HONOUR IS...</span><div className="spiritResultEmoji">{birthdayAnimal.emoji}</div><h3>{birthday.name}: {birthdayAnimal.name}</h3><div className="statRow">{config.stats.map((stat) => <article key={stat.label}><b>{stat.value}</b><span>{stat.label}</span></article>)}</div><p className="bio">{config.bio}</p><p>{chosen.id === birthdayAnimal.id ? 'A perfect match! Birthday twins in spirit! 🎉' : `You and ${birthday.name} are ${compatibility}% compatible.`}</p></div>
        <div className="spiritActions"><button onClick={restart}>Pick again</button><button className="secondary" onClick={share}>Share my animal</button></div>
      </>}
    </>}
  </div>;
}
