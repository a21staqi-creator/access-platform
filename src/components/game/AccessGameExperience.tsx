import { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { ArrowLeft, Crosshair, Heart, Shield, RotateCcw, Maximize2 } from 'lucide-react';
import { ZeroSignalLobby } from './ui/ZeroSignalLobby';
import { chooseInitialQuality, QUALITY_PROFILES, applyQuality } from './core/qualityProfiles';
import { CharacterAnimator } from './character/CharacterAnimator';
import { BaghestanWorld } from './world/BaghestanWorld';
import { VirtualJoystick } from './controls/VirtualJoystick';
import { ExplorationMinimap } from './ui/ExplorationMinimap';
import { SignalDiscoverySystem } from './world/SignalDiscoverySystem';
import { getInstalledAssets } from './core/assetManifest';
import { OPERATOR_PROFILES, type OperatorId } from './character/CharacterCatalog';
import { getZeroSignalWeapon, ZERO_SIGNAL_WEAPONS, type ZeroSignalWeaponId } from './ui/WeaponCatalog';

type Enemy = { group: THREE.Group; hp: number; cooldown: number };
type Shot = { mesh: THREE.Mesh; velocity: THREE.Vector3; life: number };

function makeMaterial(color:number, metalness=0.65, roughness=0.3, emissive=0) {
  return new THREE.MeshStandardMaterial({ color, metalness, roughness, emissive, emissiveIntensity: emissive ? 1.8 : 0 });
}

function createAgent(operatorId:OperatorId='ranger') {
 const palette=OPERATOR_PROFILES[operatorId].colors;
 const root=new THREE.Group(),hoodie=makeMaterial(palette.body,.06,.94),trim=makeMaterial(palette.trim,.12,.8),pants=makeMaterial(palette.pants,.04,.96),boots=makeMaterial(palette.boots,.2,.8),skin=makeMaterial(0xb98570,.02,.78),hair=makeMaterial(0x211a18,.02,.9),beard=makeMaterial(0x30231f,.02,.98),metal=makeMaterial(0x9caab2,.8,.24);
 const add=(g:THREE.BufferGeometry,m:THREE.Material,p:[number,number,number],parent:THREE.Group)=>{const o=new THREE.Mesh(g,m);o.position.set(...p);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;};
 const torso=new THREE.Group();torso.position.y=1.35;root.add(torso);const body=add(new THREE.CapsuleGeometry(.32,.58,8,18),hoodie,[0,0,0],torso);body.scale.set(1,.98,.8);add(new THREE.SphereGeometry(.27,18,14),trim,[0,.36,-.05],torso).scale.set(1,.9,.72);
 const head=new THREE.Group();head.position.set(0,1.98,-.015);root.add(head);add(new THREE.SphereGeometry(.235,28,22),skin,[0,0,0],head).scale.set(.88,1.12,.88);add(new THREE.SphereGeometry(.245,28,18,0,Math.PI*2,0,Math.PI*.58),hair,[0,.11,.015],head).scale.set(1.02,1.05,1);add(new THREE.SphereGeometry(.19,20,12,0,Math.PI,0,Math.PI*.55),hair,[0,.14,-.16],head).scale.set(1,.55,.65);add(new THREE.SphereGeometry(.19,20,14),beard,[0,-.12,-.045],head).scale.set(.9,.58,.82);
 for(const side of [-1,1]){add(new THREE.SphereGeometry(.055,12,10),skin,[side*.22,0,0],head);add(new THREE.SphereGeometry(.018,10,8),boots,[side*.082,.025,-.207],head);const rim=add(new THREE.TorusGeometry(.074,.008,6,24),metal,[side*.083,.035,-.207],head);rim.scale.set(1,.82,1);add(new THREE.BoxGeometry(.045,.009,.012),hair,[side*.082,.115,-.19],head);}
 add(new THREE.BoxGeometry(.035,.012,.014),metal,[0,.035,-.213],head);
 const leftArm=new THREE.Group(),rightArm=new THREE.Group();leftArm.position.set(-.37,1.62,0);rightArm.position.set(.37,1.62,0);rightArm.name='operator-right-arm';root.add(leftArm,rightArm);
 for(const [side,arm] of [[-1,leftArm],[1,rightArm]] as [number,THREE.Group][]){add(new THREE.CapsuleGeometry(.115,.36,7,12),hoodie,[0,-.23,0],arm).rotation.z=side*.08;add(new THREE.CylinderGeometry(.105,.11,.11,14),trim,[0,-.48,0],arm);add(new THREE.SphereGeometry(.085,14,12),skin,[0,-.57,-.015],arm);}
 const leftLeg=new THREE.Group(),rightLeg=new THREE.Group();leftLeg.position.set(-.18,.92,0);rightLeg.position.set(.18,.92,0);root.add(leftLeg,rightLeg);
 for(const leg of [leftLeg,rightLeg]){add(new THREE.CapsuleGeometry(.145,.43,7,14),pants,[0,-.25,0],leg);add(new THREE.BoxGeometry(.26,.16,.29),pants,[0,-.49,-.015],leg);add(new THREE.BoxGeometry(.29,.16,.43),boots,[0,-.57,-.075],leg);}
 add(new THREE.BoxGeometry(.42,.55,.2),trim,[0,1.42,.24],root);
 const chestRig=new THREE.Group();chestRig.position.set(0,1.38,-.235);root.add(chestRig);
 add(new THREE.BoxGeometry(.48,.44,.075),trim,[0,0,0],chestRig);
 for(const side of [-1,1]){
   const strap=add(new THREE.BoxGeometry(.075,.62,.055),boots,[side*.22,.08,-.035],chestRig);strap.rotation.z=side*-.22;
   const pouch=add(new THREE.BoxGeometry(.16,.19,.12),hoodie,[side*.16,-.19,-.085],chestRig);pouch.rotation.z=side*.04;
   add(new THREE.BoxGeometry(.11,.055,.025),metal,[side*.16,-.17,-.15],chestRig);
   const shoulder=add(new THREE.SphereGeometry(.16,14,10),trim,[side*.38,1.61,-.015],root);shoulder.scale.set(1,.72,1.1);
   const knee=add(new THREE.BoxGeometry(.27,.2,.1),trim,[side*.18,.42,-.17],root);knee.rotation.z=side*.04;
   add(new THREE.BoxGeometry(.31,.045,.045),metal,[side*.18,.42,-.23],root);
 }
 const backpack=new THREE.Group();backpack.position.set(0,1.42,.31);root.add(backpack);
 add(new THREE.BoxGeometry(.52,.72,.28),hoodie,[0,0,0],backpack);
 add(new THREE.BoxGeometry(.42,.25,.08),trim,[0,.2,.17],backpack);
 add(new THREE.BoxGeometry(.36,.14,.08),boots,[0,-.24,.17],backpack);
 for(const side of [-1,1]){
   const sidePocket=add(new THREE.BoxGeometry(.12,.28,.2),trim,[side*.29,-.06,.02],backpack);sidePocket.rotation.z=side*.08;
   add(new THREE.BoxGeometry(.08,.58,.055),boots,[side*.22,.02,.17],backpack);
 }
 const collar=add(new THREE.TorusGeometry(.22,.055,8,24),trim,[0,1.77,0],root);collar.rotation.x=Math.PI/2;
 const belt=add(new THREE.CylinderGeometry(.31,.31,.09,20),boots,[0,.99,0],root);belt.scale.set(1,.55,.82);
 const radio=add(new THREE.BoxGeometry(.12,.22,.07),trim,[.27,1.63,.24],root);radio.rotation.z=.12;
 const antenna=add(new THREE.CylinderGeometry(.012,.012,.34,7),metal,[.3,1.9,.25],root);antenna.rotation.z=-.1;
 const wristModule=add(new THREE.BoxGeometry(.14,.11,.11),metal,[.39,1.18,-.02],root);wristModule.rotation.z=.2;
 add(new THREE.BoxGeometry(.085,.045,.012),makeMaterial(palette.accent,.4,.25,palette.accent),[.39,1.19,-.08],root);
 const weaponMount=new THREE.Group();weaponMount.name='weapon-mount';weaponMount.position.set(0,-.55,-.15);weaponMount.rotation.x=-.08;rightArm.add(weaponMount);
 root.userData.motion={leftArm,rightArm,leftLeg,rightLeg,torso};return root;
}
function createDrone() {
  const g=new THREE.Group(), shell=makeMaterial(0x252f40,.9,.22), glow=makeMaterial(0xff3f72,.4,.2,0xc50042);
  const core=new THREE.Mesh(new THREE.IcosahedronGeometry(.42,2),shell);g.add(core);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(.67,.055,8,36),glow);ring.rotation.x=Math.PI/2;g.add(ring);
  for(let i=0;i<4;i++){const a=i*Math.PI/2;const arm=new THREE.Mesh(new THREE.BoxGeometry(.85,.08,.12),shell);arm.position.set(Math.cos(a)*.42,0,Math.sin(a)*.42);arm.rotation.y=-a;g.add(arm);}
  const eye=new THREE.Mesh(new THREE.SphereGeometry(.12,12,10),glow);eye.position.z=.4;g.add(eye);
  return g;
}

function buildOperatorWeapon(agent:THREE.Group|undefined,weaponId:ZeroSignalWeaponId) {
 if(!agent)return;
 const mount=agent.getObjectByName('weapon-mount') as THREE.Group|undefined;
 if(!mount)return;
 while(mount.children.length){const child=mount.children[0];mount.remove(child);child.traverse?.((node)=>{if(node instanceof THREE.Mesh){node.geometry.dispose();const materials=Array.isArray(node.material)?node.material:[node.material];materials.forEach((material)=>material.dispose());}});}
 const weapon=getZeroSignalWeapon(weaponId),accent=new THREE.Color(weapon.accent);
 const shell=new THREE.MeshStandardMaterial({color:0x202a35,metalness:.82,roughness:.28});
 const edge=new THREE.MeshStandardMaterial({color:0x647384,metalness:.94,roughness:.2});
 const rubber=new THREE.MeshStandardMaterial({color:0x090d13,metalness:.12,roughness:.82});
 const glow=new THREE.MeshStandardMaterial({color:accent,emissive:accent,emissiveIntensity:2.2,metalness:.25,roughness:.24});
 const add=(geometry:THREE.BufferGeometry,material:THREE.Material,position:[number,number,number],scale?:[number,number,number])=>{const mesh=new THREE.Mesh(geometry,material);mesh.position.set(...position);if(scale)mesh.scale.set(...scale);mesh.castShadow=true;mount.add(mesh);return mesh;};
 const width=weaponId==='aegis'?.23:weaponId==='vanta'?.14:.17;
 const length=weaponId==='vanta'?.68:weaponId==='aegis'?.46:.4;
 add(new THREE.BoxGeometry(width,.13,length),shell,[0,.02,-length*.42]);
 add(new THREE.BoxGeometry(width*1.12,.035,length*.7),edge,[0,.105,-length*.42]);
 add(new THREE.BoxGeometry(width*.56,.16,.13),rubber,[0,-.105,-.11]).rotation.x=.18;
 add(new THREE.BoxGeometry(.045,.055,length*.46),glow,[0,.095,-length*.46]);
 const emitter=add(new THREE.CylinderGeometry(weaponId==='aegis'?.105:.075,weaponId==='aegis'?.09:.065,.045,20),glow,[0,.015,-length*.88]);emitter.rotation.x=Math.PI/2;
 const ring=add(new THREE.TorusGeometry(weaponId==='aegis'?.12:.087,.012,6,20),edge,[0,.015,-length*.9]);ring.rotation.x=Math.PI/2;
 add(new THREE.BoxGeometry(width*.72,.055,.11),glow,[0,.11,-.12]);
 if(weaponId!=='nova'){const fin=add(new THREE.BoxGeometry(.035,.1,length*.42),edge,[weaponId==='vanta'?-.105:.15,.015,-length*.48]);fin.rotation.z=weaponId==='vanta'?.08:-.08;}
 mount.rotation.x=-.08;mount.rotation.y=weaponId==='vanta'?.025:0;
}

export function AccessGameExperience() {
  const hostRef=useRef<HTMLDivElement>(null);
  const keys=useRef(new Set<string>());
  const moveInput=useRef({x:0,y:0});
  const actions=useRef({fire:false,dash:false,shield:false,interact:false});
  const game=useRef<{agent?:THREE.Group;enemies:Enemy[];shots:Shot[];health:number;energy:number;score:number;wave:number;spawn:number;ended:boolean}>({enemies:[],shots:[],health:100,energy:100,score:0,wave:1,spawn:0,ended:false});
  const [started,setStarted]=useState(false);
  const [runId,setRunId]=useState(0);
  const [health,setHealth]=useState(100);
  const [energy,setEnergy]=useState(100);
  const [score,setScore]=useState(0);
  const [fps,setFps]=useState(0);
  const [playerPosition,setPlayerPosition]=useState({x:0,z:0});
  const [nearbySignal,setNearbySignal]=useState<{id:string;title:string;hint:string}|null>(null);
  const [discoveredCount,setDiscoveredCount]=useState(0);
  const [discoveryToast,setDiscoveryToast]=useState('');
  const nearbySignalId=useRef<string|null>(null);
  const [wave,setWave]=useState(1);
  const [mission,setMission]=useState('هسته سیگنال را بازیابی کن');
  const [gameOver,setGameOver]=useState(false);
  const [settingsOpen,setSettingsOpen]=useState(false);
  const [paused,setPaused]=useState(false);
  const pausedRef=useRef(false);
  const [lookSensitivity,setLookSensitivity]=useState(1);
  const lookSensitivityRef=useRef(1);
  const [qualityTier,setQualityTier]=useState(()=>chooseInitialQuality((navigator as Navigator & {deviceMemory?:number}).deviceMemory??4,navigator.hardwareConcurrency??4,matchMedia('(pointer:coarse)').matches));
  const [orientationHint,setOrientationHint]=useState(false);
  const [landscape,setLandscape]=useState(()=>window.matchMedia('(orientation: landscape)').matches);
  const [gameMode,setGameMode]=useState<'story'|'open'|null>(null);
  const [selectedGadget,setSelectedGadget]=useState<'scanner'|'beacon'|'shield'>('scanner');
  const [selectedOperator,setSelectedOperator]=useState<OperatorId>('ranger');
  const [weaponMenu,setWeaponMenu]=useState(false);
  const [selectedWeapon,setSelectedWeapon]=useState<ZeroSignalWeaponId>('nova');
  const selectedWeaponRef=useRef<ZeroSignalWeaponId>('nova');
  const weaponBuilderRef=useRef<((agent:THREE.Group|undefined,id:ZeroSignalWeaponId)=>void)|null>(null);
  useEffect(()=>{selectedWeaponRef.current=selectedWeapon;weaponBuilderRef.current?.(game.current.agent,selectedWeapon);},[selectedWeapon]);
  const gadgetBuilderRef=useRef<((kind:'scanner'|'beacon'|'shield')=>void)|null>(null);

  useEffect(()=>{
    gadgetBuilderRef.current?.(selectedGadget);
  },[selectedGadget]);

  useEffect(()=>{pausedRef.current=paused||settingsOpen;},[paused,settingsOpen]);
  useEffect(()=>{lookSensitivityRef.current=lookSensitivity;},[lookSensitivity]);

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
    setHealth(100);setEnergy(100);setScore(0);setWave(1);setDiscoveredCount(0);setNearbySignal(null);nearbySignalId.current=null;setDiscoveryToast('');setPaused(false);setSettingsOpen(false);setGameOver(false);setRunId(v=>v+1);setMission('هسته سیگنال را بازیابی کن');setStarted(true);
  },[]);

  useEffect(()=>{
    if(!started||!hostRef.current)return;
    const host=hostRef.current, state=game.current;
    const mobile=matchMedia('(pointer:coarse)').matches;
    const quality=QUALITY_PROFILES[qualityTier];
    let renderer:THREE.WebGLRenderer;
    try{renderer=new THREE.WebGLRenderer({antialias:quality.antialias&&!mobile,alpha:false,depth:true,stencil:false,powerPreference:'high-performance',preserveDrawingBuffer:false});}catch{return;}
    applyQuality(renderer,quality);renderer.setSize(host.clientWidth,host.clientHeight);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
    renderer.domElement.className='absolute inset-0 h-full w-full';renderer.domElement.style.touchAction='none';renderer.domElement.style.userSelect='none';host.appendChild(renderer.domElement);
    const scene=new THREE.Scene();scene.background=new THREE.Color(0x050914);scene.fog=new THREE.FogExp2(0x07101d,qualityTier==='low'?.006:qualityTier==='balanced'?.0045:.0032);
    const camera=new THREE.PerspectiveCamera(66,host.clientWidth/host.clientHeight,.1,quality.viewDistance);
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
    const buildViewGadget=(kind:'scanner'|'beacon'|'shield')=>{
      while(weaponRig.children.length){
        const child=weaponRig.children[0] as THREE.Mesh;
        weaponRig.remove(child);
        child.geometry.dispose();
        const materials=Array.isArray(child.material)?child.material:[child.material];
        materials.forEach((material)=>{if(material!==vmRubber)material.dispose();});
      }
      const color=kind==='scanner'?0x58e9ef:kind==='beacon'?0xc6f432:0x9b8cff;
      const shell=new THREE.MeshStandardMaterial({color:0x202a35,metalness:.72,roughness:.32});
      const glow=new THREE.MeshBasicMaterial({color});
      addVM(new THREE.BoxGeometry(.2,.16,.34),shell,[.12,-.18,-.42],weaponRig);
      addVM(new THREE.CylinderGeometry(.075,.075,.045,24),glow,[.12,-.16,-.62],weaponRig).rotation.x=Math.PI/2;
      addVM(new THREE.BoxGeometry(.09,.1,.12),vmRubber,[.12,-.3,-.36],weaponRig);
      addVM(new THREE.BoxGeometry(.035,.035,.12),glow,[.12,-.07,-.42],weaponRig);
    };
    gadgetBuilderRef.current=buildViewGadget;
    buildViewGadget(selectedGadget);viewModel.visible=false;
    scene.add(new THREE.HemisphereLight(0x9ab8d5,0x070b14,1.45));
    const key=new THREE.DirectionalLight(0xd5e7ff,3.2);key.position.set(-12,22,10);key.castShadow=quality.shadows;key.shadow.mapSize.set(quality.shadowMapSize,quality.shadowMapSize);key.shadow.camera.left=-38;key.shadow.camera.right=38;key.shadow.camera.top=42;key.shadow.camera.bottom=-42;key.shadow.bias=-.00018;scene.add(key);
    const cyanLight=new THREE.PointLight(0x25dce8,36,55,2);cyanLight.position.set(0,9,-18);scene.add(cyanLight);
    const ground=new THREE.Mesh(new THREE.PlaneGeometry(230,440),makeMaterial(0x756c5b,.02,.98));ground.rotation.x=-Math.PI/2;ground.position.set(0,-.16,-75);scene.add(ground);
    const asphalt=new THREE.Mesh(new THREE.PlaneGeometry(15,420),makeMaterial(0x292c2d,.02,.98));asphalt.rotation.x=-Math.PI/2;asphalt.position.set(0,-.08,-75);scene.add(asphalt);
    const curb=makeMaterial(0x8c877a,.02,.96),plaster=makeMaterial(0x9b8b73,.02,.98),brick=makeMaterial(0x875b45,.02,.95),shadow=makeMaterial(0x25282b,.02,.98),glass=makeMaterial(0x17232b,.32,.38),rust=makeMaterial(0x594638,.18,.82);
    const box=(w:number,h:number,d:number,x:number,y:number,z:number,mat:THREE.Material,parent:THREE.Object3D=scene)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.castShadow=qualityTier==='high';m.receiveShadow=true;parent.add(m);return m;};
    for(const side of [-1,1]){box(1,.22,420,side*8.15,-.02,-75,curb);for(let i=0;i<34;i++){const z=12-i*11.4,w=10+(i%4)*2,dep=8+(i%3)*2.5,h=5.1+(i%4)*.7,x=side*(15+(i%3)*1.5),g=new THREE.Group();g.position.set(x,0,z);scene.add(g);box(w,h,dep,0,h/2,0,i%3===0?brick:plaster,g);box(w*1.04,.2,dep*1.04,0,h+.08,0,shadow,g);for(let fl=0;fl<2;fl++)for(let win=0;win<Math.floor(w/3);win++){const wx=-w*.32+win*2.7,wy=1.6+fl*2.1;if(wy<h-.3){box(1.12,1.12,.06,wx,wy,-dep/2-.035,shadow,g);box(.9,.88,.025,wx,wy,-dep/2-.075,glass,g);box(1.2,.08,.12,wx,wy-.62,-dep/2-.1,rust,g);}}box(1.3,2.1,.08,side*.5,1.05,-dep/2-.08,shadow,g);if(i%4===0){const slab=box(w*.45,.18,dep*.35,w*.18,h+.2,dep*.1,brick,g);slab.rotation.z=.12;}}}
    const debrisBrickMatrices:THREE.Matrix4[]=[],debrisCurbMatrices:THREE.Matrix4[]=[];
    const debrisDummy=new THREE.Object3D();
    for(let i=0;i<130;i++){const x=THREE.MathUtils.randFloatSpread(40),z=THREE.MathUtils.randFloat(-275,90);if(Math.abs(x)<9)continue;const q=THREE.MathUtils.randFloat(.2,1.1);debrisDummy.position.set(x,.08,z);debrisDummy.rotation.set(Math.random()*.3,Math.random()*3,.2);debrisDummy.scale.set(q,.18+Math.random()*.3,q*1.5);debrisDummy.updateMatrix();(i%3?debrisBrickMatrices:debrisCurbMatrices).push(debrisDummy.matrix.clone());}
    const debrisGeometry=new THREE.BoxGeometry(1,1,1);
    const debrisBrick=new THREE.InstancedMesh(debrisGeometry,brick,debrisBrickMatrices.length);const debrisCurb=new THREE.InstancedMesh(debrisGeometry,curb,debrisCurbMatrices.length);
    debrisBrickMatrices.forEach((matrix,index)=>debrisBrick.setMatrixAt(index,matrix));debrisCurbMatrices.forEach((matrix,index)=>debrisCurb.setMatrixAt(index,matrix));
    debrisBrick.castShadow=false;debrisBrick.receiveShadow=false;debrisCurb.castShadow=false;debrisCurb.receiveShadow=false;debrisBrick.instanceMatrix.needsUpdate=true;debrisCurb.instanceMatrix.needsUpdate=true;scene.add(debrisBrick,debrisCurb);
    const lampPoleGeometry=new THREE.BoxGeometry(.12,4.2,.12),lampArmGeometry=new THREE.BoxGeometry(1.1,.08,.08);
    const lampPole=new THREE.InstancedMesh(lampPoleGeometry,rust,18),lampArm=new THREE.InstancedMesh(lampArmGeometry,rust,18);
    const lampGlow=new THREE.InstancedMesh(new THREE.BoxGeometry(.22,.08,.22),new THREE.MeshBasicMaterial({color:0xffc98a}),18);
    for(let i=0;i<18;i++){const z=5-i*16,side=i%2?1:-1;debrisDummy.position.set(side*9,2.1,z);debrisDummy.rotation.set(0,0,0);debrisDummy.scale.set(1,1,1);debrisDummy.updateMatrix();lampPole.setMatrixAt(i,debrisDummy.matrix);debrisDummy.position.set(side*9-side*.4,4, z);debrisDummy.scale.set(1,1,1);debrisDummy.updateMatrix();lampArm.setMatrixAt(i,debrisDummy.matrix);debrisDummy.position.set(side*9-side*.8,3.9,z);debrisDummy.scale.set(1,1,1);debrisDummy.updateMatrix();lampGlow.setMatrixAt(i,debrisDummy.matrix);}
    lampPole.castShadow=false;lampPole.receiveShadow=false;lampArm.castShadow=false;lampArm.receiveShadow=false;lampGlow.castShadow=false;lampGlow.receiveShadow=false;lampPole.instanceMatrix.needsUpdate=true;lampArm.instanceMatrix.needsUpdate=true;lampGlow.instanceMatrix.needsUpdate=true;scene.add(lampPole,lampArm,lampGlow);
    for(let i=0;i<8;i++){const z=10-i*35,side=i%2?1:-1,car=new THREE.Group();car.position.set(side*5.2,0,z);scene.add(car);box(2.1,.65,4.1,0,.65,0,shadow,car);box(1.65,.72,2.05,0,1.25,-.1,glass,car);for(const sx of [-.85,.85])for(const sz of [-1.25,1.25]){const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.34,.34,.18,14),shadow);wheel.rotation.z=Math.PI/2;wheel.position.set(sx,.35,sz);car.add(wheel);}}
    const orchard=new THREE.Group();orchard.position.set(31,0,-85);scene.add(orchard);
    const foliageCount=Math.max(6,Math.round(30*quality.foliageDensity));
    const treeTrunks=new THREE.InstancedMesh(new THREE.CylinderGeometry(.09,.15,1.8,7),rust,foliageCount);
    const treeCrowns=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1.1,0),makeMaterial(0x596044,.02,.98),foliageCount);
    for(let i=0;i<foliageCount;i++){const x=i%6*3.1,z=Math.floor(i/6)*5.5;debrisDummy.position.set(x,.9,z);debrisDummy.rotation.set(0,0,0);debrisDummy.scale.set(1,1,1);debrisDummy.updateMatrix();treeTrunks.setMatrixAt(i,debrisDummy.matrix);debrisDummy.position.set(x,2.05,z);debrisDummy.scale.set(1.1,.85,1);debrisDummy.updateMatrix();treeCrowns.setMatrixAt(i,debrisDummy.matrix);}
    treeTrunks.castShadow=false;treeTrunks.receiveShadow=false;treeCrowns.castShadow=false;treeCrowns.receiveShadow=false;treeTrunks.instanceMatrix.needsUpdate=true;treeCrowns.instanceMatrix.needsUpdate=true;orchard.add(treeTrunks,treeCrowns);
    const districtSpecs=[
      {id:'old-quarter' as const,title:'بافت قدیمی',origin:new THREE.Vector3(-39,0,-35),size:new THREE.Vector2(58,62),seed:1207},
      {id:'residential' as const,title:'محله مسکونی',origin:new THREE.Vector3(39,0,-105),size:new THREE.Vector2(58,62),seed:2811},
      {id:'market-lane' as const,title:'گذر بازار',origin:new THREE.Vector3(-39,0,-175),size:new THREE.Vector2(58,62),seed:3917},
      {id:'orchard-edge' as const,title:'حاشیه باغ‌ها',origin:new THREE.Vector3(39,0,-245),size:new THREE.Vector2(58,62),seed:4921},
    ];
    const world=new BaghestanWorld(scene,districtSpecs);
    const discoveries=new SignalDiscoverySystem(scene);
    const gate=new THREE.Group();gate.position.set(0,0,-245);const gm=makeMaterial(0x26374a,.95,.18);for(const [x,y,z,sx,sy,sz] of [[-13,8,0,1,16,1],[13,8,0,1,16,1],[0,16,0,27,1,1]] as number[][]){const m=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),gm);m.position.set(x,y,z);gate.add(m);}scene.add(gate);
    let agent=createAgent(selectedOperator);agent.position.set(0,0,4);state.agent=agent;scene.add(agent);weaponBuilderRef.current=buildOperatorWeapon;buildOperatorWeapon(agent,selectedWeaponRef.current);world.update(agent.position);
    let disposed=false;
    let characterAnimator:CharacterAnimator|null=null;
    const characterLoader=new GLTFLoader();
    const characterAsset=getInstalledAssets().find(asset=>asset.id==='field-explorer-character');
    if(characterAsset)characterLoader.load(characterAsset.url,(gltf)=>{
      if(disposed){gltf.scene.traverse(o=>{if(o instanceof THREE.Mesh){o.geometry.dispose();const mats=Array.isArray(o.material)?o.material:[o.material];mats.forEach(m=>m.dispose());}});return;}
      const model=gltf.scene;let hasSkinnedRig=false;model.traverse(o=>{if(o instanceof THREE.SkinnedMesh)hasSkinnedRig=true;});if(!hasSkinnedRig||gltf.animations.length===0){console.warn('Character asset rejected: a skinned rig and animation clips are required.');model.traverse(o=>{if(o instanceof THREE.Mesh){o.geometry.dispose();const mats=Array.isArray(o.material)?o.material:[o.material];mats.forEach(m=>m.dispose());}});return;}model.position.copy(agent.position);model.rotation.y=Math.PI;model.traverse(o=>{if(o instanceof THREE.Mesh){o.castShadow=true;o.receiveShadow=true;}});
      scene.add(model);agent.visible=false;agent=model;state.agent=model;
      const mixer=new THREE.AnimationMixer(model);
      const findClip=(patterns:RegExp[])=>gltf.animations.find(c=>patterns.some(p=>p.test(c.name)));
      const idleClip=findClip([/^idle$/i,/idle/i])??gltf.animations[0];
      const walkClip=findClip([/^walk$/i,/walk/i,/locomotion/i]);
      const runClip=findClip([/^run$/i,/sprint/i,/jog/i]);
      const turnClip=findClip([/turn.?in.?place/i,/turn/i]);
      const actions:Partial<Record<'idle'|'walk'|'run'|'turn',THREE.AnimationAction>>={};
      if(idleClip)actions.idle=mixer.clipAction(idleClip);
      if(walkClip)actions.walk=mixer.clipAction(walkClip);
      if(runClip)actions.run=mixer.clipAction(runClip);
      if(turnClip)actions.turn=mixer.clipAction(turnClip);
      characterAnimator=new CharacterAnimator(mixer,actions);
    },undefined,(error)=>{console.warn('Local rigged character asset could not be loaded; keeping original field-explorer model.',error);});
    const enemyGroup=new THREE.Group();scene.add(enemyGroup);
    const shotsGroup=new THREE.Group();scene.add(shotsGroup);
    const clock=new THREE.Clock();let raf=0,lastUi=0,fpsFrames=0,fpsElapsed=0,qualityElapsed=0,qualityFrames=0,currentPixelRatio=Math.min(window.devicePixelRatio||1,quality.pixelRatioCap);
    const spawnEnemy=()=>{const e=createDrone();const forward=agent.position.z-THREE.MathUtils.randFloat(24,42);e.position.set((Math.random()-.5)*(gameMode==='open'?42:22),1.5,forward);enemyGroup.add(e);state.enemies.push({group:e,hp:3,cooldown:1.4});};
    const fire=()=>{const weapon=getZeroSignalWeapon(selectedWeaponRef.current);if(state.energy<weapon.energyCost||state.ended)return;state.energy-=weapon.energyCost;const m=new THREE.Mesh(new THREE.SphereGeometry(.045,8,6),new THREE.MeshBasicMaterial({color:weapon.accent}));const dir=new THREE.Vector3();camera.getWorldDirection(dir);m.position.copy(camera.position).addScaledVector(dir,.85);shotsGroup.add(m);state.shots.push({mesh:m,velocity:dir.multiplyScalar(48),life:1.6});viewModel.position.z=.035;};
    const onDown=(e:KeyboardEvent)=>{const k=e.key.toLowerCase();if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright',' ','j','k','shift','e'].includes(k)){e.preventDefault();keys.current.add(k);}if(k==='r'){state.energy=100;}if(k==='1')setSelectedGadget('scanner');if(k==='2')setSelectedGadget('beacon');if(k==='3')setSelectedGadget('shield');};
    const lookDown=(e:PointerEvent)=>{if(e.pointerType==='mouse'&&e.button!==0)return;if(e.clientX<host.clientWidth*.38)return;lookPointer=e.pointerId;lastLookX=e.clientX;lastLookY=e.clientY;renderer.domElement.setPointerCapture?.(e.pointerId);};
    const lookMove=(e:PointerEvent)=>{if(lookPointer!==e.pointerId)return;const dx=e.clientX-lastLookX,dy=e.clientY-lastLookY;lastLookX=e.clientX;lastLookY=e.clientY;yaw-=dx*.0042*lookSensitivityRef.current;pitch=THREE.MathUtils.clamp(pitch-dy*.0032*lookSensitivityRef.current,-.18,.72);};
    const lookUp=(e:PointerEvent)=>{if(lookPointer===e.pointerId)lookPointer=null;};
    renderer.domElement.addEventListener('pointerdown',lookDown);renderer.domElement.addEventListener('pointermove',lookMove);renderer.domElement.addEventListener('pointerup',lookUp);renderer.domElement.addEventListener('pointercancel',lookUp);
    const onUp=(e:KeyboardEvent)=>keys.current.delete(e.key.toLowerCase());const clear=()=>{keys.current.clear();moveInput.current={x:0,y:0};};
    window.addEventListener('keydown',onDown,{passive:false});window.addEventListener('keyup',onUp);window.addEventListener('blur',clear);
    const resize=()=>{if(disposed)return;const w=Math.max(host.clientWidth,1),h=Math.max(host.clientHeight,1);camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setPixelRatio(currentPixelRatio);renderer.setSize(w,h);};const ro=new ResizeObserver(resize);ro.observe(host);
    const animate=()=>{if(disposed)return;raf=requestAnimationFrame(animate);const rawDt=clock.getDelta(),dt=Math.min(rawDt,.035),t=clock.elapsedTime;fpsFrames++;fpsElapsed+=rawDt;qualityElapsed+=rawDt;qualityFrames++;if(fpsElapsed>=.5){setFps(Math.round(fpsFrames/fpsElapsed));fpsFrames=0;fpsElapsed=0;}if(qualityElapsed>=1.5){const frameMs=qualityElapsed*1000/Math.max(qualityFrames,1);let nextRatio=currentPixelRatio;if(frameMs>22)nextRatio=Math.max(.72,currentPixelRatio-.1);else if(frameMs<15)nextRatio=Math.min(quality.pixelRatioCap,currentPixelRatio+.04);if(Math.abs(nextRatio-currentPixelRatio)>.015){currentPixelRatio=nextRatio;renderer.setPixelRatio(currentPixelRatio);renderer.setSize(host.clientWidth,host.clientHeight,false);}qualityElapsed=0;qualityFrames=0;}
      if(state.ended||pausedRef.current)return;
      const moving=new THREE.Vector3();if(keys.current.has('w')||keys.current.has('arrowup'))moving.z-=1;if(keys.current.has('s')||keys.current.has('arrowdown'))moving.z+=1;if(keys.current.has('a')||keys.current.has('arrowleft'))moving.x-=1;if(keys.current.has('d')||keys.current.has('arrowright'))moving.x+=1;moving.x+=moveInput.current.x;moving.z+=moveInput.current.y;
      const dash=actions.current.dash||keys.current.has('shift');const speed=dash?13.5:6.2;if(moving.lengthSq()){moving.normalize();const forward=new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw));const right=new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw));moving.copy(forward.multiplyScalar(-moving.z).add(right.multiplyScalar(moving.x))).multiplyScalar(speed*dt);}
      const roam=gameMode==='open';const nextX=THREE.MathUtils.clamp(agent.position.x+moving.x,roam?-72:-12,roam?72:12);const nextZ=THREE.MathUtils.clamp(agent.position.z+moving.z,roam?-265:-238,roam?28:14);const testX=new THREE.Vector3(nextX,0,agent.position.z);if(!world.isBlocked(testX))agent.position.x=nextX;const testZ=new THREE.Vector3(agent.position.x,0,nextZ);if(!world.isBlocked(testZ))agent.position.z=nextZ;
      if(moving.lengthSq())agent.rotation.y=THREE.MathUtils.lerp(agent.rotation.y,Math.atan2(moving.x,-moving.z),1-Math.exp(-dt*12));world.update(agent.position);
      const nearby=discoveries.update(agent.position,t);if((nearby?.id??null)!==nearbySignalId.current){nearbySignalId.current=nearby?.id??null;setNearbySignal(nearby?{id:nearby.id,title:nearby.title,hint:nearby.hint}:null);}if((keys.current.has('e')||actions.current.interact)&&nearby){const found=discoveries.activate(nearby.id);actions.current.interact=false;if(found){state.score+=250;setScore(state.score);setDiscoveredCount(discoveries.getDiscoveredCount());setDiscoveryToast(found.title+' · '+found.hint);setMission(discoveries.getDiscoveredCount()===discoveries.getTotalCount()?'تمام سیگنال‌ها بازیابی شدند':'سیگنال بعدی را در محله پیدا کن');}}const walking=moving.lengthSq()>0;if(characterAnimator){characterAnimator.transition(walking?(dash?'run':'walk'):'idle');characterAnimator.update(dt,dash?1.32:1);agent.position.y=0;}else{agent.position.y=Math.abs(Math.sin(t*(dash?13:8)))*(walking?.035:0);const motion=agent.userData.motion as {leftArm:THREE.Group;rightArm:THREE.Group;leftLeg:THREE.Group;rightLeg:THREE.Group;torso:THREE.Group}|undefined;const gait=walking?Math.sin(t*(dash?13:8)):0;if(motion){motion.leftLeg.rotation.x=gait*.58;motion.rightLeg.rotation.x=-gait*.58;motion.leftArm.rotation.x=-gait*.42;motion.rightArm.rotation.x=gait*.42;motion.torso.rotation.x=dash?-.06:0;motion.torso.rotation.z=walking?Math.sin(t*(dash?13:8))*.018:0;}}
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
      const camDist=gameMode==='open'?7.2:6.1;const desired=new THREE.Vector3(agent.position.x+Math.sin(yaw)*camDist,agent.position.y+2.55+pitch*1.8,agent.position.z+Math.cos(yaw)*camDist);camera.position.lerp(desired,1-Math.exp(-dt*9));camera.lookAt(agent.position.x,agent.position.y+1.35,agent.position.z-.2);renderer.render(scene,camera);
      if(t-lastUi>.25){lastUi=t;setHealth(Math.round(state.health));setEnergy(Math.round(state.energy));setScore(state.score);setPlayerPosition({x:agent.position.x,z:agent.position.z});}
    };animate();
    return()=>{disposed=true;characterAnimator?.dispose();discoveries.dispose();world.dispose();cancelAnimationFrame(raf);ro.disconnect();window.removeEventListener('keydown',onDown);window.removeEventListener('keyup',onUp);window.removeEventListener('blur',clear);renderer.domElement.removeEventListener('pointerdown',lookDown);renderer.domElement.removeEventListener('pointermove',lookMove);renderer.domElement.removeEventListener('pointerup',lookUp);renderer.domElement.removeEventListener('pointercancel',lookUp);gadgetBuilderRef.current=null;camera.remove(viewModel);weaponBuilderRef.current=null;renderer.dispose();scene.traverse(o=>{if(o instanceof THREE.Mesh){o.geometry.dispose();const ms=Array.isArray(o.material)?o.material:[o.material];ms.forEach(m=>m.dispose());}});renderer.domElement.remove();};
  },[started,runId,gameMode,qualityTier,selectedOperator]);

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
      {!started&&<div className="absolute inset-0 z-30 overflow-y-auto bg-[#080b0d]"><ZeroSignalLobby onStart={begin} onExit={()=>window.location.assign('/')} onSelectEquipment={setSelectedGadget} onSelectOperator={setSelectedOperator} onSelectWeapon={setSelectedWeapon} /></div>}
      {started&&<><div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-start justify-between gap-3 p-3 sm:p-5"><div className="access-hud min-w-[160px] rounded-xl p-3"><div className="flex items-center gap-2 text-[10px] font-bold tracking-widest text-cyan-300"><Heart className="h-3.5 w-3.5"/>VITAL</div><div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10"><div className="h-full bg-rose-400" style={{width:health+'%'}}/></div><div className="mt-2 flex items-center justify-between text-[10px] text-slate-300"><span>{health}%</span><span>SHIELD {energy}%</span></div><div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/10"><div className="h-full bg-cyan-300" style={{width:energy+'%'}}/></div></div><div className="access-hud rounded-xl px-5 py-3 text-center"><p className="font-mono text-[9px] tracking-[.3em] text-cyan-300">{gameMode==='open'?'BAGHESTAN / EXPLORATION':'BAGHESTAN / MISSION'}</p><p className="mt-1 text-sm font-bold">{mission}</p><p className="mt-1 font-mono text-[10px] text-slate-400">{gameMode==='open'?'FREE ROAM':'WAVE '+wave} · SCORE {score.toString().padStart(6,'0')}</p><p className="mt-1 font-mono text-[9px] text-cyan-200">{selectedGadget==='scanner'?'SCANNER':selectedGadget==='beacon'?'BEACON':'SHIELD MODULE'} · {getZeroSignalWeapon(selectedWeapon).name} · THIRD PERSON</p><p className="mt-1 font-mono text-[9px] text-emerald-300">{fps} FPS · {qualityTier.toUpperCase()}</p></div><div className="pointer-events-auto flex gap-2"><button onClick={()=>setPaused(v=>!v)} className="access-hud rounded-full border border-white/25 bg-white/10 px-3 py-3 text-xs">{paused?'ادامه':'مکث'}</button><button onClick={()=>setSettingsOpen(v=>!v)} className="access-hud rounded-full border border-white/25 bg-white/10 px-3 py-3 text-xs">تنظیمات</button><button onClick={async()=>{setStarted(false);setGameMode(null);try{if(document.fullscreenElement)await document.exitFullscreen();}catch{}}} className="pointer-events-auto access-hud rounded-full border border-white/25 bg-white/10 px-4 py-3 text-xs shadow-[0_8px_30px_rgba(0,0,0,.35)] backdrop-blur-2xl">خروج <ArrowLeft className="inline h-4 w-4"/></button></div></div>
      <div className="absolute right-4 top-24 z-20 flex flex-col items-end gap-2 sm:right-7 sm:top-28"><ExplorationMinimap x={playerPosition.x} z={playerPosition.z} district={playerPosition.z>-45?'بافت قدیمی':playerPosition.z>-115?'محله مسکونی':playerPosition.z>-185?'گذر بازار':'حاشیه باغ‌ها'}/><div className="access-hud rounded-lg px-3 py-2 text-[10px] text-white/70">کشف سیگنال‌ها <b className="ml-2 font-mono text-[#c6f432]">{discoveredCount}/4</b></div></div>{nearbySignal&&<div className="absolute bottom-28 left-1/2 z-30 w-[min(88vw,330px)] -translate-x-1/2 rounded-xl border border-[#c6f432]/40 bg-[#09100e]/95 p-3 shadow-2xl backdrop-blur-xl"><div className="flex items-start justify-between gap-3"><div><p className="text-[10px] tracking-widest text-[#c6f432]">SIGNAL DETECTED</p><p className="mt-1 text-sm font-bold">{nearbySignal.title}</p><p className="mt-1 text-[11px] leading-5 text-white/55">{nearbySignal.hint}</p></div><button onClick={()=>{actions.current.interact=true;}} className="shrink-0 rounded-lg bg-[#c6f432] px-4 py-3 text-xs font-black text-[#10140a]">بررسی</button></div><p className="mt-2 text-[9px] text-white/35">یا کلید E را بزن</p></div>}{discoveryToast&&<div className="pointer-events-auto absolute left-1/2 top-24 z-30 -translate-x-1/2 rounded-full border border-[#c6f432]/30 bg-black/75 px-4 py-2 text-center text-[10px] text-[#dffb91]">{discoveryToast}<button onClick={()=>setDiscoveryToast('')} className="ml-3 text-white/50">×</button></div>}
      <div className="absolute bottom-4 left-4 z-20 sm:bottom-7 sm:left-7"><VirtualJoystick onChange={(value)=>{moveInput.current.x=value.x;moveInput.current.y=value.y;}} size={128}/></div>
      <div className="absolute bottom-5 right-5 z-20 flex items-end gap-2 sm:bottom-8 sm:right-8"><button onClick={()=>setSelectedWeapon(current=>ZERO_SIGNAL_WEAPONS[(ZERO_SIGNAL_WEAPONS.findIndex(item=>item.id===current)+1)%ZERO_SIGNAL_WEAPONS.length].id)} className="access-hud rounded-full px-3 py-3 text-[10px] font-bold text-cyan-100">{getZeroSignalWeapon(selectedWeapon).name} ↻</button><button onClick={()=>setWeaponMenu(v=>!v)} className="access-hud rounded-full px-3 py-3 text-[10px] font-bold text-cyan-100">{selectedGadget==='scanner'?'اسکنر':selectedGadget==='beacon'?'نشانگر':'محافظ'} ↻</button>{weaponMenu&&<div className="access-hud absolute bottom-24 right-24 z-30 grid min-w-36 gap-1 rounded-xl p-2">{([{id:'scanner',name:'اسکنر محیط'},{id:'beacon',name:'نشانگر مسیر'},{id:'shield',name:'ماژول محافظ'}] as const).map(w=><button key={w.id} onClick={()=>{setSelectedGadget(w.id);setWeaponMenu(false);}} className={'rounded-lg px-3 py-2 text-left text-xs '+(selectedGadget===w.id?'bg-cyan-300/20 text-cyan-100':'text-slate-300')}>{w.name}</button>)}</div>}<button onPointerDown={()=>press('dash',true)} onPointerUp={()=>press('dash',false)} onPointerLeave={()=>press('dash',false)} className="access-hud rounded-full px-4 py-4 text-[10px] font-bold text-cyan-200">DASH</button><button onPointerDown={()=>press('shield',true)} onPointerUp={()=>press('shield',false)} onPointerLeave={()=>press('shield',false)} className="access-hud rounded-full p-4 text-cyan-200"><Shield/></button><button onPointerDown={()=>press('fire',true)} onPointerUp={()=>press('fire',false)} onPointerLeave={()=>press('fire',false)} className="flex h-20 w-20 items-center justify-center rounded-full border border-cyan-200/60 bg-cyan-300/20 text-cyan-100 shadow-[0_0_35px_#32e9ee55]"><Crosshair className="h-8 w-8"/></button></div>
      {paused&&!settingsOpen&&!gameOver&&<div className="absolute inset-0 z-40 grid place-items-center bg-black/65 p-4 backdrop-blur-md"><section className="access-hud w-full max-w-sm rounded-2xl p-6 text-center"><p className="font-mono text-[10px] tracking-[.3em] text-[#c6f432]">ZERO SIGNAL / PAUSED</p><h2 className="mt-3 text-2xl font-black">بازی متوقف شد</h2><p className="mt-2 text-xs text-white/50">برای ادامه مأموریت آماده‌ای؟</p><button onClick={()=>setPaused(false)} className="mt-6 w-full rounded-lg bg-[#c6f432] px-5 py-3 text-sm font-black text-[#10140a]">ادامه بازی</button><button onClick={()=>setSettingsOpen(true)} className="mt-2 w-full rounded-lg border border-white/15 px-5 py-3 text-xs text-white/75">تنظیمات گرافیک</button></section></div>}{settingsOpen&&<div className="absolute inset-0 z-40 grid place-items-center bg-black/70 p-4 backdrop-blur-md"><section className="access-hud w-full max-w-sm rounded-2xl p-5"><div className="flex items-center justify-between"><h2 className="text-lg font-black">تنظیمات گرافیک</h2><button onClick={()=>setSettingsOpen(false)} className="rounded-lg border border-white/15 px-3 py-1 text-xs">بستن</button></div><p className="mt-2 text-xs leading-6 text-slate-400">کیفیت بالاتر جزئیات بیشتری نمایش می‌دهد اما مصرف باتری و فشار پردازنده را افزایش می‌دهد.</p><div className="mt-5 grid grid-cols-3 gap-2">{([{id:'low',label:'اقتصادی'},{id:'balanced',label:'متعادل'},{id:'high',label:'بالا'}] as const).map(item=><button key={item.id} onClick={()=>{setQualityTier(item.id);setSettingsOpen(false);}} className={`rounded-lg border px-2 py-3 text-xs ${qualityTier===item.id?'border-[#c6f432]/70 bg-[#c6f432]/15 text-[#c6f432]':'border-white/10 bg-white/[.03] text-white/65'}`}>{item.label}</button>)}</div><div className="mt-5"><div className="flex items-center justify-between text-xs"><label htmlFor="zero-look-sensitivity" className="text-white/65">حساسیت چرخش دوربین</label><span className="font-mono text-[#c6f432]">{lookSensitivity.toFixed(1)}×</span></div><input id="zero-look-sensitivity" type="range" min="0.5" max="1.8" step="0.1" value={lookSensitivity} onChange={(event)=>setLookSensitivity(Number(event.target.value))} className="mt-3 w-full accent-[#c6f432]"/></div><p className="mt-4 font-mono text-[9px] tracking-wider text-white/35">QUALITY CHANGE RESTARTS THE SCENE</p></section></div>}{gameOver&&<div className="absolute inset-0 z-40 grid place-items-center bg-black/75 p-5 text-center backdrop-blur-md"><div className="access-hud rounded-2xl p-8"><h2 className="text-3xl font-black">SIGNAL LOST</h2><p className="mt-3 text-sm text-slate-300">اپراتور از شبکه خارج شد؛ مأموریت را دوباره آغاز کن.</p><button onClick={()=>begin(gameMode??'story')} className="mt-6 rounded-xl bg-cyan-300 px-6 py-3 font-bold text-slate-950"><RotateCcw className="mr-2 inline h-4 w-4"/>تلاش دوباره</button></div></div>}</>}
      {orientationHint&&<div className="pointer-events-none absolute inset-0 z-50 grid place-items-center bg-slate-950/95 text-center"><div><Maximize2 className="mx-auto h-12 w-12 rotate-90 text-cyan-300"/><p className="mt-4 text-lg font-bold">گوشی را افقی نگه دار</p><p className="mt-2 text-xs text-slate-400">برای تجربه کامل بازی، چرخش خودکار صفحه را فعال کن.</p><button onClick={()=>setOrientationHint(false)} className="pointer-events-auto mt-5 rounded-lg bg-cyan-300 px-5 py-3 text-sm font-bold text-slate-950">ادامه</button></div></div>}
    </div>
  </div>;
}
