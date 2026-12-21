import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.161.0/build/three.module.js';

const root = document.querySelector('#three-root');
const stage = document.querySelector('#stage');
const caption = document.querySelector('#scene-caption');
const dialogue = document.querySelector('#dialogue');
const speaker = document.querySelector('#speaker');
const continueBtn = document.querySelector('#continue-btn');
const challenge = document.querySelector('#challenge');
const question = document.querySelector('#question');
const picture = document.querySelector('#picture');
const answers = document.querySelector('#answers');
const feedback = document.querySelector('#feedback');
const progressFill = document.querySelector('#progress-fill');
const challengeTag = document.querySelector('#challenge-tag');
const challengeKind = document.querySelector('#challenge-kind');
const hint = document.querySelector('#bottom-hint');
const celebration = document.querySelector('#celebration');

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x86d2ed);
scene.fog = new THREE.Fog(0x86d2ed, 17, 42);
const camera = new THREE.PerspectiveCamera(42, 1, .1, 100);
camera.position.set(0, 5.2, 12.8);
const renderer = new THREE.WebGLRenderer({antialias:true, alpha:false});
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
root.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xe9f9ff,0x537a67,2.0));
const sun = new THREE.DirectionalLight(0xfff1cf,2.4);
sun.position.set(-5,10,7); sun.castShadow=true; sun.shadow.mapSize.set(1024,1024); scene.add(sun);

const mat=(color,roughness=.85)=>new THREE.MeshStandardMaterial({color,roughness});
const green=mat(0x3eaa76), sand=mat(0xf0d18a), brown=mat(0x75452d), gold=mat(0xffd34f), skin=mat(0xffc28c), red=mat(0xe34c54), blue=mat(0x367dd5), dark=mat(0x26304f), white=mat(0xffffff);
function box(w,h,d,m,x,y,z){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;scene.add(o);return o}
function sphere(r,m,x,y,z,sx=1,sy=1,sz=1){const o=new THREE.Mesh(new THREE.SphereGeometry(r,24,16),m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=true;scene.add(o);return o}
function cylinder(rt,rb,h,m,x,y,z){const o=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,24),m);o.position.set(x,y,z);o.castShadow=true;scene.add(o);return o}
const floor=new THREE.Mesh(new THREE.CircleGeometry(19,64),green);floor.rotation.x=-Math.PI/2;floor.position.y=-.12;floor.receiveShadow=true;scene.add(floor);
const beach=new THREE.Mesh(new THREE.CircleGeometry(7,48),sand);beach.rotation.x=-Math.PI/2;beach.position.set(0,-.08,-1.7);beach.scale.set(1.7,1,.62);scene.add(beach);
// Island details
for(let i=0;i<8;i++){const a=i*Math.PI/4;const x=Math.cos(a)*7.8,z=-2+Math.sin(a)*5.5;sphere(1.2,green,x,.35,z,1.3,.75,1.1);cylinder(.16,.25,1.4,brown,x,.95,z);sphere(.9,green,x,1.8,z,1.25,.8,1.15)}
// little path stones
for(let i=0;i<5;i++){const s=sphere(.18,sand,(i%2-.5)*.8,.02,3.5-i*.8,1,.35,1);s.rotation.y=i*.4}
// treasure chest
const chest=new THREE.Group();const base=new THREE.Mesh(new THREE.BoxGeometry(1.4,.75,.8),brown);base.position.y=.5;base.castShadow=true;chest.add(base);const lid=new THREE.Mesh(new THREE.BoxGeometry(1.45,.22,.85),gold);lid.position.y=.98;lid.castShadow=true;chest.add(lid);const lock=new THREE.Mesh(new THREE.BoxGeometry(.2,.25,.08),gold);lock.position.set(0,.65,.44);chest.add(lock);chest.position.set(3,.0,-3);scene.add(chest);
// Original friendly pirate adventurer mascot (not a replica of a licensed character)
const hero=new THREE.Group();scene.add(hero);hero.position.set(-1.7,0,1.2);
const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.43,.75,5,12),red);torso.position.y=1.35;torso.castShadow=true;hero.add(torso);
const head=new THREE.Mesh(new THREE.SphereGeometry(.48,24,20),skin);head.position.y=2.25;head.castShadow=true;hero.add(head);
const hat=new THREE.Mesh(new THREE.CylinderGeometry(.68,.62,.16,32),gold);hat.position.y=2.66;hero.add(hat);
const crown=new THREE.Mesh(new THREE.CylinderGeometry(.42,.48,.42,24),red);crown.position.y=2.91;hero.add(crown);
const eyeMat=mat(0x24243a);for(const x of [-.17,.17]){const e=new THREE.Mesh(new THREE.SphereGeometry(.055,12,10),eyeMat);e.position.set(x,2.29,.43);hero.add(e)}
for(const x of [-.55,.55]){const arm=new THREE.Mesh(new THREE.CapsuleGeometry(.13,.62,4,8),skin);arm.position.set(x,1.45,0);arm.rotation.z=x*.7;hero.add(arm)}
for(const x of [-.22,.22]){const leg=new THREE.Mesh(new THREE.CapsuleGeometry(.16,.55,4,8),blue);leg.position.set(x,.48,0);hero.add(leg)}
// trees and clouds
for(let i=0;i<5;i++){const x=-8+i*4,z=-8-(i%2)*2;sphere(1.2,white,x,7,z,1.4,.55,.7)}
const clock=new THREE.Clock();let actionUntil=0,heroMood='idle',introIndex=0,step=0,locked=false,muted=false;
const intro=[
['CAPITÃO LUFFY','Olá, explorador! A Ilha das Palavras precisa da nossa ajuda.'],
['CAPITÃO LUFFY','O vento levou as palavras mágicas do mapa. Sem elas, o tesouro não pode ser encontrado!'],
['CAPITÃO LUFFY','Vamos recuperar cinco palavras. Cada desafio faz a nossa aventura avançar. Preparado?']
];
const tasks=[
{kind:'LEITURA',q:'Que palavra corresponde à imagem?',pic:'🍎',say:'maçã',opts:['maçã','mesa','mala','mota'],correct:'maçã',ok:'Muito bem! Encontrámos a palavra maçã!',no:'Quase! Ouve com atenção: maçã. Vamos tentar outra vez.'},
{kind:'SÍLABAS',q:'Escolhe as sílabas que formam PATO.',pic:'🦆',say:'pato',opts:['PA · TO','PE · TA','PO · TU','TA · PA'],correct:'PA · TO',ok:'Excelente! PA com TO forma PATO!',no:'Boa tentativa! PATO começa por PA e termina em TO.'},
{kind:'LEITURA',q:'Que palavra está na imagem?',pic:'🌙',say:'lua',opts:['lata','lua','lupa','lobo'],correct:'lua',ok:'Isso mesmo! A palavra é LUA!',no:'Vamos ouvir: lua. Consegues encontrar LUA?'},
{kind:'MATEMÁTICA',q:'O herói encontrou 7 moedas e depois mais 5. Quantas tem?',pic:'🪙',say:'sete mais cinco',opts:['10','11','12','13'],correct:'12',ok:'12 moedas! A conta está certa!',no:'Conta comigo: 7 mais 5 são 12.'},
{kind:'SÍLABAS',q:'Que palavra se forma com BO + LA?',pic:'⚽',say:'bola',opts:['bota','bala','bola','bule'],correct:'bola',ok:'Conseguimos! A última palavra do mapa!',no:'Ouve as sílabas: BO… LA… BOLA.'}
];
function speak(text){if(muted||!('speechSynthesis'in window))return;window.speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang='pt-PT';u.rate=.88;u.pitch=1.05;const voices=speechSynthesis.getVoices();const v=voices.find(x=>x.lang.toLowerCase()==='pt-pt')||voices.find(x=>x.lang.toLowerCase().startsWith('pt'));if(v)u.voice=v;speechSynthesis.speak(u)}
function resize(){const w=stage.clientWidth,h=stage.clientHeight;camera.aspect=w/h;camera.position.z=w/h<1?15:12.8;camera.position.y=w/h<1?6.2:5.2;camera.updateProjectionMatrix();renderer.setSize(w,h,false)}
new ResizeObserver(resize).observe(stage);resize();
function showIntro(){challenge.classList.add('hidden');caption.classList.remove('hidden');continueBtn.textContent=introIndex===intro.length-1?'Começar missão ➜':'Continuar ➜';speaker.textContent=intro[introIndex][0];dialogue.textContent=intro[introIndex][1];speak(intro[introIndex][1]);hint.textContent='A história avança ao teu ritmo.'}
function startTask(){caption.classList.add('hidden');challenge.classList.remove('hidden');locked=false;renderTask()}
function renderTask(){const t=tasks[step];challengeTag.textContent='DESAFIO '+(step+1)+' DE 5';challengeKind.textContent=t.kind;question.textContent=t.q;picture.textContent=t.pic;feedback.textContent='';answers.innerHTML='';t.opts.forEach(opt=>{const b=document.createElement('button');b.className='answer';b.textContent=opt;b.addEventListener('click',()=>choose(opt,b));answers.appendChild(b)});progressFill.style.width=(step/tasks.length*100)+'%';hint.textContent='Escolhe a resposta certa para ajudar a equipa.';speak(t.q)}
function choose(value,button){if(locked)return;const t=tasks[step];if(value!==t.correct){button.classList.add('wrong');feedback.textContent=t.no;heroMood='oops';hero.rotation.z=.12;speak(t.no);return}locked=true;button.classList.add('correct');[...answers.children].forEach(b=>b.disabled=true);feedback.textContent=t.ok;heroMood='cheer';speak(t.ok);challenge.classList.add('hidden');hint.textContent='A equipa celebrou! Vê o que acontece a seguir…';animateSuccess(()=>{step++;progressFill.style.width=(step/tasks.length*100)+'%';if(step<tasks.length){challenge.classList.remove('hidden');renderTask()}else finish()})}
function animateSuccess(done){actionUntil=performance.now()+1450;const start=performance.now();const tick=()=>{if(performance.now()-start<1450){requestAnimationFrame(tick)}else{heroMood='idle';hero.rotation.z=0;done()}};requestAnimationFrame(tick)}
function finish(){challenge.classList.add('hidden');chest.rotation.x=-.8;progressFill.style.width='100%';celebration.classList.remove('hidden');speak('Missão cumprida! A ilha está salva. Parabéns, explorador!')}
continueBtn.addEventListener('click',()=>{if(introIndex<intro.length-1){introIndex++;showIntro()}else startTask()});
document.querySelector('#sound-toggle').addEventListener('click',e=>{muted=!muted;e.currentTarget.textContent=muted?'🔇':'🔊';if(muted)window.speechSynthesis?.cancel();else speak(dialogue.textContent)});
document.querySelector('#restart-btn').addEventListener('click',()=>{step=0;introIndex=0;hero.position.set(-1.7,0,1.2);hero.rotation.set(0,0,0);chest.rotation.set(0,0,0);celebration.classList.add('hidden');progressFill.style.width='0%';showIntro()});
showIntro();
function animate(){requestAnimationFrame(animate);const t=clock.getElapsedTime();hero.position.y=heroMood==='cheer'?Math.abs(Math.sin(t*9))*.45:Math.sin(t*2)*.05;hero.rotation.y=Math.sin(t*.7)*.09;if(heroMood==='oops')hero.rotation.z=.12;else if(heroMood==='idle')hero.rotation.z=Math.sin(t*1.6)*.025;if(actionUntil>performance.now()){hero.rotation.y+=Math.sin(t*16)*.35;chest.position.y=.08+Math.abs(Math.sin(t*12))*.18}else if(chest.rotation.x===0)chest.position.y=0;camera.lookAt(0,1.3,-1);renderer.render(scene,camera)}
animate();
