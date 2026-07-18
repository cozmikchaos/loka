export const runtime = "edge";
export async function POST(request: Request) {
  const deepgramKey = process.env.DEEPGRAM_API_KEY;
  const key = process.env.OPENAI_API_KEY;
  const { text } = await request.json() as { text?: string };
  if (!text?.trim()) return new Response("Missing text", { status: 400 });
  if (deepgramKey) {
    const deepgram = await fetch("https://api.deepgram.com/v1/speak?model=aura-2-thalia-en&encoding=mp3", {
      method: "POST",
      headers: { Authorization: `Token ${deepgramKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ text: text.slice(0, 1800) }),
    });
    if (deepgram.ok) return new Response(deepgram.body, { headers: { "Content-Type": "audio/mpeg", "Cache-Control": "private, max-age=3600" } });
  }
  if (!key) return new Response("Voice is not configured", { status: 503 });
  const response = await fetch("https://api.openai.com/v1/audio/speech", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ model: "gpt-4o-mini-tts", voice: "coral", input: text.slice(0, 1200), instructions: "Speak like a warm, curious science guide beside a student. Natural, conversational, concise, never announcer-like." }),
  });
  if (!response.ok) return new Response("Voice generation failed", { status: 502 });
  return new Response(response.body, { headers: { "Content-Type": "audio/mpeg", "Cache-Control": "private, max-age=3600" } });
}
