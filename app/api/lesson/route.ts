import { validateBlueprint } from "../../worldBlueprint";

export const runtime = "edge";

export async function POST(request: Request) {
  const key = process.env.OPENAI_API_KEY;
  if (!key) return Response.json({ error: "OPENAI_API_KEY is not configured" }, { status: 503 });
  const { topic } = await request.json() as { topic?: string };
  if (!topic?.trim()) return Response.json({ error: "Missing topic" }, { status: 400 });
  const safeTopic = topic.slice(0, 120);
  const prompt = `You are Loka's educational world planner. Design an accurate immersive lesson and a procedural world blueprint for: ${safeTopic}.
Return JSON only. Use this exact top-level shape:
{"stations":[{"title":"short title","copy":"2-3 vivid factual sentences"}],"blueprint":{"version":1,"theme":"ancient|nature|biology|space|technology|history|earth|abstract","terrain":{"shape":"flat|hills|valley|crater","roughness":0.0,"color":"#RRGGBB"},"biome":{"ground":"#RRGGBB","accent":"#RRGGBB","water":false},"atmosphere":{"sky":"#RRGGBB","fog":"#RRGGBB","fogDensity":0.01,"lightColor":"#RRGGBB","lightIntensity":2},"roads":{"count":1,"width":2},"assets":[{"category":"theme category","type":"semantic asset type","count":8,"scale":1}],"hotspots":[{"title":"lesson-linked place","category":"theme category","type":"semantic type"}]}}
Rules: exactly 6 progressive, non-repetitive stations and exactly 6 hotspots. Stations cover orientation, components, mechanism or chronology, cause/effect, evidence/application, and synthesis. Use concrete high-school-level facts. The blueprint describes a large walkable environment. Request assets semantically by category and type, never filenames, URLs, brands, or named 3D models. Keep asset counts modest: at most 12 requests and 24 instances per request.`;
  const response = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ model: process.env.OPENAI_MODEL || "gpt-5.6", input: prompt, max_output_tokens: 2400 })
  });
  if (!response.ok) return Response.json({ error: "Lesson planning failed" }, { status: 502 });
  const data = await response.json() as { output_text?: string; output?: Array<{ content?: Array<{ text?: string }> }> };
  const raw = data.output_text || data.output?.flatMap(x => x.content || []).map(x => x.text || "").join("") || "";
  try {
    const start = raw.indexOf("{"); const end = raw.lastIndexOf("}");
    const parsed = JSON.parse(start >= 0 && end > start ? raw.slice(start, end + 1) : raw);
    if (!Array.isArray(parsed.stations) || parsed.stations.length < 6) throw new Error();
    const stations = parsed.stations.slice(0, 6).map((s: { title?: unknown; copy?: unknown }) => ({ title: String(s.title || "Lesson station").slice(0, 80), copy: String(s.copy || "").slice(0, 700) }));
    if (stations.some((s: { copy: string }) => s.copy.length < 30)) throw new Error();
    return Response.json({ stations, blueprint: validateBlueprint(parsed.blueprint) });
  } catch { return Response.json({ error: "Invalid lesson plan" }, { status: 502 }); }
}
