"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { VRButton } from "three/examples/jsm/webxr/VRButton.js";

export default function ImmersiveScene({ beat, mass }: { beat: number; mass: number }) {
  const mount = useRef<HTMLDivElement>(null);
  const state = useRef<{ blackHole?: THREE.Group; dyingStar?: THREE.Group; beam?: THREE.Line; beat: number; mass: number }>({ beat, mass });

  useEffect(() => { state.current.beat = beat; state.current.mass = mass; }, [beat, mass]);

  useEffect(() => {
    const host = mount.current;
    if (!host) return;
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x02030a, .009);
    const camera = new THREE.PerspectiveCamera(72, host.clientWidth / host.clientHeight, .05, 700);
    camera.position.set(0, 1.6, 0);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(host.clientWidth, host.clientHeight); renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.xr.enabled = true; host.appendChild(renderer.domElement);
    const controls = new OrbitControls(camera, renderer.domElement); controls.enableDamping = true; controls.enablePan = false; controls.enableZoom = false; controls.rotateSpeed = -.32; controls.target.set(0, 1.6, -1);

    const starCount = 7000; const positions = new Float32Array(starCount * 3); const colors = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) { const r = 70 + Math.random() * 330; const theta = Math.random() * Math.PI * 2; const phi = Math.acos(2 * Math.random() - 1); positions[i*3] = r*Math.sin(phi)*Math.cos(theta); positions[i*3+1] = r*Math.cos(phi); positions[i*3+2] = r*Math.sin(phi)*Math.sin(theta); const c = Math.random() > .9 ? new THREE.Color(0x89ddff) : new THREE.Color(0xffffff); colors.set([c.r,c.g,c.b],i*3); }
    const starsGeo = new THREE.BufferGeometry(); starsGeo.setAttribute("position",new THREE.BufferAttribute(positions,3)); starsGeo.setAttribute("color",new THREE.BufferAttribute(colors,3));
    const starField = new THREE.Points(starsGeo,new THREE.PointsMaterial({size:.22,sizeAttenuation:true,vertexColors:true,transparent:true,opacity:.9})); scene.add(starField);

    const nebulaGeo = new THREE.SphereGeometry(260, 32, 18); const nebulaMat = new THREE.MeshBasicMaterial({color:0x17104a,side:THREE.BackSide,transparent:true,opacity:.12,wireframe:true}); scene.add(new THREE.Mesh(nebulaGeo,nebulaMat));
    for (let g=0;g<9;g++){const galaxy=new THREE.Mesh(new THREE.RingGeometry(.5+Math.random(),1.8+Math.random()*2,64),new THREE.MeshBasicMaterial({color:g%2?0x745dff:0x72dfff,transparent:true,opacity:.18,side:THREE.DoubleSide})); galaxy.position.set((Math.random()-.5)*120,(Math.random()-.5)*55,-25-Math.random()*90); galaxy.rotation.set(Math.random()*Math.PI,Math.random()*Math.PI,Math.random()*Math.PI); scene.add(galaxy);}

    const bh = new THREE.Group(); bh.position.set(7, 2, -11); scene.add(bh); state.current.blackHole = bh;
    const voidSphere = new THREE.Mesh(new THREE.SphereGeometry(2.15,64,64),new THREE.MeshBasicMaterial({color:0x000000})); bh.add(voidSphere);
    const photon = new THREE.Mesh(new THREE.TorusGeometry(2.3,.055,16,180),new THREE.MeshBasicMaterial({color:0xc9f7ff,transparent:true,opacity:.95})); photon.rotation.x=Math.PI/2; bh.add(photon);
    const disk = new THREE.Mesh(new THREE.RingGeometry(2.45,6.8,180),new THREE.ShaderMaterial({side:THREE.DoubleSide,transparent:true,depthWrite:false,uniforms:{time:{value:0}},vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`uniform float time;varying vec2 vUv;void main(){vec2 p=vUv-.5;float r=length(p);float a=atan(p.y,p.x);float bands=.52+.48*sin(a*10.-time*2.+r*45.);vec3 cyan=vec3(.28,.82,1.);vec3 violet=vec3(.47,.22,1.);vec3 col=mix(violet,cyan,bands);float alpha=smoothstep(.52,.18,r)*smoothstep(.06,.18,r)*(1.-r)*1.45;gl_FragColor=vec4(col,alpha);}`})); disk.rotation.x=Math.PI/2.25; bh.add(disk);
    const outer = new THREE.Mesh(new THREE.TorusGeometry(4.5,.04,8,180),new THREE.MeshBasicMaterial({color:0x745fff,transparent:true,opacity:.35})); outer.rotation.x=Math.PI/2.25; bh.add(outer);
    const glow = new THREE.PointLight(0x5f65ff,45,38,2); bh.add(glow);

    const dying = new THREE.Group(); dying.position.copy(bh.position); scene.add(dying); state.current.dyingStar=dying;
    const core = new THREE.Mesh(new THREE.SphereGeometry(2.2,64,64),new THREE.MeshBasicMaterial({color:0xff7424})); dying.add(core); dying.add(new THREE.PointLight(0xff6324,180,55,2));
    for(let i=0;i<3;i++){const shock=new THREE.Mesh(new THREE.SphereGeometry(3+i*1.2,32,16),new THREE.MeshBasicMaterial({color:i%2?0xff4529:0xffb143,wireframe:true,transparent:true,opacity:.16}));dying.add(shock)}

    const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(-9,1,-7),new THREE.Vector3(7,-3,-9),new THREE.Vector3(14,3,-15));
    const beamGeo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(100)); const beam = new THREE.Line(beamGeo,new THREE.LineBasicMaterial({color:0x93efff,transparent:true,opacity:.95})); scene.add(beam); state.current.beam=beam;

    const roomRing = new THREE.Mesh(new THREE.TorusGeometry(18,.018,6,160),new THREE.MeshBasicMaterial({color:0x76cfff,transparent:true,opacity:.12})); roomRing.position.set(0,0,-9); roomRing.rotation.x=Math.PI/2;scene.add(roomRing);
    let vrButton: HTMLElement | null = null;
    if (navigator.xr) { vrButton = VRButton.createButton(renderer); vrButton.classList.add("vr-entry"); vrButton.textContent = "ENTER VR"; host.appendChild(vrButton); }
    const clock = new THREE.Clock();
    renderer.setAnimationLoop(() => { const t=clock.getElapsedTime(); controls.update(); starField.rotation.y=t*.003; disk.rotation.z=t*.07; outer.rotation.z=-t*.035; photon.rotation.z=t*.09; bh.scale.setScalar(THREE.MathUtils.lerp(bh.scale.x,state.current.mass,.035)); const isStar=state.current.beat===1; dying.visible=isStar; bh.visible=!isStar; beam.visible=state.current.beat===2; if(isStar){core.scale.setScalar(1+Math.sin(t*3)*.08);dying.rotation.y=t*.1;} renderer.render(scene,camera); });
    const resize=()=>{camera.aspect=host.clientWidth/host.clientHeight;camera.updateProjectionMatrix();renderer.setSize(host.clientWidth,host.clientHeight)}; window.addEventListener("resize",resize);
    return()=>{window.removeEventListener("resize",resize);renderer.setAnimationLoop(null);controls.dispose();renderer.dispose();host.replaceChildren();};
  }, []);
  return <div ref={mount} className="immersive-scene" aria-label="Interactive 360 degree deep space environment" />;
}
