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
const quizBackground = $(".quiz-background");
const kairoVideoScreen = $("#kairo-video-screen");
const kairoVideo = null;
const kairoSceneImage = $("#kairo-scene-image");
const kairoSpeaker = $("#kairo-speaker");
const kairoDialogue = $("#kairo-dialogue");
const kairoImageFiles = ["1798075152403.jpg","1798075157969.jpg","1798075161820.jpg","1798075165333.jpg","1798075168684.jpg","1798075171913.jpg","1798075187734.jpg","1798075193896.jpg","1798075200365.jpg"];
const kairoSceneStarts = [0,4,7,10,18,21,26,29,33];
const kairoSceneEnds = [4,7,10,18,21,26,29,33,36];
let kairoTimers = [];
const kairoVoiceLines = [
  { at: 4, speaker: "ALUNO", text: "Olhem para o céu!" },
  { at: 7, speaker: "CARLINHOS", text: "Aí vou eu!" },
  { at: 10, speaker: "ALUNO", text: "Ai, as minhas costas!" },
  { at: 12.7, speaker: "CARLINHOS", text: "Desculpa, o chão apareceu depressa." },
  { at: 15.2, speaker: "ALUNO", text: "Vejo estrelas em ponto grande." },
  { at: 18, speaker: "SENSEI KAIRO", text: "Parece que és tu o meu novo aprendiz." },
  { at: 21, speaker: "CARLINHOS", text: "A sério? Para mim?" },
  { at: 23.3, speaker: "SENSEI KAIRO", text: "Veste lá isto e anda!" },
  { at: 26, speaker: "CARLINHOS", text: "Espera, não me puxes assim!" },
  { at: 29, speaker: "SENSEI KAIRO", text: "JÁ ESTÁS ATRASADO PARA A PRIMEIRA LIÇÃO!" },
  { at: 33, speaker: "CARLINHOS", text: "Aterrei na arena grande!" }
];
let kairoVoicesPlayed = new Set();

let currentLine = 0;
let currentLineScene = 0;
let portugueseVoice = null;
let quizAnswered = false;
let currentQuestionIndex = 0;
let finalVowelStepIndex = 0;
let quizStage = 'vowels';
let armorQuestionIndex = 0;
const armorQuestions = [
  { prompt: "3 + 2 = ?", correct: "5", choices: ["4", "5", "6", "7"] },
  { prompt: "7 - 3 = ?", correct: "4", choices: ["3", "4", "5", "6"] },
  { prompt: "4 + 5 = ?", correct: "9", choices: ["8", "9", "10", "11"] },
  { prompt: "10 - 6 = ?", correct: "4", choices: ["3", "4", "5", "6"] },
  { prompt: "6 + 3 = ?", correct: "9", choices: ["7", "8", "9", "10"] },
  { prompt: "12 - 5 = ?", correct: "7", choices: ["6", "7", "8", "9"] },
  { prompt: "8 + 4 = ?", correct: "12", choices: ["10", "11", "12", "13"] },
  { prompt: "15 - 7 = ?", correct: "8", choices: ["7", "8", "9", "10"] },
  { prompt: "9 + 6 = ?", correct: "15", choices: ["13", "14", "15", "16"] },
  { prompt: "18 - 9 = ?", correct: "9", choices: ["7", "8", "9", "10"] }
];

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
 {emoji:"🦆",prompt:"P_T_",word:"PATO",missingIndices:[1,3],choices:[["E","A","I","O","U"],["O","A","U","E","I"]]},
 {emoji:"🧳",prompt:"M_L_",word:"MALA",missingIndices:[1,3],choices:[["U","A","E","O","I"],["E","A","O","U","I"]]},
 {emoji:"🎲",prompt:"D_D_",word:"DADO",missingIndices:[1,3],choices:[["A","E","I","O","U"],["U","O","E","A","I"]]},
 {emoji:"🥫",prompt:"L_T_",word:"LATA",missingIndices:[1,3],choices:[["O","A","I","U","E"],["A","E","U","I","O"]]}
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
    image: "./file_00000000ff1c9243880867352b4832e7.png",
    alt: "Capitão Buggy e Carlinhos junto ao pergaminho do desafio das consoantes",
    lines: [{
      speaker: "NARRADOR",
      text: "O próximo desafio está neste pergaminho. Observa cada imagem, ouve a palavra e escolhe a consoante inicial!"
    }]
  },
  {
    image: "./file_000000009e4891f49a5dd57303d0646a.png",
    alt: "Carlinhos entrega o mapa completo ao Capitão Buggy",
    lines: [{
      speaker: "CAPITÃO BUGGY",
      text: "É o mapa do meu tesouro e só precisamos de seguir o mapa para o encontrar!"
    }]
  },
  {
    image: "./file_000000006aac91f4b17996b766af493d.png",
    alt: "A recompensa final de Carlinhos",
    lines: [
      { speaker: "CAPITÃO BUGGY", text: "Conseguimos, Carlinhos! Graças à tua ajuda, encontrei o meu tesouro! Obrigado, companheiro!" },
      { speaker: "CAPITÃO BUGGY", text: "E como recompensa pela tua coragem, quero oferecer-te esta armadura especial. É tua!" },
      { speaker: "NARRADOR", text: "Mas será que o Carlinhos consegue usar esta armadura? Isso fica para a próxima aventura!" }
    ]
  },
  {
    image: "./file_000000008cac91f49a8f6a1f0bf69d71.png",
    alt: "Carlinhos tenta vestir a armadura de metal enquanto o Capitão Buggy se diverte",
    lines: [
      { speaker: "CAPITÃO BUGGY", text: "HAHAHA! Essa armadura é feita para um verdadeiro cavaleiro! Vamos ver se consegues aguentar com o peso!" },
      { speaker: "CARLINHOS", text: "É pesada... mas não vou desistir! Vou provar que consigo!" },
      { speaker: "NARRADOR", text: "Ajuda o Carlinhos a levantar a armadura, manter o equilíbrio e dar os primeiros passos!" }
    ]
  },
  {
    image: "./file_00000000812c91f4b3c5488a7b9f50f9.png",
    alt: "Carlinhos celebra a armadura melhorada, despede-se do Capitão Buggy e recebe um novo barco para partir para outro mundo",
    lines: [
      { speaker: "NARRADOR", text: "CONSEGUISTE! Depois de tantas contas e muito treino, o Carlinhos conquistou uma armadura melhorada!" },
      { speaker: "CAPITÃO BUGGY", text: "HAHAHA! Fizeste por merecer, Carlinhos! E tenho mais uma surpresa para ti: aquele barco é teu!" },
      { speaker: "CARLINHOS", text: "Um barco novo? Obrigado, Capitão Buggy! Nunca me vou esquecer desta aventura!" },
      { speaker: "CAPITÃO BUGGY", text: "Está na hora de zarpar, pequeno cavaleiro! Que os ventos te levem a um novo mundo!" },
      { speaker: "NARRADOR", text: "O Carlinhos despede-se do Capitão Buggy, sobe a bordo e prepara-se para descobrir uma nova aventura!" }
    ]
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
  if (!("speechSynthesis" in window)) return Promise.resolve();
  window.speechSynthesis.cancel();
  return new Promise(resolve => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "pt-PT";
    utterance.rate = 0.94;
    utterance.pitch = 1.0;
    if (portugueseVoice) {
      utterance.voice = portugueseVoice;
      utterance.lang = portugueseVoice.lang;
    }
    utterance.onend = resolve;
    utterance.onerror = resolve;
    window.speechSynthesis.speak(utterance);
  });
}

function showLine() {
  const line = scenes[currentLineScene].lines[currentLine];
  speakerName.textContent = line.speaker;
  storyLine.textContent = line.text;
  nextButton.textContent = isLastLine() ? (currentLineScene === 2 ? "VER PRIMEIRA PERGUNTA　➜" : currentLineScene === 3 ? "COMEÇAR DESAFIO　➜" : currentLineScene === 5 ? "COMEÇAR TESTE FINAL　➜" : currentLineScene === 6 ? "COMEÇAR A PROVA DA ARMADURA　➜" : currentLineScene === 7 ? "COMEÇAR O DESAFIO　➜" : currentLineScene === 8 ? "VOLTAR AO INÍCIO　➜" : "CONTINUAR　➜") : "CONTINUAR　➜";
  speak(line.text);
}

function isLastLine() {
  return currentLine === scenes[currentLineScene].lines.length - 1;
}

function clearKairoTimers() {
  kairoTimers.forEach((timer) => window.clearTimeout(timer));
  kairoTimers = [];
}
function showKairoScene(index) {
  const stage = $("#kairo-image-stage");
  stage.dataset.action = ["portal","portal-open","fall","dizzy","approach","outfit","grab","launch","landing"][index];
  stage.querySelectorAll(".kairo-fx").forEach((node) => node.remove());
  if (index === 3) {
    const orbit = document.createElement("div");
    orbit.className = "kairo-fx kairo-star-orbit";
    orbit.setAttribute("aria-hidden", "true");
    ["✦","✧","★","✦"].forEach((star, n) => {
      const item = document.createElement("span");
      item.textContent = star;
      item.className = "kairo-orbit-star star-" + n;
      orbit.appendChild(item);
    });
    stage.appendChild(orbit);
  }
  if (index === 2 || index === 7 || index === 8) {
    const motion = document.createElement("div");
    motion.className = "kairo-fx kairo-motion-lines " + (index === 2 ? "fall-lines" : index === 7 ? "launch-lines" : "landing-dust");
    motion.setAttribute("aria-hidden", "true");
    stage.appendChild(motion);
  }
  if (index === 7) {
    const aura = document.createElement("div");
    aura.className = "kairo-fx kairo-launch-aura";
    aura.setAttribute("aria-hidden", "true");
    stage.appendChild(aura);
  }
  kairoSceneImage.className = "kairo-scene-image action-" + index;
  kairoSceneImage.style.opacity = "0";
  kairoSceneImage.src = "./" + kairoImageFiles[index];
  kairoSceneImage.style.setProperty("--kairo-pan-x", index % 2 === 0 ? "-1.1%" : "1.1%");
  kairoSceneImage.style.setProperty("--kairo-pan-y", index % 3 === 0 ? "-0.7%" : "0.4%");
  kairoSceneImage.style.animation = "none";
  void kairoSceneImage.offsetWidth;
  const action = index === 2 ? "kairoFallIn" : index === 7 ? "kairoLaunchIn" : index === 8 ? "kairoLandingIn" : "kairoCinematicIn";
  kairoSceneImage.style.animation = action + " " + [4,3,3,8,3,5,3,4,3][index] + "s cubic-bezier(.2,.65,.25,1) forwards";
  window.requestAnimationFrame(() => { kairoSceneImage.style.opacity = "1"; });
}
function waitKairo(ms) {
  return new Promise(resolve => window.setTimeout(resolve, ms));
}
function playKairoLine(line) {
  return new Promise(resolve => {
    const utterance = new SpeechSynthesisUtterance(line.text);
    utterance.lang = "pt-PT";
    utterance.rate = line.speaker === "SENSEI KAIRO" ? 0.96 : 0.94;
    utterance.pitch = line.speaker === "SENSEI KAIRO" ? 0.78 : line.speaker === "ALUNO" ? 1.12 : 1.0;
    if (portugueseVoice && /^pt-PT$/i.test(portugueseVoice.lang)) utterance.voice = portugueseVoice;
    utterance.onstart = () => {
      kairoSpeaker.textContent = line.speaker;
      kairoDialogue.textContent = "«" + line.text + "»";
    };
    utterance.onend = resolve;
    utterance.onerror = resolve;
    window.speechSynthesis.speak(utterance);
  });
}
async function runKairoSequence() {
  const groups = [
    { image: 0, lines: [], minimum: 4000 },
    { image: 1, lines: [0], minimum: 3000 },
    { image: 2, lines: [1], minimum: 3000 },
    { image: 3, lines: [2,3,4], minimum: 8000 },
    { image: 4, lines: [5], minimum: 3000 },
    { image: 5, lines: [6,7], minimum: 5000 },
    { image: 6, lines: [8], minimum: 3000 },
    { image: 7, lines: [9], minimum: 4000 },
    { image: 8, lines: [10], minimum: 3000 }
  ];
  for (const group of groups) {
    if (kairoVideoScreen.classList.contains("hidden")) return;
    showKairoScene(group.image);
    kairoSpeaker.textContent = "";
    kairoDialogue.textContent = "";
    const started = Date.now();
    for (const lineIndex of group.lines) {
      await playKairoLine(kairoVoiceLines[lineIndex]);
    }
    const remaining = group.minimum - (Date.now() - started);
    if (remaining > 0) await waitKairo(remaining);
  }
  finishKairoVideoAfterDialogue();
}
function startKairoWorld() {
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  clearKairoTimers();
  menu.classList.add("hidden");
  levelsScreen.classList.add("hidden");
  storyScreen.classList.add("hidden");
  quizScreen.classList.add("hidden");
  kairoSpeaker.textContent = "";
  kairoDialogue.textContent = "";
  kairoVideoScreen.style.display = "flex";
  kairoVideoScreen.classList.remove("hidden");
  kairoImageFiles.forEach((file) => { const img = new Image(); img.src = "./" + file; });
  runKairoSequence();
}

/* Primeiro treino do Mundo do Sensei Kairo: ouvir o som e tocar na pedra certa. */
const kairoChallengeScreen = $("#kairo-challenge-screen");
const kairoLesson = $("#kairo-lesson");
const kairoExercise = $("#kairo-exercise");
const kairoFeedback = $("#kairo-feedback");
const kairoStoneButtons = [...document.querySelectorAll("#kairo-exercise .kairo-stone")];
const kairoPictureExercise = $("#kairo-picture-exercise");
const kairoPictureClue = $("#kairo-picture-clue");
const kairoPictureButtons = [...document.querySelectorAll("#kairo-picture-options .kairo-stone")];
const kairoPictureQuestions = [
  { image: "💍", alt: "anel", word: "anel", letter: "A", options: ["E","A","U"] },
  { image: "🪥", alt: "escova", word: "escova", letter: "E", options: ["I","E","O"] },
  { image: "🏝️", alt: "ilha", word: "ilha", letter: "I", options: ["A","I","U"] },
  { image: "👓", alt: "óculos", word: "óculos", letter: "O", options: ["U","O","E"] },
  { image: "🍇", alt: "uva", word: "uva", letter: "U", options: ["A","U","I"] }
];
let kairoPictureIndex = 0;
let kairoPictureLocked = false;
const kairoVowels = [
  { sound: "á", letter: "A", options: ["E","A","I"] },
  { sound: "é", letter: "E", options: ["E","O","U"] },
  { sound: "i", letter: "I", options: ["A","I","O"] },
  { sound: "ó", letter: "O", options: ["U","E","O"] },
  { sound: "u", letter: "U", options: ["I","A","U"] }
];
let kairoChallengeIndex = 0;
let kairoChallengeLocked = false;

function startKairoChallenge() {
  kairoChallengeScreen.classList.remove("hidden");
  kairoLesson.classList.remove("hidden");
  kairoExercise.classList.add("hidden");
  kairoPictureExercise.classList.add("hidden");
  $("#kairo-challenge-complete").classList.add("hidden");
  kairoChallengeIndex = 0;
  kairoPictureIndex = 0;
  kairoFeedback.textContent = "Primeiro, vamos conhecer os sons das vogais.";
  speak("Bem-vindo ao treino, Carlinhos! Estas são as vogais. Á, é, i, ó, u. Toca em cada pedra para ouvires o som.");
}
const kairoStoneImages = {
  A: "./1798118197340.png",
  E: "./1798118199492.png",
  I: "./1798118202143.png",
  O: "./1798118204547.png",
  U: "./1798118381859.png"
};
function playKairoVowelLesson(button) {
  const vowel = button.dataset.vowel;
  document.querySelectorAll(".kairo-lesson-stone").forEach(b => b.classList.remove("lesson-active"));
  button.classList.add("lesson-active");
  const sound = kairoVowels.find(v => v.letter === vowel).sound;
  speak(sound);
}
function beginKairoExercise() {
  kairoLesson.classList.add("hidden");
  kairoExercise.classList.remove("hidden");
  kairoChallengeIndex = 0;
  renderKairoChallenge();
}
function renderKairoChallenge() {
  kairoChallengeLocked = false;
  const q = kairoVowels[kairoChallengeIndex];
  $("#kairo-round").textContent = "TREINO " + (kairoChallengeIndex + 1) + " / " + kairoVowels.length;
  kairoFeedback.textContent = "Ouve o Sensei e toca na pedra com a vogal certa.";
  kairoStoneButtons.forEach((button, index) => {
    const letter = q.options[index];
    button.dataset.answer = letter;
    const label = button.querySelector(".stone-letter");
    if (label) label.textContent = letter;
    const picture = button.querySelector("img");
    if (picture) picture.src = kairoStoneImages[letter];
    button.setAttribute("aria-label", "Pedra com a vogal " + letter);
    button.disabled = false;
    button.classList.remove("stone-correct","stone-wrong","stone-active");
  });
  kairoStoneButtons.forEach(button => button.disabled = true);
  speak(q.sound).then(() => {
    if (!kairoChallengeLocked) kairoStoneButtons.forEach(button => button.disabled = false);
  });
}
function chooseKairoStone(button) {
  if (kairoChallengeLocked || button.disabled) return;
  const q = kairoVowels[kairoChallengeIndex];
  if (button.dataset.answer !== q.letter) {
    button.classList.add("stone-wrong");
    kairoFeedback.textContent = "Escuta outra vez. O Sensei dá-te uma pista!";
    speak("Ouve outra vez com atenção.");
    window.setTimeout(() => button.classList.remove("stone-wrong"), 650);
    return;
  }
  kairoChallengeLocked = true;
  button.classList.add("stone-correct","stone-active");
  kairoStoneButtons.forEach(b => b.disabled = true);
  kairoFeedback.textContent = "Muito bem! A pedra ficou cheia de energia!";
  speak(q.letter).then(() => {
    if (kairoChallengeIndex < kairoVowels.length - 1) {
      kairoChallengeIndex++;
      renderKairoChallenge();
    } else {
      kairoExercise.classList.add("hidden");
      kairoPictureIndex = 0;
      kairoPictureExercise.classList.remove("hidden");
      kairoFeedback.textContent = "Muito bem! Agora vamos descobrir as vogais nas palavras.";
      speak("Excelente, Carlinhos! Já reconheces os sons. Agora observa cada imagem e escolhe a vogal que começa a palavra.");
      renderKairoPictureQuestion();
    }
  });
}
function renderKairoPictureQuestion() {
  kairoPictureLocked = false;
  const q = kairoPictureQuestions[kairoPictureIndex];
  $("#kairo-picture-round").textContent = "DESAFIO " + (kairoPictureIndex + 1) + " / " + kairoPictureQuestions.length;
  kairoPictureClue.textContent = q.image;
  kairoPictureClue.setAttribute("aria-label", "Imagem: " + q.alt);
  kairoFeedback.textContent = "Ouve a palavra e escolhe a vogal inicial.";
  kairoPictureButtons.forEach((button, index) => {
    const letter = q.options[index];
    button.dataset.answer = letter;
    button.querySelector(".stone-letter").textContent = letter;
    button.querySelector("img").src = kairoStoneImages[letter];
    button.setAttribute("aria-label", "Vogal " + letter);
    button.disabled = false;
    button.classList.remove("stone-correct","stone-wrong","stone-active");
  });
  window.setTimeout(() => speak(q.word), 350);
}
function chooseKairoPictureStone(button) {
  if (kairoPictureLocked || button.disabled) return;
  const q = kairoPictureQuestions[kairoPictureIndex];
  if (button.dataset.answer !== q.letter) {
    button.classList.add("stone-wrong");
    kairoFeedback.textContent = "Quase! Ouve a palavra outra vez e tenta novamente.";
    speak("Quase! " + q.word + ". Qual é a vogal do início?");
    window.setTimeout(() => button.classList.remove("stone-wrong"), 650);
    return;
  }
  kairoPictureLocked = true;
  button.classList.add("stone-correct","stone-active");
  kairoPictureButtons.forEach(b => b.disabled = true);
  kairoFeedback.textContent = "Muito bem! Encontraste a vogal inicial!";
  speak("Muito bem! " + q.word + " começa pela vogal " + q.letter + "!");
  window.setTimeout(() => {
    if (kairoPictureIndex < kairoPictureQuestions.length - 1) {
      kairoPictureIndex++;
      renderKairoPictureQuestion();
    } else {
      kairoPictureExercise.classList.add("hidden");
      kairoChallengeScreen.classList.add("hidden");
      showQuiz("kairo-words");
    }
  }, 1450);
}
function leaveKairoChallenge() {
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  kairoChallengeScreen.classList.add("hidden");
  levelsScreen.classList.remove("hidden");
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
  $("#armor-progress").classList.add("hidden");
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
 $("#armor-progress").classList.add("hidden");
 $("#quiz-question").classList.remove("hidden");
 $("#vowel-picture").classList.remove("hidden");
 $("#vowel-picture").textContent=q.emoji;
 $("#vowel-picture").setAttribute("aria-label","Pista visual da palavra");
 finalWord.classList.toggle("hidden",syllables);
 if (syllables) {
  finalWord.textContent="";
 } else {
  const visible=q.prompt.split("");
  for(let step=0;step<finalVowelStepIndex;step++) visible[q.missingIndices[step]]=q.word[q.missingIndices[step]];
  finalWord.textContent=visible.join("");
 }
 $(".vowel-options").classList.remove("hidden");
 $("#map-reward").classList.add("hidden");
 $("#continue-consonants").classList.add("hidden");
 finalNextButton.classList.add("hidden");
 finalMessage.classList.add("hidden");
 $("#quiz-question").textContent=syllables?"Ordena as sílabas para formar a palavra":"Escolhe a vogal que falta";
 $("#quiz-feedback").textContent=syllables?"Escolhe a ordem certa das sílabas.":"Observa a imagem e escolhe uma vogal.";
 const optionButtons = [...document.querySelectorAll(".vowel-option")];
 const choices=syllables?q.choices:(quizStage==="kairo-words"?["A","E","I","O","U"]:q.choices[finalVowelStepIndex]);
 const stoneMode=quizStage==="kairo-words";
 $(".vowel-options").classList.toggle("stone-mode",stoneMode);
 optionButtons.forEach((b,n)=>{
  b.dataset.answer=choices[n];
  b.disabled=true;
  b.classList.remove("correct","wrong","stone-picked");
  if(stoneMode){
   let img=b.querySelector("img");
   if(!img){img=document.createElement("img");b.prepend(img);}
   img.src=kairoStoneImages[choices[n]];
   img.alt="";
   let label=b.querySelector(".stone-letter");
   if(!label){label=document.createElement("span");label.className="stone-letter";b.append(label);}
   label.textContent=choices[n];
  }else{
   b.textContent=choices[n];
   b.querySelectorAll("img,.stone-letter").forEach(el=>el.remove());
  }
 });
 const hud=$("#word-hud");
 if(hud){
  hud.classList.toggle("hidden",!stoneMode);
  if(stoneMode){
   $("#word-hud-count").textContent="PALAVRA "+(currentQuestionIndex+1)+" / "+finalVowelQuestions.length;
   $("#word-hud-fill").style.width=((currentQuestionIndex/finalVowelQuestions.length)*100)+"%";
  }
 }
 speak(syllables?"Ordena as sílabas para formar "+q.word:"Observa a imagem. Completa a palavra escolhendo as duas vogais em sequência.").then(() => {
  if (!quizAnswered) optionButtons.forEach(b => b.disabled = false);
 });
}
function renderArmorQuestion() {
  const q = armorQuestions[armorQuestionIndex];
  quizAnswered = false;
  $("#quiz-question").classList.remove("hidden");
  $("#quiz-question").textContent = "PROVA DA ARMADURA";
  $("#vowel-picture").classList.add("hidden");
  finalWord.classList.remove("hidden");
  finalWord.textContent = q.prompt;
  $(".vowel-options").classList.remove("hidden");
  $("#map-reward").classList.add("hidden");
  finalMessage.classList.add("hidden");
  finalNextButton.classList.add("hidden");
  const armorProgress = $("#armor-progress");
  const armorProgressFill = $("#armor-progress-fill");
  const progress = armorQuestionIndex * 10;
  armorProgress.classList.remove("hidden");
  armorProgress.setAttribute("aria-label", "Progresso da Prova da Armadura");
  armorProgressFill.style.width = progress + "%";
  armorProgress.setAttribute("aria-valuenow", String(progress));
  $("#quiz-feedback").textContent = "Resolve a conta para ajudar o Carlinhos!";
  document.querySelectorAll(".vowel-option").forEach((b,n) => {
    b.dataset.answer = q.choices[n];
    b.textContent = q.choices[n];
    b.disabled = false;
    b.classList.remove("correct","wrong");
  });
  speak("Quanto é " + q.prompt.replace("?", "") + "?");
}

function finishArmorChallenge() {
  $("#quiz-question").classList.add("hidden");
  finalWord.classList.add("hidden");
  $(".vowel-options").classList.add("hidden");
  finalMessage.classList.remove("hidden");
  finalMessage.textContent = "CONSEGUISTE! A armadura já não é pesada!";
  finalNextButton.textContent = "VER O CARLINHOS COM A ARMADURA ➜";
  finalNextButton.classList.remove("hidden");
  $("#quiz-feedback").textContent = "O Capitão Buggy está impressionado!";
  speak("Fantástico! O Carlinhos conseguiu vestir e aguentar a armadura de metal!");
}

function finishKairoWords() {
  quizScreen.classList.add("hidden");
  kairoChallengeScreen.classList.remove("hidden");
  kairoPictureExercise.classList.add("hidden");
  $("#kairo-challenge-complete").classList.remove("hidden");
  kairoFeedback.textContent = "Os três exercícios estão concluídos!";
  speak("Fantástico, Carlinhos! Concluíste os três exercícios das vogais. O Sensei Kairo está orgulhoso de ti!");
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
  finalNextButton.classList.add("hidden");
  $("#quiz-feedback").textContent="Encontraste o tesouro!";
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  quizScreen.classList.add("hidden");
  storyScreen.classList.remove("hidden");
  currentLineScene=6;
  currentLine=0;
  showScene();
 }
}

function showQuiz(stage = "vowels") {
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  finalVowelStepIndex = 0;
  storyScreen.classList.add("hidden");
  quizScreen.classList.remove("hidden");
  quizStage = stage;
  const quizArt = $(".quiz-art");
  const fitQuizArt = () => {
    if (!quizBackground.naturalWidth || !quizBackground.naturalHeight) return;
    quizArt.style.setProperty("--quiz-ratio", String(quizBackground.naturalWidth / quizBackground.naturalHeight));
  };
  quizBackground.onload = fitQuizArt;
  quizBackground.src = stage === "kairo-words" ? "./VEGA_1798120229522.jpg" : stage === "armor" ? "./file_000000008cac91f49a8f6a1f0bf69d71.png" : stage === "vowels" ? "./file_00000000ff1c9243880867352b4832e7.png" : stage.startsWith("final-") ? "./file_00000000a76c81f4a00beeb544e72766.png" : "./file_00000000a76c81f4a00beeb544e72766.png";
  if (quizBackground.complete) fitQuizArt();
  quizScreen.classList.toggle("consonant-mode", stage === "consonants");
  quizScreen.classList.toggle("final-mode", stage.startsWith("final-") || stage === "armor" || stage === "kairo-words");
  quizScreen.classList.toggle("kairo-words-mode", stage === "kairo-words");
  quizScreen.classList.toggle("armor-mode", stage === "armor");
  currentQuestionIndex = 0;
  if (stage === "armor") { armorQuestionIndex = 0; renderArmorQuestion(); }
  else if (stage === "consonants") renderConsonantQuestion();
  else if (stage === "final-vowels" || stage === "final-consonants" || stage === "kairo-words") renderFinalQuestion();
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
  if (currentLineScene === 6) { currentLineScene = 7; showScene(); return; }
  if (currentLineScene === 7) { showQuiz("armor"); return; }
  if (currentLineScene === 8) {
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    storyScreen.classList.add("hidden");
    menu.classList.remove("hidden");
    return;
  }
  showQuiz("consonants");
}

function chooseAnswer(button) {
 if(quizAnswered)return;
 const armor=quizStage==="armor";
 const final=quizStage==="final-consonants";
 const cons=quizStage==="consonants";
 const qs=armor?armorQuestions:quizStage==="final-vowels"?finalVowelQuestions:quizStage==="final-consonants"?finalConsonantQuestions:cons?consonantQuestions:vowelQuestions;
 const q=qs[armor?armorQuestionIndex:currentQuestionIndex];
 const answer=armor?q.correct:final?q.correct:cons?q.consonant:q.vowel;
 if(armor){
  if(button.dataset.answer!==answer){
   button.classList.add("wrong");
   $("#quiz-feedback").textContent="Quase! Tenta novamente para ajudar o Carlinhos.";
   speak("Quase! Tenta novamente.");
   button.disabled=true;
   window.setTimeout(()=>{button.classList.remove("wrong");button.disabled=false;},700);
   return;
  }
  quizAnswered=true;
  button.classList.add("correct");
  document.querySelectorAll(".vowel-option").forEach(b=>b.disabled=true);
  const msg="Muito bem! A conta está certa!";
  $("#quiz-feedback").textContent=msg;
  speak(msg);
  const progress=(armorQuestionIndex+1)*10;
  $("#armor-progress-fill").style.width=progress+"%";
  $("#armor-progress").setAttribute("aria-valuenow",String(progress));
  window.setTimeout(()=>{
   if(armorQuestionIndex<armorQuestions.length-1){armorQuestionIndex++;renderArmorQuestion();}
   else finishArmorChallenge();
  },1500);
  return;
 }
 if (quizStage === "final-vowels" || quizStage === "kairo-words") {
  const q = finalVowelQuestions[currentQuestionIndex];
  const missingIndex = q.missingIndices[finalVowelStepIndex];
  const correctLetter = q.word[missingIndex];
  if (button.dataset.answer !== correctLetter) {
   button.classList.add("wrong");
   $("#quiz-feedback").textContent = "Quase! Escolhe outra vogal.";
   speak("Quase! Tenta outra vez.");
   window.setTimeout(() => button.classList.remove("wrong"), 650);
   return;
  }
  quizAnswered = true;
  button.classList.add("correct");
  document.querySelectorAll(".vowel-option").forEach(b => b.disabled = true);
  const visible = q.prompt.split("");
  for (let step = 0; step <= finalVowelStepIndex; step++) {
   visible[q.missingIndices[step]] = q.word[q.missingIndices[step]];
  }
  finalWord.textContent = visible.join("");
  if (finalVowelStepIndex < q.missingIndices.length - 1) {
   $("#quiz-feedback").textContent = "Boa! A primeira vogal está no lugar. Escolhe já a última!";
   finalVowelStepIndex++;
   document.querySelectorAll(".vowel-option").forEach(b=>{
    b.classList.remove("correct","wrong");
    b.disabled=false;
   });
   button.classList.add("stone-picked");
   quizAnswered=false;
  } else {
   finalWord.textContent = q.word;
   const message = "Correto! A palavra é " + q.word + "!";
   $("#quiz-feedback").textContent = message;
   speak(message).then(() => {
    if (currentQuestionIndex < finalVowelQuestions.length - 1) {
     currentQuestionIndex++;
     finalVowelStepIndex = 0;
     renderFinalQuestion();
    } else {
     if (quizStage === "kairo-words") finishKairoWords();
     else finishFinalPart();
    }
   });
  }
  return;
 }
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
    $("#quiz-feedback").textContent=cons?"Excelente! Encontraste a segunda parte do mapa do tesouro!":"Muito bem! Encontraste a primeira parte do mapa do tesouro!";
    speak(cons?"Excelente! Encontraste a segunda parte do mapa do tesouro!":"Muito bem! Encontraste a primeira parte do mapa do tesouro!");
   }
  },1500);
 }else{
  button.classList.add("wrong");$("#quiz-feedback").textContent="Quase! Ouve novamente e tenta outra vez.";
  speak("Quase! Ouve novamente e tenta outra vez.");window.setTimeout(()=>button.classList.remove("wrong"),650);
 }
}

$("#start-adventure").addEventListener("click", startKairoWorld);
$("#open-levels").addEventListener("click", () => {
  menu.classList.add("hidden");
  levelsScreen.classList.remove("hidden");
});
$("#levels-back").addEventListener("click", () => {
  levelsScreen.classList.add("hidden");
  menu.classList.remove("hidden");
});

$("#kairo-world").addEventListener("click", startKairoWorld);
$("#math-maze-world").addEventListener("click", () => { window.location.href = "./nivel2-labirinto.html"; });
if (window.location.hash === "#levels") {
  menu.classList.add("hidden");
  levelsScreen.classList.remove("hidden");
}
document.querySelectorAll(".kairo-lesson-stone").forEach(button => button.addEventListener("click", () => playKairoVowelLesson(button)));
$("#kairo-begin").addEventListener("click", beginKairoExercise);
kairoStoneButtons.forEach(button => button.addEventListener("click", () => chooseKairoStone(button)));
kairoPictureButtons.forEach(button => button.addEventListener("click", () => chooseKairoPictureStone(button)));
$("#kairo-complete-back").addEventListener("click", leaveKairoChallenge);
$("#kairo-video-back").addEventListener("click", () => {
  clearKairoTimers();
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  kairoVideoScreen.style.display = "none";
  kairoVideoScreen.classList.add("hidden");
  levelsScreen.classList.remove("hidden");
});
function finishKairoVideoAfterDialogue() {
  clearKairoTimers();
  kairoVideoScreen.style.display = "none";
  kairoVideoScreen.classList.add("hidden");
  startKairoChallenge();
}
nextButton.addEventListener("pointerup", (event) => { event.preventDefault(); advance(); });
$("#replay-voice").addEventListener("click", () => {
  const line = scenes[currentLineScene].lines[currentLine];
  speak(line.text);
});
document.querySelectorAll(".vowel-option").forEach((button) => {
  button.addEventListener("click", () => chooseAnswer(button));
});
finalNextButton.addEventListener("click",()=>{
 if(quizStage==="final-vowels-done")showQuiz("final-consonants");
 else if(quizStage==="armor"){quizScreen.classList.add("hidden");storyScreen.classList.remove("hidden");currentLineScene=8;currentLine=0;showScene();}
});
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
