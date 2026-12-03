import { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ArrowLeft, Crosshair, Heart, Shield, Zap, RotateCcw, Maximize2 } from 'lucide-react';

type Enemy = { group: THREE.Group; hp: number; cooldown: number };
type Shot = { mesh: THREE.Mesh; velocity: THREE.Vector3; life: number };

function makeMaterial(color:number, metalness=0.65, roughness=0.3, emissive=0) {
  return new THREE.MeshStandardMaterial({ color, metalness, roughness, emissive, emissiveIntensity: emissive ? 1.8 : 0 });
}

function createAgent() {
  const root = new THREE.Group();
  const black=makeMaterial(0x10151e,0.65,0.36), armor=makeMaterial(0x8795a7,0.82,0.23), silver=makeMaterial(0xc5cbd2,0.72,0.25), cyan=makeMaterial(0x32e9ee,0.35,0.18,0x10aeb8), skin=makeMaterial(0xd8b2a1,0.05,0.65), hair=makeMaterial(0xc7cbd0,0.18,0.52), dark=makeMaterial(0x080b12,0.4,0.4);
  const add=(geo:THREE.BufferGeometry,mat:THREE.Material,pos:[number,number,number],parent=root)=>{const m=new THREE.Mesh(geo,mat);m.position.set(...pos);m.castShadow=true;parent.add(m);return m;};
  const torso=new THREE.Group();torso.position.y=1.38;root.add(torso);
  add(new THREE.CapsuleGeometry(.34,.66,7,14),black,[0,0,0],torso);
  add(new THREE.BoxGeometry(.64,.42,.2),armor,[0,.02,.22],torso);
  add(new THREE.BoxGeometry(.28,.11,.06),cyan,[0,.03,.34],torso);
  for(const s of [-1,1]){
    const shoulder=add(new THREE.SphereGeometry(.2,20,16),silver,[s*.39,.22,0],torso);shoulder.scale.set(1,.8,1);
    add(new THREE.CapsuleGeometry(.12,.48,6,12),black,[s*.42,-.28,.02],torso);
    add(new THREE.BoxGeometry(.23,.18,.24),armor,[s*.42,-.43,.04],torso);
    add(new THREE.CapsuleGeometry(.105,.32,6,12),silver,[s*.42,-.67,.04],torso);
    add(new THREE.BoxGeometry(.2,.13,.22),dark,[s*.42,-.91,.08],torso);
    const leg=new THREE.Group();leg.position.set(s*.2,.88,0);root.add(leg);
    add(new THREE.CapsuleGeometry(.145,.52,6,12),black,[0,-.28,0],leg);
    add(new THREE.BoxGeometry(.28,.2,.3),armor,[0,-.48,.04],leg);
    add(new THREE.BoxGeometry(.3,.23,.43),dark,[0,-.68,.12],leg);
    add(new THREE.BoxGeometry(.24,.035,.035),cyan,[0,-.65,.34],leg);
  }
  add(new THREE.CylinderGeometry(.13,.15,.18,16),dark,[0,1.9,0]);
  const head=new THREE.Group();head.position.set(0,2.18,.02);root.add(head);
  add(new THREE.SphereGeometry(.25,28,22),skin,[0,0,0],head);
  add(new THREE.SphereGeometry(.29,28,18,0,Math.PI*2,0,Math.PI*.62),hair,[0,.12,-.035],head);
  for(let i=0;i<15;i++){
    const s=i%2?1:-1,x=s*(.035+(i%6)*.035);
    const curve=new THREE.CatmullRomCurve3([new THREE.Vector3(x,.27,-.02),new THREE.Vector3(x+s*.06,.08,.08),new THREE.Vector3(x+s*.12,-.18,.08),new THREE.Vector3(x+s*.15,-.36,.015)]);
    add(new THREE.TubeGeometry(curve,18,.028,7,false),hair,[0,0,0],head);
  }
  const visor=add(new THREE.SphereGeometry(.265,28,16,0,Math.PI*2,.22,.78),dark,[0,.055,.13],head);visor.scale.set(1.02,.68,.52);
  add(new THREE.BoxGeometry(.16,.035,.025),cyan,[.08,.075,.275],head);
  const blade=add(new THREE.BoxGeometry(.1,1.35,.13),silver,[-.4,1.7,-.22]);blade.rotation.z=-.3;
  return root;
}

function createDrone() {
  const g=new THREE.Group(), shell=makeMaterial(0x252f40,.9,.22), glow=makeMaterial(0xff3f72,.4,.2,0xc50042);
  const core=new THREE.Mesh(new THREE.IcosahedronGeometry(.42,2),shell);g.add(core);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(.67,.055,8,36),glow);ring.rotation.x=Math.PI/2;g.add(ring);
  for(let i=0;i<4;i++){const a=i*Math.PI/2;const arm=new THREE.Mesh(new THREE.BoxGeometry(.85,.08,.12),shell);arm.position.set(Math.cos(a)*.42,0,Math.sin(a)*.42);arm.rotation.y=-a;g.add(arm);}
  const eye=new THREE.Mesh(new THREE.SphereGeometry(.12,12,10),glow);eye.position.z=.4;g.add(eye);
  return g;
}

export function AccessGameExperience() {
  const hostRef=useRef<HTMLDivElement>(null);
  const keys=useRef(new Set<string>());
  const actions=useRef({fire:false,dash:false,shield:false});
  const game=useRef<{agent?:THREE.Group;enemies:Enemy[];shots:Shot[];health:number;energy:number;score:number;wave:number;spawn:number;ended:boolean}>({enemies:[],shots:[],health:100,energy:100,score:0,wave:1,spawn:0,ended:false});
  const [started,setStarted]=useState(false);
  const [runId,setRunId]=useState(0);
  const [health,setHealth]=useState(100);
  const [energy,setEnergy]=useState(100);
  const [score,setScore]=useState(0);
  const [wave,setWave]=useState(1);
  const [mission,setMission]=useState('هسته سیگنال را بازیابی کن');
  const [gameOver,setGameOver]=useState(false);
  const [orientationHint,setOrientationHint]=useState(false);
  const [landscape,setLandscape]=useState(()=>window.matchMedia('(orientation: landscape)').matches);
  const [gameMode,setGameMode]=useState<'story'|'open'|null>(null);
  const [selectedWeapon,setSelectedWeapon]=useState<'assault'|'smg'|'marksman'>('assault');
  const [weaponMenu,setWeaponMenu]=useState(false);

  useEffect(()=>{
    const update=()=>setLandscape(window.matchMedia('(orientation: landscape)').matches);
    window.addEventListener('resize',update);
    window.addEventListener('orientationchange',update);
    const mq=window.matchMedia('(orientation: landscape)');
    mq.addEventListener?.('change',update);
    return()=>{window.removeEventListener('resize',update);window.removeEventListener('orientationchange',update);mq.removeEventListener?.('change',update);};
  },[]);

  const begin = useCallback(async (selectedMode:'story'|'open'='story') => {
    setGameMode(selectedMode);
    try { if (!document.fullscreenElement) await document.documentElement.requestFullscreen?.(); } catch {}
    try { const orientation = screen.orientation as ScreenOrientation & { lock?: (v:string)=>Promise<void> }; await orientation.lock?.('landscape'); } catch { setOrientationHint(!window.matchMedia('(orientation: landscape)').matches); }
    game.current={enemies:[],shots:[],health:100,energy:100,score:0,wave:1,spawn:0,ended:false};
    setHealth(100);setEnergy(100);setScore(0);setWave(1);setGameOver(false);setRunId(v=>v+1);setMission('هسته سیگنال را بازیابی کن');setStarted(true);
  },[]);

  useEffect(()=>{
    if(!started||!hostRef.current)return;
    const host=hostRef.current, state=game.current;
    const mobile=matchMedia('(pointer:coarse)').matches;
    let renderer:THREE.WebGLRenderer;
    try{renderer=new THREE.WebGLRenderer({antialias:!mobile,alpha:false,powerPreference:'high-performance'});}catch{return;}
    renderer.setPixelRatio(Math.min(devicePixelRatio||1,mobile?1.2:1.7));renderer.setSize(host.clientWidth,host.clientHeight);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.25;
    renderer.domElement.className='absolute inset-0 h-full w-full';renderer.domElement.style.touchAction='none';renderer.domElement.style.userSelect='none';host.appendChild(renderer.domElement);
    const scene=new THREE.Scene();scene.background=new THREE.Color(0x050914);scene.fog=new THREE.FogExp2(0x07101d,.0045);
    const camera=new THREE.PerspectiveCamera(74,host.clientWidth/host.clientHeight,.1,520);
    camera.rotation.order='YXZ';
    let yaw=0,pitch=0,lookPointer:number|null=null,lastLookX=0,lastLookY=0;
    const viewModel=new THREE.Group();
    const vmDark=new THREE.MeshStandardMaterial({color:0x171d25,metalness:.78,roughness:.3});
    const vmMetal=new THREE.MeshStandardMaterial({color:0x596574,metalness:.9,roughness:.24});
    const vmRubber=new THREE.MeshStandardMaterial({color:0x090d13,metalness:.15,roughness:.8});
    const vmFabric=new THREE.MeshStandardMaterial({color:0x202a35,metalness:.1,roughness:.9});
    const vmSkin=new THREE.MeshStandardMaterial({color:0x9b705e,roughness:.78});
    const vmGlow=new THREE.MeshBasicMaterial({color:0x58e9ef});
    const addVM=(geo:THREE.BufferGeometry,mat:THREE.Material,pos:[number,number,number],parent=viewModel)=>{const m=new THREE.Mesh(geo,mat);m.position.set(...pos);m.castShadow=true;parent.add(m);return m;};
    const arms=new THREE.Group();viewModel.add(arms);
    for(const side of [-1,1]){const fore=addVM(new THREE.CapsuleGeometry(.085,.42,6,12),vmFabric,[side*.34,-.16,-.05],arms);fore.rotation.z=side*.28;const glove=addVM(new THREE.SphereGeometry(.09,16,12),vmRubber,[side*.28,-.29,-.31],arms);glove.scale.set(1,.72,1.25);addVM(new THREE.BoxGeometry(.12,.07,.08),vmSkin,[side*.28,-.29,-.25],arms);}
    const weaponRig=new THREE.Group();viewModel.add(weaponRig);
    const buildViewWeapon=(kind:'assault'|'smg'|'marksman')=>{while(weaponRig.children.length){const child=weaponRig.children[0] as THREE.Mesh;weaponRig.remove(child);if(child.geometry)child.geometry.dispose();}const compact=kind==='smg',long=kind==='marksman';const length=compact?.42:long?.88:.66;const body=addVM(new THREE.BoxGeometry(.16,.18,length),vmDark,[.12,-.17,-.42],weaponRig);body.rotation.x=-.02;addVM(new THREE.BoxGeometry(.12,.12,.17),vmRubber,[.12,-.29,-.31],weaponRig);addVM(new THREE.CylinderGeometry(.025,.025,length*.72,12),vmMetal,[.12,-.13,-.42-length*.48],weaponRig).rotation.x=Math.PI/2;addVM(new THREE.BoxGeometry(.055,.055,.12),vmMetal,[.12,-.055,-.42],weaponRig);addVM(new THREE.BoxGeometry(.07,.12,.12),vmRubber,[.12,-.29,-.48],weaponRig);addVM(new THREE.BoxGeometry(.035,.035,.16),vmGlow,[.12,-.065,-.44],weaponRig);const mag=addVM(new THREE.BoxGeometry(.085,.18,.1),vmDark,[.12,-.34,-.34],weaponRig);mag.rotation.x=-.15;};
    buildViewWeapon(selectedWeapon);camera.add(viewModel);viewModel.position.set(0,0,0);
    scene.add(new THREE.HemisphereLight(0x9ab8d5,0x070b14,1.45));
    const key=new THREE.DirectionalLight(0xd5e7ff,3.2);key.position.set(-12,22,10);scene.add(key);
    const cyanLight=new THREE.PointLight(0x25dce8,36,55,2);cyanLight.position.set(0,9,-18);scene.add(cyanLight);
    const floor=new THREE.Mesh(new THREE.PlaneGeometry(260,420),makeMaterial(0x101722,.82,.34));floor.rotation.x=-Math.PI/2;floor.position.set(0,-.12,-55);scene.add(floor);
    const grid=new THREE.GridHelper(260,130,0x2a8798,0x183047);grid.position.y=-.1;const mats=Array.isArray(grid.material)?grid.material:[grid.material];mats.forEach(m=>{m.transparent=true;m.opacity=.24;});scene.add(grid);
    const towerMat=makeMaterial(0x111d2c,.9,.22),edge=new THREE.MeshBasicMaterial({color:0x26dce5});
    for(let i=0;i<180;i++){const side=i%2?1:-1, row=Math.floor(i/2),z=8-row*2.15-(row%7)*2.8,h=18+(i%11)*4.2,w=5+(i%5)*1.8,depth=5+(i%4)*2;const x=side*(20+(i%6)*5.5);const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,depth),towerMat);b.position.set(x,h/2,z);scene.add(b);const l=new THREE.Mesh(new THREE.BoxGeometry(.07,h*.88,.08),edge);l.position.set(x-w*.37,h*.5,z+depth*.51);scene.add(l);for(let floor=1;floor<Math.floor(h/3);floor++){const band=new THREE.Mesh(new THREE.BoxGeometry(w*.72,.045,.045),new THREE.MeshBasicMaterial({color:floor%3?0x285b70:0x9aafbd,transparent:true,opacity:.48}));band.position.set(x,h*.08+floor*2.7,z+depth*.51+.03);scene.add(band);}}
    const road=new THREE.Mesh(new THREE.PlaneGeometry(18,360),new THREE.MeshStandardMaterial({color:0x171e27,metalness:.25,roughness:.82}));road.rotation.x=-Math.PI/2;road.position.set(0,-.045,-62);scene.add(road);for(let i=0;i<32;i++){const z=12-i*4.8;const dash=new THREE.Mesh(new THREE.BoxGeometry(.12,.025,2.1),new THREE.MeshBasicMaterial({color:0x9ba8b5,transparent:true,opacity:.52}));dash.position.set(0,.015,z);scene.add(dash);for(const side of [-1,1]){const pole=new THREE.Group();pole.position.set(side*10,.0,z);const stem=new THREE.Mesh(new THREE.CylinderGeometry(.07,.1,5,8),new THREE.MeshStandardMaterial({color:0x3c4b5c,metalness:.8,roughness:.3}));stem.position.y=2.5;pole.add(stem);const lamp=new THREE.PointLight(0x56cfe1,5,15,2);lamp.position.y=5;pole.add(lamp);scene.add(pole);}}
    const gate=new THREE.Group();gate.position.set(0,0,-145);const gm=makeMaterial(0x26374a,.95,.18);for(const [x,y,z,sx,sy,sz] of [[-13,8,0,1,16,1],[13,8,0,1,16,1],[0,16,0,27,1,1]] as number[][]){const m=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),gm);m.position.set(x,y,z);gate.add(m);}scene.add(gate);
    const agent=createAgent();agent.position.set(0,0,4);state.agent=agent; // Character stays off-camera in first-person; hands and weapon are rendered as a camera-mounted view model.
    const enemyGroup=new THREE.Group();scene.add(enemyGroup);
    const shotsGroup=new THREE.Group();scene.add(shotsGroup);
    const clock=new THREE.Clock();let raf=0,disposed=false,lastUi=0;
    const spawnEnemy=()=>{const e=createDrone();const forward=agent.position.z-THREE.MathUtils.randFloat(24,42);e.position.set((Math.random()-.5)*(gameMode==='open'?42:22),1.5,forward);enemyGroup.add(e);state.enemies.push({group:e,hp:3,cooldown:1.4});};
    const fire=()=>{if(state.energy<4||state.ended)return;state.energy-=4;const m=new THREE.Mesh(new THREE.SphereGeometry(.045,8,6),new THREE.MeshBasicMaterial({color:0xffd18a}));const dir=new THREE.Vector3();camera.getWorldDirection(dir);m.position.copy(camera.position).addScaledVector(dir,.85);shotsGroup.add(m);state.shots.push({mesh:m,velocity:dir.multiplyScalar(selectedWeapon==='marksman'?82:selectedWeapon==='smg'?58:68),life:2.1});viewModel.position.z=.055;};
    const onDown=(e:KeyboardEvent)=>{const k=e.key.toLowerCase();if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright',' ','j','k','shift'].includes(k)){e.preventDefault();keys.current.add(k);}if(k==='r'){state.energy=100;}if(k==='1')setSelectedWeapon('assault');if(k==='2')setSelectedWeapon('smg');if(k==='3')setSelectedWeapon('marksman');};
    const lookDown=(e:PointerEvent)=>{if(e.pointerType==='mouse'&&e.button!==0)return;if(e.clientX<host.clientWidth*.38)return;lookPointer=e.pointerId;lastLookX=e.clientX;lastLookY=e.clientY;renderer.domElement.setPointerCapture?.(e.pointerId);};
    const lookMove=(e:PointerEvent)=>{if(lookPointer!==e.pointerId)return;const dx=e.clientX-lastLookX,dy=e.clientY-lastLookY;lastLookX=e.clientX;lastLookY=e.clientY;yaw-=dx*.0042;pitch=THREE.MathUtils.clamp(pitch-dy*.0032,-.72,.62);};
    const lookUp=(e:PointerEvent)=>{if(lookPointer===e.pointerId)lookPointer=null;};
    renderer.domElement.addEventListener('pointerdown',lookDown);renderer.domElement.addEventListener('pointermove',lookMove);renderer.domElement.addEventListener('pointerup',lookUp);renderer.domElement.addEventListener('pointercancel',lookUp);
    const onUp=(e:KeyboardEvent)=>keys.current.delete(e.key.toLowerCase());const clear=()=>keys.current.clear();
    window.addEventListener('keydown',onDown,{passive:false});window.addEventListener('keyup',onUp);window.addEventListener('blur',clear);
    const resize=()=>{if(disposed)return;const w=Math.max(host.clientWidth,1),h=Math.max(host.clientHeight,1);camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h);};const ro=new ResizeObserver(resize);ro.observe(host);
    const animate=()=>{if(disposed)return;raf=requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.035),t=clock.elapsedTime;
      if(state.ended){renderer.render(scene,camera);return;}
      const moving=new THREE.Vector3();if(keys.current.has('w')||keys.current.has('arrowup'))moving.z-=1;if(keys.current.has('s')||keys.current.has('arrowdown'))moving.z+=1;if(keys.current.has('a')||keys.current.has('arrowleft'))moving.x-=1;if(keys.current.has('d')||keys.current.has('arrowright'))moving.x+=1;
      const dash=actions.current.dash||keys.current.has('shift');const speed=dash?13.5:6.2;if(moving.lengthSq()){moving.normalize();const forward=new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw));const right=new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw));moving.copy(forward.multiplyScalar(-moving.z).add(right.multiplyScalar(moving.x))).multiplyScalar(speed*dt);}
      const roam=gameMode==='open';agent.position.x=THREE.MathUtils.clamp(agent.position.x+moving.x,roam?-72:-12,roam?72:12);agent.position.z=THREE.MathUtils.clamp(agent.position.z+moving.z,roam?-168:-138,roam?28:14);
      if(moving.lengthSq())agent.rotation.y=THREE.MathUtils.lerp(agent.rotation.y,Math.atan2(moving.x,-moving.z),.14);
      const walking=moving.lengthSq()>0;agent.position.y=Math.sin(t*(dash?15:10))*(walking?.012:0);
      if(actions.current.fire||keys.current.has('j')){if(t-state.spawn>.18){fire();state.spawn=t;}}
      if(actions.current.dash||keys.current.has('shift'))state.energy=Math.max(0,state.energy-18*dt);else state.energy=Math.min(100,state.energy+7*dt);
      if(actions.current.shield||keys.current.has('k'))state.energy=Math.max(0,state.energy-12*dt);
      if(state.enemies.length<Math.min(3+state.wave,gameMode==='open'?12:8)&&Math.random()<dt*(gameMode==='open'?.18:.55))spawnEnemy();
      for(let i=state.enemies.length-1;i>=0;i--){const enemy=state.enemies[i],g=enemy.group;g.position.y=1.4+Math.sin(t*2+i)*.18;g.position.z+=dt*(2.3+state.wave*.25);g.position.x+=Math.sin(t*1.7+i)*dt*1.1;g.lookAt(agent.position.x,1.4,agent.position.z);enemy.cooldown-=dt;
        if(g.position.distanceTo(agent.position)<2.1&&enemy.cooldown<=0){if(!(actions.current.shield||keys.current.has('k'))){state.health=Math.max(0,state.health-9);}enemy.cooldown=1.1;}
        if(g.position.z>agent.position.z+2){enemyGroup.remove(g);state.enemies.splice(i,1);if(gameMode!=='open')state.health=Math.max(0,state.health-5);}
      }
      for(let i=state.shots.length-1;i>=0;i--){const s=state.shots[i];s.mesh.position.addScaledVector(s.velocity,dt);s.life-=dt;let hit=false;for(let j=state.enemies.length-1;j>=0;j--){const en=state.enemies[j];if(s.mesh.position.distanceTo(en.group.position)<1.15){en.hp--;hit=true;if(en.hp<=0){enemyGroup.remove(en.group);state.enemies.splice(j,1);state.score+=100;}break;}}if(hit||s.life<=0){shotsGroup.remove(s.mesh);s.mesh.geometry.dispose();(s.mesh.material as THREE.Material).dispose();state.shots.splice(i,1);}}
      if(gameMode!=='open'&&state.score>=state.wave*600){state.wave++;setWave(state.wave);setMission(state.wave===2?'به دروازه مرکزی برس':state.wave===3?'هسته نگهبان را از کار بینداز':'مسیر خروج را باز کن');}
      if(state.health<=0){state.ended=true;setGameOver(true);}
      camera.position.set(agent.position.x,agent.position.y+1.66,agent.position.z);camera.rotation.set(pitch,yaw,0,'YXZ');const stride=walking?Math.sin(t*(dash?15:10))*.012:0;viewModel.position.y=THREE.MathUtils.lerp(viewModel.position.y,-.015+Math.abs(stride),.18);viewModel.position.x=THREE.MathUtils.lerp(viewModel.position.x,walking?Math.sin(t*(dash?15:10))*.012:0,.14);viewModel.position.z=THREE.MathUtils.lerp(viewModel.position.z,0,.24);viewModel.rotation.z=THREE.MathUtils.lerp(viewModel.rotation.z,walking?Math.sin(t*(dash?15:10))*.012:0,.14);renderer.render(scene,camera);
      if(t-lastUi>.15){lastUi=t;setHealth(Math.round(state.health));setEnergy(Math.round(state.energy));setScore(state.score);}
    };animate();
    return()=>{disposed=true;cancelAnimationFrame(raf);ro.disconnect();window.removeEventListener('keydown',onDown);window.removeEventListener('keyup',onUp);window.removeEventListener('blur',clear);renderer.domElement.removeEventListener('pointerdown',lookDown);renderer.domElement.removeEventListener('pointermove',lookMove);renderer.domElement.removeEventListener('pointerup',lookUp);renderer.domElement.removeEventListener('pointercancel',lookUp);camera.remove(viewModel);renderer.dispose();scene.traverse(o=>{if(o instanceof THREE.Mesh){o.geometry.dispose();const ms=Array.isArray(o.material)?o.material:[o.material];ms.forEach(m=>m.dispose());}});renderer.domElement.remove();};
  },[started,runId,gameMode,selectedWeapon]);

  const press=(name:'fire'|'dash'|'shield',value:boolean)=>{actions.current[name]=value;};
  if(!landscape) return <div className="fixed inset-0 z-[9999] grid place-items-center overflow-hidden bg-[#04070d] px-6 text-center text-white"><div className="absolute inset-0 opacity-30" style={{backgroundImage:'linear-gradient(rgba(38,220,226,.13) 1px,transparent 1px),linear-gradient(90deg,rgba(38,220,226,.13) 1px,transparent 1px)',backgroundSize:'38px 38px'}}/><div className="relative z-10 max-w-md"><div className="mx-auto mb-7 grid h-24 w-24 place-items-center rounded-[2rem] border border-cyan-300/40 bg-cyan-300/10 text-5xl text-cyan-200 shadow-[0_0_70px_rgba(34,211,238,.18)]">↻</div><p className="font-mono text-xs tracking-[.38em] text-cyan-300">ACCESS / ZERO SIGNAL</p><h1 className="mt-4 text-3xl font-black">صفحه را بچرخان</h1><p className="mt-3 text-sm leading-7 text-slate-400">برای ورود به جهان بازی، گوشی را افقی کن. تا چرخاندن صفحه، محیط بازی بارگذاری نمی‌شود.</p><div className="mt-7 inline-flex items-center gap-3 rounded-full border border-white/15 bg-white/[.06] px-5 py-3 text-xs text-slate-300">گوشی را به حالت افقی ↔</div></div></div>;

  return <div className="access-game-root fixed inset-0 z-[100] overflow-hidden bg-[#050914] text-white select-none" style={{touchAction:'none',userSelect:'none',WebkitUserSelect:'none'}}>
    <style>{`
      .access-game-root *{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
      .access-game-root button{touch-action:none}
      .access-game-viewport{position:absolute;inset:0}
      @media (orientation:portrait){.access-game-viewport{width:100dvh;height:100vw;left:50%;top:50%;right:auto;bottom:auto;inset:auto;transform:translate(-50%,-50%) rotate(90deg)}}
      .access-hud{background:linear-gradient(135deg,rgba(7,14,25,.92),rgba(7,14,25,.55));border:1px solid rgba(123,218,237,.22);box-shadow:0 12px 45px #0007;backdrop-filter:blur(14px)}
    `}</style>
    <div className="access-game-viewport">
      <div ref={hostRef} className="absolute inset-0"/>
      {!started&&<div className="absolute inset-0 z-30 grid place-items-center overflow-y-auto bg-[radial-gradient(ellipse_at_50%_45%,rgba(16,87,117,.32),transparent_55%),linear-gradient(110deg,#050914,#101d30_55%,#050914)] p-5 text-center">
        <button onClick={()=>{window.location.assign('/');}} className="absolute right-5 top-5 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs text-white/90 shadow-[0_8px_30px_rgba(0,0,0,.35)] backdrop-blur-2xl">خروج ✕</button>
        <div className="w-full max-w-4xl"><p className="font-mono text-xs tracking-[.45em] text-cyan-300">ACCESS ORIGINAL GAME / CHAPTER 01</p><h1 className="mt-3 text-4xl font-black tracking-[.08em] sm:text-6xl">ZERO SIGNAL</h1><p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-slate-300">شبکه خاموش شده. شهر در قرنطینه است. آخرین اپراتور باید هسته مرکزی را دوباره روشن کند.</p>
          <div className="mx-auto mt-5 max-w-3xl rounded-2xl border border-white/10 bg-slate-950/65 p-4 text-right backdrop-blur-xl"><div className="mb-3 flex items-center justify-between"><span className="text-xs font-bold text-white">انتخاب سلاح</span><span className="font-mono text-[9px] tracking-widest text-cyan-300">LOADOUT / PRIMARY</span></div><div className="grid grid-cols-3 gap-2">{([{id:'assault',name:'AR-01',desc:'رایفل متعادل'},{id:'smg',name:'VX-9',desc:'سبک و سریع'},{id:'marksman',name:'DMR-7',desc:'دقیق و دوربرد'}] as const).map(w=><button key={w.id} onClick={()=>setSelectedWeapon(w.id)} className={'rounded-xl border p-3 text-center transition '+(selectedWeapon===w.id?'border-cyan-300 bg-cyan-300/15 text-cyan-100':'border-white/10 bg-white/[.03] text-slate-400')}><span className="block text-xs font-black">{w.name}</span><span className="mt-1 block text-[9px]">{w.desc}</span></button>)}</div></div>
          <div className="mx-auto mt-4 grid max-w-3xl gap-4 text-right md:grid-cols-2">
            <button onClick={()=>begin('story')} className="access-hud rounded-2xl border-cyan-300/40 p-5 text-right transition hover:-translate-y-1 hover:border-cyan-200"><span className="font-mono text-[10px] tracking-[.25em] text-cyan-300">01 / CAMPAIGN</span><h2 className="mt-2 text-2xl font-black">حالت داستانی</h2><p className="mt-2 text-xs leading-6 text-slate-300">سه فصل مأموریت؛ ورود به منطقه صفر، نفوذ به برج مرکزی و رویارویی با هسته نگهبان.</p><span className="mt-4 inline-flex rounded-lg bg-cyan-300 px-5 py-2.5 text-xs font-black text-slate-950">شروع داستان ←</span></button>
            <button onClick={()=>begin('open')} className="access-hud rounded-2xl border-lime-300/30 p-5 text-right transition hover:-translate-y-1 hover:border-lime-200"><span className="font-mono text-[10px] tracking-[.25em] text-lime-300">02 / OPEN WORLD</span><h2 className="mt-2 text-2xl font-black">جهان باز</h2><p className="mt-2 text-xs leading-6 text-slate-300">بدون مسیر اجباری؛ در منطقه شهری آزادانه حرکت کن، نقاط مخفی را کشف کن و با موج‌های دشمن روبه‌رو شو.</p><span className="mt-4 inline-flex rounded-lg bg-lime-300 px-5 py-2.5 text-xs font-black text-slate-950">ورود به جهان باز ←</span></button>
          </div><p className="mt-4 text-[10px] tracking-widest text-slate-500">LANDSCAPE EXPERIENCE · TOUCH / KEYBOARD · FULLSCREEN</p>
        </div>
      </div>}
      {started&&<><div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-start justify-between gap-3 p-3 sm:p-5"><div className="access-hud min-w-[160px] rounded-xl p-3"><div className="flex items-center gap-2 text-[10px] font-bold tracking-widest text-cyan-300"><Heart className="h-3.5 w-3.5"/>VITAL</div><div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10"><div className="h-full bg-rose-400" style={{width:health+'%'}}/></div><div className="mt-2 flex items-center justify-between text-[10px] text-slate-300"><span>{health}%</span><span>SHIELD {energy}%</span></div><div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/10"><div className="h-full bg-cyan-300" style={{width:energy+'%'}}/></div></div><div className="access-hud rounded-xl px-5 py-3 text-center"><p className="font-mono text-[9px] tracking-[.3em] text-cyan-300">{gameMode==='open'?'OPEN WORLD / ZERO SIGNAL':'MISSION / ZERO SIGNAL'}</p><p className="mt-1 text-sm font-bold">{mission}</p><p className="mt-1 font-mono text-[10px] text-slate-400">{gameMode==='open'?'FREE ROAM':'WAVE '+wave} · SCORE {score.toString().padStart(6,'0')}</p><p className="mt-1 font-mono text-[9px] text-cyan-200">{selectedWeapon==='assault'?'AR-01':selectedWeapon==='smg'?'VX-9':'DMR-7'} · FIRST PERSON</p></div><button onClick={async()=>{setStarted(false);setGameMode(null);try{if(document.fullscreenElement)await document.exitFullscreen();}catch{}}} className="pointer-events-auto access-hud rounded-full border border-white/25 bg-white/10 px-4 py-3 text-xs shadow-[0_8px_30px_rgba(0,0,0,.35)] backdrop-blur-2xl">خروج <ArrowLeft className="inline h-4 w-4"/></button></div>
      <div className="absolute bottom-4 left-4 z-20 flex gap-2 sm:bottom-7 sm:left-7"><div className="grid grid-cols-3 gap-1"><span/><button onPointerDown={()=>keys.current.add('w')} onPointerUp={()=>keys.current.delete('w')} onPointerLeave={()=>keys.current.delete('w')} className="access-hud h-11 w-11 rounded-lg">▲</button><span/><button onPointerDown={()=>keys.current.add('a')} onPointerUp={()=>keys.current.delete('a')} onPointerLeave={()=>keys.current.delete('a')} className="access-hud h-11 w-11 rounded-lg">◀</button><button onPointerDown={()=>keys.current.add('s')} onPointerUp={()=>keys.current.delete('s')} onPointerLeave={()=>keys.current.delete('s')} className="access-hud h-11 w-11 rounded-lg">▼</button><button onPointerDown={()=>keys.current.add('d')} onPointerUp={()=>keys.current.delete('d')} onPointerLeave={()=>keys.current.delete('d')} className="access-hud h-11 w-11 rounded-lg">▶</button></div></div>
      <div className="absolute bottom-5 right-5 z-20 flex items-end gap-2 sm:bottom-8 sm:right-8"><button onClick={()=>setWeaponMenu(v=>!v)} className="access-hud rounded-full px-3 py-3 text-[10px] font-bold text-cyan-100">{selectedWeapon==='assault'?'AR-01':selectedWeapon==='smg'?'VX-9':'DMR-7'} ↻</button>{weaponMenu&&<div className="access-hud absolute bottom-24 right-24 z-30 grid min-w-36 gap-1 rounded-xl p-2">{([{id:'assault',name:'AR-01'},{id:'smg',name:'VX-9'},{id:'marksman',name:'DMR-7'}] as const).map(w=><button key={w.id} onClick={()=>{setSelectedWeapon(w.id);setWeaponMenu(false);}} className={'rounded-lg px-3 py-2 text-left text-xs '+(selectedWeapon===w.id?'bg-cyan-300/20 text-cyan-100':'text-slate-300')}>{w.name}</button>)}</div>}<button onPointerDown={()=>press('dash',true)} onPointerUp={()=>press('dash',false)} onPointerLeave={()=>press('dash',false)} className="access-hud rounded-full px-4 py-4 text-[10px] font-bold text-cyan-200">DASH</button><button onPointerDown={()=>press('shield',true)} onPointerUp={()=>press('shield',false)} onPointerLeave={()=>press('shield',false)} className="access-hud rounded-full p-4 text-cyan-200"><Shield/></button><button onPointerDown={()=>press('fire',true)} onPointerUp={()=>press('fire',false)} onPointerLeave={()=>press('fire',false)} className="flex h-20 w-20 items-center justify-center rounded-full border border-cyan-200/60 bg-cyan-300/20 text-cyan-100 shadow-[0_0_35px_#32e9ee55]"><Crosshair className="h-8 w-8"/></button></div>
      {gameOver&&<div className="absolute inset-0 z-40 grid place-items-center bg-black/75 p-5 text-center backdrop-blur-md"><div className="access-hud rounded-2xl p-8"><h2 className="text-3xl font-black">SIGNAL LOST</h2><p className="mt-3 text-sm text-slate-300">اپراتور از شبکه خارج شد؛ مأموریت را دوباره آغاز کن.</p><button onClick={()=>begin(gameMode??'story')} className="mt-6 rounded-xl bg-cyan-300 px-6 py-3 font-bold text-slate-950"><RotateCcw className="mr-2 inline h-4 w-4"/>تلاش دوباره</button></div></div>}</>}
      {orientationHint&&<div className="pointer-events-none absolute inset-0 z-50 grid place-items-center bg-slate-950/95 text-center"><div><Maximize2 className="mx-auto h-12 w-12 rotate-90 text-cyan-300"/><p className="mt-4 text-lg font-bold">گوشی را افقی نگه دار</p><p className="mt-2 text-xs text-slate-400">برای تجربه کامل بازی، چرخش خودکار صفحه را فعال کن.</p><button onClick={()=>setOrientationHint(false)} className="pointer-events-auto mt-5 rounded-lg bg-cyan-300 px-5 py-3 text-sm font-bold text-slate-950">ادامه</button></div></div>}
    </div>
  </div>;
}
