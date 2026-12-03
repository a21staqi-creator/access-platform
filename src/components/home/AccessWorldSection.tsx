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
  const cloth = material(0x263b3b, 0.18, 0.82);
  const leather = material(0x493326, 0.22, 0.72);
  const dark = material(0x171d20, 0.42, 0.55);
  const bronze = material(0x9b7041, 0.72, 0.34);
  const teal = material(0x168b83, 0.48, 0.42);
  const skin = material(0xb77b5d, 0.05, 0.78);
  const hair = new THREE.MeshStandardMaterial({ color: 0x8c3d2c, roughness: 0.9 });
  const hairLight = new THREE.MeshStandardMaterial({ color: 0xb35a3d, roughness: 0.88 });
  const make = (geo: THREE.BufferGeometry, mat: THREE.Material, parent = root, pos: [number,number,number] = [0,0,0]) => {
    const mesh = new THREE.Mesh(geo, mat); mesh.position.set(...pos); parent.add(mesh); return mesh;
  };
  const torso = make(new THREE.CapsuleGeometry(0.43, 0.72, 5, 10), cloth, root, [0,1.58,0]);
  torso.rotation.x = -0.08;
  make(new THREE.BoxGeometry(0.78,0.42,0.22), leather, root, [0,1.72,0.23]);
  make(new THREE.BoxGeometry(0.56,0.13,0.25), bronze, root, [0,1.43,0.22]);
  make(new THREE.BoxGeometry(0.2,0.58,0.12), teal, root, [0.18,1.28,0.19]).rotation.z = -0.12;
  make(new THREE.BoxGeometry(0.72,0.16,0.3), leather, root, [0,1.05,0]);
  make(new THREE.BoxGeometry(0.23,0.12,0.32), bronze, root, [-0.23,1.05,0.03]);
  make(new THREE.BoxGeometry(0.23,0.12,0.32), bronze, root, [0.23,1.05,0.03]);

  const head = new THREE.Group(); head.position.set(0,2.38,0.02); root.add(head);
  make(new THREE.SphereGeometry(0.28,18,14), skin, head, [0,0,0.02]);
  make(new THREE.SphereGeometry(0.3,18,12,0,Math.PI*2,0,Math.PI*0.68), hair, head, [0,0.08,-0.035]);
  make(new THREE.SphereGeometry(0.23,14,10), hairLight, head, [-0.2,0.02,0.02]);
  for(let i=0;i<9;i++){
    const strand=make(new THREE.CylinderGeometry(0.025,0.045,0.78+(i%3)*0.18,6),i%3===0?hairLight:hair,head,[-0.22+(i%4)*0.13,-0.34-(i%3)*0.08,-0.12-(i%2)*0.05]);
    strand.rotation.z=-0.16+(i%4)*0.09; strand.rotation.x=-0.1;
  }
  const shoulderL=make(new THREE.SphereGeometry(0.23,12,10),leather,root,[-0.48,1.91,0]);
  const shoulderR=make(new THREE.SphereGeometry(0.23,12,10),leather,root,[0.48,1.91,0]);
  make(new THREE.BoxGeometry(0.3,0.22,0.34),bronze,root,[-0.48,1.92,0.08]);
  make(new THREE.BoxGeometry(0.3,0.22,0.34),bronze,root,[0.48,1.92,0.08]);
  const arms: THREE.Group[]=[];
  for(const side of [-1,1]){
    const arm=new THREE.Group(); arm.position.set(side*0.53,1.86,0); root.add(arm);
    make(new THREE.CapsuleGeometry(0.12,0.46,4,8),cloth,arm,[0,-0.29,0]);
    make(new THREE.SphereGeometry(0.14,10,8),leather,arm,[0,-0.57,0.02]);
    make(new THREE.CapsuleGeometry(0.105,0.28,4,8),skin,arm,[0,-0.78,0.03]);
    arms.push(arm);
  }
  const legs: THREE.Group[]=[];
  for(const side of [-1,1]){
    const leg=new THREE.Group(); leg.position.set(side*0.23,1.0,0); root.add(leg);
    make(new THREE.CapsuleGeometry(0.17,0.62,4,8),dark,leg,[0,-0.37,0]);
    make(new THREE.BoxGeometry(0.36,0.23,0.42),leather,leg,[0,-0.7,0.08]);
    make(new THREE.BoxGeometry(0.39,0.13,0.52),bronze,leg,[0,-0.39,0.1]);
    legs.push(leg);
  }
  const mantle=make(new THREE.ConeGeometry(0.62,1.28,5,1,true),teal,root,[0,1.25,-0.28]);
  mantle.rotation.x=-0.18; mantle.rotation.y=Math.PI/5;
  make(new THREE.BoxGeometry(0.09,1.1,0.12),bronze,root,[-0.31,1.58,-0.02]).rotation.z=-0.18;
  make(new THREE.BoxGeometry(0.09,1.1,0.12),bronze,root,[0.31,1.58,-0.02]).rotation.z=0.18;
  root.userData.head=head; root.userData.arms=arms; root.userData.legs=legs;
  root.scale.setScalar(1.05);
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
  const ground=new THREE.Mesh(new THREE.PlaneGeometry(180,180,48,48),new THREE.MeshStandardMaterial({color:0x263324,roughness:1}));
  ground.rotation.x=-Math.PI/2; ground.position.y=-0.16; scene.add(ground);
  const mountainMat=material(0x66665b,0.04,1);
  for(let i=0;i<7;i++){
    const mountain=new THREE.Mesh(new THREE.ConeGeometry(5.5+(i%3)*2,13+(i%4)*2,7),mountainMat);
    mountain.position.set(-29+i*9,5.5,-47-(i%2)*5); mountain.rotation.y=i*0.4; scene.add(mountain);
    const snow=new THREE.Mesh(new THREE.ConeGeometry(2.2,4.4,7),material(0xb8b8a9,0.02,0.98));
    snow.position.set(mountain.position.x,12.4+(i%3),mountain.position.z); snow.scale.set(1,0.8,1); scene.add(snow);
  }
  for(let i=0;i<24;i++){
    const side=i%2===0?-1:1, z=-4-(i%12)*3.7;
    createTree(scene,side*(8.5+(i%4)*2.1),z,0.75+(i%3)*0.18,i+3);
  }
  const grassMat=new THREE.MeshStandardMaterial({color:0x9b9b4c,roughness:1,side:THREE.DoubleSide});
  const bladeGeo=new THREE.ConeGeometry(0.055,0.72,4);
  const grass=new THREE.InstancedMesh(bladeGeo,grassMat,620);
  const dummy=new THREE.Object3D();
  for(let i=0;i<620;i++){
    const x=(Math.random()-0.5)*42,z=2-Math.random()*48;
    dummy.position.set(x,0.22,z); dummy.rotation.set(0,Math.random()*Math.PI,((Math.random()-0.5)*0.3));
    const h=0.55+Math.random()*1.25; dummy.scale.set(0.65,h,0.65); dummy.updateMatrix(); grass.setMatrixAt(i,dummy.matrix);
  }
  scene.add(grass);
  const flowers=new THREE.InstancedMesh(new THREE.CylinderGeometry(0.055,0.08,0.9,5),material(0x9d6680,0.08,0.85),95);
  for(let i=0;i<95;i++){dummy.position.set((Math.random()-0.5)*34,0.48,1-Math.random()*43);dummy.rotation.set(0,Math.random()*2,0.08);dummy.scale.set(1,0.8+Math.random()*0.8,1);dummy.updateMatrix();flowers.setMatrixAt(i,dummy.matrix);}
  scene.add(flowers);
  // A colossal weathered signal-tree and its suspended canopy become the world landmark.
  const spire=new THREE.Group(); spire.position.set(-12,0,-13);
  const stone=material(0x716b58,0.58,0.72), bronze=material(0x85633d,0.78,0.34);
  const shaft=new THREE.Mesh(new THREE.CylinderGeometry(0.9,1.9,13,9),stone); shaft.position.y=6.5; spire.add(shaft);
  for(let i=0;i<8;i++){const ledge=new THREE.Mesh(new THREE.BoxGeometry(1.8,0.42,1.15),bronze);const a=i*Math.PI/4;ledge.position.set(Math.cos(a)*1.12,2+i*1.15,Math.sin(a)*1.12);ledge.rotation.y=a;spire.add(ledge);}
  const disc=new THREE.Mesh(new THREE.CylinderGeometry(5.4,5.8,0.68,48),bronze);disc.position.y=13.1;spire.add(disc);
  const rim=new THREE.Mesh(new THREE.TorusGeometry(5.55,0.13,10,64),material(0xb08a58,0.85,0.28));rim.rotation.x=Math.PI/2;rim.position.y=13.48;spire.add(rim);
  scene.add(spire);
  for(let i=0;i<9;i++) createTree(scene,-27+i*6, -8-(i%3)*8,0.8+(i%3)*0.15,40+i);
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
  scene.background = new THREE.Color(0x9a8b73);
  scene.fog = new THREE.FogExp2(0xb0a38b, 0.009);
  scene.add(new THREE.HemisphereLight(0xffe6c1, 0x243021, 2.0));

  const key = new THREE.DirectionalLight(0xffd39b, 3.7);
  key.position.set(-22, 28, 12);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xc8d7a4, 1.7);
  rim.position.set(14, 12, -16);
  scene.add(rim);
  const coreLight = new THREE.PointLight(0xd2a46b, 22, 48, 2);
  coreLight.position.set(-8, 11, -14);
  scene.add(coreLight);
  const backLight = new THREE.PointLight(0x5377a5, 28, 35, 2);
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
    renderer.domElement.className = 'absolute inset-0 h-full w-full';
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
            <p className="mt-2 max-w-lg text-[11px] leading-6 text-[#B2BDCA] sm:text-sm sm:leading-7">با A-X در سرزمین اختصاصی ACCESS حرکت کن، پورتال‌ها را کشف کن و مسیر مناسب ایده‌ات را پیدا کن.</p>
          </div>
          <div className="hidden shrink-0 items-center gap-2 rounded-full border border-white/10 bg-black/45 px-3 py-2 font-mono text-[10px] text-[#9BA6B6] backdrop-blur-md sm:flex">
            <span className={worldReady ? 'h-1.5 w-1.5 rounded-full bg-[#C6F432] shadow-[0_0_10px_#C6F432]' : 'h-1.5 w-1.5 rounded-full bg-[#8B95A4]'} />
            {worldReady ? 'WORLD ONLINE' : 'INITIALIZING WORLD'}
          </div>
        </div>

        <div className="relative overflow-hidden border-y border-white/10 bg-[#070B11] shadow-[0_35px_100px_rgba(0,0,0,.5)] sm:rounded-[1.75rem] sm:border">
          <div ref={mountRef} className="relative h-[calc(100svh-64px)] min-h-[650px] w-full touch-pan-y sm:min-h-[700px] lg:min-h-[calc(100svh-64px)]" />
          <div className="pointer-events-none absolute left-5 top-[170px] rounded-xl border border-white/10 bg-black/35 px-3 py-2 text-left backdrop-blur-md sm:left-8 sm:top-[190px] lg:left-12">
            <p className="font-mono text-[9px] tracking-[0.22em] text-[#C6F432]">A-X / FIELD EXPLORER</p>
            <p className="mt-1 text-[10px] text-[#D8E0EB]">UNIT 001 · ACCESS CORE</p>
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
          <span>موس را حرکت بده تا A-X همراهت بیاید · موبایل: با دکمه‌های حرکت جابه‌جا شو و صفحه را عادی اسکرول کن</span>
          <span className="font-mono tracking-[0.16em]">ACCESS / EXPLORE / DISCOVER</span>
        </div>
      </div>
    </section>
  );
}
