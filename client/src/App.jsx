import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { birthday } from "./config/birthday.js";
import { useCamera } from "./hooks/useCamera.js";
import { useCaptureMoments } from "./hooks/useCaptureMoments.js";
import { storage } from "./services/storage.js";
import { sendPhotos } from "./services/api.js";
import "./roastNav.css";

const captions = [
  "Caught laughing!",
  "Peak happiness detected",
  "Certified cake face",
  "Joy level: suspiciously high",
  "The plot twist worked!",
  "Birthday legend spotted",
];
const MemoryLane = lazy(() => import("./games/MemoryLane.jsx"));
const SpiritAnimalGame = lazy(() => import("./games/SpiritAnimalGame.jsx"));
const PhotoRoastBooth = lazy(() => import("./games/PhotoRoastBooth.jsx"));
const LegacyWishWall = lazy(() => import("./games/LegacyWishWall.jsx"));

export default function App() {
  const [camera, setCamera] = useState(null),
    [step, setStep] = useState("consent"),
    [countdown, setCountdown] = useState(3),
    [photos, setPhotos] = useState([]),
    [joke, setJoke] = useState(0),
    [pops, setPops] = useState(0),
    [candles, setCandles] = useState(false),
    [quiz, setQuiz] = useState(false),
    [feedback, setFeedback] = useState(""),
    [sound, setSound] = useState(false),
    [memoryOpen, setMemoryOpen] = useState(false),
    [roastEntered, setRoastEntered] = useState(false);
  const [roastSection, setRoastSection] = useState(null);
  const cam = useCamera(),
    captureMoment = useCaptureMoments({ active: camera === true }),
    reduceMotion = useReducedMotion(),
    count = useRef(0),
    active = useRef(false),
    timer = useRef(null);
  useEffect(() => {
    let disposed = false;
    storage.getAll().then((items) => {
      if (!disposed) {
        setPhotos(items);
        count.current = items.length;
      }
    });
    return () => {
      disposed = true;
    };
  }, []);
  useEffect(() => {
    if (!roastSection) return undefined;
    if (!('IntersectionObserver' in window)) { setRoastEntered(true); return undefined; }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setRoastEntered(true); observer.disconnect(); }
    }, { threshold: .05, rootMargin: '0px 0px 500px 0px' });
    observer.observe(roastSection);
    return () => observer.disconnect();
  }, [roastSection]);
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (step !== "countdown") return;
    if (countdown <= 0) {
      setStep("reveal");
      if (!reduceMotion)
        import("canvas-confetti").then(({ default: confetti }) =>
          confetti({ particleCount: 180, spread: 100, origin: { y: 0.65 } }),
        );
      return;
    }
    const id = setTimeout(() => setCountdown(countdown - 1), 1000);
    return () => clearTimeout(id);
  }, [step, countdown, reduceMotion]);
  function scheduleCapture() {
    clearTimeout(timer.current);
    if (!active.current || count.current >= 8) return;
    timer.current = setTimeout(
      async () => {
        await snap();
        scheduleCapture();
      },
      20000 + Math.random() * 15000,
    );
  }
  async function allow() {
    const ok = await cam.start();
    setCamera(ok);
    setStep("party");
    active.current = ok;
    if (ok) scheduleCapture();
  }
  async function snap() {
    if (!captureMoment(count.current)) return false;
    const dataUrl = await cam.capture();
    if (!dataUrl) return false;
    count.current++;
    await storage.save({ dataUrl });
    setPhotos(await storage.getAll());
    return true;
  }
  async function finale() {
    clearTimeout(timer.current);
    if (active.current) {
      try {
        const captured = await snap();
        if (!captured && count.current === 0) {
          setFeedback("The camera wasn't ready. Allow camera access, wait for the camera indicator, and try again.");
        }
      } catch (error) {
        setFeedback(
          error instanceof Error
            ? `Could not save the photo: ${error.message}`
            : "Could not save the photo. Please try again.",
        );
      }
    }
    active.current = false;
    cam.stop();
    setCountdown(3);
    setStep("countdown");
  }
  async function send() {
    if (!window.confirm(`These photos will be sent to ${birthday.name}. OK?`))
      return;
    try {
      await sendPhotos(photos, birthday.name);
      setFeedback("Sent! The birthday star will love these.");
    } catch (e) {
      setFeedback(
        e instanceof TypeError
          ? "Could not send the photos. Check the connection and try again."
          : e.message || "Could not send the photos. Please try again.",
      );
    }
  }
  async function downloadAll() {
    const { default: JSZip } = await import("jszip");
    const zip = new JSZip();
    photos.forEach((photo, i) =>
      zip.file(`smile-${i + 1}.jpg`, photo.dataUrl.split(",")[1], {
        base64: true,
      }),
    );
    const blob = await zip.generateAsync({ type: "blob" }),
      url = URL.createObjectURL(blob),
      a = document.createElement("a");
    a.href = url;
    a.download = "smile-gallery.zip";
    a.click();
    URL.revokeObjectURL(url);
  }
  async function clear() {
    await storage.clear();
    count.current = 0;
    setPhotos([]);
    setFeedback("Everything deleted from this device.");
  }
  function collage() {
    const canvas = document.createElement("canvas");
    canvas.width = 700;
    canvas.height = 700;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#fff1d6";
    ctx.fillRect(0, 0, 700, 700);
    let loaded = 0;
    photos.slice(0, 4).forEach((photo, i) => {
      const image = new Image();
      image.onload = () => {
        ctx.drawImage(image, (i % 2) * 350, Math.floor(i / 2) * 350, 350, 290);
        if (++loaded === Math.min(4, photos.length)) {
          const a = document.createElement("a");
          a.href = canvas.toDataURL("image/jpeg");
          a.download = "smile-collage.jpg";
          a.click();
        }
      };
      image.src = photo.dataUrl;
    });
  }
  function toggleSound() {
    const next = !sound;
    setSound(next);
    if (!next) return;
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    const context = new Audio();
    [523, 659, 784].forEach((frequency, i) => {
      const oscillator = context.createOscillator(),
        gain = context.createGain();
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0.04, context.currentTime + i * 0.16);
      gain.gain.exponentialRampToValueAtTime(
        0.001,
        context.currentTime + i * 0.16 + 0.13,
      );
      oscillator.connect(gain).connect(context.destination);
      oscillator.start(context.currentTime + i * 0.16);
      oscillator.stop(context.currentTime + i * 0.16 + 0.14);
    });
  }

  return (
    <>
      <video
        ref={cam.videoRef}
        autoPlay
        playsInline
        muted
        className="hiddenVideo"
        aria-hidden="true"
      />
      {cam.status === "on" && (
        <span className="cameraDot" title="Camera on" aria-label="Camera on" />
      )}
      {step === "consent" && (
        <main className="consent">
          <div className="card">
            <span className="eyebrow">A VERY IMPORTANT BIRTHDAY NOTICE</span>
            <h1>
              Ready for a little
              <br />
              <em>birthday mischief?</em>
            </h1>
            <button onClick={allow}>Allow and play</button>
            <small>Your choice is respected. But you should play.</small>
          </div>
        </main>
      )}
      {step !== "consent" && (
        <>
          <header className="top">
            <a href="#home">PARTY MODE</a>
              <a className="roastNavLink" href="#roast">PHOTO ROAST</a>
            <button onClick={toggleSound}>
              {sound ? "Sound on" : "Sound off"}
            </button>
          </header>
          {camera === false && (
            <p className="cameraNote" role="status">
              Camera is off. The party works without it.
            </p>
          )}
          {cam.status === "insecure" && (
            <p className="cameraNote" role="status">
              Camera access requires HTTPS or localhost. You can keep enjoying
              the site without it.
            </p>
          )}
          {cam.status === "busy" && (
            <p className="cameraNote" role="status">
              The camera is busy in another app. You can keep enjoying the site
              without it.
            </p>
          )}
          {cam.status === "unavailable" && (
            <p className="cameraNote" role="status">
              No camera was found. You can keep enjoying the site without it.
            </p>
          )}
          {cam.status === "denied" && (
            <p className="cameraNote" role="status">
              Camera permission was denied. You can keep enjoying the site
              without it.
            </p>
          )}
          <main>
            <section id="home" className="hero">
              <div className="float">{"\u{1F388} \u{1F382} \u{1F389}"}</div>
              <span className="eyebrow">
                TODAY'S FORECAST: 100% CHANCE DAANT PADEGI TEREKO🤭
              </span>
              <motion.h1
                initial={reduceMotion ? false : { opacity: 0, y: 16 }}
                animate={reduceMotion ? {} : { opacity: 1, y: 0 }}
              >
                Happy Birthday,
                <br />
                <em>{birthday.name}!</em>
              </motion.h1>
              <p>
                Another trip around the sun. Still no instruction manual.
                Incredible.
              </p>
              <button
                onClick={() =>
                  document.querySelector("#star").scrollIntoView({
                    behavior: reduceMotion ? "auto" : "smooth",
                  })
                }
              >
                Let's get this party started
              </button>
              <button
                className="secondary roastJumpButton"
                onClick={() => document.querySelector('#roast')?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' })}
              >
                Open the Photo Roast Booth
              </button>
              <span className="tag">AGE: CLASSIFIED / VIBE: LEGENDARY</span>
            </section>
            <section id="star" className="section star">
              <Suspense fallback={<div className="spiritLoading" aria-label="Loading spirit animal game" />}>
                <SpiritAnimalGame onCapture={() => snap()} sound={sound} />
              </Suspense>
            </section>
            <section className="section games">
              <span className="eyebrow">SCIENTIFIC PARTY RESEARCH</span>
              <h2>
                Fun and games <em>(allegedly)</em>
              </h2>
              <div className="gameGrid">
                <article className="tile">
                  <div className="bigEmoji" aria-hidden="true">📸</div>
                  <h3>Memory Lane</h3>
                  <p>Piece together three chapters from childhood to the current legendary edition.</p>
                  <button onClick={() => { setMemoryOpen(true); setTimeout(() => document.querySelector('#memory-lane')?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' }), 0); }}>Start the journey</button>
                </article>
                <article className="tile">
                  <div className="bigEmoji" aria-hidden="true">
                    {"\u{1F388}"}
                  </div>
                  <h3>Pop the balloons</h3>
                  <p>
                    Tap as many as you can. The balloons are very dramatic about
                    it.
                  </p>
                  <button
                    onClick={() => {
                      setPops(pops + 1);
                      snap();
                      if (!reduceMotion)
                        import("canvas-confetti").then(
                          ({ default: confetti }) =>
                            confetti({ particleCount: 20, spread: 45 }),
                        );
                    }}
                  >
                    Pop! ({pops})
                  </button>
                </article>
                <article className="tile">
                  <div className="bigEmoji" aria-hidden="true">
                    {"\u{1F9C1}"}
                  </div>
                  <h3>Guess the age</h3>
                  <p>Choose the only answer that won't get you uninvited.</p>
                  <button
                    onClick={() => {
                      setQuiz(true);
                      snap();
                    }}
                  >
                    {quiz ? "Correct. Obviously." : "Reveal the answer"}
                  </button>
                  {quiz && (
                    <p className="answer">
                      The answer is: birthday age. Nice try.
                    </p>
                  )}
                </article>
                <article className="tile">
                  <div className="bigEmoji" aria-hidden="true">
                    {"\u{1F56F}"}
                  </div>
                  <h3>Make a wish</h3>
                  <p>
                    Tap the cake to light the candles. No lung capacity test
                    needed.
                  </p>
                  <button
                    onClick={() => {
                      setCandles(!candles);
                      snap();
                    }}
                  >
                    {candles ? "Blow out the candles" : "Light the candles"}
                  </button>
                  <div className="cake">
                    {"\u{1F382}"} {candles ? "(candles glowing)" : ""}
                  </div>
                </article>
              </div>
              {memoryOpen && <div id="memory-lane"><Suspense fallback={<div className="memorySkeleton" aria-label="Loading Memory Lane" />}><MemoryLane onCapture={() => snap()} sound={sound} /></Suspense></div>}
            </section>
            <section className="section jokes">
              <span className="eyebrow">COMEDY, BY COMMITTEE</span>
              <h2>
                The joke <em>wall</em>
              </h2>
              <motion.div
                className="jokeCard"
                key={joke}
                initial={reduceMotion ? false : { rotateY: 90, opacity: 0 }}
                animate={reduceMotion ? {} : { rotateY: 0, opacity: 1 }}
              >{`\u201c${birthday.jokes[joke]}\u201d`}</motion.div>
              <button
                onClick={() => {
                  setJoke((joke + 1) % birthday.jokes.length);
                  snap();
                }}
              >
                One more
              </button>
            </section>
            <section id="roast" ref={setRoastSection} className="section wishes">
              {roastEntered ? (
                <Suspense fallback={<div className="roastLoading" aria-label="Loading Photo Roast Booth" />}>
                  <PhotoRoastBooth />
                </Suspense>
              ) : null}
              {birthday.showWishWall ? (
                <Suspense fallback={null}>
                  <LegacyWishWall />
                </Suspense>
              ) : null}
            </section>
            <section className="finalPrompt">
              <div className="bigEmoji" aria-hidden="true">
                {"\u{1F575}"}
              </div>
              <span className="eyebrow">THE GRAND FINALE</span>
              <h2>
                One last <em>surprise...</em>
              </h2>
              <p>We may have collected a few smiles along the way.</p>
              <button onClick={finale}>Reveal the evidence</button>
            </section>
          </main>
          <footer>
            Made with frosting, questionable jokes, and lots of love{" "}
            <span aria-hidden="true">/</span>{" "}
            <a href="/gallery-admin">Private gallery</a>
          </footer>
        </>
      )}
      {step === "countdown" && (
        <div className="reveal countdown">
          <span className="eyebrow">THE GRAND FINALE</span>
          <h1>Smile in...</h1>
          <motion.div
            key={countdown}
            initial={reduceMotion ? false : { scale: 0.2, opacity: 0 }}
            animate={reduceMotion ? {} : { scale: 1, opacity: 1 }}
            className="countNumber"
          >
            {countdown || "GOTCHA"}
          </motion.div>
        </div>
      )}
      {step === "reveal" && (
        <div className="reveal">
          <span className="eyebrow">THE EVIDENCE IS IN</span>
          <h1>Gotcha!</h1>
          <p>That smile looks good on you. Here is your Smile Gallery.</p>
          <div className="polaroids">
            {photos.length ? (
              photos.map((p, i) => (
                <figure key={i}>
                  <img
                    src={p.dataUrl}
                    alt={`Captured smile ${i + 1}`}
                    loading="lazy"
                  />
                  <figcaption>{captions[i % captions.length]}</figcaption>
                </figure>
              ))
            ) : (
              <div className="noPhotos">
                No photos this time, and that is perfectly fine.
              </div>
            )}
          </div>
          <div className="actions">
            <button onClick={downloadAll} disabled={!photos.length}>
              Download all photos
            </button>
            <button onClick={collage} disabled={!photos.length}>
              Download collage
            </button>
            <button onClick={send} disabled={!photos.length}>
              Send these to {birthday.name}
            </button>
            <button className="danger" onClick={clear}>
              Delete everything
            </button>
          </div>
          <p className="feedback" role="status">
            {feedback}
          </p>
          <button className="secondary" onClick={() => setStep("party")}>
            Back to the party
          </button>
        </div>
      )}
    </>
  );
}
