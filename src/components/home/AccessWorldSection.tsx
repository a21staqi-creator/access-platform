import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ArrowUpLeft, Bot, Globe2, Workflow } from 'lucide-react';
import { ActionLink } from '../ui/Button';

type PortalId = 'web' | 'bots' | 'flow';
type PortalData = { id: PortalId; code: string; title: string; description: string; color: number; x: number; z: number; route: string };

const PORTALS: PortalData[] = [
  { id: 'web', code: '01 / WEB', title: 'وب‌سایت و پلتفرم', description: 'دروازه ساخت تجربه‌های دیجیتال؛ از وب‌سایت تا پلتفرم‌های اختصاصی.', color: 0xc6f432, x: -8, z: -8, route: '/services/enterprise-web-platforms' },
  { id: 'bots', code: '02 / INTELLIGENCE', title: 'ربات و ابزار هوشمند', description: 'ابزارهای هوشمند برای ساده‌کردن کارهای تکراری و ساخت تجربه‌های تازه.', color: 0xd7e2ee, x: 0, z: -13, route: '/services/applied-ai-data-systems' },
  { id: 'flow', code: '03 / AUTOMATION', title: 'اتوماسیون کسب‌وکار', description: 'اتصال سرویس‌ها و تبدیل فرایندهای پراکنده به جریان‌های یکپارچه.', color: 0x9dbd36, x: 8, z: -8, route: '/services/applied-ai-data-systems' },
];

function material(color: number, metalness = 0.5, roughness = 0.35) {
  return new THREE.MeshStandardMaterial({ color, metalness, roughness });
}

function box(parent: THREE.Group, size: [number, number, number], position: [number, number, number], mat: THREE.Material) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(size[0], size[1], size[2]), mat);
  mesh.position.set(position[0], position[1], position[2]);
  parent.add(mesh);
  return mesh;
}

function createExplorer() {
  const root = new THREE.Group();
  const mat = (color:number, metalness=0.25, roughness=0.58) => new THREE.MeshStandardMaterial({color,metalness,roughness});
  const suit=mat(0x11151d,0.42,0.48), armor=mat(0x303a49,0.72,0.32), silver=mat(0xb9c2ce,0.78,0.28);
  const dark=mat(0x080c13,0.35,0.52), skin=mat(0xd2a18c,0.02,0.68), cyan=new THREE.MeshStandardMaterial({color:0x42f5ed,emissive:0x19bdb8,emissiveIntensity:2.4,metalness:0.25,roughness:0.2});
  const hair=new THREE.MeshStandardMaterial({color:0xbfc4c9,metalness:0.12,roughness:0.72});
  const make=(geo:THREE.BufferGeometry,m:THREE.Material,p:THREE.Group=root,pos:[number,number,number]=[0,0,0])=>{const o=new THREE.Mesh(geo,m);o.position.set(...pos);o.castShadow=true;o.receiveShadow=true;p.add(o);return o;};
  const torso=new THREE.Group();torso.position.set(0,1.55,0);root.add(torso);
  make(new THREE.CapsuleGeometry(0.39,0.72,8,16),suit,torso,[0,0,0]);
  make(new THREE.BoxGeometry(0.64,0.38,0.18),armor,torso,[0,0.08,0.31]);
  make(new THREE.BoxGeometry(0.38,0.12,0.045),silver,torso,[0,0.11,0.414]);
  make(new THREE.BoxGeometry(0.12,0.24,0.05),cyan,torso,[0,0.1,0.444]);
  for(const side of [-1,1]){
    const p=make(new THREE.SphereGeometry(0.23,24,16),armor,torso,[side*0.43,0.25,0.02]);p.scale.set(1.05,0.72,1.15);
    make(new THREE.BoxGeometry(0.18,0.46,0.18),silver,torso,[side*0.37,-0.23,0.12]).rotation.z=side*0.12;
    make(new THREE.BoxGeometry(0.25,0.12,0.22),dark,torso,[side*0.23,-0.48,0.04]);
  }
  make(new THREE.CylinderGeometry(0.14,0.16,0.22,16),dark,root,[0,2.03,0]);
  const head=new THREE.Group();head.position.set(0,2.38,0.02);root.add(head);
  make(new THREE.SphereGeometry(0.285,32,24),skin,head,[0,0,0.02]);
  const jaw=make(new THREE.SphereGeometry(0.235,24,18),skin,head,[0,-0.11,0.075]);jaw.scale.set(1,0.78,0.9);
  // Fine silver hair cap and individually tapered locks frame the face.
  const cap=make(new THREE.SphereGeometry(0.31,32,20,0,Math.PI*2,0,Math.PI*0.62),hair,head,[0,0.105,-0.025]);cap.scale.set(1.05,1.04,1.02);
  for(let i=0;i<18;i++){
    const side=(i%2===0?-1:1), x=side*(0.08+(i%6)*0.035);
    const lock=make(new THREE.CatmullRomCurve3([new THREE.Vector3(x,0.28,-0.04),new THREE.Vector3(x+side*0.08,0.08,0.09),new THREE.Vector3(x+side*0.14,-0.2,0.1),new THREE.Vector3(x+side*0.18,-0.42,0.02)]).getPoints(18).length?new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(x,0.28,-0.04),new THREE.Vector3(x+side*0.08,0.08,0.09),new THREE.Vector3(x+side*0.14,-0.2,0.1),new THREE.Vector3(x+side*0.18,-0.42,0.02)]),24,0.035,7,false):new THREE.SphereGeometry(0.04),hair,head);
    lock.rotation.z=side*0.03;
  }
  // Matte tactical half-mask with a single luminous cyan eye slit.
  const mask=make(new THREE.SphereGeometry(0.29,32,18,0,Math.PI*2,0.22,0.72),dark,head,[0,0.045,0.17]);mask.scale.set(1.03,0.72,0.54);
  make(new THREE.BoxGeometry(0.18,0.035,0.025),cyan,head,[0.105,0.075,0.326]);
  make(new THREE.BoxGeometry(0.075,0.018,0.018),silver,head,[0.105,0.11,0.34]);
  make(new THREE.SphereGeometry(0.012,10,8),dark,head,[-0.06,-0.19,0.27]);
  const arms:THREE.Group[]=[];
  for(const side of [-1,1]){
    const arm=new THREE.Group();arm.position.set(side*0.52,1.82,0);root.add(arm);
    const upper=make(new THREE.CapsuleGeometry(0.125,0.43,6,12),suit,arm,[0,-0.29,0]);
    upper.rotation.z=side*-0.08;
    make(new THREE.BoxGeometry(0.29,0.2,0.3),armor,arm,[0,-0.1,0.02]).rotation.z=side*0.12;
    make(new THREE.CapsuleGeometry(0.105,0.31,6,12),silver,arm,[0,-0.68,0.03]);
    make(new THREE.BoxGeometry(0.22,0.12,0.24),dark,arm,[0,-0.9,0.05]);
    arms.push(arm);
  }
  const legs:THREE.Group[]=[];
  for(const side of [-1,1]){
    const leg=new THREE.Group();leg.position.set(side*0.22,1.05,0);root.add(leg);
    make(new THREE.CapsuleGeometry(0.16,0.58,6,12),suit,leg,[0,-0.34,0]);
    make(new THREE.BoxGeometry(0.3,0.2,0.34),armor,leg,[0,-0.42,0.08]);
    make(new THREE.BoxGeometry(0.34,0.28,0.52),dark,leg,[0,-0.72,0.12]);
    make(new THREE.BoxGeometry(0.31,0.035,0.06),cyan,leg,[0,-0.69,0.39]);
    legs.push(leg);
  }
  // Long split coat tails and a compact back-mounted data blade.
  for(const side of [-1,1]){
    const tail=make(new THREE.ConeGeometry(0.22,1.0,5),suit,root,[side*0.2,0.92,-0.25]);tail.rotation.z=side*0.12;tail.rotation.x=-0.08;
  }
  const blade=make(new THREE.BoxGeometry(0.12,1.55,0.16),silver,root,[-0.48,2.0,-0.28]);blade.rotation.z=-0.34;
  make(new THREE.BoxGeometry(0.28,0.12,0.25),armor,root,[-0.22,1.35,-0.2]);
  root.userData.head=head;root.userData.arms=arms;root.userData.legs=legs;
  root.scale.setScalar(1.08);
  return root;
}

function createTree(scene: THREE.Scene, x: number, z: number, scale: number, seed: number) {
  const group = new THREE.Group(); group.position.set(x,0,z); group.scale.setScalar(scale);
  const bark = material(seed%2?0x4b3828:0x5b4630,0.08,0.96);
  const leaves = [0x526d3e,0x71834b,0x8b8b4e,0x3d6542].map(c=>new THREE.MeshStandardMaterial({color:c,roughness:0.94}));
  const trunk=new THREE.Mesh(new THREE.CylinderGeometry(0.22,0.48,5.6,8),bark); trunk.position.y=2.8; group.add(trunk);
  for(let i=0;i<5;i++){
    const branch=new THREE.Mesh(new THREE.CylinderGeometry(0.07,0.18,2.1,6),bark);
    const a=i*Math.PI*0.4; branch.position.set(Math.cos(a)*0.72,3.7+(i%2)*0.45,Math.sin(a)*0.72);
    branch.rotation.z=-Math.cos(a)*0.65; branch.rotation.x=Math.sin(a)*0.65; group.add(branch);
  }
  for(let i=0;i<13;i++){
    const a=i*2.399+seed, r=0.55+(i%4)*0.32;
    const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(0.9+(i%3)*0.24,2),leaves[(i+seed)%leaves.length]);
    crown.position.set(Math.cos(a)*r,4.35+(i%4)*0.35,Math.sin(a)*r); crown.scale.set(1.15,0.75+(i%3)*0.12,1); group.add(crown);
  }
  scene.add(group); return group;
}

function createLandscape(scene: THREE.Scene) {
  // A vast, enclosed digital megacity: no organic vegetation or natural terrain.
  const floorMat=material(0x080d16,0.92,0.3);
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(240,240),floorMat);floor.rotation.x=-Math.PI/2;floor.position.y=-0.18;scene.add(floor);
  const grid=new THREE.GridHelper(220,110,0x4d718e,0x172b40);grid.position.y=-0.16;
  const gm=Array.isArray(grid.material)?grid.material:[grid.material];gm.forEach(m=>{m.transparent=true;m.opacity=0.2;});scene.add(grid);
  const towerMat=material(0x101a2a,0.88,0.26), edgeMat=new THREE.MeshBasicMaterial({color:0x25d9dc}), windowMat=new THREE.MeshBasicMaterial({color:0x6a8aa8,transparent:true,opacity:0.48});
  for(let i=0;i<46;i++){
    const side=i%2===0?-1:1, z=-12-(i%23)*5.4, h=12+(i%6)*6.5, w=2.8+(i%4)*1.1;
    const tower=new THREE.Group();tower.position.set(side*(17+(i%5)*4.3),0,z);
    const body=new THREE.Mesh(new THREE.BoxGeometry(w,h,w*0.82),towerMat);body.position.y=h/2;tower.add(body);
    const spine=new THREE.Mesh(new THREE.BoxGeometry(0.07,h*0.92,0.08),edgeMat);spine.position.set(-w*0.34,h/2,w*0.42);tower.add(spine);
    for(let j=0;j<Math.floor(h/2.5);j++){
      const band=new THREE.Mesh(new THREE.BoxGeometry(w*0.72,0.045,0.025),windowMat);band.position.set(0,1.2+j*2.35,w*0.42+0.02);tower.add(band);
    }
    scene.add(tower);
  }
  // Floating data monoliths and suspended architectural bridges.
  for(let i=0;i<15;i++){
    const x=(i%2?1:-1)*(8+(i%5)*4), z=-9-Math.floor(i/2)*6;
    const slab=new THREE.Mesh(new THREE.BoxGeometry(5+(i%3)*2,0.24,1.8),material(0x27384b,0.94,0.2));
    slab.position.set(x,8+(i%4)*3,z);slab.rotation.z=(i%2?1:-1)*0.08;scene.add(slab);
    const light=new THREE.Mesh(new THREE.BoxGeometry(4.5+(i%3)*2,0.035,0.045),new THREE.MeshBasicMaterial({color:i%3===0?0xc6f432:0x38d9e8}));
    light.position.set(x,slab.position.y-0.15,z+0.93);scene.add(light);
  }
  const horizon=new THREE.Mesh(new THREE.SphereGeometry(95,48,32),new THREE.MeshBasicMaterial({color:0x070d19,side:THREE.BackSide}));horizon.position.set(0,18,-22);scene.add(horizon);
  // Circuit pathways embedded into the floor.
  for(let i=0;i<22;i++){
    const x=-19+i*1.8;
    const pts=[new THREE.Vector3(x,0.012,4),new THREE.Vector3(x,0.012,-4),new THREE.Vector3(x*0.72,0.012,-12),new THREE.Vector3(x*0.6,0.012,-34)];
    const line=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),36,0.018,5,false),new THREE.MeshBasicMaterial({color:i%4===0?0xc6f432:0x287d9b,transparent:true,opacity:0.58}));scene.add(line);
  }
  // Sparse luminous data particles replace dust and natural ambience.
  const count=850, pos=new Float32Array(count*3);
  for(let i=0;i<count;i++){pos[i*3]=(Math.random()-0.5)*110;pos[i*3+1]=1+Math.random()*42;pos[i*3+2]=-58+Math.random()*66;}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
  scene.add(new THREE.Points(geo,new THREE.PointsMaterial({color:0x73c8d8,size:0.045,transparent:true,opacity:0.62})));
}

function createPortal(portal: PortalData, scene: THREE.Scene) {
  const group = new THREE.Group();
  group.position.set(portal.x, 0, portal.z);
  const accent = new THREE.MeshBasicMaterial({ color: portal.color });
  const darkMetal = material(0x101925, 0.9, 0.24);
  const frame = new THREE.Group();
  const left = new THREE.Mesh(new THREE.BoxGeometry(0.22, 4.7, 0.34), darkMetal);
  left.position.set(-1.72, 2.35, 0);
  const right = left.clone();
  right.position.x = 1.72;
  const top = new THREE.Mesh(new THREE.BoxGeometry(3.65, 0.24, 0.34), silverMaterial());
  top.position.set(0, 4.65, 0);
  frame.add(left, right, top);
  group.add(frame);

  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.48, 0.075, 16, 96), accent);
  ring.position.y = 2.45;
  group.add(ring);
  const inner = new THREE.Mesh(new THREE.TorusGeometry(1.28, 0.018, 8, 96), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.78 }));
  inner.position.y = 2.45;
  group.add(inner);
  const aperture = new THREE.Mesh(
    new THREE.CircleGeometry(1.34, 64),
    new THREE.MeshBasicMaterial({ color: portal.color, transparent: true, opacity: 0.055, side: THREE.DoubleSide, depthWrite: false })
  );
  aperture.position.set(0, 2.45, -0.035);
  group.add(aperture);

  const base = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.38, 0.28, 12), darkMetal);
  base.position.y = 0.14;
  group.add(base);
  const baseLine = new THREE.Mesh(new THREE.TorusGeometry(2.05, 0.025, 8, 80), accent);
  baseLine.rotation.x = Math.PI / 2;
  baseLine.position.y = 0.3;
  group.add(baseLine);
  const light = new THREE.PointLight(portal.color, 24, 12, 2);
  light.position.set(0, 2.5, 1.2);
  group.add(light);

  for (let i = 0; i < 7; i++) {
    const shard = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.32 + (i % 3) * 0.16, 0.035), accent);
    shard.position.set(-1.05 + i * 0.35, 0.7 + (i % 2) * 0.16, 0.28);
    shard.rotation.z = (i - 3) * 0.08;
    group.add(shard);
  }
  scene.add(group);
  return group;
}

function silverMaterial() {
  return new THREE.MeshStandardMaterial({ color: 0x8795a7, metalness: 0.92, roughness: 0.2 });
}

function createWorld(scene: THREE.Scene) {
  scene.background = new THREE.Color(0x050a14);
  scene.fog = new THREE.FogExp2(0x07111f, 0.0065);
  scene.add(new THREE.HemisphereLight(0x9ab8d5, 0x080d18, 1.65));

  const key = new THREE.DirectionalLight(0xb7d8f4, 3.2);
  key.position.set(-22, 28, 12);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x36dce7, 2.1);
  rim.position.set(14, 12, -16);
  scene.add(rim);
  const coreLight = new THREE.PointLight(0x26d9df, 30, 55, 2);
  coreLight.position.set(-8, 11, -14);
  scene.add(coreLight);
  const backLight = new THREE.PointLight(0x6d72ff, 24, 45, 2);
  backLight.position.set(0, 9, -27);
  scene.add(backLight);

  createLandscape(scene);

  const mainPlatform = new THREE.Mesh(new THREE.CylinderGeometry(18, 19.5, 0.72, 64), material(0x111a26, 0.92, 0.26));
  mainPlatform.position.set(0, -0.48, -7);
  scene.add(mainPlatform);
  const platformEdge = new THREE.Mesh(new THREE.TorusGeometry(18.05, 0.075, 12, 128), new THREE.MeshBasicMaterial({ color: 0x536477 }));
  platformEdge.rotation.x = Math.PI / 2;
  platformEdge.position.set(0, -0.1, -7);
  scene.add(platformEdge);
  const innerEdge = new THREE.Mesh(new THREE.TorusGeometry(12.8, 0.035, 8, 128), new THREE.MeshBasicMaterial({ color: 0xc6f432, transparent: true, opacity: 0.7 }));
  innerEdge.rotation.x = Math.PI / 2;
  innerEdge.position.set(0, -0.08, -7);
  scene.add(innerEdge);

  const grid = new THREE.GridHelper(150, 100, 0x526174, 0x202c3b);
  grid.position.y = -0.105;
  const gridMaterials = Array.isArray(grid.material) ? grid.material : [grid.material];
  gridMaterials.forEach((m) => { m.transparent = true; m.opacity = 0.18; });
  scene.add(grid);

  // A monumental gateway gives the world a clear architectural focal point.
  const gate = new THREE.Group();
  gate.position.set(0, 0, -28);
  const gateMetal = material(0x182433, 0.94, 0.22);
  const gateLeft = new THREE.Mesh(new THREE.BoxGeometry(1.05, 15, 1.3), gateMetal);
  gateLeft.position.set(-10, 7.5, 0);
  const gateRight = gateLeft.clone();
  gateRight.position.x = 10;
  const gateTop = new THREE.Mesh(new THREE.BoxGeometry(21, 1.05, 1.3), gateMetal);
  gateTop.position.set(0, 15, 0);
  gate.add(gateLeft, gateRight, gateTop);
  const gateGlow = new THREE.Mesh(new THREE.BoxGeometry(0.075, 13.5, 0.08), new THREE.MeshBasicMaterial({ color: 0xc6f432 }));
  gateGlow.position.set(-9.42, 7.5, 0.72);
  const gateGlowRight = gateGlow.clone();
  gateGlowRight.position.x = 9.42;
  gate.add(gateGlow, gateGlowRight);
  scene.add(gate);

  // Architectural fins and suspended light blades create scale and depth.
  for (let i = 0; i < 22; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const z = -2 - (i % 11) * 3.1;
    const height = 4.5 + (i % 4) * 2.1;
    const tower = new THREE.Group();
    tower.position.set(side * (15.5 + (i % 3) * 1.5), 0, z);
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.8 + (i % 2) * 0.45, height, 0.9), material(i % 3 ? 0x121d2a : 0x202c3b, 0.86, 0.3));
    body.position.y = height / 2;
    tower.add(body);
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.055, 0.94), new THREE.MeshBasicMaterial({ color: i % 4 === 0 ? 0xc6f432 : 0x71849c }));
    stripe.position.set(0, height * 0.72, 0);
    tower.add(stripe);
    scene.add(tower);
  }

  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * Math.PI * 2;
    const orbit = new THREE.Group();
    orbit.position.set(Math.cos(angle) * 13.8, 7.8 + (i % 3) * 0.8, -8 + Math.sin(angle) * 13.8);
    orbit.rotation.set(0.45 + (i % 2) * 0.25, angle, 0.2);
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 3.8 + (i % 3) * 0.8), new THREE.MeshBasicMaterial({ color: i % 3 === 0 ? 0xc6f432 : 0x60758e, transparent: true, opacity: 0.65 }));
    orbit.add(blade);
    scene.add(orbit);
  }

  // Fine illuminated routes lead the eye from the explorer to each portal.
  for (const portal of PORTALS) {
    const points = [
      new THREE.Vector3(0, 0.015, 2.5),
      new THREE.Vector3(portal.x * 0.42, 0.015, -2.5),
      new THREE.Vector3(portal.x, 0.015, portal.z + 2.6),
    ];
    const route = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 48, 0.018, 6, false),
      new THREE.MeshBasicMaterial({ color: portal.color, transparent: true, opacity: 0.58 })
    );
    scene.add(route);
  }

  const dustGeometry = new THREE.BufferGeometry();
  const dustCount = 520;
  const positions = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 76;
    positions[i * 3 + 1] = 0.5 + Math.random() * 22;
    positions[i * 3 + 2] = -38 + Math.random() * 52;
  }
  dustGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const dust = new THREE.Points(dustGeometry, new THREE.PointsMaterial({ color: 0x9badc4, size: 0.055, transparent: true, opacity: 0.72, sizeAttenuation: true }));
  scene.add(dust);

  const portalMeshes = PORTALS.map((portal) => createPortal(portal, scene));
  return portalMeshes;
}
export function AccessWorldSection() {
  const mountRef = useRef<HTMLDivElement>(null);
  const keysRef = useRef<Set<string>>(new Set());
  const pointerRef = useRef({ x: 0, y: 0, active: false });
  const [activeId, setActiveId] = useState<PortalId>('web');
  const [worldReady, setWorldReady] = useState(false);
  const activePortal = PORTALS.find((portal) => portal.id === activeId) ?? PORTALS[0];

  useEffect(() => {
    const host = mountRef.current;
    if (!host) return;
    const compactDevice = window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 768;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: !compactDevice, alpha: false, powerPreference: compactDevice ? 'low-power' : 'high-performance' });
    } catch {
      setWorldReady(false);
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, compactDevice ? 1.15 : 1.5));
    renderer.setSize(host.clientWidth, host.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.domElement.className = 'absolute inset-0 h-full w-full select-none';
    renderer.domElement.style.touchAction = 'pan-y';
    renderer.domElement.style.userSelect = 'none';
    (renderer.domElement.style as CSSStyleDeclaration & { webkitUserSelect?: string; webkitTouchCallout?: string }).webkitUserSelect = 'none';
    (renderer.domElement.style as CSSStyleDeclaration & { webkitUserSelect?: string; webkitTouchCallout?: string }).webkitTouchCallout = 'none';
    renderer.domElement.setAttribute('aria-label', 'محیط سه‌بعدی تعاملی ACCESS');
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(48, host.clientWidth / host.clientHeight, 0.1, 120);
    camera.position.set(0, 7.5, 13);
    const portalMeshes = createWorld(scene);
    const robot = createExplorer();
    robot.position.set(0, 0, 3.5);
    scene.add(robot);
    const cursorHalo = new THREE.Mesh(
      new THREE.TorusGeometry(0.72, 0.025, 8, 48),
      new THREE.MeshBasicMaterial({ color: 0xc6f432, transparent: true, opacity: 0.82 })
    );
    cursorHalo.rotation.x = Math.PI / 2;
    cursorHalo.position.y = 0.035;
    scene.add(cursorHalo);
    const cursorCore = new THREE.Mesh(
      new THREE.CircleGeometry(0.42, 48),
      new THREE.MeshBasicMaterial({ color: 0xc6f432, transparent: true, opacity: 0.06, side: THREE.DoubleSide })
    );
    cursorCore.rotation.x = -Math.PI / 2;
    cursorCore.position.y = 0.025;
    scene.add(cursorCore);

    const clock = new THREE.Clock();
    const targetCamera = new THREE.Vector3(0, 8.2, 15);
    const cameraLook = new THREE.Vector3(0, 1.4, -7);
    const desiredRobot = new THREE.Vector3(0, 0, 3.5);
    const pointer = pointerRef.current;
    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      const bounds = renderer.domElement.getBoundingClientRect();
      pointer.x = THREE.MathUtils.clamp(((event.clientX - bounds.left) / bounds.width) * 2 - 1, -1, 1);
      pointer.y = THREE.MathUtils.clamp(((event.clientY - bounds.top) / bounds.height) * 2 - 1, -1, 1);
      pointer.active = true;
    };
    const onPointerLeave = () => { pointer.active = false; };
    const preventCanvasMenu = (event: Event) => event.preventDefault();
    renderer.domElement.addEventListener('contextmenu', preventCanvasMenu);
    renderer.domElement.addEventListener('dragstart', preventCanvasMenu);
    renderer.domElement.addEventListener('selectstart', preventCanvasMenu);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerleave', onPointerLeave);
    let frame = 0;
    let disposed = false;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const resize = () => {
      if (disposed) return;
      const width = Math.max(host.clientWidth, 1);
      const height = Math.max(host.clientHeight, 1);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, compactDevice ? 1.15 : 1.5));
    };
    const observer = new ResizeObserver(resize);
    observer.observe(host);

    const down = (event: KeyboardEvent) => {
      const keyName = event.key.toLowerCase();
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd'].includes(keyName)) {
        event.preventDefault();
        keysRef.current.add(keyName);
      }
    };
    const up = (event: KeyboardEvent) => keysRef.current.delete(event.key.toLowerCase());
    const clearKeys = () => keysRef.current.clear();
    window.addEventListener('keydown', down, { passive: false });
    window.addEventListener('keyup', up);
    window.addEventListener('blur', clearKeys);

    const animate = () => {
      if (disposed) return;
      frame = requestAnimationFrame(animate);
      const delta = Math.min(clock.getDelta(), 0.04);
      const time = clock.elapsedTime;
      const keyboardActive = keysRef.current.size > 0;
      if (pointer.active && !reducedMotion) {
        desiredRobot.x = pointer.x * 11.5;
        desiredRobot.z = -6.5 - pointer.y * 8.5;
      } else if (keyboardActive) {
        const speed = 7.2 * delta;
        if (keysRef.current.has('w') || keysRef.current.has('arrowup')) desiredRobot.z -= speed;
        if (keysRef.current.has('s') || keysRef.current.has('arrowdown')) desiredRobot.z += speed;
        if (keysRef.current.has('a') || keysRef.current.has('arrowleft')) desiredRobot.x -= speed;
        if (keysRef.current.has('d') || keysRef.current.has('arrowright')) desiredRobot.x += speed;
      }
      desiredRobot.x = THREE.MathUtils.clamp(desiredRobot.x, -13, 13);
      desiredRobot.z = THREE.MathUtils.clamp(desiredRobot.z, -16, 5);
      const previousX = robot.position.x;
      const previousZ = robot.position.z;
      robot.position.x = THREE.MathUtils.damp(robot.position.x, desiredRobot.x, pointer.active ? 4.8 : 3.2, delta);
      robot.position.z = THREE.MathUtils.damp(robot.position.z, desiredRobot.z, pointer.active ? 4.8 : 3.2, delta);
      const moving = Math.hypot(robot.position.x - previousX, robot.position.z - previousZ) > 0.002;
      if (moving) {
        const dx = robot.position.x - previousX;
        const dz = robot.position.z - previousZ;
        robot.rotation.y = THREE.MathUtils.lerp(robot.rotation.y, Math.atan2(dx, -dz), 0.1);
      }
      cursorHalo.position.x = robot.position.x;
      cursorHalo.position.z = robot.position.z;
      cursorCore.position.x = robot.position.x;
      cursorCore.position.z = robot.position.z;
      robot.position.y = reducedMotion ? 0 : Math.sin(time * (moving ? 13 : 2.1)) * (moving ? 0.045 : 0.035);
      const head = robot.userData.head as THREE.Group;
      head.rotation.y = reducedMotion ? 0 : Math.sin(time * 0.7) * 0.08;
      const arms = robot.userData.arms as THREE.Group[];
      arms[0].rotation.x = moving ? Math.sin(time * 13) * 0.22 : Math.sin(time * 1.1) * 0.035;
      arms[1].rotation.x = moving ? -Math.sin(time * 13) * 0.22 : -Math.sin(time * 1.1) * 0.035;
      portalMeshes.forEach((portal, index) => {
        portal.rotation.y = Math.sin(time * 0.22 + index) * 0.045;
        const ring = portal.children[0] as THREE.Mesh;
        ring.scale.setScalar(1 + Math.sin(time * 1.4 + index) * 0.018);
      });
      targetCamera.set(robot.position.x * 0.19 + (pointer.active ? pointer.x * 1.25 : 0), 8.1 + (pointer.active ? -pointer.y * 0.35 : 0), robot.position.z + 12.5);
      camera.position.lerp(targetCamera, 0.035);
      cameraLook.set(robot.position.x * 0.2 + (pointer.active ? pointer.x * 0.8 : 0), 1.35, robot.position.z - 7.8);
      camera.lookAt(cameraLook);
      renderer.render(scene, camera);
    };
    animate();
    setWorldReady(true);

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', clearKeys);
      renderer.domElement.removeEventListener('contextmenu', preventCanvasMenu);
      renderer.domElement.removeEventListener('dragstart', preventCanvasMenu);
      renderer.domElement.removeEventListener('selectstart', preventCanvasMenu);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerleave', onPointerLeave);
      renderer.dispose();
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          object.geometry.dispose();
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          materials.forEach((mat) => mat.dispose());
        }
      });
      renderer.domElement.remove();
    };
  }, []);

  const setKey = (key: string, pressed: boolean) => {
    if (pressed) keysRef.current.add(key);
    else keysRef.current.delete(key);
  };

  return (
    <section id="access-world" className="relative flex min-h-[calc(100svh-64px)] items-center overflow-hidden border-y border-white/[0.07] bg-[#05070B] py-0">
      <div className="pointer-events-none absolute inset-0 access-grid-bg opacity-20" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_42%,rgba(198,244,50,0.07),transparent_38%),linear-gradient(180deg,rgba(3,5,9,0.15),transparent_45%,rgba(3,5,9,0.55))]" />
      <div className="relative mx-auto w-full max-w-[1800px] px-0 sm:px-4">
        <div className="pointer-events-none absolute left-5 right-5 top-6 z-20 flex items-start justify-between gap-4 sm:left-8 sm:right-8 sm:top-8 lg:left-12 lg:right-12">
          <div className="max-w-[min(90%,560px)] text-right">
            <p className="mb-2 font-mono text-[9px] tracking-[0.3em] text-[#C6F432] sm:text-[10px]">ACCESS / THE UNIVERSE</p>
            <h2 className="text-2xl font-black leading-[1.35] text-white sm:text-4xl">این‌بار فقط سایت را نمی‌بینی؛ <span className="text-[#C6F432]">واردش می‌شی.</span></h2>
            <p className="mt-2 max-w-lg text-[11px] leading-6 text-[#B2BDCA] sm:text-sm sm:leading-7">در یک کلان‌شهر دیجیتال عظیم حرکت کن؛ پورتال‌های ACCESS در دل معماری آینده‌نگر منتظر تو هستند.</p>
          </div>
          <div className="hidden shrink-0 items-center gap-2 rounded-full border border-white/10 bg-black/45 px-3 py-2 font-mono text-[10px] text-[#9BA6B6] backdrop-blur-md sm:flex">
            <span className={worldReady ? 'h-1.5 w-1.5 rounded-full bg-[#C6F432] shadow-[0_0_10px_#C6F432]' : 'h-1.5 w-1.5 rounded-full bg-[#8B95A4]'} />
            {worldReady ? 'WORLD ONLINE' : 'INITIALIZING WORLD'}
          </div>
        </div>

        <div className="relative overflow-hidden border-y border-white/10 bg-[#070B11] shadow-[0_35px_100px_rgba(0,0,0,.5)] select-none [touch-action:pan-y] sm:rounded-[1.75rem] sm:border">
          <div ref={mountRef} className="relative h-[calc(100svh-64px)] min-h-[650px] w-full touch-pan-y sm:min-h-[700px] lg:min-h-[calc(100svh-64px)]" />
          <div className="pointer-events-none absolute left-5 top-[170px] rounded-xl border border-white/10 bg-black/35 px-3 py-2 text-left backdrop-blur-md sm:left-8 sm:top-[190px] lg:left-12">
            <p className="font-mono text-[9px] tracking-[0.22em] text-[#C6F432]">ACCESS / DIGITAL RUNNER</p>
            <p className="mt-1 text-[10px] text-[#D8E0EB]">UNIT 001 · NEURAL AVATAR</p>
          </div>

          <div className="absolute bottom-4 left-4 right-4 flex flex-col gap-3 sm:bottom-6 sm:left-6 sm:right-6 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex flex-wrap gap-2">
              {PORTALS.map((portal) => {
                const Icon = portal.id === 'web' ? Globe2 : portal.id === 'bots' ? Bot : Workflow;
                const selected = activeId === portal.id;
                const buttonClass = selected
                  ? 'flex min-h-11 items-center gap-2 rounded-xl border border-[#C6F432]/55 bg-[#C6F432] px-3 py-2 text-xs font-semibold text-[#080B10] backdrop-blur-xl transition'
                  : 'flex min-h-11 items-center gap-2 rounded-xl border border-white/15 bg-[#080D15]/85 px-3 py-2 text-xs font-semibold text-[#D8E0EB] backdrop-blur-xl transition hover:border-white/35';
                return <button key={portal.id} type="button" onClick={() => setActiveId(portal.id)} className={buttonClass}><Icon className="h-3.5 w-3.5" />{portal.title}</button>;
              })}
            </div>
            <div className="max-w-sm rounded-2xl border border-white/10 bg-[#080D15]/90 p-4 text-right backdrop-blur-xl sm:min-w-[280px]">
              <p className="font-mono text-[9px] tracking-[0.2em] text-[#C6F432]">{activePortal.code}</p>
              <p className="mt-1 text-sm font-bold text-white">{activePortal.title}</p>
              <p className="mt-1 text-[11px] leading-6 text-[#9BA6B6]">{activePortal.description}</p>
              <ActionLink to={activePortal.route} variant="primary" size="sm" className="mt-3">ورود به این مسیر <ArrowUpLeft className="h-3.5 w-3.5" /></ActionLink>
            </div>
          </div>

          <div className="absolute bottom-[142px] right-4 flex flex-col items-center gap-1 sm:hidden" aria-label="کنترل حرکت کاراکتر">
            <button type="button" onPointerDown={() => setKey('w', true)} onPointerUp={() => setKey('w', false)} onPointerLeave={() => setKey('w', false)} onPointerCancel={() => setKey('w', false)} className="h-10 w-10 rounded-xl border border-white/20 bg-black/60 text-white">↑</button>
            <div className="flex gap-1">
              <button type="button" onPointerDown={() => setKey('a', true)} onPointerUp={() => setKey('a', false)} onPointerLeave={() => setKey('a', false)} onPointerCancel={() => setKey('a', false)} className="h-10 w-10 rounded-xl border border-white/20 bg-black/60 text-white">←</button>
              <button type="button" onPointerDown={() => setKey('s', true)} onPointerUp={() => setKey('s', false)} onPointerLeave={() => setKey('s', false)} onPointerCancel={() => setKey('s', false)} className="h-10 w-10 rounded-xl border border-white/20 bg-black/60 text-white">↓</button>
              <button type="button" onPointerDown={() => setKey('d', true)} onPointerUp={() => setKey('d', false)} onPointerLeave={() => setKey('d', false)} onPointerCancel={() => setKey('d', false)} className="h-10 w-10 rounded-xl border border-white/20 bg-black/60 text-white">→</button>
            </div>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 px-4 text-[10px] text-[#7D899A] sm:px-2">
          <span>موس را حرکت بده تا کاراکتر همراهت بیاید · موبایل: با دکمه‌های حرکت جابه‌جا شو و صفحه را عادی اسکرول کن</span>
          <span className="font-mono tracking-[0.16em]">ACCESS / EXPLORE / DISCOVER</span>
        </div>
      </div>
    </section>
  );
}
