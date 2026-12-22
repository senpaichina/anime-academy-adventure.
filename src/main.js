import * as THREE from 'three';

const mount = document.querySelector('#world');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x82cde0);
scene.fog = new THREE.Fog(0x82cde0, 24, 58);
const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
camera.position.set(0, 8.8, 17.5);
camera.lookAt(0, 1.8, 0);
const renderer = new THREE.WebGLRenderer({antialias:true,alpha:false});
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
mount.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xdff7ff,0x92704a,2.1));
const sun = new THREE.DirectionalLight(0xffedc4,3.2);
sun.position.set(-7,13,8); sun.castShadow=true; sun.shadow.mapSize.set(2048,2048);
sun.shadow.camera.left=-18;sun.shadow.camera.right=18;sun.shadow.camera.top=18;sun.shadow.camera.bottom=-18;scene.add(sun);

const mat=(color,roughness=.85)=>new THREE.MeshStandardMaterial({color,roughness});
const sand=mat(0xe9c77f),sandLight=mat(0xf4d995),grass=mat(0x4c9a58),wood=mat(0x80502e),darkWood=mat(0x4b3027),leaf=mat(0x238653),leaf2=mat(0x55ae5b),shirt=mat(0xf1e6c9),blue=mat(0x254d82),skin=mat(0xe6a66f),black=mat(0x24232b),gold=mat(0xf3bd48),white=mat(0xfff8e9);
const sphereGeo=new THREE.SphereGeometry(1,24,16);
function ball(parent,name,geo,material,pos,scale){const m=new THREE.Mesh(geo,material);m.name=name;m.position.set(...pos);m.scale.set(...scale);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
function cylinder(parent,material,r1,r2,h,pos,segments=12){const m=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,segments),material);m.position.set(...pos);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}

// Oceano e praia
const ocean=new THREE.Mesh(new THREE.PlaneGeometry(200,200),mat(0x258fa9,.35));ocean.rotation.x=-Math.PI/2;ocean.position.y=-.25;ocean.receiveShadow=true;scene.add(ocean);
const island=new THREE.Group();scene.add(island);
ball(island,'ilha',new THREE.SphereGeometry(1,48,28),sand,[0,-.05,0],[8.2,1.05,5.4]);
ball(island,'relva',new THREE.SphereGeometry(1,48,24),grass,[0,.36,-.45],[6.5,.65,4.35]);
ball(island,'praia',new THREE.SphereGeometry(1,48,24),sandLight,[0,.24,.1],[7.35,.48,4.95]);
// areia de primeiro plano
const shore=ball(island,'areia',new THREE.SphereGeometry(1,32,20),sand,[0,.18,2.15],[5.3,.42,2.6]);

// Rochas e arbustos
for(let i=0;i<13;i++){const a=i/13*Math.PI*2;const x=Math.cos(a)*6.2,z=Math.sin(a)*3.9-.3;ball(island,'rocha',new THREE.DodecahedronGeometry(.55,0),mat(i%2?0x8a9b91:0x71877e),[x,.2,z],[1,.7,.8]);}
for(let i=0;i<18;i++){const x=(Math.random()-.5)*11,z=(Math.random()-.5)*5-1;ball(island,'arbusto',new THREE.SphereGeometry(.38,12,10),i%2?leaf:leaf2,[x,.55,z],[1.3,.75,1]);}

// Palmeiras com tronco curvo e folhas
function palm(x,z,size=1,lean=.25){
 const g=new THREE.Group();g.position.set(x,.35,z);g.scale.setScalar(size);island.add(g);
 const pts=[];for(let i=0;i<=7;i++){const t=i/7;pts.push(new THREE.Vector3(lean*t*t,t*4,0));}
 const curve=new THREE.CatmullRomCurve3(pts);
 const trunk=new THREE.Mesh(new THREE.TubeGeometry(curve,20,.18,8,false),wood);trunk.castShadow=true;g.add(trunk);
 for(let i=0;i<7;i++){const y=.5+i*.48;const ring=cylinder(g,darkWood,.19,.19,.055,[lean*(y/4)**2,y,0],10);ring.rotation.z=-lean*y/4;}
 const top=new THREE.Vector3(lean,4,0);
 for(let i=0;i<8;i++){const a=i/8*Math.PI*2;const dir=new THREE.Vector3(Math.cos(a),.28+Math.sin(i*2)*.08,Math.sin(a));const end=top.clone().add(new THREE.Vector3(dir.x*2.15,-.55,dir.z*2.15));const mid=top.clone().add(new THREE.Vector3(dir.x*1.1,.2,dir.z*1.1));
 const c=new THREE.QuadraticBezierCurve3(top,mid,end);const leafMesh=new THREE.Mesh(new THREE.TubeGeometry(c,12,.075,6,false),i%2?leaf:leaf2);leafMesh.castShadow=true;g.add(leafMesh);
 for(let j=1;j<=5;j++){const t=j/6;const p=c.getPoint(t);const side=new THREE.Vector3(-dir.z,0,dir.x).multiplyScalar(.22*(1-t));for(const sign of [-1,1]){const q=p.clone().add(side.clone().multiplyScalar(sign));const tip=q.clone().add(new THREE.Vector3(dir.x*.22,-.13,dir.z*.22));const rib=new THREE.Mesh(new THREE.ConeGeometry(.075,.38,5),i%2?leaf2:leaf);rib.position.copy(q.clone().lerp(tip,.5));rib.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),tip.clone().sub(q).normalize());g.add(rib);}}
 }
 for(let i=0;i<3;i++){const c=ball(g,'coco',new THREE.SphereGeometry(.22,12,10),mat(0x8a5a32),[lean,3.8,0],[1,1,1]);c.position.x+=Math.cos(i*2.1)*.25;c.position.z+=Math.sin(i*2.1)*.25;}
 return g;
}
palm(-5.3,-2.2,1.05,-.3);palm(5.2,-2.5,1.15,.35);palm(-4.4,1.4,.78,.2);palm(4.5,1.1,.82,-.2);

// Pedras de fundo e uma pequena cascata decorativa
for(let i=0;i<5;i++){const r=ball(island,'pedra',new THREE.DodecahedronGeometry(.8,0),mat(0x829b91),[-1.8+i*.85,.6,-3.8],[1.4,1.1,1]);}
const waterfall=new THREE.Mesh(new THREE.PlaneGeometry(1.1,2.1),new THREE.MeshBasicMaterial({color:0x9be8ed,transparent:true,opacity:.65}));waterfall.position.set(1.1,.8,-4.05);scene.add(waterfall);

// Baú do tesouro: tampa articulada e moedas escondidas no interior
const chest=new THREE.Group();chest.position.set(2.6,.65,-2.35);chest.visible=false;island.add(chest);
ball(chest,'corpo',new THREE.BoxGeometry(1.35,.75,.9),darkWood,[0,0,0],[1,1,1]);
for(let x of [-.43,.43])ball(chest,'reforco',new THREE.BoxGeometry(.13,.78,.96),gold,[x,.05,0],[1,1,1]);
const chestLid=new THREE.Group();chestLid.position.set(0,.37,-.43);chest.add(chestLid);
ball(chestLid,'tampa',new THREE.BoxGeometry(1.4,.22,.94),wood,[0,.11,.43],[1,1,1]);
for(let x of [-.43,.43])ball(chestLid,'faixa',new THREE.BoxGeometry(.13,.25,.96),gold,[x,.11,.43],[1,1,1]);
ball(chest,'fecho',new THREE.BoxGeometry(.22,.3,.08),gold,[0,.12,.49],[1,1,1]);
const coins=[];
for(let i=0;i<18;i++){const coin=new THREE.Mesh(new THREE.CylinderGeometry(.12,.12,.045,16),gold);coin.rotation.x=Math.PI/2;coin.position.set((Math.random()-.5)*.8,.12+(i%3)*.035,(Math.random()-.5)*.48);coin.castShadow=true;coin.visible=false;chest.add(coin);coins.push(coin);}

// Pirata 3D articulado
const pirate=new THREE.Group();pirate.position.set(-2.2,.72,1.25);island.add(pirate);
const torso=new THREE.Group();torso.position.y=1.35;pirate.add(torso);
ball(torso,'camisa',new THREE.CapsuleGeometry(.48,.72,5,12),shirt,[0,0,0],[1,1,1]);
ball(torso,'colete',new THREE.BoxGeometry(.72,.72,.18),blue,[0,-.06,.36],[1,1,1]);
const head=new THREE.Group();head.position.set(0,.82,0);torso.add(head);
ball(head,'cara',sphereGeo,skin,[0,0,0],[.43,.48,.4]);
ball(head,'nariz',sphereGeo,skin,[0,-.02,.39],[.11,.14,.12]);
for(let x of [-.16,.16])ball(head,'olho',sphereGeo,white,[x,.1,.36],[.07,.08,.035]);
ball(head,'pupila',sphereGeo,black,[.16,.1,.394],[.035,.045,.02]);
ball(head,'tapa-olho',sphereGeo,black,[-.16,.1,.39],[.12,.12,.045]);
const band=ball(head,'bandana',new THREE.SphereGeometry(.44,20,10),redMaterial(),[0,.31,-.02],[1,.42,.95]);
function redMaterial(){return mat(0xb72f37)}
const hat=new THREE.Group();hat.position.y=.48;head.add(hat);
cylinder(hat,black,.48,.48,.09,[0,0,0],20);ball(hat,'copa',new THREE.CylinderGeometry(.28,.34,.34,16),black,[0,.19,0],[1,1,1]);ball(hat,'caveira',new THREE.SphereGeometry(.12,12,10),white,[0,.22,.29],[1,.8,.25]);
for(let i=0;i<2;i++)ball(head,'orelha',sphereGeo,skin,[i?-.43:.43,-.04,0],[.1,.13,.1]);
// lenço atrás
const tail=ball(head,'lenço',new THREE.ConeGeometry(.13,.55,8),redMaterial(),[.38,.2,-.25],[1,1,1]);tail.rotation.z=-1.1;
// braços
function makeArm(side){const pivot=new THREE.Group();pivot.position.set(side*.43,.24,0);torso.add(pivot);cylinder(pivot,shirt,.16,.19,.72,[side*.12,-.32,0],12).rotation.z=side*-.35;ball(pivot,'mão',sphereGeo,skin,[side*.23,-.68,.03],[.17,.16,.17]);return pivot;}
const armL=makeArm(-1),armR=makeArm(1);
// perna normal e perna de pau
const legL=new THREE.Group();legL.position.set(-.23,-.48,0);torso.add(legL);cylinder(legL,blue,.16,.19,.65,[0,-.3,0],10);ball(legL,'bota',sphereGeo,black,[0,-.67,.08],[.23,.13,.34]);
const peg=new THREE.Group();peg.position.set(.23,-.48,0);torso.add(peg);cylinder(peg,wood,.105,.15,.82,[0,-.36,0],10);ball(peg,'ponta',new THREE.CylinderGeometry(.08,.14,.13,10),darkWood,[0,-.8,0],[1,1,1]);
// cinto
const belt=ball(torso,'cinto',new THREE.CylinderGeometry(.5,.5,.13,16),darkWood,[0,-.35,0],[1,1,.8]);
const buckle=ball(torso,'fivela',new THREE.BoxGeometry(.18,.18,.05),gold,[0,-.35,.42],[1,1,1]);
// pá na mão direita
const shovel=new THREE.Group();shovel.position.set(.5,-.4,.18);armR.add(shovel);cylinder(shovel,wood,.045,.055,1.05,[0,-.48,0],8);const blade=new THREE.Mesh(new THREE.BoxGeometry(.32,.35,.07),mat(0x9aa9ad,.4));blade.position.set(0,-1.05,0);blade.castShadow=true;shovel.add(blade);
// Papagaio no ombro esquerdo
const parrot=new THREE.Group();parrot.position.set(-.55,.47,.02);torso.add(parrot);
ball(parrot,'corpo',sphereGeo,mat(0x20a86b),[0,.12,0],[.2,.29,.17]);ball(parrot,'asa',sphereGeo,mat(0x087b58),[-.13,.13,.08],[.12,.2,.1]);ball(parrot,'cabeca',sphereGeo,mat(0x27bd76),[.02,.39,.01],[.17,.17,.16]);ball(parrot,'bico',new THREE.ConeGeometry(.08,.18,8),gold,[.02,.36,.17],[1,1,1]).rotation.x=Math.PI/2;ball(parrot,'olho',sphereGeo,white,[.1,.42,.14],[.04,.04,.025]);ball(parrot,'pupila',sphereGeo,black,[.11,.42,.162],[.018,.02,.012]);
for(let i=0;i<3;i++){const feather=ball(parrot,'pena',new THREE.ConeGeometry(.055,.34,7),mat([0xffcf42,0x2686d5,0xe54b42][i]),[-.12+i*.1,-.12,-.12],[1,1,1]);feather.rotation.x=-.8;}

// Local para escavar e peças do mapa
const digSpot=new THREE.Group();digSpot.position.set(.1,.52,2.7);island.add(digSpot);
ball(digSpot,'montinho',new THREE.SphereGeometry(.6,20,12),sand,[0,-.06,0],[1,.25,.8]);
const mapPiece1=new THREE.Group();mapPiece1.position.set(.1,.9,2.7);island.add(mapPiece1);mapPiece1.visible=false;
const mapPiece2=new THREE.Group();mapPiece2.position.set(.1,.9,2.7);island.add(mapPiece2);mapPiece2.visible=false;
function makeMapPiece(group,second){const paper=ball(group,'papel',new THREE.BoxGeometry(.65,.05,.48),mat(0xf6d88c),[0,0,0],[1,1,1]);paper.rotation.y=-.2;const ink=mat(0x80552d);const line=new THREE.Mesh(new THREE.BoxGeometry(.36,.015,.025),ink);line.position.set(second?-.04:.04,.035,0);group.add(line);const mark=ball(group,'marca',new THREE.SphereGeometry(.07,10,8),mat(0xb44b35),[second?-.15:.15,.04,.08],[1,.2,1]);}
makeMapPiece(mapPiece1,false);makeMapPiece(mapPiece2,true);

let animationMode='idle',animationStart=0,animationDuration=0,animationDone=null;
function playAnimation(mode,duration,done){animationMode=mode;animationStart=clock.elapsedTime;animationDuration=duration;animationDone=done;}
const clock=new THREE.Clock();
function resize(){const w=mount.clientWidth,h=mount.clientHeight;camera.aspect=w/h;camera.fov=w/h<.85?49:42;camera.position.set(w/h<.85?0:0, w/h<.85?10:8.8, w/h<.85?22:17.5);camera.lookAt(0,1.8,0);camera.updateProjectionMatrix();renderer.setSize(w,h,false);}
window.addEventListener('resize',resize);resize();
function animate(){requestAnimationFrame(animate);const t=clock.getElapsedTime();const delta=clock.getDelta();
 if(animationMode==='dig'&&digTarget&&digOrigin){const move=Math.min(1,(t-animationStart)/.9);pirate.position.x=digOrigin.x+(digTarget.x-digOrigin.x)*move;pirate.position.z=digOrigin.z+(digTarget.z-digOrigin.z)*move;}
 pirate.position.y=.72+Math.sin(t*2.1)*.035;
 torso.rotation.z=animationMode==='dig'?Math.sin(t*11)*.13:Math.sin(t*1.7)*.025;
 head.rotation.y=Math.sin(t*1.1)*.08;
 parrot.rotation.z=Math.sin(t*3)*.07;
 armR.rotation.x=animationMode==='dig'?Math.sin(t*11)*.95:Math.sin(t*1.8)*.07;
 shovel.rotation.x=animationMode==='dig'?Math.sin(t*11)*.65:0;
 pirate.rotation.y=animationMode==='celebrate'?Math.sin(t*8)*.2:Math.sin(t*.5)*.035;
 if(animationMode==='treasure'){
  const elapsed=t-animationStart;
  const rise=Math.min(1,Math.max(0,elapsed/1.35));const eased=rise*(2-rise);
  chest.position.y=-.72+1.32*eased;
  const lidProgress=Math.min(1,Math.max(0,(elapsed-1.25)/.95));
  chestLid.rotation.x=-1.72*(lidProgress*lidProgress*(3-2*lidProgress));
  coins.forEach((coin,i)=>{const delay=1.75+(i%6)*.055;const p=Math.min(1,Math.max(0,(elapsed-delay)/1.25));coin.visible=p>0;coin.position.y=.12+p*(.55+(i%4)*.12);coin.position.x=((i%6)-2.5)*.19+Math.sin(elapsed*5+i)*.035;coin.position.z=(Math.floor(i/6)-1)*.19+Math.cos(elapsed*4+i)*.035;coin.rotation.y=elapsed*5+i;});
}
 if(animationMode!=='idle'&&t-animationStart>=animationDuration){const cb=animationDone;animationMode='idle';animationDone=null;if(cb)cb();}
 ocean.position.y=-.27+Math.sin(t*1.1)*.025;
 renderer.render(scene,camera);
}
animate();

// Progressão: vogais -> sílabas com M/P -> palavras simples.
const vowelQuestions=[
 {emoji:'🏝️',word:'ILHA',letter:'I',options:['I','U','A','E']},
 {emoji:'🍇',word:'UVA',letter:'U',options:['I','U','O','A']},
 {emoji:'🥚',word:'OVO',letter:'O',options:['U','O','A','E']},
 {emoji:'✈️',word:'AVIÃO',letter:'A',options:['O','A','E','I']},
 {emoji:'🐘',word:'ELEFANTE',letter:'E',options:['A','E','I','U']},
 {emoji:'🧲',word:'ÍMAN',letter:'I',options:['I','U','E','O']},
 {emoji:'💅',word:'UNHA',letter:'U',options:['U','O','A','I']},
 {emoji:'👁️',word:'OLHO',letter:'O',options:['I','O','E','U']},
 {emoji:'🐝',word:'ABELHA',letter:'A',options:['A','E','U','O']}
].map(q=>({...q,type:'vowel'}));
const syllableQuestions=[
 {emoji:'🗺️',word:'MAPA',letter:'MA',options:['MA','PA','MI','MO']},
 {art:'table',word:'MESA',letter:'ME',options:['ME','MA','PE','MI']},
 {emoji:'🌽',word:'MILHO',letter:'MI',options:['MO','PI','MI','MU']},
 {emoji:'🐒',word:'MACACO',letter:'MA',options:['PA','ME','MA','MO']},
 {emoji:'🐴',word:'MULA',letter:'MU',options:['MI','MU','PU','MA']},
 {emoji:'🦆',word:'PATO',letter:'PA',options:['PA','MA','PE','PO']},
 {emoji:'🦶',word:'PÉ',letter:'PE',options:['PI','PE','ME','PU']},
 {art:'cask',word:'PIPA',letter:'PI',options:['PA','PO','PI','MI']},
 {emoji:'🐙',word:'POLVO',letter:'PO',options:['PU','MO','PO','PE']},
 {emoji:'🍮',word:'PUDIM',letter:'PU',options:['PI','MU','PA','PU']}
].map(q=>({...q,type:'syllable'}));
const wordQuestions=[
 {emoji:'🗺️',word:'MAPA',letter:'MAPA',options:['MAPA','PATO','PIPA','MALA']},
 {emoji:'🦆',word:'PATO',letter:'PATO',options:['PIPA','PATO','MAPA','PUDIM']},
 {emoji:'🪁',word:'PIPA',letter:'PIPA',options:['MAPA','MOTO','PIPA','PATO']},
 {emoji:'🍮',word:'PUDIM',letter:'PUDIM',options:['PATO','PUDIM','MAPA','PIPA']}
].map(q=>({...q,type:'word'}));
const questions=[...vowelQuestions,...syllableQuestions,...wordQuestions];
const TOTAL=questions.length;
const $=s=>document.querySelector(s);
const story=$('#story'),questionCard=$('#question-card'),ending=$('#ending'),answers=$('#answers'),feedback=$('#feedback');
let current=0,locked=false,started=false,soundOn=true,audioCtx=null;
function shuffle(a){const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]];}return b;}
const digLocations=shuffle([{x:-2.8,z:2.55},{x:2.9,z:2.45},{x:.15,z:3.35}]);let digIndex=0,digTarget=null,digOrigin=null;
function startDig(done){const spot=digLocations[digIndex++];digOrigin={x:pirate.position.x,z:pirate.position.z};digTarget=spot;digSpot.position.set(spot.x,.52,spot.z);if(digIndex===3){const chestX=spot.x>1?spot.x-1.9:spot.x+1.9;chest.position.set(chestX,-.72,spot.z-.15);chest.rotation.y=spot.x>1?-.22:.22;}playAnimation('dig',2.8,()=>{digTarget=null;digOrigin=null;if(done)done(spot);});}
function updateHud(){
 const phase=current<9?'Vogais':current<19?'Sílabas M e P':'Palavras';
 $('#count-label').textContent=current+' / '+TOTAL;
 $('#progress-fill').style.width=(current/TOTAL*100)+'%';
 $('#question-number').textContent=current<TOTAL?'DESAFIO '+(current+1)+' DE '+TOTAL:'MISSÃO CONCLUÍDA';
 $('#map-count').textContent=Math.min(2,Math.floor(current/3))+'/2';
 $('#stage-label').textContent=current<3?'À procura do mapa':current<6?'A encontrar o mapa':phase;
 $('#map-panel').classList.toggle('hidden',current===0);
}
function showQuestion(){
 locked=false;
 const q=questions[current];
 $('#question-number').textContent=(q.type==='vowel'?'VOGAL':q.type==='syllable'?'SÍLABA':'PALAVRA')+' · '+(current+1)+' / '+TOTAL;
 const heading=questionCard.querySelector('h1');
 heading.textContent=q.type==='vowel'?'Que vogal começa esta palavra?':q.type==='syllable'?'Qual é a primeira sílaba desta palavra?':'Que palavra corresponde à imagem?';
 const picture=$('#question-picture');
 if(q.art==='cask') picture.innerHTML='<svg viewBox="0 0 240 180" role="img" aria-label="Pipa de madeira"><ellipse cx="120" cy="145" rx="65" ry="15" fill="#6b4028"/><path d="M66 35 Q120 12 174 35 L164 140 Q120 160 76 140 Z" fill="#a96c3e" stroke="#57351f" stroke-width="5"/><path d="M82 34 Q120 48 158 34 M76 62 Q120 78 164 62 M73 92 Q120 108 167 92 M76 122 Q120 139 164 122" fill="none" stroke="#6b4028" stroke-width="5"/><path d="M91 29 Q120 40 149 29 M85 145 Q120 157 155 145" fill="none" stroke="#d3a06a" stroke-width="5"/><path d="M104 27 L98 145 M136 27 L142 145" stroke="#c58b54" stroke-width="3" opacity=".8"/></svg>';
 else if(q.art==='table') picture.innerHTML='<svg viewBox="0 0 240 180" role="img" aria-label="Mesa de madeira"><path d="M37 62 L120 30 L205 62 L120 96 Z" fill="#c98a4b" stroke="#704321" stroke-width="5" stroke-linejoin="round"/><path d="M37 62 L120 96 L205 62" fill="none" stroke="#e6b477" stroke-width="4"/><path d="M55 72 L55 145 L69 151 L69 78 Z M171 78 L171 151 L185 145 L185 72 Z M112 96 L112 160 L126 160 L126 96 Z" fill="#86512e" stroke="#60391f" stroke-width="4" stroke-linejoin="round"/><path d="M48 145 L76 151 M164 151 L192 145" stroke="#60391f" stroke-width="5" stroke-linecap="round"/></svg>';
 else picture.textContent=q.emoji;
 answers.innerHTML='';
 feedback.textContent=q.type==='vowel'?'Escolhe a vogal inicial!':q.type==='syllable'?'Escolhe a sílaba inicial!':'Escolhe a palavra certa!';
 shuffle(q.options).forEach(word=>{const b=document.createElement('button');b.className='answer';b.textContent=word;b.addEventListener('click',()=>choose(word,b));answers.appendChild(b);});
 updateHud();
}
function say(text){$('#story-text').textContent=text;}
let selectedVoice=null;
function choosePortugueseVoice(){if(!('speechSynthesis' in window))return;const voices=window.speechSynthesis.getVoices();selectedVoice=voices.find(v=>/^pt-PT$/i.test(v.lang))||voices.find(v=>/^pt/i.test(v.lang))||null;}
if('speechSynthesis' in window){choosePortugueseVoice();window.speechSynthesis.addEventListener('voiceschanged',choosePortugueseVoice);}
function speak(text,onDone){if(!soundOn||!('speechSynthesis' in window)){if(onDone)onDone();return;}window.speechSynthesis.cancel();const utterance=new SpeechSynthesisUtterance(text);utterance.lang='pt-PT';utterance.rate=.88;utterance.pitch=1.02;if(selectedVoice)utterance.voice=selectedVoice;if(onDone)utterance.onend=onDone;window.speechSynthesis.speak(utterance);}
function showToast(text){const el=$('#toast');el.textContent=text;el.classList.remove('hidden');setTimeout(()=>el.classList.add('hidden'),2100);}
function playTone(freq=660,duration=.12){if(!soundOn)return;try{audioCtx??=new(window.AudioContext||window.webkitAudioContext)();const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.frequency.value=freq;o.connect(g);g.connect(audioCtx.destination);g.gain.setValueAtTime(.08,audioCtx.currentTime);g.gain.exponentialRampToValueAtTime(.001,audioCtx.currentTime+duration);o.start();o.stop(audioCtx.currentTime+duration);}catch{}}
function choose(word,button){
 if(locked)return;
 const q=questions[current];
 if(word!==q.letter){button.classList.add('wrong');feedback.textContent='Quase! Tenta outra vez. 💪';playTone(190,.16);return;}
 locked=true;button.classList.add('correct');[...answers.children].forEach(b=>b.disabled=true);
 feedback.textContent=q.type==='vowel'?'Muito bem! Encontraste a vogal '+q.letter+'! ⭐':q.type==='syllable'?'Muito bem! Encontraste a sílaba '+q.letter+'! ⭐':'Muito bem! Leste a palavra '+q.letter+'! ⭐';
 playTone(820,.2);current++;updateHud();
 if(current===3||current===6){
  const piece=current===3?mapPiece1:mapPiece2;
  setTimeout(()=>{say(current===3?'Boa! Vou procurar a primeira parte do mapa!':'O mapa está completo! Vamos continuar a aventura!');startDig(spot=>{
   piece.position.set(spot.x,.98,spot.z);piece.scale.setScalar(1);piece.visible=true;
   if(current===6){$('#map-left').textContent='⌁';$('#map-right').textContent='✕';$('#map-left').classList.add('found');$('#map-right').classList.add('found');showToast('MAPA COMPLETO!');say('Encontrámos as duas partes do mapa!');}
   else{$('#map-left').textContent='⌁';$('#map-left').classList.add('found');showToast('Encontraste a primeira parte do mapa!');say('Encontrei a primeira parte do mapa!');}
   setTimeout(showQuestion,1300);
  });},550);return;
 }
 if(current===9){setTimeout(()=>{say('Muito bem! As vogais estão completas. Agora vamos descobrir sílabas com M e P!');showToast('NOVA FASE: SÍLABAS!');showQuestion();},1000);return;}
 if(current===19){setTimeout(()=>{say('Excelente! Já conheces as sílabas. Agora vamos juntá-las para ler palavras!');showToast('NOVA FASE: PALAVRAS!');showQuestion();},1000);return;}
 if(current===TOTAL){setTimeout(()=>{say('Conseguimos! Vamos abrir o baú do tesouro!');startDig(()=>{say('O tesouro estava escondido debaixo da areia!');finishGame();});},700);return;}
 setTimeout(showQuestion,850);
}
function finishGame(){
 questionCard.classList.add('hidden');story.classList.add('hidden');ending.classList.add('hidden');chest.visible=true;chest.position.y=-.72;chest.scale.setScalar(1);chestLid.rotation.x=0;coins.forEach(c=>{c.visible=false;c.position.y=.12;});
 playAnimation('treasure',3.65,()=>{ending.classList.remove('hidden');playAnimation('celebrate',2.2,()=>{});});
 $('#progress-fill').style.width='100%';$('#count-label').textContent=TOTAL+' / '+TOTAL;showToast('TESOURO DESCOBERTO! 🏆');
}
$('#start-button').addEventListener('click',()=>{
 if(started)return;started=true;$('#start-button').disabled=true;
 const beginQuestions=()=>{story.classList.add('hidden');questionCard.classList.remove('hidden');showQuestion();};
 const intro='Ahoy, marinheiro! Eu sou o Capitão Perna de Pau e este é o meu papagaio. Durante uma grande tempestade, o meu mapa do tesouro rasgou-se e os dois pedaços ficaram escondidos nesta ilha. A tua missão tem três etapas: primeiro vamos descobrir as vogais, depois aprender sílabas com M e P e, por fim, juntar essas sílabas para ler palavras. A cada três respostas certas, vou escavar e encontrar uma parte do mapa. Quando terminarmos todos os desafios, vamos abrir o baú do tesouro! Estás pronto para esta aventura?';
 if(soundOn)speak(intro,beginQuestions);else beginQuestions();
});
$('#restart-button').addEventListener('click',()=>{
 if('speechSynthesis' in window)window.speechSynthesis.cancel();
 current=0;started=false;locked=false;$('#start-button').disabled=false;digIndex=0;digTarget=null;digOrigin=null;
 chestLid.rotation.x=0;coins.forEach(c=>c.visible=false);pirate.position.set(-2.2,.72,1.25);
 mapPiece1.visible=false;mapPiece2.visible=false;chest.visible=false;chest.position.set(0,-.72,0);
 $('#map-left').textContent='?';$('#map-right').textContent='?';$('#map-left').classList.remove('found');$('#map-right').classList.remove('found');
 ending.classList.add('hidden');questionCard.classList.add('hidden');story.classList.remove('hidden');
 $('#start-button').textContent='COMEÇAR A AVENTURA ➜';say('Ahoy, marinheiro! O meu mapa do tesouro está perdido. Ajuda-me a encontrá-lo!');
 updateHud();
});
$('#sound-button').addEventListener('click',()=>{
 soundOn=!soundOn;$('#sound-button').textContent=soundOn?'♫':'♪';
 $('#sound-button').setAttribute('aria-label',soundOn?'Desligar voz e som':'Ligar voz e som');
 if(soundOn){choosePortugueseVoice();speak('Som e voz ativados.');}
 else if('speechSynthesis' in window){window.speechSynthesis.cancel();}
 playTone(600,.1);
});
updateHud();
