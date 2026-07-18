"use client";
import { useRef, useState } from "react";

type RecognitionEvent = { results: ArrayLike<{ 0: { transcript: string } }> };
type Recognition = { lang:string; interimResults:boolean; continuous:boolean; start():void; stop():void; onresult:((e:RecognitionEvent)=>void)|null; onerror:(()=>void)|null; onend:(()=>void)|null };
type RecognitionWindow = Window & { SpeechRecognition?:new()=>Recognition; webkitSpeechRecognition?:new()=>Recognition };

export default function BrowserVoiceButton({ onQuestion }:{ onQuestion:(question:string)=>void }){
  const[listening,setListening]=useState(false);const recognition=useRef<Recognition|null>(null);
  function toggle(){if(listening){recognition.current?.stop();return}const w=window as RecognitionWindow;const Ctor=w.SpeechRecognition||w.webkitSpeechRecognition;if(!Ctor){onQuestion("How does this part of the lesson work?");return}const r=new Ctor();recognition.current=r;r.lang="en-US";r.interimResults=false;r.continuous=false;r.onresult=e=>{const text=e.results[0]?.[0]?.transcript;if(text)onQuestion(text)};r.onerror=()=>setListening(false);r.onend=()=>setListening(false);setListening(true);r.start()}
  return <button type="button" className={`browser-voice ${listening?"listening":""}`} onClick={toggle}><i/>{listening?"LISTENING — ASK NOW":"TALK TO LOKA — NO KEY NEEDED"}</button>
}
