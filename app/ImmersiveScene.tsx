"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { PointerLockControls } from "three/examples/jsm/controls/PointerLockControls.js";
import { VRButton } from "three/examples/jsm/webxr/VRButton.js";

type Props = { infection: boolean; demo: string | null; onRegion: (name: string, progress: number) => void; onLocked: (locked: boolean) => void };

export default function ImmersiveScene({ infection, demo, onRegion, onLocked }: Props) {
  const mount = useRef<HTMLDivElement>(null);
  const live = useRef({ infection, demo });
  useEffect(() => { live.current = { infection, demo }; }, [infection, demo]);

  useEffect(() => {
    const host = mount.current; if (!host) return;
    const scene = new THREE.Scene(); scene.background = new THREE.Color(0x080208); scene.fog = new THREE.FogExp2(0x180612, .018);
    const camera = new THREE.PerspectiveCamera(76, host.clientWidth / host.clientHeight, .05, 260); camera.position.set(0, 1.65, 8);
    const renderer = new THREE.WebGLRenderer({ antialias:true, powerPreference:"high-performance" }); renderer.setPixelRatio(Math.min(devicePixelRatio,2)); renderer.setSize(host.clientWidth,host.clientHeight); renderer.outputColorSpace=THREE.SRGBColorSpace; renderer.xr.enabled=true; host.appendChild(renderer.domElement);
    const controls = new PointerLockControls(camera,renderer.domElement); controls.addEventListener("lock",()=>onLocked(true)); controls.addEventListener("unlock",()=>onLocked(false)); renderer.domElement.addEventListener("click",()=>controls.lock());
    const keys=new Set<string>(); const down=(e:KeyboardEvent)=>keys.add(e.code); const up=(e:KeyboardEvent)=>keys.delete(e.code); window.addEventListener("keydown",down);window.addEventListener("keyup",up);
    scene.add(new THREE.HemisphereLight(0xffc8d8,0x160414,1.5));
    const red=new THREE.MeshStandardMaterial({color:0x6f071d,roughness:.68,metalness:.08,side:THREE.BackSide});
    const vessel=new THREE.Mesh(new THREE.CylinderGeometry(8,8,150,48,1,true),red);vessel.rotation.x=Math.PI/2;vessel.position.z=-55;scene.add(vessel);
    const vesselLines=new THREE.Mesh(new THREE.CylinderGeometry(7.92,7.92,150,36,8,true),new THREE.MeshBasicMaterial({color:0xff4062,wireframe:true,transparent:true,opacity:.055,side:THREE.BackSide}));vesselLines.rotation.x=Math.PI/2;vesselLines.position.z=-55;scene.add(vesselLines);
    const floor=new THREE.Mesh(new THREE.PlaneGeometry(14,150),new THREE.MeshStandardMaterial({color:0x26040d,roughness:.82,transparent:true,opacity:.82}));floor.rotation.x=-Math.PI/2;floor.position.set(0,-1.2,-55);scene.add(floor);
    const addCell=(type:string,pos:THREE.Vector3,scale=1)=>{const g=new THREE.Group();g.position.copy(pos);g.userData.type=type;const isWhite=type!=="red";const body=new THREE.Mesh(new THREE.SphereGeometry(isWhite?0.55:0.42,20,16),new THREE.MeshStandardMaterial({color:isWhite?(type==="virus"?0xa8ff62:0xe6f5ff):0xe31f4f,roughness:.36,emissive:isWhite?(type==="virus"?0x2c7500:0x203b4b):0x43000b,emissiveIntensity:.6}));if(!isWhite)body.scale.set(1,.28,1);g.add(body);if(type==="virus")for(let i=0;i<12;i++){const spike=new THREE.Mesh(new THREE.ConeGeometry(.08,.28,6),new THREE.MeshBasicMaterial({color:0xb7ff72}));const n=new THREE.Vector3().randomDirection();spike.position.copy(n.multiplyScalar(.66));spike.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),n.normalize());g.add(spike)}g.scale.setScalar(scale);scene.add(g);return g};
    const redCells=Array.from({length:65},(_,i)=>addCell("red",new THREE.Vector3((Math.random()-.5)*11,Math.random()*5-1,-Math.random()*135+10),.75+Math.random()*.5));
    const immuneTypes=["macrophage","neutrophil","dendritic","helper-t","b-cell","killer-t","memory"];
    const immune=immuneTypes.map((t,i)=>addCell(t,new THREE.Vector3((i%2?1:-1)*(2+Math.random()*2),.2+Math.random()*2,-28-i*13),1+i%2*.25));
    const viruses=Array.from({length:18},(_,i)=>addCell("virus",new THREE.Vector3((Math.random()-.5)*5,Math.random()*3,-66-Math.random()*15),.38+Math.random()*.25));
    const heart=new THREE.Group();heart.position.set(0,2,-28);for(let i=0;i<2;i++){const chamber=new THREE.Mesh(new THREE.SphereGeometry(2.4,30,24),new THREE.MeshStandardMaterial({color:0x8e0d2d,roughness:.4,emissive:0x2d0008,emissiveIntensity:.7}));chamber.position.x=i?1.4:-1.4;heart.add(chamber)}scene.add(heart);
    const lungs=new THREE.Group();lungs.position.set(0,2,-50);for(let i=0;i<2;i++){const lung=new THREE.Mesh(new THREE.SphereGeometry(2.7,28,20),new THREE.MeshStandardMaterial({color:0xff8aaa,transparent:true,opacity:.5,roughness:.55}));lung.scale.set(.7,1.35,.48);lung.position.x=i?2.2:-2.2;lungs.add(lung)}scene.add(lungs);
    const lymph=new THREE.Group();lymph.position.set(0,.5,-86);for(let i=0;i<7;i++){const node=new THREE.Mesh(new THREE.IcosahedronGeometry(.7+Math.random()*.25,2),new THREE.MeshStandardMaterial({color:0x67d8c7,emissive:0x0c3d38,emissiveIntensity:1}));node.position.set((Math.random()-.5)*6,Math.random()*4,(Math.random()-.5)*5);lymph.add(node)}scene.add(lymph);
    const antibodies=Array.from({length:16},(_,i)=>{const y=new THREE.Group();const mat=new THREE.MeshBasicMaterial({color:0x68e8ff});for(const r of [-.6,.6]){const arm=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,.8,6),mat);arm.rotation.z=r;arm.position.y=.25;y.add(arm)}y.position.set((Math.random()-.5)*8,Math.random()*4,-75-Math.random()*18);scene.add(y);return y});
    const guide=new THREE.Group();const orb=new THREE.Mesh(new THREE.IcosahedronGeometry(.3,2),new THREE.MeshBasicMaterial({color:0x74efff,wireframe:true}));guide.add(orb);const halo=new THREE.Mesh(new THREE.TorusGeometry(.48,.015,8,48),new THREE.MeshBasicMaterial({color:0x8af4ff,transparent:true,opacity:.7}));guide.add(halo);scene.add(guide);guide.add(new THREE.PointLight(0x58dfff,4,6));
    if(navigator.xr){const b=VRButton.createButton(renderer);b.classList.add("vr-entry");host.appendChild(b)}
    const clock=new THREE.Clock();let lastRegion="";const regions=[{z:2,name:"Arterial bloodstream"},{z:-22,name:"Heart chambers"},{z:-43,name:"Lung exchange"},{z:-72,name:"Capillary network"},{z:-92,name:"Venous return"},{z:-118,name:"Circulation complete"}];
    renderer.setAnimationLoop(()=>{const dt=Math.min(clock.getDelta(),.04);const t=clock.elapsedTime;if(controls.isLocked){const speed=(keys.has("ShiftLeft")?9:5)*dt;if(keys.has("KeyW"))controls.moveForward(speed);if(keys.has("KeyS"))controls.moveForward(-speed);if(keys.has("KeyA"))controls.moveRight(-speed);if(keys.has("KeyD"))controls.moveRight(speed);camera.position.y=Math.max(.1,Math.min(5,camera.position.y));camera.position.z=Math.max(-126,Math.min(10,camera.position.z));camera.position.x=Math.max(-6,Math.min(6,camera.position.x));}
      const nearest=regions.reduce((a,b)=>Math.abs(camera.position.z-b.z)<Math.abs(camera.position.z-a.z)?b:a);if(nearest.name!==lastRegion){lastRegion=nearest.name;onRegion(nearest.name,Math.max(0,Math.min(1,(8-camera.position.z)/134)))}
      redCells.forEach((c,i)=>{c.position.z-=dt*(1.2+i%3*.22);c.rotation.y+=dt;if(c.position.z<-130)c.position.z=12});immune.forEach((c,i)=>{c.rotation.y+=dt*.7;c.position.y+=Math.sin(t*1.3+i)*dt*.12});viruses.forEach((v,i)=>{v.visible=live.current.infection;v.rotation.x+=dt;v.rotation.y+=dt*1.5;if(live.current.demo==="mutation")v.scale.setScalar(.55+Math.sin(t*3+i)*.12)});antibodies.forEach((a,i)=>{a.visible=live.current.infection||live.current.demo==="antibodies";a.rotation.z=Math.sin(t+i);a.position.y+=Math.sin(t*2+i)*dt*.08});heart.scale.setScalar(1+Math.sin(t*2.2)*.035);lungs.scale.y=1+Math.sin(t*.9)*.08;guide.position.lerp(new THREE.Vector3(camera.position.x+1.1,camera.position.y+.55,camera.position.z-1.8),.05);guide.lookAt(camera.position);guide.rotation.z=t*.25;renderer.render(scene,camera)});
    const resize=()=>{camera.aspect=host.clientWidth/host.clientHeight;camera.updateProjectionMatrix();renderer.setSize(host.clientWidth,host.clientHeight)};window.addEventListener("resize",resize);
    return()=>{renderer.setAnimationLoop(null);window.removeEventListener("resize",resize);window.removeEventListener("keydown",down);window.removeEventListener("keyup",up);controls.dispose();renderer.dispose();host.replaceChildren()};
  }, [onLocked,onRegion]);
  return <div ref={mount} className="immersive-scene" />;
}
