import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ArrowUpLeft, Bot, Globe2, Workflow } from 'lucide-react';
import { ActionLink } from '../ui/Button';

type PortalId = 'web' | 'bots' | 'flow';
type PortalData = { id: PortalId; code: string; title: string; description: string; color: number; x: number; z: number; route: string };

const PORTALS: PortalData[] = [
  { id: 'web', code: '01 / WEB', title: 'وب‌سایت و پلتفرم', description: 'دروازه ساخت تجربه‌های دیجیتال؛ از وب‌سایت تا پلتفرم‌های اختصاصی.', color: 0xc6f432, x: -8, z: -8, route: '/services/enterprise-web-platforms' },
  { id: 'bots', code: '02 / INTELLIGENCE', title: 'ربات و ابزار هوشمند', description: 'ابزارهای هوشمند برای ساده‌کردن کارهای تکراری و ساخت تجربه‌های تازه.', color: 0xd7e2ee, x: 0, z: -13, route: '/services/ai-data-automation' },
  { id: 'flow', code: '03 / AUTOMATION', title: 'اتوماسیون کسب‌وکار', description: 'اتصال سرویس‌ها و تبدیل فرایندهای پراکنده به جریان‌های یکپارچه.', color: 0x9dbd36, x: 8, z: -8, route: '/services/ai-data-automation' },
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

function createRobot() {
  const root = new THREE.Group();
  const armor = material(0x111722, 0.82, 0.27);
  const silver = material(0x9aa8b8, 0.9, 0.22);
  const black = material(0x05080d, 0.25, 0.6);
  const lime = new THREE.MeshStandardMaterial({ color: 0xc6f432, emissive: 0x83a51c, emissiveIntensity: 1.8, metalness: 0.35, roughness: 0.25 });

  box(root, [0.92, 1.08, 0.52], [0, 1.55, 0], armor);
  box(root, [0.62, 0.12, 0.56], [0, 2.08, 0], silver);
  box(root, [0.46, 0.36, 0.12], [0, 1.56, 0.29], black);
  box(root, [0.22, 0.045, 0.035], [0, 1.58, 0.365], lime);

  const head = new THREE.Group();
  head.position.set(0, 2.42, 0.02);
  box(head, [0.82, 0.68, 0.7], [0, 0, 0], armor);
  box(head, [0.66, 0.3, 0.08], [0, -0.02, 0.365], black);
  box(head, [0.44, 0.055, 0.045], [0, -0.015, 0.415], lime);
  box(head, [0.08, 0.5, 0.1], [-0.43, 0, 0], silver);
  box(head, [0.08, 0.5, 0.1], [0.43, 0, 0], silver);
  root.add(head);
  root.userData.head = head;

  const leftArm = new THREE.Group();
  leftArm.position.set(-0.58, 1.88, 0);
  box(leftArm, [0.28, 0.68, 0.3], [0, -0.28, 0], silver);
  box(leftArm, [0.32, 0.22, 0.34], [0, -0.62, 0.02], armor);
  root.add(leftArm);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.58, 1.88, 0);
  box(rightArm, [0.28, 0.68, 0.3], [0, -0.28, 0], silver);
  box(rightArm, [0.3, 0.22, 0.32], [0, -0.62, 0.02], armor);
  // A harmless, non-functional energy scanner is a signature silhouette detail.
  box(rightArm, [0.2, 0.28, 0.48], [0, -0.38, 0.28], black);
  box(rightArm, [0.12, 0.08, 0.12], [0, -0.38, 0.54], lime);
  root.add(rightArm);
  root.userData.arms = [leftArm, rightArm];

  for (const x of [-0.27, 0.27]) {
    const leg = new THREE.Group();
    leg.position.set(x, 1.08, 0);
    box(leg, [0.34, 0.72, 0.38], [0, -0.32, 0], armor);
    box(leg, [0.4, 0.18, 0.56], [0, -0.72, 0.1], silver);
    root.add(leg);
  }
  box(root, [0.24, 0.22, 0.24], [0, 0.98, -0.28], lime);
  root.scale.setScalar(0.9);
  return root;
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
  scene.background = new THREE.Color(0x030509);
  scene.fog = new THREE.FogExp2(0x050912, 0.014);
  scene.add(new THREE.HemisphereLight(0xc9d9ee, 0x070b12, 2.4));

  const key = new THREE.DirectionalLight(0xe8f1ff, 3.2);
  key.position.set(-10, 22, 12);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x9eb5d2, 1.5);
  rim.position.set(14, 12, -16);
  scene.add(rim);
  const coreLight = new THREE.PointLight(0xc6f432, 35, 42, 2);
  coreLight.position.set(0, 8, -8);
  scene.add(coreLight);
  const backLight = new THREE.PointLight(0x5377a5, 28, 35, 2);
  backLight.position.set(0, 9, -27);
  scene.add(backLight);

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(150, 150), material(0x080d15, 0.78, 0.38));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.12;
  scene.add(floor);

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
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
    } catch {
      setWorldReady(false);
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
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
    const robot = createRobot();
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
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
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
            <p className="mt-2 max-w-lg text-[11px] leading-6 text-[#B2BDCA] sm:text-sm sm:leading-7">با A-X در دنیای اختصاصی ACCESS حرکت کن، پورتال‌ها را کشف کن و مسیر مناسب ایده‌ات را پیدا کن.</p>
          </div>
          <div className="hidden shrink-0 items-center gap-2 rounded-full border border-white/10 bg-black/45 px-3 py-2 font-mono text-[10px] text-[#9BA6B6] backdrop-blur-md sm:flex">
            <span className={worldReady ? 'h-1.5 w-1.5 rounded-full bg-[#C6F432] shadow-[0_0_10px_#C6F432]' : 'h-1.5 w-1.5 rounded-full bg-[#8B95A4]'} />
            {worldReady ? 'WORLD ONLINE' : 'INITIALIZING WORLD'}
          </div>
        </div>

        <div className="relative overflow-hidden border-y border-white/10 bg-[#070B11] shadow-[0_35px_100px_rgba(0,0,0,.5)] sm:rounded-[1.75rem] sm:border">
          <div ref={mountRef} className="relative h-[calc(100svh-64px)] min-h-[650px] w-full touch-none sm:min-h-[700px] lg:min-h-[calc(100svh-64px)]" />
          <div className="pointer-events-none absolute left-5 top-[170px] rounded-xl border border-white/10 bg-black/35 px-3 py-2 text-left backdrop-blur-md sm:left-8 sm:top-[190px] lg:left-12">
            <p className="font-mono text-[9px] tracking-[0.22em] text-[#C6F432]">A-X / EXPLORER UNIT</p>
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
          <span>موس را حرکت بده تا A-X همراهت بیاید · موبایل: لمس و کشیدن انگشت</span>
          <span className="font-mono tracking-[0.16em]">ACCESS / EXPLORE / DISCOVER</span>
        </div>
      </div>
    </section>
  );
}
