import { vowelQuestions, syllableQuestions, wordQuestions } from './questions.js';

import * as THREE from 'three';

// Cena 3D leve para telemóveis: Carlinhos, Capitão e palmeiras.
let world3d=null, boy3d=null, captain3d=null, palm3d=null, digSpot=null;
let activeTweens=[];
function makeMaterial(color,roughness=0.9){return new THREE.MeshStandardMaterial({color,roughness});}
function addMesh(parent,geometry,material,x,y,z){const m=new THREE.Mesh(geometry,material);m.position.set(x,y,z);parent.add(m);return m;}
function makeCharacter(kind){
 const g=new THREE.Group(), boy=kind==='boy';
 const skin=makeMaterial(0xf0c69a), hair=makeMaterial(boy?0xe9bd45:0x49301f), shirt=makeMaterial(boy?0x287da0:0x8c3328), trousers=makeMaterial(boy?0x31516a:0x493d35), boot=makeMaterial(0x513827), eye=makeMaterial(0x263e50), gold=makeMaterial(0xe4b84e);
 const torso=addMesh(g,new THREE.BoxGeometry(.65,.78,.36),shirt,0,1.08,0);
 const head=addMesh(g,new THREE.SphereGeometry(.31,12,10),skin,0,1.78,0);
 addMesh(g,new THREE.SphereGeometry(.32,12,8,0,Math.PI*2,0,Math.PI*.48),hair,0,1.91,-.015);
 addMesh(g,new THREE.SphereGeometry(.075,8,6),eye,-.115,1.8,.275);
 addMesh(g,new THREE.SphereGeometry(.075,8,6),eye,.115,1.8,.275);
 const legs=[];
 for(const x of [-.19,.19]){const leg=addMesh(g,new THREE.BoxGeometry(.22,.62,.25),trousers,x,.39,0);legs.push(leg);addMesh(g,new THREE.BoxGeometry(.27,.16,.4),boot,x,.08,.07);}
 const arms=[];
 for(const x of [-.43,.43]){const arm=addMesh(g,new THREE.BoxGeometry(.18,.62,.2),shirt,x,1.12,0);arm.geometry.translate(0,-.25,0);arm.position.y=1.37;arms.push(arm);}
 if(!boy){const hat=addMesh(g,new THREE.CylinderGeometry(.28,.34,.13,10),makeMaterial(0x29252a),0,2.13,0);addMesh(g,new THREE.CylinderGeometry(.12,.12,.27,10),makeMaterial(0x29252a),0,2.29,0);addMesh(g,new THREE.BoxGeometry(.34,.08,.035),gold,0,2.19,.12);addMesh(g,new THREE.BoxGeometry(.12,.42,.12),boot,.38,.35,0);}
 else {addMesh(g,new THREE.BoxGeometry(.73,.09,.43),makeMaterial(0xc28b4c),0,1.47,0);}
 g.userData={legs,arms,torso,head,kind};return g;
}
function makePalm(){
 const g=new THREE.Group(), trunk=addMesh(g,new THREE.CylinderGeometry(.13,.22,2.7,7),makeMaterial(0x986039),0,1.25,0);trunk.rotation.z=-.12;
 for(let i=0;i<7;i++){const leaf=addMesh(g,new THREE.ConeGeometry(.16,2.1,5),makeMaterial(i%2?0x287b43:0x3c9850),0,2.65,0);leaf.rotation.z=Math.PI/2;leaf.rotation.y=i*Math.PI*2/7;leaf.position.x=Math.cos(i*Math.PI*2/7)*.78;leaf.position.z=Math.sin(i*Math.PI*2/7)*.78;leaf.rotation.x=Math.sin(i*Math.PI*2/7)*.35;g.userData.leaves = g.userData.leaves || [];g.userData.leaves.push(leaf);}
 for(let i=0;i<3;i++){const fruit=addMesh(g,new THREE.SphereGeometry(.12,8,6),makeMaterial(0x6a8738),Math.cos(i*2.1)*.25,2.45,Math.sin(i*2.1)*.25);g.add(fruit);}
 return g;
}
function setup3D(){
 const host=$('.island-scene');if(!host||world3d)return;
 host.querySelectorAll('.sea,.island-ground,.palm,.little-boy,.little-pirate,.scene-shipwreck').forEach(e=>e.style.display='none');
 const scene=new THREE.Scene();scene.background=new THREE.Color(0x83cfe0);
 const camera=new THREE.PerspectiveCamera(42,1,.1,100);camera.position.set(0,8.5,13);camera.lookAt(0,1.1,0);
 const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false});renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.domElement.className='island-3d';host.appendChild(renderer.domElement);
 scene.add(new THREE.HemisphereLight(0xdff7ff,0x80613b,2.1));const sun=new THREE.DirectionalLight(0xffedc4,2.3);sun.position.set(-4,9,6);sun.castShadow=true;scene.add(sun);
 const sand=addMesh(scene,new THREE.CircleGeometry(8,40),makeMaterial(0xe4c77e),0,-.08,0);sand.rotation.x=-Math.PI/2;
 const water=addMesh(scene,new THREE.CircleGeometry(13,40),makeMaterial(0x45afc5),0,-.18,-4);water.rotation.x=-Math.PI/2;
 palm3d=makePalm();palm3d.position.set(3.1,0,-.2);scene.add(palm3d);
 const palm2=makePalm();palm2.scale.setScalar(.78);palm2.position.set(-4,0,-1);scene.add(palm2);
 boy3d=makeCharacter('boy');boy3d.position.set(-2.8,0,1.7);scene.add(boy3d);
 captain3d=makeCharacter('captain');captain3d.scale.setScalar(.88);captain3d.position.set(-4.2,0,2.2);scene.add(captain3d);
 const mound=addMesh(scene,new THREE.SphereGeometry(.62,12,8),makeMaterial(0xc39c5d),.1,.12,2.4);mound.scale.y=.35;digSpot=mound;
 const resize=()=>{const w=host.clientWidth,h=host.clientHeight;camera.aspect=w/Math.max(1,h);camera.updateProjectionMatrix();renderer.setSize(w,h,false);};resize();new ResizeObserver(resize).observe(host);
 world3d={scene,camera,renderer};
 const clock=new THREE.Clock();
 function frame(){if(!world3d)return;const t=clock.getElapsedTime();for(const tw of activeTweens)tw.update(t);boy3d.userData.legs.forEach((l,i)=>{if(boy3d.userData.walking)l.rotation.x=Math.sin(t*11+i*Math.PI)*.48;});captain3d.rotation.y=Math.sin(t*.7)*.05;renderer.render(scene,camera);requestAnimationFrame(frame);}frame();
}
function tweenPromise(update,duration=700){return new Promise(resolve=>{const start=performance.now();const tick=now=>{const p=Math.min(1,(now-start)/duration);update(p);if(p<1)requestAnimationFrame(tick);else resolve();};requestAnimationFrame(tick);});}
async function walkBoyTo(x,z,duration=850){if(!boy3d)return;boy3d.userData.walking=true;const sx=boy3d.position.x,sz=boy3d.position.z;await tweenPromise(p=>{boy3d.position.x=sx+(x-sx)*p;boy3d.position.z=sz+(z-sz)*p;},duration);boy3d.userData.walking=false;}
async function shake3DPalm(){if(!palm3d)return;const base=palm3d.rotation.z;await tweenPromise(p=>{palm3d.rotation.z=base+Math.sin(p*Math.PI*6)*(1-p)*.22;},850);palm3d.rotation.z=base;}
async function dig3D(){if(!boy3d||!digSpot)return;await walkBoyTo(.1,2.1,700);const arm=boy3d.userData.arms[1],base=arm.rotation.x;await tweenPromise(p=>{arm.rotation.x=Math.sin(p*Math.PI*8)*.9;digSpot.scale.y=.35+Math.sin(p*Math.PI*8)*.12;},1450);arm.rotation.x=base;digSpot.scale.y=.35;$('#map-reward').textContent='🗺️';$('#map-reward').classList.add('visible');await tweenPromise(p=>{boy3d.rotation.y=p*Math.PI*2;},450);await walkBoyTo(-1.6,1.6,650);}


const $ = s => document.querySelector(s);
const screenIds=['menu-screen','story-screen','game-screen','complete-screen'];
const showScreen=id=>screenIds.forEach(s=>$('#'+s).classList.toggle('hidden',s!==id));
const SAVE_KEY='carlinhos-adventures-progress-v2';
const blankSave=()=>({completed:[],currentLevel:1});
function readSave(){try{const x=JSON.parse(localStorage.getItem(SAVE_KEY));return x&&Array.isArray(x.completed)?x:blankSave();}catch{return blankSave();}}
let save=readSave(),level=1,items=[],index=0,phase='palm',locked=false,spoken={};
function persist(){try{localStorage.setItem(SAVE_KEY,JSON.stringify(save));}catch{}renderLevels();}
function renderLevels(){
 document.querySelectorAll('.level-card[data-level]').forEach(card=>{
  const n=Number(card.dataset.level),done=save.completed.includes(n),unlocked=n===1||save.completed.includes(n-1);
  card.classList.toggle('done',done);card.classList.toggle('unlocked',unlocked);card.classList.toggle('locked',!unlocked);
  const state=card.querySelector('.level-state');if(state)state.textContent=done?'✓':unlocked?'▶':'🔒';
 });
 $('#progress-summary').textContent=save.completed.length+' / 3 concluídas';
 const next=Math.min(3,Math.max(1,save.currentLevel||1));
 $('#start-adventure').textContent=save.completed.length===3?'REVER A AVENTURA ➜':'CONTINUAR A AVENTURA ➜';
}
let ptVoice=null;
function chooseVoice(){if(!('speechSynthesis'in window))return;const vs=speechSynthesis.getVoices();ptVoice=vs.find(v=>/^pt-PT$/i.test(v.lang))||vs.find(v=>/^pt/i.test(v.lang))||null;}
if('speechSynthesis'in window){chooseVoice();speechSynthesis.addEventListener('voiceschanged',chooseVoice);}
function speak(text){if(!('speechSynthesis'in window))return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang='pt-PT';u.rate=.88;u.pitch=1.02;if(ptVoice)u.voice=ptVoice;speechSynthesis.speak(u);}
const story=[
 {kind:'wreck',speaker:'NARRADOR',avatar:'🌊',text:'Uma tempestade enorme apanhou o navio do Capitão Perna de Pau. As ondas atiraram o navio contra as rochas e todos foram parar a esta ilha. Mas o mapa do tesouro desapareceu no mar!'},
 {kind:'beach',speaker:'CAPITÃO PERNA DE PAU',avatar:'🏴‍☠️',text:'Olá, Carlinhos! Preciso de ajuda para encontrar o meu mapa. Será que me ajudas?'},
 {kind:'beach',speaker:'CARLINHOS',avatar:'🧒',text:'Claro que sim! Vamos explorar a ilha e procurar as pistas!'}
];
let storyStep=0;
function drawStory(kind){const a=$('#story-art');a.className='story-art '+(kind==='wreck'?'shipwreck':'beach');a.innerHTML=kind==='wreck'?'<img class="story-illustration" src="./assets/shipwreck.svg" alt="O navio pirata naufraga junto a uma ilha tropical"><div class="wreck-caption">O NAUFRÁGIO DO CAPITÃO PERNA DE PAU</div>':'<div class="wreck-caption">CARLINHOS ENCONTRA O CAPITÃO PERNA DE PAU</div>';}
function showStory(){const s=story[storyStep];drawStory(s.kind);$('#speaker-name').textContent=s.speaker;$('#speaker-avatar').textContent=s.avatar;$('#story-line').textContent=s.text;$('#story-next').textContent=storyStep===2?'EXPLORAR A ILHA ➜':'CONTINUAR ➜';if(storyStep===0||storyStep===1)speak(s.text);}
function startStory(){storyStep=0;showScreen('story-screen');showStory();}
$('#story-next').addEventListener('click',()=>{if(storyStep<2){storyStep++;showStory();}else{if('speechSynthesis'in window)speechSynthesis.cancel();startLevel(1);}});
function dataFor(n){return n===1?{title:'DESAFIO DAS VOGAIS',instruction:'Qual é a primeira vogal desta imagem?',items:vowelQuestions}:n===2?{title:'DESAFIO DAS SÍLABAS',instruction:'Qual é a primeira sílaba desta imagem?',items:syllableQuestions}: {title:'DESAFIO DAS PALAVRAS',instruction:'Qual é a palavra desta imagem?',items:wordQuestions};}
function startLevel(n){setup3D();level=n;items=dataFor(n).items;index=0;phase='palm';locked=false;showScreen('game-screen');$('#question-paper').classList.add('waiting');$('#question-prompt').textContent=dataFor(n).instruction;$('#challenge-title').textContent='✦ '+dataFor(n).title+' ✦';$('#question-count').textContent='1 / '+items.length;$('#question-image').textContent='🌴';$('#question-options').innerHTML='';$('#question-feedback').textContent='Abana a palmeira para começar!';$('#stage-instruction').textContent='O Carlinhos vai abanar a palmeira!';$('#shake-palm').classList.remove('hidden');$('#shake-palm').disabled=false;$('#map-reward').classList.remove('visible');}
$('#shake-palm').addEventListener('click',()=>{
 if(phase!=='palm')return;
 phase='question';$('#shake-palm').disabled=true;
 $('#stage-instruction').textContent='O Carlinhos caminha até à palmeira e abana-a!';
 (async()=>{await walkBoyTo(2.0,1.3,850);await shake3DPalm();showQuestion();})();
});
function showQuestion(){
 const q=items[index];locked=false;$('#question-paper').classList.remove('waiting');$('#question-count').textContent=(index+1)+' / '+items.length;$('#question-prompt').textContent=dataFor(level).instruction;$('#question-image').textContent=q.emoji||'❔';$('#question-feedback').textContent='Escolhe a resposta certa!';
 const opts=$('#question-options');opts.innerHTML='';
 [...q.options].sort(()=>Math.random()-.5).forEach(v=>{const b=document.createElement('button');b.type='button';b.className='answer-option';b.textContent=v;b.addEventListener('click',()=>answer(v,b));opts.appendChild(b);});
 if(!spoken[level]){spoken[level]=true;speak(dataFor(level).instruction);}
 $('#shake-palm').classList.add('hidden');$('#stage-instruction').textContent='Escolhe uma resposta no pergaminho.';
}
function answer(value,button){
 if(locked)return;const q=items[index];if(value!==q.letter){button.classList.add('wrong');$('#question-feedback').textContent='Quase! Tenta outra vez.';return;}
 locked=true;button.classList.add('correct');[...$('#question-options').children].forEach(b=>b.disabled=true);$('#question-feedback').textContent='Muito bem! Excelente trabalho!';
 setTimeout(async()=>{index++;if(index<items.length){if(index%3===0){$('#stage-instruction').textContent='O Carlinhos encontrou uma pista na areia!';await dig3D();}phase='palm';$('#question-paper').classList.add('waiting');$('#question-image').textContent='🌴';$('#question-options').innerHTML='';$('#question-feedback').textContent='Mais uma pista!';$('#stage-instruction').textContent='Abana a próxima palmeira!';$('#shake-palm').classList.remove('hidden');$('#shake-palm').disabled=false;document.querySelectorAll('.palm').forEach(p=>p.classList.remove('shaking'));}else{await dig3D();completeLevel();}},800);
}
function completeLevel(){
 save.completed=[...new Set([...save.completed,level])].sort();save.currentLevel=Math.min(3,level+1);persist();
 $('#map-reward').textContent=level===1?'🗺️':level===2?'🧩':'💰';$('#map-reward').classList.add('visible');
 const h=$('.completion-card h2'),p=$('.completion-card>p:not(.eyebrow)'),t=$('.completion-trophy');
 t.textContent=level===1?'🗺️':level===2?'🧩':'🏆';
 h.textContent=level===1?'Encontrámos a primeira parte do mapa!':level===2?'Encontrámos a segunda parte do mapa!':'O mapa está completo! O tesouro é nosso!';
 p.textContent=level===1?'O Capitão Perna de Pau vai guardar esta pista. O segredo das sílabas já está desbloqueado!':level===2?'As duas partes do mapa estão juntas. Falta descobrir as primeiras palavras!':'Parabéns, explorador! O tesouro foi encontrado e a aventura concluída!';
 $('#back-to-menu').textContent=level===3?'VOLTAR ÀS AVENTURAS':'CONTINUAR A AVENTURA';showScreen('complete-screen');
}
$('#start-adventure').addEventListener('click',()=>{const n=Math.min(3,Math.max(1,save.currentLevel||1));if(n===1&&!save.completed.includes(1))startStory();else startLevel(n);});
document.querySelectorAll('.level-card[data-level]').forEach(card=>card.addEventListener('click',()=>{const n=Number(card.dataset.level);if(n===1||save.completed.includes(n-1)){if(n===1&&!save.completed.includes(1))startStory();else startLevel(n);}}));
$('#back-to-menu').addEventListener('click',()=>{showScreen('menu-screen');renderLevels();});
renderLevels();showScreen('menu-screen');
