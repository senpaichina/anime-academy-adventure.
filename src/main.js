const $ = (selector) => document.querySelector(selector);
const menu = $("#menu-screen");
const levelsScreen = $("#levels-screen");
const storyScreen = $("#story-screen");
const quizScreen = $("#quiz-screen");
const sceneImage = $("#scene-image");
const speakerName = $("#speaker-name");
const storyLine = $("#story-line");
const nextButton = $("#story-next");

let currentLine = 0;
let currentLineScene = 0;
let portugueseVoice = null;
let quizAnswered = false;
let currentQuestionIndex = 0;

const consonantQuestions = [
  { consonant: "M", emoji: "🐒", word: "macaco", choices: ["M", "P", "S", "T"] },
  { consonant: "P", emoji: "🦆", word: "pato", choices: ["S", "T", "P", "M"] },
  { consonant: "S", emoji: "🐸", word: "sapo", choices: ["M", "S", "P", "T"] },
  { consonant: "T", emoji: "🍅", word: "tomate", choices: ["P", "M", "T", "S"] },
  { consonant: "L", emoji: "🌙", word: "lua", choices: ["T", "L", "M", "P"] }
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
  nextButton.textContent = isLastLine() ? (currentLineScene === scenes.length - 1 ? "VER PRIMEIRA PERGUNTA　➜" : "CONTINUAR　➜") : "CONTINUAR　➜";
  speak(line.text);
}

function isLastLine() {
  return currentLineScene === scenes.length - 1 &&
    currentLine === scenes[currentLineScene].lines.length - 1;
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

function renderConsonantQuestion() {
  const question = consonantQuestions[currentQuestionIndex];
  quizAnswered = false;
  $("#consonant-lesson").classList.add("hidden");
  $("#quiz-question").classList.remove("hidden");
  $("#vowel-picture").classList.remove("hidden");
  $(".vowel-options").classList.remove("hidden");
  $("#map-reward").classList.add("hidden");
  $("#quiz-question").textContent = "Que consoante começa esta palavra?";
  $("#vowel-picture").textContent = question.emoji;
  $("#vowel-picture").setAttribute("aria-label", "Imagem para adivinhar a palavra");
  $("#quiz-feedback").textContent = "Ouve a palavra e escolhe a primeira consoante!";
  const buttons = [...document.querySelectorAll(".vowel-option")];
  buttons.forEach((button, index) => {
    button.dataset.vowel = question.choices[index];
    button.textContent = question.choices[index];
    button.disabled = false;
    button.classList.remove("correct", "wrong");
  });
  speak(question.word + ". Que consoante ouves no início?");
}

function showQuiz() {
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  storyScreen.classList.add("hidden");
  quizScreen.classList.remove("hidden");
  currentQuestionIndex = 0;
  $("#consonant-lesson").classList.remove("hidden");
  $("#quiz-question").classList.add("hidden");
  $("#vowel-picture").classList.add("hidden");
  $(".vowel-options").classList.add("hidden");
  $("#map-reward").classList.add("hidden");
  $("#quiz-feedback").textContent = "";
  speak("Agora vamos aprender cinco consoantes. Carrega em cada linha para ouvires as sílabas.");
}

function advance() {
  const scene = scenes[currentLineScene];
  if (currentLine < scene.lines.length - 1) {
    currentLine += 1;
    showLine();
    return;
  }
  if (currentLineScene < scenes.length - 1) {
    currentLineScene += 1;
    showScene();
    return;
  }
  showQuiz();
}

function chooseConsonant(button) {
  if (quizAnswered) return;
  const question = consonantQuestions[currentQuestionIndex];
  const isCorrect = button.dataset.vowel === question.consonant;
  if (isCorrect) {
    quizAnswered = true;
    button.classList.add("correct");
    document.querySelectorAll(".vowel-option").forEach((option) => option.disabled = true);
    const message = "Muito bem! " + question.word + " começa pela consoante " + question.consonant + "!";
    $("#quiz-feedback").textContent = message;
    speak(message);
    window.setTimeout(() => {
      if (currentQuestionIndex < consonantQuestions.length - 1) {
        currentQuestionIndex += 1;
        renderConsonantQuestion();
      } else {
        $("#quiz-question").textContent = "Encontraste mais uma parte do mapa!";
        $("#vowel-picture").classList.add("hidden");
        $(".vowel-options").classList.add("hidden");
        $("#map-reward").classList.remove("hidden");
        $("#quiz-feedback").textContent = "Excelente! Encontraste a segunda parte do mapa do tesouro!";
        speak("Excelente! Encontraste a segunda parte do mapa do tesouro!");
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
  button.addEventListener("click", () => chooseConsonant(button));
});
document.querySelectorAll(".syllable-row").forEach((button) => {
  button.addEventListener("click", () => speak(button.dataset.sound));
});
$("#start-consonant-quiz").addEventListener("click", () => {
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  currentQuestionIndex = 0;
  renderConsonantQuestion();
});

document.addEventListener("visibilitychange", () => {
  if (document.hidden && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
});
