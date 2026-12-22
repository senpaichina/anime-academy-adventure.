import { vowelQuestions, syllableQuestions, wordQuestions } from './questions.js';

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
 {kind:'wreck',speaker:'NARRADOR',avatar:'🌊',text:'Uma tempestade levou o navio do Capitão Buggy até esta ilha. O mapa do tesouro desapareceu no mar!'},
 {kind:'beach',speaker:'CAPITÃO BUGGY',avatar:'🏴‍☠️',text:'Olá, Carlinhos! Preciso de ajuda para encontrar o meu mapa. Será que me ajudas?'},
 {kind:'beach',speaker:'CARLINHOS',avatar:'🧒',text:'Claro que sim! Vamos explorar a ilha e procurar as pistas!'}
];
let storyStep=0;
function drawStory(kind){const a=$('#story-art');a.className='story-art '+(kind==='wreck'?'shipwreck':'beach');a.innerHTML=kind==='wreck'?'<div class="wreck-ship">⛵</div><div class="wreck-caption">O NAUFRÁGIO DO CAPITÃO BUGGY</div>':'<div class="wreck-caption">CARLINHOS ENCONTRA O CAPITÃO BUGGY</div>';}
function showStory(){const s=story[storyStep];drawStory(s.kind);$('#speaker-name').textContent=s.speaker;$('#speaker-avatar').textContent=s.avatar;$('#story-line').textContent=s.text;$('#story-next').textContent=storyStep===2?'EXPLORAR A ILHA ➜':'CONTINUAR ➜';if(storyStep===0||storyStep===1)speak(s.text);}
function startStory(){storyStep=0;showScreen('story-screen');showStory();}
$('#story-next').addEventListener('click',()=>{if(storyStep<2){storyStep++;showStory();}else{if('speechSynthesis'in window)speechSynthesis.cancel();startLevel(1);}});
function dataFor(n){return n===1?{title:'DESAFIO DAS VOGAIS',instruction:'Qual é a primeira vogal desta imagem?',items:vowelQuestions}:n===2?{title:'DESAFIO DAS SÍLABAS',instruction:'Qual é a primeira sílaba desta imagem?',items:syllableQuestions}: {title:'DESAFIO DAS PALAVRAS',instruction:'Qual é a palavra desta imagem?',items:wordQuestions};}
function startLevel(n){level=n;items=dataFor(n).items;index=0;phase='palm';locked=false;showScreen('game-screen');$('#question-paper').classList.add('waiting');$('#question-prompt').textContent=dataFor(n).instruction;$('#challenge-title').textContent='✦ '+dataFor(n).title+' ✦';$('#question-count').textContent='1 / '+items.length;$('#question-image').textContent='🌴';$('#question-options').innerHTML='';$('#question-feedback').textContent='Abana a palmeira para começar!';$('#stage-instruction').textContent='O Carlinhos vai abanar a palmeira!';$('#shake-palm').classList.remove('hidden');$('#shake-palm').disabled=false;$('#map-reward').classList.remove('visible');}
$('#shake-palm').addEventListener('click',()=>{
 if(phase!=='palm')return;phase='question';$('#shake-palm').disabled=true;$('#stage-instruction').textContent='Uma pergunta caiu da palmeira!';document.querySelector('.palm-one').classList.add('shaking');document.querySelector('.palm-two').classList.add('shaking');
 setTimeout(()=>{document.querySelectorAll('.palm').forEach(p=>p.classList.remove('shaking'));showQuestion();},650);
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
 setTimeout(()=>{index++;if(index<items.length){phase='palm';$('#question-paper').classList.add('waiting');$('#question-image').textContent='🌴';$('#question-options').innerHTML='';$('#question-feedback').textContent='Mais uma pista!';$('#stage-instruction').textContent='Abana a próxima palmeira!';$('#shake-palm').classList.remove('hidden');$('#shake-palm').disabled=false;document.querySelectorAll('.palm').forEach(p=>p.classList.remove('shaking'));}else completeLevel();},800);
}
function completeLevel(){
 save.completed=[...new Set([...save.completed,level])].sort();save.currentLevel=Math.min(3,level+1);persist();
 $('#map-reward').textContent=level===1?'🗺️':level===2?'🧩':'💰';$('#map-reward').classList.add('visible');
 const h=$('.completion-card h2'),p=$('.completion-card>p:not(.eyebrow)'),t=$('.completion-trophy');
 t.textContent=level===1?'🗺️':level===2?'🧩':'🏆';
 h.textContent=level===1?'Encontrámos a primeira parte do mapa!':level===2?'Encontrámos a segunda parte do mapa!':'O mapa está completo! O tesouro é nosso!';
 p.textContent=level===1?'O Capitão Buggy vai guardar esta pista. O segredo das sílabas já está desbloqueado!':level===2?'As duas partes do mapa estão juntas. Falta descobrir as primeiras palavras!':'Parabéns, explorador! O tesouro foi encontrado e a aventura concluída!';
 $('#back-to-menu').textContent=level===3?'VOLTAR ÀS AVENTURAS':'CONTINUAR A AVENTURA';showScreen('complete-screen');
}
$('#start-adventure').addEventListener('click',()=>{const n=Math.min(3,Math.max(1,save.currentLevel||1));if(n===1&&!save.completed.includes(1))startStory();else startLevel(n);});
document.querySelectorAll('.level-card[data-level]').forEach(card=>card.addEventListener('click',()=>{const n=Number(card.dataset.level);if(n===1||save.completed.includes(n-1)){if(n===1&&!save.completed.includes(1))startStory();else startLevel(n);}}));
$('#back-to-menu').addEventListener('click',()=>{showScreen('menu-screen');renderLevels();});
renderLevels();showScreen('menu-screen');
