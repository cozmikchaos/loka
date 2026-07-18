export const runtime = "edge";
export async function POST(request: Request) {
  const key = process.env.OPENAI_API_KEY;
  if (!key) return Response.json({ fallback: true }, { status: 503 });
  const { question, region } = await request.json() as { question?: string; region?: string };
  if (!question?.trim()) return Response.json({ error: "Missing question" }, { status: 400 });
  const prompt = `You are Loka, a warm holographic guide inside a walkable human immune-system lesson. The student is currently at: ${region || "the bloodstream"}. Answer in 2-3 conversational sentences. Teach through what the student can see. If useful, choose one visual action from antibodies, mutation, inflammation, macrophage, or none. Return JSON only: {"answer":"...","action":"none"}. Student: ${question.slice(0, 500)}`;
  const response = await fetch("https://api.openai.com/v1/responses", { method:"POST", headers:{ Authorization:`Bearer ${key}`, "Content-Type":"application/json" }, body:JSON.stringify({ model:process.env.OPENAI_MODEL || "gpt-5.6", input:prompt, max_output_tokens:180 }) });
  if (!response.ok) return Response.json({ fallback: true }, { status: 502 });
  const data = await response.json() as { output_text?: string; output?: Array<{content?:Array<{text?:string}>}> };
  const raw = data.output_text || data.output?.flatMap(x=>x.content||[]).map(x=>x.text||"").join("") || "";
  try { return Response.json(JSON.parse(raw.replace(/^```json|```$/g, "").trim())); } catch { return Response.json({ answer: raw, action: "none" }); }
}
