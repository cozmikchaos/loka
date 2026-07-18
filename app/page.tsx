"use client";
import { FormEvent, useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import ImmersiveScene from "./ImmersiveScene";
import { useRealtimeGuide } from "./useRealtimeGuide";
import BrowserVoiceButton from "./BrowserVoiceButton";
import type { WorldPlan } from "./generatedWorld";

const lessons = [
  {
    icon: "♥",
    tone: "heart",
    title: "The Human Heart",
    description:
      "Follow a single drop of blood through the heart, lungs, and body.",
    duration: "18 MIN",
    difficulty: "FOUNDATIONAL",
    status: "FULL EXPERIENCE",
  },
  {
    icon: "Ⅱ",
    tone: "rome",
    title: "Ancient Rome",
    description:
      "Walk the Forum, enter the Colosseum, and witness an empire transform.",
    duration: "24 MIN",
    difficulty: "INTERMEDIATE",
  },
  {
    icon: "⌁",
    tone: "dna",
    title: "Inside DNA",
    description:
      "Walk through a living strand to understand replication and mutation.",
    duration: "16 MIN",
    difficulty: "INTERMEDIATE",
  },
  {
    icon: "◒",
    tone: "earth",
    title: "Journey to Earth’s Core",
    description:
      "Descend through the crust and mantle into our planet’s molten heart.",
    duration: "21 MIN",
    difficulty: "FOUNDATIONAL",
  },
  {
    icon: "⌘",
    tone: "computer",
    title: "Inside a Computer",
    description:
      "Experience how processors, memory, and binary instructions work together.",
    duration: "19 MIN",
    difficulty: "ADVANCED",
  },
];
const standardLoading = [
  "Understanding learning goals…",
  "Planning the journey…",
  "Constructing the bloodstream…",
  "Preparing natural narration…",
  "Creating interactions…",
];
const generatedLoading = [
  "Understanding topic…",
  "Researching concepts…",
  "Planning lesson…",
  "Designing environment…",
  "Creating narration…",
  "Building interactions…",
  "Optimizing experience…",
];
const heartCopy: Record<string, string> = {
  "Arterial bloodstream":
    "You are moving with oxygen-rich blood. Arteries carry it away from the heart under strong, rhythmic pressure.",
  "Heart chambers":
    "Four chambers work as two synchronized pumps. Follow this blood cell from the right side toward the lungs.",
  "Lung exchange":
    "Across an incredibly thin membrane, carbon dioxide leaves the blood and oxygen enters it.",
  "Capillary network":
    "Capillaries are narrow enough for blood cells to pass single-file, delivering oxygen directly to living tissue.",
  "Venous return":
    "Veins carry oxygen-poor blood back toward the heart. Valves prevent it from flowing backward.",
  "Circulation complete":
    "One complete circuit: heart, lungs, body, and home again. Your heart repeats this journey about once every minute.",
};
type Station = { title: string; copy: string };
function builtInStations(topic: string): Station[] {
  const t = topic.toLowerCase();
  if (/atom|atomic|element/.test(t))
    return [
      {
        title: "The Scale of Matter",
        copy: "Everything around you is built from atoms. If an apple were enlarged to the size of Earth, each atom inside it would still be only about the size of the original apple.",
      },
      {
        title: "Inside the Nucleus",
        copy: "At the center, positively charged protons and neutral neutrons pack almost all of the atom’s mass into a space one hundred thousand times smaller than the whole atom.",
      },
      {
        title: "The Electron Cloud",
        copy: "Electrons do not orbit like tiny planets. They exist as probability clouds—regions where an electron is more or less likely to be detected.",
      },
      {
        title: "Energy Levels",
        copy: "Electrons can occupy only specific energy levels. When one absorbs energy it jumps upward; when it falls back, the atom releases a photon of a precise color.",
      },
      {
        title: "Isotopes and Ions",
        copy: "Change the neutron count and you create an isotope. Gain or lose electrons and the atom becomes a charged ion. The element changes only when its proton count changes.",
      },
      {
        title: "Chemical Bonds",
        copy: "Atoms become stable by sharing or transferring outer electrons. Those interactions create molecules—and from those molecules, every material and living cell.",
      },
    ];
  if (/egypt/.test(t))
    return [
      {
        title: "The Gift of the Nile",
        copy: "Ancient Egypt grew along the Nile. Predictable floods renewed the soil, supported dense farming communities, and created a transport route through the desert.",
      },
      {
        title: "Pharaoh and Ma’at",
        copy: "The pharaoh was both ruler and sacred intermediary. Their central responsibility was maintaining ma’at: the ideal of order, balance, justice, and cosmic stability.",
      },
      {
        title: "Engineering the Pyramids",
        copy: "Pyramids were organized state projects built by rotating teams of skilled workers. Surveying, ramps, levers, and careful logistics moved millions of stone blocks.",
      },
      {
        title: "Daily Life",
        copy: "Most Egyptians were farmers, craftspeople, laborers, or officials. Their lives followed the river’s agricultural cycle: flood, planting, and harvest.",
      },
      {
        title: "Writing and Knowledge",
        copy: "Scribes used hieroglyphic and cursive scripts to manage taxes, record history, preserve literature, and develop mathematics and medicine.",
      },
      {
        title: "Death and the Afterlife",
        copy: "Egyptians preserved bodies and filled tombs with meaningful objects because they saw death as a transition. Rituals prepared the deceased for judgment and continued existence.",
      },
    ];
  return [
    {
      title: `Entering ${topic}`,
      copy: `Begin with the central question: what is ${topic}, and why does it matter? This station establishes the scale, vocabulary, and real-world context for the journey.`,
    },
    {
      title: "Core Components",
      copy: `Explore the essential parts that make ${topic} work. Each object represents a component and the role it plays in the larger system.`,
    },
    {
      title: "The Main Process",
      copy: `Follow the sequence from cause to effect. Notice how one stage transforms information, matter, energy, or society before passing it forward.`,
    },
    {
      title: "A Turning Point",
      copy: `This station highlights the most important change in ${topic}—the moment where conditions, decisions, or forces produce a new outcome.`,
    },
    {
      title: "Real-World Evidence",
      copy: `Connect the model to observable evidence. These examples show how researchers know what they know and where the concept appears in daily life.`,
    },
    {
      title: "Knowledge Challenge",
      copy: `Use what you discovered to explain the system in your own words, predict what would happen if one part changed, and connect it to a new example.`,
    },
  ];
}
function personalFallback(question: string, topic: string, region: string) {
  const q = question.toLowerCase(),
    t = topic.toLowerCase();
  if (topic === "The Human Heart") {
    if (q.includes("oxygen"))
      return `Right here in the ${region.toLowerCase()}, oxygen is being transported by hemoglobin inside each red blood cell. In the lungs it loads oxygen; in body tissue it releases it where cells need energy.`;
    if (q.includes("valve"))
      return `Look at the direction the blood is moving here. Heart valves open with pressure and close when pressure reverses, so every beat pushes blood forward instead of letting it slip backward.`;
    if (q.includes("beat") || q.includes("pump"))
      return `Your heart contracts in a precise sequence: upper chambers first, then the powerful lower chambers. That timing creates the pulse carrying us through the ${region.toLowerCase()}.`;
    if (q.includes("blue") || q.includes("red"))
      return `Blood is always red. Oxygen-rich blood is bright red and oxygen-poor blood is darker red; diagrams use blue only to make the two pathways easier to follow.`;
    if (q.includes("what if") || q.includes("stop"))
      return `If circulation stopped, cells would quickly lose oxygen and waste would accumulate. The brain is especially sensitive, which is why restoring blood flow quickly is critical.`;
    return `That’s a thoughtful question about the heart. From the ${region.toLowerCase()}, notice how structure and motion work together: pressure moves the blood, valves control direction, and vessels carry it to the next exchange point.`;
  }
  if (/solar|planet|space/.test(t) && /orbit|gravity|sun/.test(q))
    return `The planets keep moving forward while the Sun’s gravity continually bends their paths inward. The result is an orbit—more like a constant fall around the Sun than objects sitting on invisible tracks.`;
  if (/egypt/.test(t) && /nile|river|flood/.test(q))
    return `The Nile made settled life possible by supplying water, transport, and fertile soil. Its annual flood shaped Egypt’s farming calendar and helped concentrate communities along one dependable corridor.`;
  if (/photo|plant/.test(t) && /sun|light|energy|green/.test(q))
    return `Chlorophyll absorbs light energy, which powers reactions that turn water and carbon dioxide into energy-rich sugars. Oxygen is released as a by-product—the part of photosynthesis we breathe.`;
  if (/volcano|earth|core/.test(t) && /erupt|magma|lava|why/.test(q))
    return `Magma rises because it is buoyant and pressurized gases expand as it approaches the surface. When pressure exceeds the strength of the surrounding rock, an eruption opens a path outward.`;
  if (/quantum/.test(t) && /uncertain|particle|observe/.test(q))
    return `Quantum objects are described by probabilities rather than one hidden classical path. Measurement forces a specific outcome from those possibilities, which is why observation changes what we can predict.`;
  if (q.includes("why"))
    return `For ${topic}, “why” is the key question. This prototype organizes the subject as a journey: each area reveals one cause, its effect, and how it connects to the larger system.`;
  if (q.includes("how"))
    return `Let’s make that visible in ${topic}. As you move forward, imagine each station as one step in the process you asked about; the environment is assembling those steps in sequence around you.`;
  return `You asked: “${question}” In this ${topic} prototype, Loka would adapt the next module around that curiosity—changing the narration, examples, and interactive objects you encounter.`;
}

export default function Home() {
  const [screen, setScreen] = useState<
    "landing" | "library" | "loading" | "world" | "ending"
  >("landing");
  const [topic, setTopic] = useState("The Human Heart");
  const [custom, setCustom] = useState("");
  const [loadIndex, setLoadIndex] = useState(0);
  const [region, setRegion] = useState("Arterial bloodstream");
  const [progress, setProgress] = useState(0);
  const [locked, setLocked] = useState(false);
  const [guide, setGuide] = useState(true);
  const [question, setQuestion] = useState("");
  const [reply, setReply] = useState("");
  const [demo, setDemo] = useState<string | null>(null);
  const [muted, setMuted] = useState(false);
  const [aiStations, setAiStations] = useState<Station[] | null>(null);
  const [worldPlan, setWorldPlan] = useState<WorldPlan | null>(null);
  const [generationError, setGenerationError] = useState("");
  const isGenerated = topic !== "The Human Heart";
  const loadingSteps = isGenerated ? generatedLoading : standardLoading;
  const stationNames = [
    "World orientation",
    "Core concept",
    "How it works",
    "Cause and effect",
    "Applied example",
    "Knowledge checkpoint",
  ];
  const stations = aiStations || builtInStations(topic);
  const activeStation =
    stations[Math.max(0, stationNames.indexOf(region))] || stations[0];
  const currentCopy = isGenerated
    ? activeStation.copy
    : heartCopy[region] || heartCopy["Arterial bloodstream"];
  const {
    status: voiceStatus,
    transcript: voiceTranscript,
    error: voiceError,
    connect: toggleVoice,
    send: sendRealtime,
  } = useRealtimeGuide(topic, region);
  useEffect(() => {
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    return () => {
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    };
  }, []);
  useEffect(() => {
    if (voiceTranscript) setReply(voiceTranscript);
  }, [voiceTranscript]);
  useEffect(() => {
    if (screen !== "loading") return;
    setLoadIndex(0);
    const id = setInterval(
      () =>
        setLoadIndex((i) => {
          if (i >= loadingSteps.length - 1) {
            clearInterval(id);
            if (!isGenerated) setTimeout(() => setScreen("world"), 700);
            return i;
          }
          return i + 1;
        }),
      780,
    );
    return () => clearInterval(id);
  }, [screen, loadingSteps.length, isGenerated]);
  useEffect(() => {
    if (screen === "loading" && isGenerated && worldPlan)
      setTimeout(() => setScreen("world"), 500);
  }, [screen, isGenerated, worldPlan]);
  useEffect(() => {
    if (screen === "world") {
      setReply(currentCopy);
      if (region === "Circulation complete")
        setTimeout(() => setScreen("ending"), 5200);
    }
  }, [region, screen, currentCopy]);
  const onRegion = useCallback((n: string, p: number) => {
    setRegion(n);
    setProgress(p);
  }, []);
  const onLocked = useCallback((v: boolean) => setLocked(v), []);
  async function launch(name: string) {
    setTopic(name);
    setRegion(
      name === "The Human Heart" ? "Arterial bloodstream" : "World orientation",
    );
    setAiStations(null);
    setWorldPlan(null);
    setGenerationError("");
    setScreen("loading");
    if (name !== "The Human Heart")
      try {
        const response = await fetch("/api/lesson", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ topic: name }),
        });
        if (response.ok) {
          const data = (await response.json()) as {
            stations?: Station[];
            world?: WorldPlan;
          };
          if (data.stations?.length === 6) setAiStations(data.stations);
          if (data.world) setWorldPlan(data.world);
        } else setGenerationError("World generation timed out. Please try again.");
      } catch {
        setGenerationError("World generation failed. Please try again.");
      }
  }
  function generate(e: FormEvent) {
    e.preventDefault();
    if (custom.trim()) launch(custom.trim());
  }
  async function respond(q: string) {
    setQuestion("");
    if (voiceStatus === "live" && sendRealtime(q)) {
      setReply(`Listening for Loka’s response to “${q}”…`);
      return;
    }
    setReply(`You asked: “${q}”\n\nThinking…`);
    let answer = personalFallback(q, topic, region);
    let action: string | null = null;
    try {
      const r = await fetch("/api/guide", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: q,
          region: `${topic}: ${region}`,
          topic,
        }),
      });
      if (r.ok) {
        const d = await r.json();
        answer = d.answer || answer;
        action = d.action || null;
      }
    } catch {}
    setReply(answer);
    setDemo(action);
  }
  async function ask(e: FormEvent) {
    e.preventDefault();
    if (question.trim()) await respond(question.trim());
  }
  return (
    <main className={`app screen-${screen}`}>
      <AnimatePresence mode="wait">
        {screen === "landing" && (
          <motion.section
            className="landing"
            key="landing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="landing-grid" />
            <div className="landing-orb">
              <i />
              <i />
              <i />
            </div>
            <nav>
              <a className="brand">
                LOKA<span>◦</span>
              </a>
              <div>
                <a>VISION</a>
                <a>THE EXPERIENCE</a>
              </div>
              <button onClick={() => setScreen("library")}>
                ENTER LOKA <b>↗</b>
              </button>
            </nav>
            <div className="hero">
              <motion.p
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
              >
                AI-POWERED IMMERSIVE LEARNING
              </motion.p>
              <motion.h1
                initial={{ y: 30, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.15 }}
              >
                Where knowledge
                <br />
                <em>becomes reality.</em>
              </motion.h1>
              <div className="hero-bottom">
                <span>
                  AI generates immersive lessons
                  <br />
                  you can physically walk through.
                </span>
                <div>
                  <button className="cta" onClick={() => setScreen("library")}>
                    ENTER LOKA <b>→</b>
                  </button>
                  <button
                    className="watch"
                    onClick={() => launch("The Human Heart")}
                  >
                    ▶ &nbsp; WATCH DEMO
                  </button>
                </div>
              </div>
            </div>
            <div className="landing-foot">
              <span>IMMERSIVE LEARNING / 2026</span>
              <b>BUILT FOR CURIOSITY</b>
              <span>ENTER A WORLD OF KNOWLEDGE</span>
            </div>
          </motion.section>
        )}
        {screen === "library" && (
          <motion.section
            className="library"
            key="library"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.03 }}
          >
            <div className="library-glow" />
            <header>
              <a className="brand">
                LOKA<span>◦</span>
              </a>
              <div>
                <b>EXPLORE</b>
                <span>MY JOURNEYS</span>
              </div>
              <button onClick={() => setScreen("landing")}>EXIT</button>
            </header>
            <div className="library-intro">
              <p>IMMERSIVE LESSONS</p>
              <h1>
                Where will you
                <br />
                go today?
              </h1>
              <span>Choose a world or generate your own.</span>
            </div>
            <div className="lesson-grid">
              {lessons.map((l, i) => (
                <motion.button
                  key={l.title}
                  className={`lesson-card ${l.tone}`}
                  onClick={() =>
                    l.title === "The Human Heart" && launch(l.title)
                  }
                  initial={{ y: 30, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: i * 0.07 }}
                >
                  <div className="art">
                    <i />
                    <i />
                    <i />
                    <strong>{l.icon}</strong>
                    {l.status && <em>{l.status}</em>}
                  </div>
                  <div className="card-copy">
                    <div>
                      <small>
                        {l.duration} &nbsp;•&nbsp; {l.difficulty}
                      </small>
                      <h2>{l.title}</h2>
                      <p>{l.description}</p>
                    </div>
                    <b>
                      {l.status ? "ENTER WORLD" : "COMING SOON"} <span>↗</span>
                    </b>
                  </div>
                </motion.button>
              ))}
              <motion.div
                className="lesson-card generate"
                initial={{ y: 30, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.35 }}
              >
                <div className="generate-art">
                  <strong>✦</strong>
                  <span>
                    ANY TOPIC.
                    <br />
                    ONE NEW WORLD.
                  </span>
                </div>
                <div className="generate-copy">
                  <small>AI LESSON GENERATOR / PROTOTYPE</small>
                  <h2>Generate Any Lesson</h2>
                  <p>What have you always wanted to understand?</p>
                  <form onSubmit={generate}>
                    <input
                      value={custom}
                      onChange={(e) => setCustom(e.target.value)}
                      placeholder="Try Ancient Egypt, Photosynthesis…"
                    />
                    <button>
                      GENERATE <b>↑</b>
                    </button>
                  </form>
                  <div className="prompt-chips">
                    {["The Solar System", "Volcanoes", "Quantum Physics"].map(
                      (x) => (
                        <button key={x} onClick={() => setCustom(x)}>
                          {x}
                        </button>
                      ),
                    )}
                  </div>
                </div>
              </motion.div>
            </div>
          </motion.section>
        )}
        {screen === "loading" && (
          <motion.section
            className="loading"
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ filter: "blur(18px)", opacity: 0 }}
          >
            <div className="cell-loader">
              <i />
              <i />
              <i />
              <i />
            </div>
            <p>LOKA / AI LESSON ENGINE</p>
            <h2>
              {generationError || loadingSteps[loadIndex]}
            </h2>
            <h3>{topic}</h3>
            {generationError && (
              <button type="button" onClick={() => launch(topic)}>
                RETRY GENERATION
              </button>
            )}
            <div className="load-track">
              <span
                style={{
                  width: `${((loadIndex + 1) / loadingSteps.length) * 100}%`,
                }}
              />
            </div>
            <small>
              {String(loadIndex + 1).padStart(2, "0")} /{" "}
              {String(loadingSteps.length).padStart(2, "0")}
            </small>
          </motion.section>
        )}
        {(screen === "world" || screen === "ending") && (
          <motion.section
            className="world"
            key="world"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <ImmersiveScene
              topic={topic}
              worldPlan={worldPlan}
              infection={false}
              demo={demo}
              onRegion={onRegion}
              onLocked={onLocked}
            />
            <header className="world-top">
              <a className="brand">
                LOKA<span>◦</span>
              </a>
              <div>
                <small>
                  {isGenerated
                    ? "AI-GENERATED PROTOTYPE"
                    : "FLAGSHIP EXPERIENCE"}
                </small>
                <b>{topic.toUpperCase()}</b>
              </div>
              <button onClick={() => setMuted((v) => !v)}>
                {muted ? "SOUND OFF" : "SOUND ON"} <i>ⅡⅠⅢ</i>
              </button>
            </header>
            {screen === "world" && (
              <>
                <aside className="region-card">
                  <small>
                    {isGenerated ? "CONCEPT MODULE" : "YOU ARE HERE"}
                  </small>
                  <h2>{isGenerated ? activeStation.title : region}</h2>
                  <p>{currentCopy}</p>
                  <div className="region-progress">
                    <span
                      style={{ width: `${Math.max(4, progress * 100)}%` }}
                    />
                  </div>
                  <em>{Math.round(progress * 100)}% EXPLORED</em>
                </aside>
                {!locked && (
                  <button className="enter-world">
                    <b>CLICK TO ENTER</b>
                    <span>
                      WASD TO WALK &nbsp;•&nbsp; MOUSE TO LOOK &nbsp;•&nbsp;
                      SHIFT TO RUN
                    </span>
                  </button>
                )}
                <aside className={`world-guide ${guide ? "open" : ""}`}>
                  <button
                    className="guide-head"
                    onClick={() => setGuide((v) => !v)}
                  >
                    <i>✦</i>
                    <span>
                      <small>YOUR AI GUIDE</small>
                      <b>Ask Loka</b>
                    </span>
                    <em>{guide ? "×" : "+"}</em>
                  </button>
                  {guide && (
                    <div className="guide-body">
                      <button
                        type="button"
                        className={"live-voice " + voiceStatus}
                        onClick={toggleVoice}
                      >
                        <i />{" "}
                        {voiceStatus === "live"
                          ? "LIVE VOICE ACTIVE"
                          : voiceStatus === "connecting"
                            ? "CONNECTING…"
                            : "START LIVE VOICE"}
                      </button>
                      <BrowserVoiceButton onQuestion={(q) => void respond(q)} />
                      {voiceError && (
                        <small className="voice-error">{voiceError}</small>
                      )}
                      {reply && <p>{reply}</p>}
                      <form onSubmit={ask}>
                        <input
                          value={question}
                          onChange={(e) => setQuestion(e.target.value)}
                          placeholder={`Ask about ${topic}…`}
                        />
                        <button>↑</button>
                      </form>
                    </div>
                  )}
                </aside>
              </>
            )}
            {screen === "ending" && (
              <div className="ending">
                <span>✦</span>
                <p>JOURNEY COMPLETE</p>
                <h2>You didn’t memorize it.</h2>
                <h3>You experienced it.</h3>
                <div />
                <b>LOKA</b>
                <em>WHERE KNOWLEDGE BECOMES REALITY.</em>
                <button onClick={() => setScreen("library")}>
                  EXPLORE MORE WORLDS
                </button>
              </div>
            )}
          </motion.section>
        )}
      </AnimatePresence>
    </main>
  );
}
