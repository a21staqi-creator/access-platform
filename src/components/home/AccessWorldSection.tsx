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
  const glow = new THREE.MeshBasicMaterial({ color: portal.color });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.11, 12, 64), glow);
  ring.position.y = 2.25;
  group.add(ring);
  const inner = new THREE.Mesh(new THREE.TorusGeometry(1.48, 0.025, 8, 64), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.72 }));
  inner.position.y = 2.25;
  group.add(inner);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(2.05, 2.25, 0.24, 8), material(0x222c38, 0.85, 0.3));
  base.position.y = 0.12;
  group.add(base);
  const light = new THREE.PointLight(portal.color, 16, 8, 2);
  light.position.set(0, 2.4, 0.2);
  group.add(light);
  const label = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.08, 0.08), glow);
  label.position.set(0, 4.25, 0);
  group.add(label);
  scene.add(group);
  return group;
}

function createWorld(scene: THREE.Scene) {
  scene.background = new THREE.Color(0x05070b);
  scene.fog = new THREE.FogExp2(0x05070b, 0.022);
  scene.add(new THREE.HemisphereLight(0xb9c7d8, 0x080c12, 2.1));
  const key = new THREE.DirectionalLight(0xe4edf7, 2.4);
  key.position.set(-8, 14, 8);
  scene.add(key);
  const limeLight = new THREE.PointLight(0xc6f432, 22, 28, 2);
  limeLight.position.set(0, 7, -7);
  scene.add(limeLight);

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), material(0x0b111a, 0.58, 0.62));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.08;
  scene.add(floor);
  const grid = new THREE.GridHelper(90, 90, 0x455264, 0x1b2634);
  grid.position.y = -0.055;
  const gridMats = Array.isArray(grid.material) ? grid.material : [grid.material];
  gridMats.forEach((m) => { m.transparent = true; m.opacity = 0.28; });
  scene.add(grid);

  const platform = new THREE.Mesh(new THREE.CylinderGeometry(15, 17, 0.5, 12), material(0x101925, 0.72, 0.34));
  platform.position.set(0, -0.34, -7);
  scene.add(platform);

  for (let i = 0; i < 16; i++) {
    const angle = (i / 16) * Math.PI * 2;
    const radius = 19 + (i % 3) * 1.3;
    const height = 3.5 + (i % 4) * 1.7;
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(1.1, height, 1.1), material(i % 2 ? 0x202a38 : 0x111a26, 0.8, 0.32));
    pillar.position.set(Math.cos(angle) * radius, height / 2 - 0.1, -7 + Math.sin(angle) * radius);
    pillar.rotation.y = -angle;
    scene.add(pillar);
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(1.13, 0.045, 1.13), new THREE.MeshBasicMaterial({ color: i % 3 === 0 ? 0xc6f432 : 0x647387 }));
    stripe.position.set(pillar.position.x, height * 0.72, pillar.position.z);
    stripe.rotation.y = pillar.rotation.y;
    scene.add(stripe);
  }

  for (let i = 0; i < 90; i++) {
    const x = (Math.random() - 0.5) * 52;
    const z = -5 - Math.random() * 45;
    const size = 0.025 + Math.random() * 0.055;
    const star = new THREE.Mesh(new THREE.SphereGeometry(size, 6, 6), new THREE.MeshBasicMaterial({ color: i % 4 ? 0x8c9aaa : 0xc6f432 }));
    star.position.set(x, 1.5 + Math.random() * 12, z);
    scene.add(star);
  }
  return PORTALS.map((portal) => createPortal(portal, scene));
}

export function AccessWorldSection() {
  const mountRef = useRef<HTMLDivElement>(null);
  const keysRef = useRef<Set<string>>(new Set());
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

    const clock = new THREE.Clock();
    const targetCamera = new THREE.Vector3(0, 7.2, 14);
    const cameraLook = new THREE.Vector3(0, 1.2, -5);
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
      const moving = keysRef.current.size > 0;
      const speed = 5.2 * delta;
      if (keysRef.current.has('w') || keysRef.current.has('arrowup')) robot.position.z -= speed;
      if (keysRef.current.has('s') || keysRef.current.has('arrowdown')) robot.position.z += speed;
      if (keysRef.current.has('a') || keysRef.current.has('arrowleft')) robot.position.x -= speed;
      if (keysRef.current.has('d') || keysRef.current.has('arrowright')) robot.position.x += speed;
      robot.position.x = THREE.MathUtils.clamp(robot.position.x, -13, 13);
      robot.position.z = THREE.MathUtils.clamp(robot.position.z, -16, 7);
      if (moving) {
        const horizontal = (keysRef.current.has('a') || keysRef.current.has('arrowleft') ? -1 : 0) + (keysRef.current.has('d') || keysRef.current.has('arrowright') ? 1 : 0);
        const vertical = (keysRef.current.has('w') || keysRef.current.has('arrowup') ? -1 : 0) + (keysRef.current.has('s') || keysRef.current.has('arrowdown') ? 1 : 0);
        robot.rotation.y = THREE.MathUtils.lerp(robot.rotation.y, Math.atan2(horizontal, vertical), 0.12);
      }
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
      targetCamera.set(robot.position.x * 0.25, 7.2, robot.position.z + 10.5);
      camera.position.lerp(targetCamera, 0.045);
      cameraLook.set(robot.position.x * 0.2, 1.2, robot.position.z - 7);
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
    <section id="access-world" className="relative overflow-hidden border-y border-white/[0.07] bg-[#05070B] py-20 sm:py-24">
      <div className="pointer-events-none absolute inset-0 access-grid-bg opacity-20" />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-9 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl text-right">
            <p className="mb-3 font-mono text-[10px] tracking-[0.3em] text-[#C6F432]">ACCESS / THE UNIVERSE</p>
            <h2 className="text-3xl font-black leading-[1.35] text-white sm:text-4xl">این‌بار فقط سایت را نمی‌بینی؛ <span className="text-[#C6F432]">واردش می‌شی.</span></h2>
            <p className="mt-4 max-w-xl text-sm leading-8 text-[#9BA6B6]">با A-X در دنیای اختصاصی ACCESS حرکت کن، پورتال‌ها را کشف کن و مسیر مناسب ایده‌ات را پیدا کن.</p>
          </div>
          <div className="flex items-center gap-2 self-start rounded-full border border-white/10 bg-white/[0.035] px-3 py-2 font-mono text-[10px] text-[#9BA6B6] md:self-auto">
            <span className={worldReady ? 'h-1.5 w-1.5 rounded-full bg-[#C6F432] shadow-[0_0_10px_#C6F432]' : 'h-1.5 w-1.5 rounded-full bg-[#8B95A4]'} />
            {worldReady ? 'WORLD ONLINE' : 'INITIALIZING WORLD'}
          </div>
        </div>

        <div className="relative overflow-hidden rounded-[1.75rem] border border-white/10 bg-[#070B11] shadow-[0_35px_100px_rgba(0,0,0,.5)]">
          <div ref={mountRef} className="relative h-[430px] w-full touch-none sm:h-[560px] lg:h-[650px]" />
          <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between bg-gradient-to-b from-[#05070B]/90 to-transparent p-4 sm:p-6">
            <div className="text-left">
              <p className="font-mono text-[9px] tracking-[0.22em] text-[#C6F432]">A-X / EXPLORER UNIT</p>
              <p className="mt-1 text-[10px] text-[#8793A4]">UNIT 001 · ACCESS CORE</p>
            </div>
            <div className="rounded-xl border border-white/10 bg-black/35 px-3 py-2 text-right backdrop-blur-md">
              <p className="font-mono text-[9px] text-[#C6F432]">MISSION</p>
              <p className="mt-1 text-[10px] text-white">یک پورتال را انتخاب کن</p>
            </div>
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
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-[10px] text-[#7D899A]">
          <span>کامپیوتر: کلیدهای WASD یا جهت‌ها · موبایل: دکمه‌های حرکتی</span>
          <span className="font-mono tracking-[0.16em]">ACCESS / EXPLORE / DISCOVER</span>
        </div>
      </div>
    </section>
  );
}
