const $ = (selector) => document.querySelector(selector);
const menu = $("#menu-screen");
const levelsScreen = $("#levels-screen");
const storyScreen = $("#story-screen");
const quizScreen = $("#quiz-screen");
const sceneImage = $("#scene-image");
const speakerName = $("#speaker-name");
const storyLine = $("#story-line");
const nextButton = $("#story-next");
const finalNextButton = $("#final-next");
const finalWord = $("#final-word");
const finalMessage = $("#final-message");

let currentLine = 0;
let currentLineScene = 0;
let portugueseVoice = null;
let quizAnswered = false;
let currentQuestionIndex = 0;
let quizStage = 'vowels';

const vowelQuestions = [
  { vowel: "A", emoji: "✈️", word: "avião", choices: ["E", "A", "I", "O"] },
  { vowel: "E", emoji: "🐘", word: "elefante", choices: ["U", "E", "A", "O"] },
  { vowel: "I", emoji: "🏝️", word: "ilha", choices: ["I", "O", "U", "E"] },
  { vowel: "O", emoji: "🥚", word: "ovo", choices: ["A", "O", "U", "I"] },
  { vowel: "U", emoji: "🍇", word: "uvas", choices: ["O", "U", "A", "E"] }
];
const consonantQuestions = [
  { consonant: "M", emoji: "🐒", word: "macaco", choices: ["M", "P", "S", "T"] },
  { consonant: "P", emoji: "🦆", word: "pato", choices: ["S", "T", "P", "M"] },
  { consonant: "S", emoji: "🐸", word: "sapo", choices: ["M", "S", "P", "T"] },
  { consonant: "T", emoji: "🍅", word: "tomate", choices: ["P", "M", "T", "S"] },
  { consonant: "L", emoji: "🌙", word: "lua", choices: ["T", "L", "M", "P"] }
];

const finalVowelQuestions = [
 {emoji:"🦆",prompt:"P_T_",correct:"A–O",choices:["E–O","A–O","O–A","U–A"],word:"PATO"},
 {emoji:"🧳",prompt:"M_L_",correct:"A–A",choices:["O–A","E–A","A–A","U–A"],word:"MALA"},
 {emoji:"🎲",prompt:"D_D_",correct:"A–O",choices:["A–O","E–O","O–A","U–O"],word:"DADO"},
 {emoji:"🥫",prompt:"L_T_",correct:"A–A",choices:["E–A","O–A","U–A","A–A"],word:"LATA"}
];
const finalConsonantQuestions = [
 {emoji:"🦆",prompt:"Ordena as sílabas",correct:"PA–TO",choices:["TO–PA","PO–TA","PA–TO","TA–PO"],word:"PATO"},
 {emoji:"🧳",prompt:"Ordena as sílabas",correct:"MA–LA",choices:["LA–MA","MA–LA","LA–MO","MO–LA"],word:"MALA"},
 {emoji:"🎲",prompt:"Ordena as sílabas",correct:"DA–DO",choices:["DO–DA","DA–DO","DO–DE","DE–DO"],word:"DADO"},
 {emoji:"🥫",prompt:"Ordena as sílabas",correct:"LA–TA",choices:["TA–LA","LO–TA","TA–LO","LA–TA"],word:"LATA"}
];

const scenes = [
  {
    image: "./carlinhos_encontra_navio.png",
    alt: "Carlinhos encontra o navio naufragado",
    lines: [{
      speaker: "NARRADOR",
      text: "O Carlinhos estava a fazer uma viagem de barco quando, de repente, uma enorme tempestade começou! O vento ficou cada vez mais forte e as ondas não paravam de crescer. O barco acabou por naufragar e o Carlinhos foi parar a uma ilha misteriosa!"
    }]
  },
  {
    image: "./carlinhos_encontra_capitao_buggy.png",
    alt: "Carlinhos encontra o Capitão Buggy",
    lines: [
      { speaker: "CAPITÃO BUGGY", text: "HAHAHAHA! Quem és tu, pequeno intruso? Estás no território do grande Capitão Buggy!" },
      { speaker: "CARLINHOS", text: "Eu sou o Carlinhos! O meu navio naufragou. Sabes onde estamos?" },
      { speaker: "CAPITÃO BUGGY", text: "HAHA! Estás na minha ilha! E se queres sobreviver por aqui, vais precisar de muita coragem!" },
      { speaker: "CARLINHOS", text: "Coragem não me falta! Mas... podes ajudar-me a encontrar o caminho?" },
      { speaker: "CAPITÃO BUGGY", text: "HUM... Talvez! Mas primeiro temos de preparar algumas coisas. Esta ilha está cheia de segredos!" }
    ]
  },
  {
    image: "./file_00000000e5b081f4a4440b0246d80872.png",
    alt: "Capitão Buggy apresenta a ilha e as cinco palmeiras das vogais",
    lines: [{
      speaker: "CAPITÃO BUGGY",
      text: "Muito bem, Carlinhos! Esta é a primeira zona que vamos explorar. Estás a ver aquelas palmeiras? São as palmeiras das vogais! Vamos conhecê-las uma a uma!"
    }]
  },
  {
    image: "./file_0000000009a482108b16c275b43c8ae1.png",
    alt: "Capitão Buggy e Carlinhos descobrem a Floresta das Consoantes",
    lines: [{
      speaker: "CAPITÃO BUGGY",
      text: "Encontrámos metade do mapa do tesouro! Mas a aventura ainda não acabou. Para descobrir o caminho, temos agora um novo desafio: explorar a Floresta das Consoantes!"
    }]
  },
  {
    image: "./file_00000000a76c81f4a00beeb544e72766.png",
    alt: "Capitão Buggy e Carlinhos junto ao pergaminho do desafio das consoantes",
    lines: [{
      speaker: "NARRADOR",
      text: "O próximo desafio está neste pergaminho. Observa cada imagem, ouve a palavra e escolhe a consoante inicial!"
    }]
  },
  {
    image: "./file_00000000d18081f49b5df83de0a4103b.png",
    alt: "Carlinhos entrega o mapa completo ao Capitão Buggy",
    lines: [{
      speaker: "CAPITÃO BUGGY",
      text: "É o mapa do meu tesouro e só precisamos de seguir o mapa para o encontrar!"
    }]
  }
];

scenes.forEach((scene) => {
  const preload = new Image();
  preload.src = scene.image;
});

function choosePortugueseVoice() {
  if (!("speechSynthesis" in window)) return;
  const ptPT = window.speechSynthesis.getVoices()
    .filter((voice) => /^pt-PT$/i.test(voice.lang));
  portugueseVoice = ptPT.find((voice) =>
    /male|masculin|ant[oô]nio|duarte|rui|jo[aã]o/i.test(voice.name)
  ) || ptPT[0] || null;
}

if ("speechSynthesis" in window) {
  choosePortugueseVoice();
  window.speechSynthesis.addEventListener("voiceschanged", choosePortugueseVoice);
}

function speak(text) {
  if (!("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "pt-PT";
  utterance.rate = 0.94;
  utterance.pitch = 1.0;
  if (portugueseVoice) {
    utterance.voice = portugueseVoice;
    utterance.lang = portugueseVoice.lang;
  }
  window.speechSynthesis.speak(utterance);
}

function showLine() {
  const line = scenes[currentLineScene].lines[currentLine];
  speakerName.textContent = line.speaker;
  storyLine.textContent = line.text;
  nextButton.textContent = isLastLine() ? (currentLineScene === 2 ? "VER PRIMEIRA PERGUNTA　➜" : currentLineScene === 3 ? "COMEÇAR DESAFIO　➜" : currentLineScene === 5 ? "COMEÇAR TESTE FINAL　➜" : "CONTINUAR　➜") : "CONTINUAR　➜";
  speak(line.text);
}

function isLastLine() {
  return currentLine === scenes[currentLineScene].lines.length - 1;
}

function startAdventure() {
  currentLineScene = 0;
  currentLine = 0;
  quizScreen.classList.add("hidden");
  menu.classList.add("hidden");
  levelsScreen.classList.add("hidden");
  storyScreen.classList.remove("hidden");
  showScene();
}

function showScene() {
  const scene = scenes[currentLineScene];
  sceneImage.src = scene.image;
  sceneImage.alt = scene.alt;
  storyScreen.style.setProperty("--scene-bg", `url("${scene.image}")`);
  currentLine = 0;
  showLine();
}

function renderVowelQuestion() {
  const question = vowelQuestions[currentQuestionIndex];
  quizAnswered = false;
  $("#quiz-question").classList.remove("hidden");
  $("#vowel-picture").classList.remove("hidden");
  $(".vowel-options").classList.remove("hidden");
  $("#map-reward").classList.add("hidden");
  $("#continue-consonants").classList.add("hidden");
  $("#quiz-question").textContent = "Que vogal começa esta palavra?";
  $("#vowel-picture").textContent = question.emoji;
  $("#vowel-picture").setAttribute("aria-label", question.word);
  $("#quiz-feedback").textContent = "Escolhe a vogal certa!";
  const buttons = [...document.querySelectorAll(".vowel-option")];
  buttons.forEach((button, index) => {
    button.dataset.answer = question.choices[index];
    button.textContent = question.choices[index];
    button.disabled = false;
    button.classList.remove("correct", "wrong");
  });
}
function renderConsonantQuestion() {
  const question = consonantQuestions[currentQuestionIndex];
  quizAnswered = false;
  $("#quiz-question").classList.remove("hidden");
  $("#vowel-picture").classList.remove("hidden");
  $(".vowel-options").classList.remove("hidden");
  $("#map-reward").classList.add("hidden");
  $("#quiz-question").textContent = "Que consoante inicia a palavra?";
  $("#vowel-picture").textContent = question.emoji;
  $("#vowel-picture").setAttribute("aria-label", "Imagem para descobrir a palavra");
  $("#quiz-feedback").textContent = "Ouve a palavra e escolhe a consoante inicial.";
  const buttons = [...document.querySelectorAll(".vowel-option")];
  buttons.forEach((button, index) => {
    button.dataset.answer = question.choices[index];
    button.textContent = question.choices[index];
    button.disabled = false;
    button.classList.remove("correct", "wrong");
  });
  speak(question.word + ". Que consoante ouves no início?");
}

function renderFinalQuestion() {
 const syllables=quizStage==="final-consonants";
 const qs=syllables?finalConsonantQuestions:finalVowelQuestions;
 const q=qs[currentQuestionIndex];
 quizAnswered=false;
 $("#quiz-question").classList.remove("hidden");
 $("#vowel-picture").classList.remove("hidden");
 $("#vowel-picture").textContent=q.emoji;
 $("#vowel-picture").setAttribute("aria-label","Pista visual da palavra");
 finalWord.classList.toggle("hidden",syllables);
 finalWord.textContent=syllables?"":q.prompt;
 $(".vowel-options").classList.remove("hidden");
 $("#map-reward").classList.add("hidden");
 $("#continue-consonants").classList.add("hidden");
 finalNextButton.classList.add("hidden");
 finalMessage.classList.add("hidden");
 $("#quiz-question").textContent=syllables?"Ordena as sílabas para formar a palavra":"Completa a palavra com as vogais";
 $("#quiz-feedback").textContent=syllables?"Escolhe a ordem certa das sílabas.":"Que vogais faltam?";
 document.querySelectorAll(".vowel-option").forEach((b,n)=>{
  b.dataset.answer=q.choices[n];b.textContent=q.choices[n];b.disabled=false;b.classList.remove("correct","wrong");
 });
 speak(syllables?"Ordena as sílabas para formar "+q.word:"Completa as vogais da palavra "+q.word);
}
function finishFinalPart(){
 $("#quiz-question").classList.add("hidden");
 $("#vowel-picture").classList.add("hidden");
 finalWord.classList.add("hidden");
 $(".vowel-options").classList.add("hidden");
 $("#map-reward").classList.add("hidden");
 finalMessage.classList.remove("hidden");
 if(quizStage==="final-vowels"){
  quizStage="final-vowels-done";
  finalMessage.textContent="Muito bem! Terminaste a prova das vogais!";
  finalNextButton.textContent="COMEÇAR A PROVA DAS SÍLABAS ➜";
  finalNextButton.classList.remove("hidden");
  $("#quiz-feedback").textContent="Mais um desafio para encontrar o tesouro!";
  speak("Muito bem! Terminaste a prova das vogais! Agora vamos à prova das sílabas.");
 }else{
  quizStage="final-consonants-done";
  finalMessage.textContent="Parabéns! Terminaste o teste final e encontraste o tesouro!";
  finalNextButton.classList.add("hidden");
  $("#quiz-feedback").textContent="A aventura foi concluída!";
  speak("Parabéns! Terminaste o teste final e encontraste o tesouro!");
 }
}

function showQuiz(stage = "vowels") {
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  storyScreen.classList.add("hidden");
  quizScreen.classList.remove("hidden");
  quizStage = stage;
  quizScreen.classList.toggle("consonant-mode", stage === "consonants");
  quizScreen.classList.toggle("final-mode", stage.startsWith("final-"));
  currentQuestionIndex = 0;
  if (stage === "consonants") renderConsonantQuestion();
  else if (stage === "final-vowels" || stage === "final-consonants") renderFinalQuestion();
  else renderVowelQuestion();
}

function advance() {
  const scene = scenes[currentLineScene];
  if (currentLine < scene.lines.length - 1) {
    currentLine += 1;
    showLine();
    return;
  }
  if (currentLineScene < 2) {
    currentLineScene += 1;
    showScene();
    return;
  }
  if (currentLineScene === 2) {
    showQuiz("vowels");
    return;
  }
  if (currentLineScene === 3) {
    showQuiz("consonants");
    return;
  }
  if (currentLineScene === 5) {
    showQuiz("final-vowels");
    return;
  }
  showQuiz("consonants");
}

function chooseAnswer(button) {
 if(quizAnswered)return;
 const final=quizStage==="final-vowels"||quizStage==="final-consonants";
 const cons=quizStage==="consonants";
 const qs=quizStage==="final-vowels"?finalVowelQuestions:quizStage==="final-consonants"?finalConsonantQuestions:cons?consonantQuestions:vowelQuestions;
 const q=qs[currentQuestionIndex];
 const answer=final?q.correct:cons?q.consonant:q.vowel;
 if(button.dataset.answer===answer){
  quizAnswered=true;button.classList.add("correct");
  document.querySelectorAll(".vowel-option").forEach(b=>b.disabled=true);
  const msg=final?"Muito bem! "+q.word+" está correto!":cons?"Muito bem! "+q.word+" começa pela consoante "+answer+"!":"Muito bem! "+q.word+" começa pela vogal "+answer+"!";
  $("#quiz-feedback").textContent=msg;speak(msg);
  window.setTimeout(()=>{
   if(currentQuestionIndex<qs.length-1){
    currentQuestionIndex++;
    if(final)renderFinalQuestion();else if(cons)renderConsonantQuestion();else renderVowelQuestion();
   }else if(final)finishFinalPart();
   else{
    $("#quiz-question").textContent=cons?"Encontraste a segunda parte do mapa!":"Encontraste a primeira parte do mapa!";
    $("#vowel-picture").classList.add("hidden");$(".vowel-options").classList.add("hidden");
    $("#map-reward").classList.remove("hidden");$("#map-reward").classList.toggle("second-piece",cons);
    $("#map-reward").setAttribute("aria-label",cons?"Segunda parte do mapa do tesouro":"Primeira parte do mapa do tesouro");
    $("#continue-consonants").classList.remove("hidden");
    $("#continue-consonants").textContent=cons?"VER O MAPA COMPLETO ➜":"CONTINUAR PARA AS CONSOANTES ➜";
    $("#quiz-feedback").textContent=cons?"Excelente! Encontraste a segunda parte do mapa do tesouro!":"Muito bem! Encontraste a primeira parte do mapa!";
    speak(cons?"Excelente! Encontraste a segunda parte do mapa do tesouro!":"Muito bem! Encontraste a primeira parte do mapa do tesouro!");
   }
  },1500);
 }else{
  button.classList.add("wrong");$("#quiz-feedback").textContent="Quase! Ouve novamente e tenta outra vez.";
  speak("Quase! Ouve novamente e tenta outra vez.");window.setTimeout(()=>button.classList.remove("wrong"),650);
 }
}

  if (quizAnswered) return;
  const isConsonants = quizStage === "consonants";
  const question = isConsonants ? consonantQuestions[currentQuestionIndex] : vowelQuestions[currentQuestionIndex];
  const answer = isConsonants ? question.consonant : question.vowel;
  if (button.dataset.answer === answer) {
    quizAnswered = true;
    button.classList.add("correct");
    document.querySelectorAll(".vowel-option").forEach((option) => option.disabled = true);
    const message = isConsonants
      ? "Muito bem! " + question.word + " começa pela consoante " + answer + "!"
      : "Muito bem! " + question.word + " começa pela vogal " + answer + "!";
    $("#quiz-feedback").textContent = message;
    speak(message);
    window.setTimeout(() => {
      const questions = isConsonants ? consonantQuestions : vowelQuestions;
      if (currentQuestionIndex < questions.length - 1) {
        currentQuestionIndex += 1;
        if (isConsonants) renderConsonantQuestion(); else renderVowelQuestion();
      } else {
        $("#quiz-question").textContent = isConsonants ? "Encontraste a segunda parte do mapa!" : "Encontraste a primeira parte do mapa!";
        $("#vowel-picture").classList.add("hidden");
        $(".vowel-options").classList.add("hidden");
        $("#map-reward").classList.remove("hidden");
        $("#map-reward").classList.toggle("second-piece", isConsonants);
        $("#map-reward").setAttribute("aria-label", isConsonants ? "Segunda parte do mapa do tesouro" : "Primeira parte do mapa do tesouro");
        $("#continue-consonants").classList.remove("hidden");
        $("#continue-consonants").textContent = isConsonants ? "VER O MAPA COMPLETO ➜" : "CONTINUAR PARA AS CONSOANTES ➜";
        $("#quiz-feedback").textContent = isConsonants
          ? "Excelente! Encontraste a segunda parte do mapa do tesouro!"
          : "Muito bem! Encontraste a primeira parte do mapa!";
        speak(isConsonants ? "Excelente! Encontraste a segunda parte do mapa do tesouro!" : "Muito bem! Encontraste a primeira parte do mapa do tesouro!");
      }
    }, 1500);
  } else {
    button.classList.add("wrong");
    $("#quiz-feedback").textContent = "Quase! Ouve novamente e tenta outra vez.";
    speak("Quase! Ouve novamente e tenta outra vez.");
    window.setTimeout(() => button.classList.remove("wrong"), 650);
  }
}

$("#start-adventure").addEventListener("click", startAdventure);
$("#open-levels").addEventListener("click", () => {
  menu.classList.add("hidden");
  levelsScreen.classList.remove("hidden");
});
$("#levels-back").addEventListener("click", () => {
  levelsScreen.classList.add("hidden");
  menu.classList.remove("hidden");
});
$("#buggy-world").addEventListener("click", startAdventure);
nextButton.addEventListener("pointerup", (event) => { event.preventDefault(); advance(); });
$("#replay-voice").addEventListener("click", () => {
  const line = scenes[currentLineScene].lines[currentLine];
  speak(line.text);
});
document.querySelectorAll(".vowel-option").forEach((button) => {
  button.addEventListener("click", () => chooseAnswer(button));
});
finalNextButton.addEventListener("click",()=>{if(quizStage==="final-vowels-done")showQuiz("final-consonants");});
$("#continue-consonants").addEventListener("click", () => {
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  quizScreen.classList.add("hidden");
  storyScreen.classList.remove("hidden");
  currentLineScene = quizStage === "consonants" ? 5 : 3;
  currentLine = 0;
  showScene();
});


document.addEventListener("visibilitychange", () => {
  if (document.hidden && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
});
