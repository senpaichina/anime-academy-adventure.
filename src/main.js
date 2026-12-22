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
let portugueseVoice = null;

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

// Uma única voz base para todas as personagens, sempre que possível em Português Europeu.
function choosePortugueseVoice() {
  if (!("speechSynthesis" in window)) return;
  const available = window.speechSynthesis.getVoices();
  const ptPT = available.filter((voice) => /^pt-PT$/i.test(voice.lang));
  // Dá preferência a uma voz masculina quando o nome do sistema o identifica.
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

