"use client";
import { useCallback, useEffect, useRef, useState } from "react";

export function useRealtimeGuide(topic: string, region: string) {
  const peer = useRef<RTCPeerConnection | null>(null);
  const channel = useRef<RTCDataChannel | null>(null);
  const audio = useRef<HTMLAudioElement | null>(null);
  const stream = useRef<MediaStream | null>(null);
  const [status, setStatus] = useState<"idle"|"connecting"|"live"|"error">("idle");
  const [transcript, setTranscript] = useState("");
  const [error, setError] = useState("");

  const disconnect = useCallback(() => {
    stream.current?.getTracks().forEach(t => t.stop()); channel.current?.close(); peer.current?.close();
    if (audio.current) { audio.current.pause(); audio.current.srcObject = null; audio.current.remove(); }
    audio.current = null;
    stream.current = null; channel.current = null; peer.current = null; setStatus("idle");
  }, []);

  const send = useCallback((text: string) => {
    const dc = channel.current; if (!dc || dc.readyState !== "open") return false;
    dc.send(JSON.stringify({ type:"conversation.item.create", item:{ type:"message", role:"user", content:[{ type:"input_text", text }] } }));
    dc.send(JSON.stringify({ type:"response.create" })); return true;
  }, []);

  const connect = useCallback(async () => {
    if (status === "live") { disconnect(); return; }
    if (status === "connecting") return;
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    setStatus("connecting"); setError("");
    try {
      const pc = new RTCPeerConnection(); peer.current = pc;
      audio.current = document.createElement("audio"); audio.current.autoplay = true;
      pc.ontrack = e => { if (audio.current) audio.current.srcObject = e.streams[0]; };
      stream.current = await navigator.mediaDevices.getUserMedia({ audio:{ echoCancellation:true, noiseSuppression:true, autoGainControl:true } });
      pc.addTrack(stream.current.getAudioTracks()[0]);
      const dc = pc.createDataChannel("oai-events"); channel.current = dc;
      dc.onopen = () => {
        dc.send(JSON.stringify({ type:"session.update", session:{
          type:"realtime",
          model:"gpt-realtime-2.1",
          output_modalities:["audio"],
          audio:{input:{turn_detection:{type:"semantic_vad"}},output:{voice:"marin"}},
          instructions:`You are Loka beside a learner inside an immersive lesson about ${topic}. They are currently at ${region}. Wait for the learner to speak. Answer only their exact question conversationally in 2-3 sentences and refer to something visible or interactive nearby. Never lecture or start talking without a question.`
        } }));
        setStatus("live");
      };
      dc.onmessage = e => { try { const event=JSON.parse(e.data); if(event.type==="response.output_audio_transcript.done"&&event.transcript)setTranscript(event.transcript); if(event.type==="error"){setError(event.error?.message||"Realtime voice error");setStatus("error");} } catch {} };
      const offer=await pc.createOffer(); await pc.setLocalDescription(offer);
      const response=await fetch("/api/realtime",{method:"POST",headers:{"Content-Type":"application/sdp"},body:offer.sdp});
      if(!response.ok)throw new Error(await response.text());
      await pc.setRemoteDescription({type:"answer",sdp:await response.text()});
    } catch (e) { disconnect(); setStatus("error"); setError(e instanceof Error?e.message:"Could not start live voice"); }
  }, [disconnect, region, status, topic]);

  useEffect(() => disconnect, [disconnect]);
  return { status, transcript, error, connect, disconnect, send };
}
