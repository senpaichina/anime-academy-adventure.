const $ = (selector) => document.querySelector(selector);
const menu = $("#menu-screen");
const levelsScreen = $("#levels-screen");
const storyScreen = $("#story-screen");
const sceneImage = $("#scene-image");
const speakerName = $("#speaker-name");
const storyLine = $("#story-line");
const nextButton = $("#story-next");

let currentLine = 0;
let currentLineScene = 0;
let voicesBySpeaker = {};

const scenes = [
  {
    image: "./carlinhos_encontra_navio.png",
    alt: "Carlinhos encontra o navio naufragado",
    lines: [
      {
        speaker: "NARRADOR",
        text: "O Carlinhos estava a fazer uma viagem de barco quando, de repente, uma enorme tempestade começou! O vento ficou cada vez mais forte e as ondas não paravam de crescer. O barco acabou por naufragar e o Carlinhos foi parar a uma ilha misteriosa!"
      }
    ]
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
    lines: [
      {
        speaker: "CAPITÃO BUGGY",
        text: "HAHAHAHA! Sabes, Carlinhos, há muito tempo escondi um tesouro nesta ilha! Mas tenho um pequeno problema... já não me lembro onde o escondi! Esta ilha é enorme e está cheia de segredos. Preciso da tua ajuda para encontrar o meu tesouro!"
      },
      { speaker: "CARLINHOS", text: "Um tesouro?! Claro que te vou ajudar! Vamos encontrá-lo!" }
    ]
  }
];

// Cada personagem tem uma voz preferida. Primeiro tentamos vozes reais diferentes
// em português de Portugal; se o telemóvel só tiver uma, diferenciamos a interpretação.
const voiceStyles = {
  "NARRADOR": { rate: 0.88, pitch: 0.94, voiceIndex: 0 },
  "CARLINHOS": { rate: 1.02, pitch: 1.22, voiceIndex: 1 },
  "CAPITÃO BUGGY": { rate: 0.88, pitch: 0.72, voiceIndex: 2 },
  "IA": { rate: 0.96, pitch: 1.08, voiceIndex: 1 }
};

function choosePortugueseVoices() {
  if (!("speechSynthesis" in window)) return;

  const available = window.speechSynthesis.getVoices();
  const portuguese = available.filter((voice) => /^pt-PT$/i.test(voice.lang));
  const otherPortuguese = available.filter(
    (voice) => /^pt/i.test(voice.lang) && !/^pt-PT$/i.test(voice.lang)
  );
  const preferred = [...portuguese, ...otherPortuguese];

  // Elimina duplicados e conserva a ordem das vozes portuguesas preferidas.
  const unique = preferred.filter(
    (voice, index, list) => list.findIndex((item) => item.voiceURI === voice.voiceURI) === index
  );

  voicesBySpeaker = {};
  Object.entries(voiceStyles).forEach(([speaker, style]) => {
    if (unique.length > 0) {
      // Quando há poucas vozes, reutilizamos a mais próxima e mudamos a interpretação.
      voicesBySpeaker[speaker] = unique[Math.min(style.voiceIndex, unique.length - 1)];
    }
  });
}

function speak(text, speaker) {
  if (!("speechSynthesis" in window)) return;

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  const style = voiceStyles[speaker] || voiceStyles["NARRADOR"];

  utterance.lang = "pt-PT";
  utterance.rate = style.rate;
  utterance.pitch = style.pitch;

  const selectedVoice = voicesBySpeaker[speaker];
  if (selectedVoice) {
    utterance.voice = selectedVoice;
    utterance.lang = selectedVoice.lang;
  }

  window.speechSynthesis.speak(utterance);
}

if ("speechSynthesis" in window) {
  choosePortugueseVoices();
  window.speechSynthesis.addEventListener("voiceschanged", choosePortugueseVoices);
}

function showLine() {
  const line = scenes[currentLineScene].lines[currentLine];
  speakerName.textContent = line.speaker;
  storyLine.textContent = line.text;
  nextButton.textContent = isLastLine() ? "TERMINAR　➜" : "CONTINUAR　➜";
  speak(line.text, line.speaker);
}

function isLastLine() {
  return currentLineScene === scenes.length - 1 &&
    currentLine === scenes[currentLineScene].lines.length - 1;
}

function startAdventure() {
  currentLineScene = 0;
  currentLine = 0;
  menu.classList.add("hidden");
  levelsScreen.classList.add("hidden");
  storyScreen.classList.remove("hidden");
  showScene();
}

function showScene() {
  const scene = scenes[currentLineScene];
  sceneImage.src = scene.image;
  sceneImage.alt = scene.alt;
  currentLine = 0;
  showLine();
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
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  storyScreen.classList.add("hidden");
  menu.classList.remove("hidden");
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
nextButton.addEventListener("click", advance);
$("#replay-voice").addEventListener("click", () => {
  const line = scenes[currentLineScene].lines[currentLine];
  speak(line.text, line.speaker);
});

document.addEventListener("visibilitychange", () => {
  if (document.hidden && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
});
