import * as THREE from "three";
import type { WorldBlueprint } from "./worldBlueprint";

type Factory = (material: THREE.MeshStandardMaterial, scale: number) => THREE.Object3D;

class AssetRegistry {
  private factories = new Map<string, Factory>();
  register(category: string, type: string, factory: Factory) { this.factories.set(`${category}:${type}`, factory); }
  spawn(category: string, type: string, material: THREE.MeshStandardMaterial, scale = 1) {
    const factory = this.factories.get(`${category}:${type}`) || this.factories.get(`${category}:*`);
    if (!factory) { console.warn(`[Loka Theme Engine] Missing asset category: ${category}/${type}`); return null; }
    return factory(material, scale);
  }
}

const registry = new AssetRegistry();
const mesh = (geometry: THREE.BufferGeometry, material: THREE.Material) => new THREE.Mesh(geometry, material);
registry.register("abstract", "*", (m, s) => mesh(new THREE.IcosahedronGeometry(.45 * s, 1), m));
registry.register("nature", "*", (m, s) => { const g = new THREE.Group(); const trunk = mesh(new THREE.CylinderGeometry(.12*s,.2*s,1.5*s,8),new THREE.MeshStandardMaterial({color:0x55351f}));trunk.position.y=.75*s;g.add(trunk);const crown=mesh(new THREE.IcosahedronGeometry(.65*s,1),m);crown.position.y=1.7*s;g.add(crown);return g; });
registry.register("biology", "*", (m, s) => { const g=new THREE.Group();g.add(mesh(new THREE.SphereGeometry(.45*s,16,12),m));for(let i=0;i<5;i++){const arm=mesh(new THREE.CylinderGeometry(.018*s,.05*s,.8*s,5),m);arm.position.y=.4*s;arm.rotation.z=i/5*Math.PI*2;g.add(arm)}return g; });
registry.register("ancient", "*", (m, s) => { const g=new THREE.Group();const body=mesh(new THREE.CylinderGeometry(.22*s,.3*s,2.2*s,12),m);body.position.y=1.1*s;g.add(body);const cap=mesh(new THREE.BoxGeometry(.75*s,.2*s,.75*s),m);cap.position.y=2.25*s;g.add(cap);return g; });
registry.register("history", "*", (m, s) => registry.spawn("ancient","*",m,s)!);
registry.register("technology", "*", (m, s) => { const g=new THREE.Group();g.add(mesh(new THREE.BoxGeometry(1.1*s,.18*s,.8*s),m));for(let i=0;i<6;i++){const pin=mesh(new THREE.BoxGeometry(.08*s,.08*s,.35*s),m);pin.position.set((i%3-1)*.35*s,0,(i<3?-.55:.55)*s);g.add(pin)}return g; });
registry.register("space", "*", (m, s) => mesh(new THREE.SphereGeometry(.5*s,20,14),m));
registry.register("earth", "*", (m, s) => mesh(new THREE.ConeGeometry(.7*s,1.8*s,10),m));

export function buildThemeWorld(scene: THREE.Scene, modules: THREE.Group, floor: THREE.Mesh, blueprint: WorldBlueprint) {
  scene.background = new THREE.Color(blueprint.atmosphere.sky);
  scene.fog = new THREE.FogExp2(blueprint.atmosphere.fog, blueprint.atmosphere.fogDensity);
  const groundMaterial = new THREE.MeshStandardMaterial({color:blueprint.biome.ground,roughness:.9,metalness:.02,side:THREE.DoubleSide});
  const geometry = new THREE.PlaneGeometry(34,150,28,90);const positions=geometry.attributes.position;
  for(let i=0;i<positions.count;i++){const x=positions.getX(i),y=positions.getY(i);const wave=Math.sin(x*.38)+Math.cos(y*.16)+Math.sin((x+y)*.11);let height=wave*blueprint.terrain.roughness*.85;if(blueprint.terrain.shape==="valley")height+=Math.abs(x)*.08;if(blueprint.terrain.shape==="crater")height-=Math.exp(-(x*x+(y+20)*(y+20))/90)*3;positions.setZ(i,height)}geometry.computeVertexNormals();floor.geometry.dispose();floor.geometry=geometry;floor.material=groundMaterial;floor.position.set(0,-1.2,-55);floor.rotation.x=-Math.PI/2;
  scene.add(new THREE.HemisphereLight(blueprint.atmosphere.lightColor,blueprint.biome.ground,blueprint.atmosphere.lightIntensity));
  const accent=new THREE.Color(blueprint.biome.accent);const material=new THREE.MeshStandardMaterial({color:accent,emissive:accent,emissiveIntensity:.18,roughness:.62,metalness:.08});
  for(let r=0;r<blueprint.roads.count;r++){const road=mesh(new THREE.PlaneGeometry(blueprint.roads.width,140),new THREE.MeshStandardMaterial({color:0x17202b,roughness:1}));road.rotation.x=-Math.PI/2;road.position.set((r-(blueprint.roads.count-1)/2)*5,-1.05,-56);modules.add(road)}
  let cursor=0;for(const request of blueprint.assets){for(let i=0;i<request.count;i++){const object=registry.spawn(request.category.toLowerCase(),request.type.toLowerCase(),material,request.scale);if(!object)continue;const lane=cursor%4,row=Math.floor(cursor/4);object.position.set((lane-1.5)*4+(Math.sin(cursor*2.1)*.6),-1.05,-8-row*6);object.rotation.y=(cursor*.91)%Math.PI;object.userData.phase=cursor;modules.add(object);cursor++}}
  blueprint.hotspots.forEach((hotspot,i)=>{const group=new THREE.Group();const ring=mesh(new THREE.TorusGeometry(.75,.035,8,48),new THREE.MeshBasicMaterial({color:accent,transparent:true,opacity:.9}));ring.rotation.x=Math.PI/2;group.add(ring);const beacon=mesh(new THREE.CylinderGeometry(.025,.08,3.2,8),new THREE.MeshBasicMaterial({color:accent,transparent:true,opacity:.45}));beacon.position.y=1.6;group.add(beacon);group.position.set(i%2?4.5:-4.5,-.7,-12-i*21);group.userData={phase:i,label:hotspot.title};modules.add(group)});
  if(blueprint.biome.water){const water=mesh(new THREE.PlaneGeometry(7,145),new THREE.MeshStandardMaterial({color:0x167ca4,roughness:.15,metalness:.3,transparent:true,opacity:.72}));water.rotation.x=-Math.PI/2;water.position.set(10,-.85,-55);modules.add(water)}
}
