"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import ImmersiveScene from "./ImmersiveScene";

const beats = ["Arrival", "A star dies", "Gravity bends", "The horizon", "Your mission"];

const narration: Record<number, { eyebrow: string; title: string; copy: string }> = {
  0: { eyebrow: "LOKA  /  IMMERSIVE LESSON 001", title: "Journey Into\na Black Hole", copy: "Today you won’t read about black holes. You’ll step inside one." },
  1: { eyebrow: "CHAPTER 01  /  STELLAR COLLAPSE", title: "A giant star\nruns out of time.", copy: "When a star many times heavier than our Sun exhausts its fuel, gravity wins. Its core collapses in less than a second." },
  2: { eyebrow: "CHAPTER 02  /  CURVED SPACETIME", title: "Light follows\nthe shape of space.", copy: "Move the beam across the black hole. Gravity doesn’t pull light like a rope—it curves the spacetime that light travels through." },
  3: { eyebrow: "CHAPTER 03  /  THE POINT OF NO RETURN", title: "Find the\nevent horizon.", copy: "Approach the luminous boundary. Beyond it, every possible path through spacetime leads inward—even the paths followed by light." },
  4: { eyebrow: "FINAL MISSION", title: "Which star can\nbecome a black hole?", copy: "Choose the star whose core can become massive enough to collapse beyond a neutron star." },
  5: { eyebrow: "LESSON COMPLETE", title: "You experienced\nthe impossible.", copy: "You didn’t watch a lesson. You experienced one." },
};

function answerQuestion(question: string) {
  const q = question.toLowerCase();
  if (q.includes("light")) return "Inside the event horizon, spacetime is curved so extremely that every possible path points inward. Light still moves at light speed—there simply is no outward route left.";
  if (q.includes("fall") || q.includes("inside")) return "Far away, someone would see you slow and fade near the horizon. From your perspective, you would cross it while tidal forces stretch you—an effect called spaghettification.";
  if (q.includes("hawking")) return "Quantum fields near the horizon allow black holes to release an incredibly faint thermal glow. Over immense timescales, Hawking radiation makes them lose mass.";
  if (q.includes("twice") || q.includes("bigger") || q.includes("mass")) return "Doubling the mass doubles the event horizon’s radius. I’ve expanded the black hole so you can see how nearby matter responds.";
  return "Black holes can form when the core of a very massive star collapses after it runs out of fuel. Gravity compresses the core so strongly that an event horizon forms around it.";
}

export default function Home() {
  const [beat, setBeat] = useState(0);
  const [started, setStarted] = useState(false);
  const [question, setQuestion] = useState("");
  const [reply, setReply] = useState("");
  const [guideOpen, setGuideOpen] = useState(false);
  const [mass, setMass] = useState(1);
  const [choice, setChoice] = useState<number | null>(null);
  const [sound, setSound] = useState(true);
  const scene = narration[beat];

  const speak = useCallback((text: string) => {
    if (!sound || typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text); utterance.rate = .92; utterance.pitch = 1.05;
    window.speechSynthesis.speak(utterance);
  }, [sound]);

  useEffect(() => {
    if (started) speak(scene.copy);
  }, [beat, started, scene.copy, speak]);

  function begin() { setStarted(true); setBeat(1); }
  function next() { setReply(""); setGuideOpen(false); setChoice(null); setBeat((b) => Math.min(5, b + 1)); }
  function submit(e: FormEvent) { e.preventDefault(); if (!question.trim()) return; const response = answerQuestion(question); if (/twice|bigger|mass/i.test(question)) setMass(1.34); setReply(response); speak(response); setQuestion(""); }
  function choose(i: number) { setChoice(i); if (i === 1) speak("Exactly. Only the most massive stars can form black holes."); }

  return (
    <main className={`experience beat-${beat} ${started ? "is-started" : ""}`}>
      <ImmersiveScene beat={beat} mass={mass} />
      <div className="grain" aria-hidden="true" />
      <header className="topbar">
        <a className="brand" href="#" aria-label="Loka home"><span className="brand-mark">◌</span> LOKA</a>
        <div className="lesson-label"><span>LIVE EXPERIENCE</span><b>JOURNEY INTO A BLACK HOLE</b></div>
        <button className="sound" onClick={() => setSound(v => !v)} aria-label="Toggle narration"><span className={sound ? "sound-bars active" : "sound-bars"}>ⅡⅠⅢ</span>{sound ? "SOUND ON" : "SOUND OFF"}</button>
      </header>

      <div className="cosmos" aria-hidden="true">
        {beat === 3 && <button className="horizon-target" onClick={next} aria-label="Enter the event horizon"><span>EVENT HORIZON</span></button>}
      </div>

      <div className="look-hint"><span>↔</span> DRAG TO LOOK AROUND IN 360°</div>

      <section className="narrative" aria-live="polite">
        <p className="eyebrow">{scene.eyebrow}</p>
        <h1>{scene.title.split("\n").map((line, i) => <span key={i}>{line}</span>)}</h1>
        <p className="description">{scene.copy}</p>
        {beat === 0 && !started && <button className="primary" onClick={begin}><span>Begin journey</span><b>↗</b></button>}
        {started && beat > 0 && beat < 4 && <button className="primary compact" onClick={next}><span>{beat === 3 ? "Cross the horizon" : "Continue"}</span><b>→</b></button>}
        {beat === 5 && <button className="primary" onClick={() => { setBeat(0); setStarted(false); setMass(1); }}><span>Experience again</span><b>↻</b></button>}
      </section>

      {beat === 4 && <section className="mission" aria-label="Final mission">
        {["A star like our Sun", "A star with 25 solar masses", "A star with 8 solar masses"].map((label, i) =>
          <button key={label} onClick={() => choose(i)} className={choice === i ? (i === 1 ? "correct" : "wrong") : ""}><small>0{i + 1}</small><span>{label}</span><b>{choice === i ? (i === 1 ? "CORRECT" : "TRY AGAIN") : "SELECT"}</b></button>)}
        {choice === 1 && <button className="mission-next" onClick={next}>Complete lesson →</button>}
      </section>}

      <aside className={`guide ${guideOpen ? "open" : ""}`}>
        <button className="guide-toggle" onClick={() => setGuideOpen(v => !v)} aria-expanded={guideOpen}><span className="guide-orb">✦</span><span><small>YOUR GUIDE</small><b>Ask Loka</b></span><em>{guideOpen ? "×" : "+"}</em></button>
        {guideOpen && <div className="guide-panel">
          <div className="suggestions"><button onClick={() => setQuestion("Why can’t light escape?")}>Why can’t light escape?</button><button onClick={() => setQuestion("What if it were twice as massive?")}>Make it twice as massive</button></div>
          {reply && <p className="reply"><span>LOKA</span>{reply}</p>}
          <form onSubmit={submit}><input value={question} onChange={e => setQuestion(e.target.value)} placeholder="Ask anything about black holes…" aria-label="Ask Loka a question"/><button aria-label="Send question">↑</button></form>
        </div>}
      </aside>

      <footer className="bottom-bar">
        <div className="progress"><span style={{ width: `${Math.max(5, beat * 20)}%` }}/></div>
        <div className="beats">{beats.map((b, i) => <button key={b} className={i === beat ? "current" : i < beat ? "done" : ""} onClick={() => started && setBeat(i)} disabled={!started}><small>0{i + 1}</small>{b}</button>)}</div>
        <div className="coordinates">SAGITTARIUS A*<br/><span>26,670 LY FROM HOME</span></div>
      </footer>
    </main>
  );
}
