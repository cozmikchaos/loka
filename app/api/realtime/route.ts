export const runtime = "edge";

export async function POST(request: Request) {
  const key = process.env.OPENAI_API_KEY;
  if (!key) return new Response("OPENAI_API_KEY is not configured", { status: 503 });
  const sdp = await request.text();
  if (!sdp) return new Response("Missing SDP offer", { status: 400 });
  const form = new FormData();
  form.set("sdp", sdp);
  form.set("session", JSON.stringify({
    type: "realtime",
    model: process.env.OPENAI_REALTIME_MODEL || "gpt-realtime-2.1",
    instructions: "You are Loka, a warm immersive learning guide. Speak naturally, respond directly, keep answers under four sentences, and teach through what the learner can see and do around them.",
    audio: { output: { voice: "marin" } },
  }));
  const response = await fetch("https://api.openai.com/v1/realtime/calls", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "OpenAI-Safety-Identifier": "loka-preview-session" },
    body: form,
  });
  return new Response(await response.text(), { status: response.status, headers: { "Content-Type": "application/sdp" } });
}
