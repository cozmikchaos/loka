# Loka

**Where Knowledge Becomes Reality.**

Loka is an AI-powered immersive learning prototype where students walk through educational concepts instead of only reading or watching them. The MVP combines a browser-based 3D world, adaptive lesson planning, contextual AI guidance, and natural voice conversation.

**Live demo:** [loka-immersive-learning.vercel.app](https://loka-immersive-learning.vercel.app/)

## What the MVP demonstrates

- A polished flagship journey through the human cardiovascular system
- First-person exploration with mouse look and keyboard movement
- WebXR entry when the browser and headset support immersive VR
- GPT-5.6-generated lesson stations for arbitrary topics
- A structured AI Theme Engine that converts a topic into a validated world blueprint
- Procedural Three.js terrain, atmosphere, routes, semantic objects, and learning hotspots
- Context-aware text questions through an AI guide
- Natural voice conversation through the OpenAI Realtime API and WebRTC
- Dedicated procedural demonstrations for Atomic Structure and Ancient Egypt

The generated-world feature is an early technical prototype. GPT-5.6 generates the lesson content and structured environment plan; Three.js assembles the visual environment from reusable procedural systems. It does not claim to generate photorealistic 3D art for every possible topic.

## Controls

| Action | Control |
| --- | --- |
| Enter the 3D world | Click the viewport |
| Walk | `W`, `A`, `S`, `D` |
| Look around | Mouse |
| Run | Hold `Shift` |
| Exit mouse lock | `Escape` |
| Ask a text question | AI Guide panel |
| Start voice conversation | Start Live Voice |
| Enter VR | VR button, when WebXR is supported |

## Technology

- Next.js 16 and React 19
- TypeScript
- Three.js and WebXR
- Framer Motion
- OpenAI Responses API with GPT-5.6
- OpenAI Realtime API with WebRTC
- Vercel deployment

## Architecture

```text
User topic
   |
   v
POST /api/lesson
   |
   +-- GPT-5.6 lesson planner
   |      |-- six educational stations
   |      `-- structured world blueprint JSON
   |
   v
Blueprint validation and safety limits
   |
   v
Theme Engine
   |-- terrain and biome
   |-- atmosphere and lighting
   |-- roads and water
   |-- category-based asset requests
   `-- educational hotspots
   |
   v
Three.js procedural world + first-person/WebXR exploration
   |
   +-- /api/guide -> contextual GPT-5.6 answers
   `-- /api/realtime -> natural OpenAI Realtime voice
```

Important implementation files:

| File | Responsibility |
| --- | --- |
| `app/page.tsx` | Product flow, lesson selection, guide UI, and lesson state |
| `app/ImmersiveScene.tsx` | Flagship scene, first-person controls, animation, and WebXR |
| `app/ProceduralThemeWorld.ts` | Runtime procedural world construction and semantic asset registry |
| `app/worldBlueprint.ts` | Blueprint types, validation, limits, and client storage |
| `app/api/lesson/route.ts` | GPT-5.6 lesson and world-blueprint generation |
| `app/api/guide/route.ts` | Contextual GPT-5.6 question answering |
| `app/api/realtime/route.ts` | Secure server-side Realtime session creation |
| `app/useRealtimeGuide.ts` | Browser microphone, WebRTC, audio, and transcript handling |

## Theme Engine and asset registry

The generation system does not reference model filenames. GPT-5.6 requests semantic categories and types:

```json
{
  "theme": "nature",
  "terrain": {
    "shape": "hills",
    "roughness": 0.35,
    "color": "#183453"
  },
  "assets": [
    {
      "category": "nature",
      "type": "tree",
      "count": 12,
      "scale": 1
    }
  ],
  "hotspots": [
    {
      "title": "Energy from sunlight",
      "category": "nature",
      "type": "learning-marker"
    }
  ]
}
```

The registry resolves requests such as `nature/tree` to a procedural factory. Unsupported categories are skipped with a warning instead of crashing the experience. A future GLB library or text-to-3D provider can be added behind the registry without changing the lesson planner or world-generation flow.

## Local setup

### Requirements

- Node.js `22.13.0` or newer
- npm
- A modern Chromium-based browser for the full 3D experience
- An OpenAI API key for generated lessons, personalized answers, and voice

### 1. Clone and install

```bash
git clone https://github.com/cozmikchaos/loka.git
cd loka
npm install
```

If the repository is cloned with the application inside a `web` directory, run `cd web` before installing.

### 2. Configure the environment

Copy the example file:

```bash
cp .env.example .env.local
```

Add your own values:

```env
OPENAI_API_KEY=your_openai_api_key
OPENAI_MODEL=gpt-5.6
OPENAI_REALTIME_MODEL=gpt-realtime-2.1
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

Never commit `.env.local` or expose `OPENAI_API_KEY` in client-side code. All OpenAI requests are proxied through server routes.

### 3. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Microphone access requires permission from the browser. In production, voice also requires HTTPS; Vercel provides HTTPS automatically.

### 4. Validate a production build

```bash
npm run build
npm start
```

Additional checks:

```bash
npm run lint
npm test
```

## Sample prompts

No seed database or sample-data import is required. Enter a prompt directly in **Generate Any Lesson**.

Good demonstration prompts:

- The Solar System
- Photosynthesis
- Volcanoes
- Inside a Computer
- The Water Cycle
- Ancient trade routes

Atomic Structure and Ancient Egypt use dedicated demonstration paths. The Human Heart is the flagship experience.

## Deploying to Vercel

1. Import `https://github.com/cozmikchaos/loka` into Vercel.
2. Set the framework preset to Next.js.
3. Add the environment variables from `.env.example` in the Vercel project settings.
4. Set `NEXT_PUBLIC_SITE_URL` to the production URL.
5. Deploy the `main` branch.

Do not place an OpenAI key in the repository or in a `NEXT_PUBLIC_*` variable.

## How GPT-5.6 is used in the product

GPT-5.6 is not used to render triangles or manufacture 3D model files. It is the reasoning and curriculum layer:

1. **Lesson planning:** converts an arbitrary topic into six accurate, non-repetitive learning stations.
2. **World planning:** produces a constrained JSON blueprint covering theme, terrain, biome, atmosphere, semantic asset requests, and educational hotspots.
3. **Adaptive guidance:** answers a learner's exact question using their topic and current location in the world.
4. **Environment-grounded instruction:** returns concise answers designed to reference something the learner can observe or do nearby.

The OpenAI Realtime API provides low-latency, natural spoken conversation. API credentials stay server-side.

## How Codex accelerated development

Codex was used as an active engineering collaborator across the majority of the project—not simply for isolated code completion.

### Where Codex accelerated the workflow

- Converted the initial Unity/Quest concept into a deployable Next.js and Three.js WebXR product when the delivery target changed to Vercel.
- Implemented and iterated on the first-person Three.js scene, pointer-lock behavior, WebXR entry, lesson UI, responsive landing experience, and animations.
- Integrated GPT-5.6 lesson generation, contextual guide responses, and the OpenAI Realtime WebRTC voice flow.
- Diagnosed API schema errors, pointer-lock security errors, environment-variable problems, and deployment differences between the legacy site and Vercel.
- Designed the generated-world JSON contract, runtime validation, safety limits, semantic asset registry, and graceful fallback behavior.
- Repeatedly ran production TypeScript builds before publishing changes.
- Used rapid visual feedback from screenshots to refine weak procedural results and reduce misleading product claims.

### Key decisions made with Codex

1. **WebXR instead of Unity for the MVP.** The project needed to open as a website and deploy on Vercel, so the implementation moved to Three.js while preserving a future VR path.
2. **One polished flagship lesson.** The Human Heart experience demonstrates the product vision more credibly than claiming every prompt produces AAA-quality art.
3. **AI plans; Three.js assembles.** GPT-5.6 generates curriculum and a structured world plan. Deterministic code validates and constructs the runtime environment.
4. **Semantic asset registry.** Generation requests categories such as `nature/tree` rather than filenames, allowing future asset packs or model-generation providers without rewriting planning logic.
5. **Graceful degradation.** Missing assets and failed AI responses produce safe fallbacks instead of breaking the lesson.
6. **Server-side API security.** OpenAI credentials remain in protected server routes, including Realtime session negotiation.
7. **Honest prototype boundaries.** The UI explains that lesson content is AI-generated while procedural visuals remain under active development.

The Git history documents these iterations, including the Theme Engine, generated-space improvements, nature improvements, voice fixes, and deliberate rollback of a costly external text-to-3D experiment.

## Codex hackathon submission

The Codex task containing the majority of Loka's core implementation is:

```text
Codex Session ID: 019f728e-146a-7e00-8cb6-54b259b29f62
```

Before submitting, run the following slash command inside that Codex task:

```text
/feedback
```

Complete the feedback flow and copy the Session ID it displays into the hackathon submission form. The ID above identifies this core build task; use the value shown by `/feedback` if the form displays a separately formatted confirmation value.

## Current limitations

- Arbitrary generated worlds use procedural geometry rather than photorealistic model generation.
- WebXR support varies by browser and device.
- Desktop movement currently uses pointer lock and keyboard controls.
- Voice requires microphone permission, HTTPS in production, and a configured OpenAI API key.
- Generated educational content should be treated as an interactive prototype and reviewed before high-stakes classroom use.

## License and attribution

This repository currently generates its visual geometry at runtime and does not bundle third-party 3D model libraries. If external assets are added later, record their licenses and required attribution here.
