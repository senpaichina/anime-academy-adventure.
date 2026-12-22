import { vowelQuestions, syllableQuestions, wordQuestions } from './questions.js';

const $ = selector => document.querySelector(selector);
const screens = ['menu-screen','story-screen','game-screen','complete-screen'];
const showScreen = id => screens.forEach(name => $('#'+name).classList.toggle('hidden',name!==id));
const SAVE_KEY = 'carlinhos-adventures-progress-v1';
const readSave = () => { try { return JSON.parse(localStorage.getItem(SAVE_KEY)) || {completed:[],currentLevel:1}; } catch { return {completed:[],currentLevel:1}; } };
let save = readSave();
let currentQuestions = [];
let questionIndex = 0;
let storyStep = 0;
let voice = null;
let introRead = false;
let locked = false;

function persist(){ localStorage.setItem(SAVE_KEY,JSON.stringify(save)); renderLevels(); }
function renderLevels(){
 const completed = save.completed || [];
 document.querySelectorAll('.level-card[data-level]').forEach(card=>{
   const level=Number(card.dataset.level),done=completed.includes(level),unlocked=level===1||completed.includes(level-1);
   card.classList.toggle('done',done);card.classList.toggle('unlocked',unlocked);card.classList.toggle('locked',!unlocked);
   const state=card.querySelector('.level-state');if(state)state.textContent=done?'✓':unlocked?'▶':'🔒';
 });
 $('#progress-summary').textContent=completed.length+' / 3 concluídas';
}
function chooseVoice(){
 if(!('speechSynthesis' in window))return;
 const voices=speechSynthesis.getVoices();
 voice=voices.find(v=>/^pt-PT$/i.test(v.lang))||voices.find(v=>/^pt/i.test(v.lang))||null;
}
if('speechSynthesis' in window){chooseVoice();speechSynthesis.addEventListener('voiceschanged',chooseVoice);}
function speak(text,done){
 if(!('speechSynthesis' in window)){done?.();return;}
 speechSynthesis.cancel();
 const utterance=new SpeechSynthesisUtterance(text);utterance.lang='pt-PT';utterance.rate=.9;utterance.pitch=1.02;if(voice)utterance.voice=voice;
 if(done)utterance.onend=done;speechSynthesis.speak(utterance);
}
const storyLines=[
 {kind:'wreck',speaker:'NARRADOR',avatar:'🌊',text:'Uma grande tempestade apanhou o navio do Capitão Buggy. O barco foi levado pelas ondas até uma ilha desconhecida!'},
 {kind:'beach',speaker:'CAPITÃO BUGGY',avatar:'🏴‍☠️',text:'Ufa! Ainda bem que cheguei à praia. Mas perdi o meu mapa do tesouro durante o naufrágio!'},
 {kind:'beach',speaker:'CARLINHOS',avatar:'🧒',text:'Eu ajudo-te, Capitão Buggy! Vamos procurar o mapa pela ilha!'}
];
function drawStoryArt(kind){
 const art=$('#story-art');art.className='story-art '+(kind==='wreck'?'shipwreck':'beach');
 art.innerHTML=kind==='wreck'?'<div class="wreck-ship">⛵</div><div class="wreck-caption">O NAUFRÁGIO DO CAPITÃO BUGGY</div>':'<div class="wreck-caption">UMA NOVA AVENTURA COMEÇA NA PRAIA</div>';
}
function showStoryStep(){
 const item=storyLines[storyStep];drawStoryArt(item.kind);
 $('#speaker-name').textContent=item.speaker;$('#speaker-avatar').textContent=item.avatar;$('#story-line').textContent=item.text;
 $('#story-next').textContent=storyStep===storyLines.length-1?'EXPLORAR A ILHA ➜':'CONTINUAR ➜';
 if(storyStep===0||storyStep===1){speak(item.text);}
}
function startStory(){storyStep=0;showScreen('story-screen');showStoryStep();}
$('#story-next').addEventListener('click',()=>{
 if(storyStep<storyLines.length-1){storyStep++;showStoryStep();return;}
 if('speechSynthesis' in window)speechSynthesis.cancel();
 startLevelOne();
});
function startLevelOne(){
 currentQuestions=vowelQuestions.filter((q,i,arr)=>arr.findIndex(x=>x.letter===q.letter)===i).slice(0,5);
 questionIndex=0;introRead=false;showScreen('game-screen');showQuestion();
}
function showQuestion(){
 locked=false;const q=currentQuestions[questionIndex];
 $('#question-count').textContent=(questionIndex+1)+' / '+currentQuestions.length;
 $('#question-prompt').textContent='Qual é a primeira vogal desta imagem?';
 $('#question-image').textContent=q.emoji;
 $('#question-feedback').textContent='Escolhe a resposta certa!';
 const options=$('#question-options');options.innerHTML='';
 [...q.options].sort(()=>Math.random()-.5).forEach(option=>{
  const button=document.createElement('button');button.className='answer-option';button.textContent=option;
  button.addEventListener('click',()=>answer(option,button));options.appendChild(button);
 });
 if(!introRead){introRead=true;speak('Qual é a primeira vogal desta imagem?');}
}
function answer(option,button){
 if(locked)return;const q=currentQuestions[questionIndex];
 if(option!==q.letter){button.classList.add('wrong');$('#question-feedback').textContent='Quase! Tenta outra vez.';return;}
 locked=true;button.classList.add('correct');[...$('#question-options').children].forEach(b=>b.disabled=true);
 $('#question-feedback').textContent='Muito bem! Encontraste a vogal '+q.letter+'!';
 setTimeout(()=>{questionIndex++;if(questionIndex<currentQuestions.length)showQuestion();else completeLevelOne();},850);
}
function completeLevelOne(){
 save.completed=[...new Set([...(save.completed||[]),1])];save.currentLevel=2;persist();showScreen('complete-screen');
}
$('#start-adventure').addEventListener('click',startStory);
document.querySelectorAll('.level-card.unlocked').forEach(card=>card.addEventListener('click',()=>{
 if(Number(card.dataset.level)===1)startStory();
}));
document.querySelectorAll('.level-card').forEach(card=>card.addEventListener('click',()=>{
 if(card.classList.contains('unlocked')&&Number(card.dataset.level)===1)startStory();
}));
$('#back-to-menu').addEventListener('click',()=>{showScreen('menu-screen');renderLevels();});
renderLevels();showScreen('menu-screen');
