import * as THREE from "three";
import type { WorldBlueprint } from "./worldBlueprint";

type Factory = (material: THREE.MeshStandardMaterial, scale: number, type: string) => THREE.Object3D;

class AssetRegistry {
  private factories = new Map<string, Factory>();
  register(category: string, type: string, factory: Factory) { this.factories.set(`${category}:${type}`, factory); }
  spawn(category: string, type: string, material: THREE.MeshStandardMaterial, scale = 1) {
    const factory = this.factories.get(`${category}:${type}`) || this.factories.get(`${category}:*`);
    if (!factory) { console.warn(`[Loka Theme Engine] Missing asset category: ${category}/${type}`); return null; }
    return factory(material, scale, type);
  }
}

const registry = new AssetRegistry();
const mesh = (geometry: THREE.BufferGeometry, material: THREE.Material) => new THREE.Mesh(geometry, material);
registry.register("abstract", "*", (m, s) => mesh(new THREE.IcosahedronGeometry(.45 * s, 1), m));
registry.register("nature", "*", (m, s) => { const g = new THREE.Group(); const trunk = mesh(new THREE.CylinderGeometry(.09*s,.16*s,1.8*s,10),new THREE.MeshStandardMaterial({color:0x5b3820,roughness:1}));trunk.position.y=.9*s;g.add(trunk);for(let i=0;i<9;i++){const leaf=mesh(new THREE.CircleGeometry(.48*s,18),m);leaf.scale.set(1,.46,1);const a=i/9*Math.PI*2;leaf.position.set(Math.cos(a)*(.42+.18*(i%2))*s,(1.45+(i%3)*.32)*s,Math.sin(a)*.28*s);leaf.rotation.set(-.35, a+Math.PI/2, Math.sin(a)*.55);g.add(leaf)}return g; });
registry.register("biology", "*", (m, s, type) => { if(/leaf|plant|chloroplast|photo/.test(type)){const g=new THREE.Group();const stem=mesh(new THREE.CylinderGeometry(.025*s,.045*s,1.4*s,7),m);stem.position.y=.7*s;g.add(stem);for(let i=0;i<5;i++){const leaf=mesh(new THREE.CircleGeometry(.38*s,20),m);leaf.scale.set(1,.42,1);leaf.position.set((i%2?1:-1)*.28*s,.35*s+i*.24*s,0);leaf.rotation.set(0,i%2?-.45:.45,i%2?-.65:.65);g.add(leaf)}return g}const g=new THREE.Group();g.add(mesh(new THREE.SphereGeometry(.45*s,20,16),m));for(let i=0;i<5;i++){const arm=mesh(new THREE.CylinderGeometry(.018*s,.05*s,.8*s,6),m);arm.position.y=.4*s;arm.rotation.z=i/5*Math.PI*2;g.add(arm)}return g; });
registry.register("ancient", "*", (m, s) => { const g=new THREE.Group();const body=mesh(new THREE.CylinderGeometry(.22*s,.3*s,2.2*s,12),m);body.position.y=1.1*s;g.add(body);const cap=mesh(new THREE.BoxGeometry(.75*s,.2*s,.75*s),m);cap.position.y=2.25*s;g.add(cap);return g; });
registry.register("history", "*", (m, s) => registry.spawn("ancient","*",m,s)!);
registry.register("technology", "*", (m, s) => { const g=new THREE.Group();g.add(mesh(new THREE.BoxGeometry(1.1*s,.18*s,.8*s),m));for(let i=0;i<6;i++){const pin=mesh(new THREE.BoxGeometry(.08*s,.08*s,.35*s),m);pin.position.set((i%3-1)*.35*s,0,(i<3?-.55:.55)*s);g.add(pin)}return g; });
registry.register("space", "*", (m, s) => { const g=new THREE.Group();const planet=mesh(new THREE.SphereGeometry(.5*s,28,20),m);g.add(planet);const atmosphere=mesh(new THREE.SphereGeometry(.54*s,24,16),new THREE.MeshBasicMaterial({color:m.color,transparent:true,opacity:.16,side:THREE.BackSide}));g.add(atmosphere);return g; });
registry.register("earth", "*", (m, s) => mesh(new THREE.ConeGeometry(.7*s,1.8*s,10),m));

export function buildThemeWorld(scene: THREE.Scene, modules: THREE.Group, floor: THREE.Mesh, blueprint: WorldBlueprint) {
  scene.background = new THREE.Color(blueprint.atmosphere.sky);
  scene.fog = new THREE.FogExp2(blueprint.atmosphere.fog, blueprint.atmosphere.fogDensity);
  const groundMaterial = new THREE.MeshStandardMaterial({color:blueprint.biome.ground,roughness:.9,metalness:.02,side:THREE.DoubleSide});
  const geometry = new THREE.PlaneGeometry(34,150,28,90);const positions=geometry.attributes.position;
  for(let i=0;i<positions.count;i++){const x=positions.getX(i),y=positions.getY(i);const wave=Math.sin(x*.38)+Math.cos(y*.16)+Math.sin((x+y)*.11);let height=wave*blueprint.terrain.roughness*.85;if(blueprint.terrain.shape==="valley")height+=Math.abs(x)*.08;if(blueprint.terrain.shape==="crater")height-=Math.exp(-(x*x+(y+20)*(y+20))/90)*3;positions.setZ(i,height)}geometry.computeVertexNormals();floor.geometry.dispose();floor.geometry=geometry;floor.material=groundMaterial;floor.position.set(0,-1.2,-55);floor.rotation.x=-Math.PI/2;
  scene.add(new THREE.HemisphereLight(blueprint.atmosphere.lightColor,blueprint.biome.ground,blueprint.atmosphere.lightIntensity));
  const accent=new THREE.Color(blueprint.biome.accent);const material=new THREE.MeshStandardMaterial({color:accent,emissive:accent,emissiveIntensity:.18,roughness:.62,metalness:.08});
  if(blueprint.theme==="space"){
    floor.material=new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false});scene.fog=new THREE.FogExp2(blueprint.atmosphere.fog,.003);
    const starPositions=new Float32Array(2400*3);for(let i=0;i<2400;i++){const radius=35+Math.random()*125,theta=Math.random()*Math.PI*2,phi=Math.acos(2*Math.random()-1);starPositions[i*3]=Math.sin(phi)*Math.cos(theta)*radius;starPositions[i*3+1]=Math.cos(phi)*radius;starPositions[i*3+2]=Math.sin(phi)*Math.sin(theta)*radius-55}const starGeometry=new THREE.BufferGeometry();starGeometry.setAttribute("position",new THREE.BufferAttribute(starPositions,3));const stars=new THREE.Points(starGeometry,new THREE.PointsMaterial({color:0xdff6ff,size:.15,sizeAttenuation:true,transparent:true,opacity:.88}));modules.add(stars);
    const sunMaterial=new THREE.MeshBasicMaterial({color:0xffd36a});const sun=mesh(new THREE.SphereGeometry(2.4,36,24),sunMaterial);sun.position.set(-8,5,-42);modules.add(sun);const sunGlow=mesh(new THREE.SphereGeometry(3.2,32,20),new THREE.MeshBasicMaterial({color:0xff9d3d,transparent:true,opacity:.13,side:THREE.BackSide}));sunGlow.position.copy(sun.position);modules.add(sunGlow);const sunLight=new THREE.PointLight(0xffc56d,18,90,1.2);sunLight.position.copy(sun.position);modules.add(sunLight);
    for(let i=0;i<7;i++){const radius=5+i*2.6;const orbit=mesh(new THREE.TorusGeometry(radius,.018,5,128),new THREE.MeshBasicMaterial({color:0x76cfff,transparent:true,opacity:.2}));orbit.position.copy(sun.position);orbit.rotation.x=Math.PI/2;modules.add(orbit)}
  }
  if(blueprint.theme==="nature"){
    scene.background=new THREE.Color(blueprint.atmosphere.sky);scene.fog=new THREE.FogExp2(blueprint.atmosphere.fog,.009);const sun=new THREE.DirectionalLight(0xffedb0,5);sun.position.set(-12,24,10);scene.add(sun);const dustPositions=new Float32Array(500*3);for(let i=0;i<500;i++){dustPositions[i*3]=(Math.random()-.5)*30;dustPositions[i*3+1]=Math.random()*9;dustPositions[i*3+2]=-Math.random()*140+10}const dustGeometry=new THREE.BufferGeometry();dustGeometry.setAttribute("position",new THREE.BufferAttribute(dustPositions,3));modules.add(new THREE.Points(dustGeometry,new THREE.PointsMaterial({color:0xd9ffb5,size:.055,transparent:true,opacity:.42})));
  }
  for(let r=0;r<blueprint.roads.count;r++){const road=mesh(new THREE.PlaneGeometry(blueprint.roads.width,140),new THREE.MeshStandardMaterial({color:0x17202b,roughness:1}));road.rotation.x=-Math.PI/2;road.position.set((r-(blueprint.roads.count-1)/2)*5,-1.05,-56);modules.add(road)}
  let cursor=0;
  if(blueprint.theme==="space"){
    for(let i=0;i<8;i++){
      const hue=(i*.137+.04)%1;const size=.38+i*.075;const planetMaterial=new THREE.MeshStandardMaterial({color:new THREE.Color().setHSL(hue,.58,.48),emissive:new THREE.Color().setHSL(hue,.7,.075),emissiveIntensity:.28,roughness:.78});const planet=registry.spawn("space","planet",planetMaterial,size*2);if(!planet)continue;const angle=i*.82+.4,radius=5+i*2.6;planet.position.set(-8+Math.cos(angle)*radius,5+Math.sin(i*.7)*.65,-42+Math.sin(angle)*radius);if(i===5){const ring=mesh(new THREE.TorusGeometry(size*1.35,.055,8,64),new THREE.MeshBasicMaterial({color:0xd8efff,transparent:true,opacity:.6}));ring.rotation.x=1.18;planet.add(ring)}planet.userData.phase=i;modules.add(planet);cursor++;
    }
  }else for(const request of blueprint.assets){for(let i=0;i<request.count&&cursor<56;i++){const object=registry.spawn(request.category.toLowerCase(),request.type.toLowerCase(),material,request.scale);if(!object)continue;const lane=cursor%4,row=Math.floor(cursor/4);object.position.set((lane-1.5)*4+(Math.sin(cursor*2.1)*.6),-1.05,-8-row*6);object.rotation.y=(cursor*.91)%Math.PI;object.userData.phase=cursor;modules.add(object);cursor++}}
  blueprint.hotspots.forEach((hotspot,i)=>{const group=new THREE.Group();const ring=mesh(new THREE.TorusGeometry(.75,.035,8,48),new THREE.MeshBasicMaterial({color:accent,transparent:true,opacity:.9}));ring.rotation.x=Math.PI/2;group.add(ring);const beacon=mesh(new THREE.CylinderGeometry(.025,.08,3.2,8),new THREE.MeshBasicMaterial({color:accent,transparent:true,opacity:.45}));beacon.position.y=1.6;group.add(beacon);group.position.set(i%2?4.5:-4.5,-.7,-12-i*21);group.userData={phase:i,label:hotspot.title};modules.add(group)});
  if(blueprint.biome.water){const water=mesh(new THREE.PlaneGeometry(7,145),new THREE.MeshStandardMaterial({color:0x167ca4,roughness:.15,metalness:.3,transparent:true,opacity:.72}));water.rotation.x=-Math.PI/2;water.position.set(10,-.85,-55);modules.add(water)}
}
