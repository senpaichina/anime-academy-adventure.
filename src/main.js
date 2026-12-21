import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.161.0/build/three.module.js';

// Anime Academy Adventure — first polished gameplay pass.
// All characters in this prototype are original placeholders built from geometry.
const $ = (selector) => document.querySelector(selector);
const root = $('#three-root');
const stage = $('#stage');
const caption = $('#scene-caption');
const dialogue = $('#dialogue');
const speaker = $('#speaker');
const continueBtn = $('#continue-btn');
const challenge = $('#challenge');
const question = $('#question');
const picture = $('#picture');
const answers = $('#answers');
const feedback = $('#feedback');
const progressFill = $('#progress-fill');
const challengeTag = $('#challenge-tag');
const challengeKind = $('#challenge-kind');
const hint = $('#bottom-hint');
const celebration = $('#celebration');
const hearButton = $('#hear-btn');

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x82cfee);
scene.fog = new THREE.Fog(0x82cfee, 19, 46);
const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
let renderer = null;
const lowPowerDevice = (navigator.hardwareConcurrency || 4) <= 4 || (navigator.deviceMemory || 2) <= 2;
try {
  renderer = new THREE.WebGLRenderer({ antialias: !lowPowerDevice, alpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, lowPowerDevice ? 1 : 1.5));
  renderer.shadowMap.enabled = !lowPowerDevice;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  root.appendChild(renderer.domElement);
} catch (error) {
  // Keep the learning game usable on devices where WebGL cannot start.
  root.classList.add('no-3d');
  console.error('WebGL indisponível; a aventura continua em modo simples.', error);
}

scene.add(new THREE.HemisphereLight(0xe9f9ff, 0x55745d, 2.1));
const sun = new THREE.DirectionalLight(0xfff0ce, 2.5);
sun.position.set(-6, 12, 8);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
sun.shadow.camera.left = -16;
sun.shadow.camera.right = 16;
sun.shadow.camera.top = 16;
sun.shadow.camera.bottom = -16;
scene.add(sun);

const material = (color, roughness = 0.82, metalness = 0) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness });
const palette = {
  grass: material(0x39996b), sand: material(0xf0d18a), wood: material(0x795039),
  woodLight: material(0xb77a43), gold: material(0xffd24d, 0.35, 0.25),
  skin: material(0xffc28c), red: material(0xd94a50), blue: material(0x3979cb),
  navy: material(0x26304f), white: material(0xffffff), leaf: material(0x267d58),
  gem: material(0x73f2e3, 0.25, 0.3), cloud: material(0xf8fdff)
};
const addMesh = (geometry, mat, parent, position, cast = true) => {
  const mesh = new THREE.Mesh(geometry, mat);
  mesh.position.set(...position);
  mesh.castShadow = cast;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
};
const sphere = (radius, mat, parent, position, scale = [1, 1, 1]) => {
  const mesh = addMesh(new THREE.SphereGeometry(radius, 40, 28), mat, parent, position);
  mesh.scale.set(...scale);
  return mesh;
};
const cylinder = (top, bottom, height, mat, parent, position, segments = 20) =>
  addMesh(new THREE.CylinderGeometry(top, bottom, height, segments), mat, parent, position);
const box = (w, h, d, mat, parent, position) =>
  addMesh(new THREE.BoxGeometry(w, h, d), mat, parent, position);

const ground = addMesh(new THREE.CircleGeometry(20, 64), palette.grass, scene, [0, -0.14, 0], false);
ground.rotation.x = -Math.PI / 2;
const beach = addMesh(new THREE.CircleGeometry(7.5, 48), palette.sand, scene, [0, -0.08, -1.5], false);
beach.rotation.x = -Math.PI / 2;
beach.scale.set(1.65, 1, 0.72);

// Palm trees frame the island without crowding the play area.
const palmGroups = [];
for (let i = 0; i < 7; i++) {
  const angle = (i / 7) * Math.PI * 2;
  let x = Math.cos(angle) * 8.6;
  let z = -1.5 + Math.sin(angle) * 6.1;
  // Keep the two nearest palms at the outer edges so they never cover the digging scene.
  if (i === 1) { x = 7.7; z = 3.8; }
  if (i === 2) { x = -7.7; z = 3.8; }
  const tree = new THREE.Group();
  tree.position.set(x, 0, z);
  scene.add(tree);
  cylinder(0.13, 0.22, 1.75, palette.wood, tree, [0, 0.88, 0]);
  const crown = new THREE.Group();
  crown.position.y = 1.8;
  tree.add(crown);
  sphere(0.72, palette.leaf, crown, [0, 0.12, 0], [1.15, 0.72, 1.1]);
  for (let j = 0; j < 5; j++) {
    const leaf = sphere(0.52, palette.leaf, crown, [Math.cos(j * 1.25) * 0.65, -0.05, Math.sin(j * 1.25) * 0.65], [1.2, 0.22, 0.42]);
    leaf.rotation.y = -j * 1.25;
  }
  palmGroups.push(crown);
}

// A little dock, mast and pennant establish the adventure setting.
const dock = new THREE.Group();
dock.position.set(-5.3, 0, -2.4);
scene.add(dock);
for (let i = 0; i < 4; i++) box(0.45, 0.16, 2.7, palette.woodLight, dock, [i * 0.48, 0.1, 0]);
cylinder(0.07, 0.1, 3.5, palette.wood, dock, [1.1, 1.8, -0.8]);
const flag = new THREE.Mesh(new THREE.ConeGeometry(0.48, 0.85, 3), palette.red);
flag.position.set(1.45, 3.0, -0.8);
flag.rotation.z = -Math.PI / 2;
dock.add(flag);

// Three hidden pieces are revealed one by one as the child earns them.
const keyAssembly = new THREE.Group();
keyAssembly.position.set(-3.55, 1.05, -1.15);
keyAssembly.rotation.z = -0.12;
scene.add(keyAssembly);
const keyParts = [];
const keyGold = palette.gold.clone();
keyGold.emissive = new THREE.Color(0x000000);
keyGold.emissiveIntensity = 0.45;
const keyMuted = new THREE.MeshStandardMaterial({ color: 0x65718a, roughness: 0.55, metalness: 0.35 });
const makeKeyPiece = build => {
  const group = new THREE.Group();
  keyAssembly.add(group);
  build(group);
  group.visible = false;
  keyParts.push({ group, collected: false });
};
makeKeyPiece(group => addMesh(new THREE.TorusGeometry(0.31, 0.085, 12, 28), keyMuted.clone(), group, [-0.48, 0, 0]));
makeKeyPiece(group => {
  addMesh(new THREE.BoxGeometry(0.78, 0.13, 0.13), keyMuted.clone(), group, [0.12, 0, 0]);
  addMesh(new THREE.BoxGeometry(0.14, 0.29, 0.13), keyMuted.clone(), group, [0.27, -0.17, 0]);
  addMesh(new THREE.BoxGeometry(0.14, 0.25, 0.13), keyMuted.clone(), group, [0.52, -0.15, 0]);
});
makeKeyPiece(group => {
  addMesh(new THREE.ConeGeometry(0.12, 0.24, 4), keyMuted.clone(), group, [0.62, 0, 0]).rotation.z = -Math.PI / 2;
});
keyAssembly.visible = false;
keyAssembly.scale.setScalar(0.78);



let sandMound = null;
const digSites = [
  new THREE.Vector3(-2.6, 0, 0.35),
  new THREE.Vector3(0.1, 0, 1.0),
  new THREE.Vector3(1.7, 0, -0.2)
];
sandMound = new THREE.Group();
scene.add(sandMound);
const moundMat = material(0xdcb96f);
const moundBase = sphere(0.52, moundMat, sandMound, [0, 0.13, 0], [1.35, 0.48, 0.9]);
const moundTop = sphere(0.34, material(0xe9ca83), sandMound, [0, 0.22, -0.08], [1.1, 0.58, 0.82]);
sandMound.visible = false;
const dugSandPile = new THREE.Group();
scene.add(dugSandPile);
sphere(0.28, moundMat, dugSandPile, [0, 0.09, 0], [1.35, 0.5, 0.9]);
sphere(0.18, material(0xe9ca83), dugSandPile, [0.02, 0.15, -0.04], [1.1, 0.58, 0.82]);
dugSandPile.visible = false;

// Treasure chest with a hinged lid.
const chest = new THREE.Group();
scene.add(chest);
chest.position.set(3.2, 0, -3.2);
box(1.45, 0.72, 0.9, palette.wood, chest, [0, 0.48, 0]);
for (const x of [-0.48, 0.48]) box(0.1, 0.76, 0.94, palette.gold, chest, [x, 0.48, 0]);
const lidPivot = new THREE.Group();
lidPivot.position.set(0, 0.84, -0.42);
chest.add(lidPivot);
const lid = box(1.48, 0.24, 0.92, palette.gold, lidPivot, [0, 0, 0.42]);
lid.rotation.x = 0;
box(0.2, 0.25, 0.08, palette.gold, chest, [0, 0.58, 0.48]);
const lockPlate = box(0.3, 0.34, 0.07, palette.gold, chest, [0, 0.52, 0.51]);
const lockHole = addMesh(new THREE.CircleGeometry(0.075, 20), material(0x33251d), chest, [0, 0.55, 0.552], false);

// Capitão Perna de Pau: an original, detailed storybook pirate with a parrot companion.
const hero = new THREE.Group();
scene.add(hero);
hero.position.set(-1.7, 0, 1.2);
const body = new THREE.Group();
hero.add(body);

const pirateBlack = material(0x171d2b, 0.72);
const pirateRed = material(0x9f2938, 0.72);
const pirateCream = material(0xf1dfb8, 0.88);
const pirateLeather = material(0x553321, 0.78);
const pirateGold = material(0xe9b94e, 0.35, 0.35);
const pirateMetal = material(0x9aa8b8, 0.32, 0.72);
const parrotGreen = material(0x19a96b, 0.58);
const parrotWingMat = material(0x087b57, 0.62);
const parrotBlue = material(0x238fca, 0.58);
const parrotYellow = material(0xffd34d, 0.48);
const parrotBeak = material(0xff8a28, 0.5);

const torso = addMesh(new THREE.CapsuleGeometry(0.47, 0.72, 10, 32), pirateRed, body, [0, 1.36, 0]);
const shirt = addMesh(new THREE.CapsuleGeometry(0.37, 0.62, 10, 28), pirateCream, body, [0, 1.38, 0.035]);
shirt.scale.set(0.82, 0.94, 0.88);
const coatLeft = box(0.22, 0.88, 0.16, pirateRed, body, [-0.29, 1.22, 0.29]);
const coatRight = box(0.22, 0.88, 0.16, pirateRed, body, [0.29, 1.22, 0.29]);
coatLeft.rotation.z = -0.12;
coatRight.rotation.z = 0.12;
const head = sphere(0.47, palette.skin, body, [0, 2.25, 0.03], [0.98, 1.04, 0.92]);
const ears = [-1, 1].map(side => sphere(0.105, palette.skin, body, [side * 0.45, 2.23, 0.02], [0.75, 1, 0.75]));
const eyeMat = material(0x20243b, 0.4);
sphere(0.055, eyeMat, body, [0.16, 2.28, 0.445]);
const eyePatch = sphere(0.13, pirateBlack, body, [-0.16, 2.29, 0.44], [1.12, 1.12, 0.28]);
const patchStrap = cylinder(0.018, 0.018, 0.9, pirateBlack, body, [0, 2.43, 0.03], 10);
patchStrap.rotation.z = Math.PI / 2;
const nose = sphere(0.075, palette.skin, body, [0, 2.12, 0.46], [0.85, 0.72, 0.72]);
const moustacheL = sphere(0.12, pirateBlack, body, [-0.105, 2.04, 0.45], [1.25, 0.55, 0.55]);
const moustacheR = sphere(0.12, pirateBlack, body, [0.105, 2.04, 0.45], [1.25, 0.55, 0.55]);
moustacheL.rotation.z = -0.2;
moustacheR.rotation.z = 0.2;
const beard = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.35, 24), pirateBlack);
beard.position.set(0, 1.91, 0.16);
body.add(beard);

// Wide, curved-looking tricorn silhouette with raised side points and a skull badge.
const hatBrim = addMesh(new THREE.TorusGeometry(0.48, 0.12, 12, 40), pirateBlack, body, [0, 2.67, 0]);
hatBrim.scale.set(1.42, 0.58, 1);
const hatCrown = sphere(0.43, pirateBlack, body, [0, 2.82, 0], [1.12, 0.65, 0.9]);
const hatLeft = box(0.42, 0.09, 0.3, pirateBlack, body, [-0.55, 2.66, 0]);
const hatRight = box(0.42, 0.09, 0.3, pirateBlack, body, [0.55, 2.66, 0]);
hatLeft.rotation.z = -0.32;
hatRight.rotation.z = 0.32;
sphere(0.13, pirateGold, body, [0, 2.75, 0.43]);
const skull = sphere(0.07, pirateCream, body, [0, 2.76, 0.49], [1, 1.1, 0.35]);
const skullEyes = [-0.035, 0.035].map(x => sphere(0.018, pirateBlack, body, [x, 2.77, 0.52]));
for (let i = 0; i < 3; i++) {
  const bone = box(0.18, 0.025, 0.025, pirateCream, body, [0, 2.69 - i * 0.015, 0.5]);
  bone.rotation.z = i * 0.45;
}

// Neck scarf, cross-body sash, broad belt and brass buckle.
const scarf = cylinder(0.28, 0.3, 0.18, pirateRed, body, [0, 1.88, 0]);
const sash = box(0.16, 1.12, 0.5, pirateGold, body, [0.12, 1.38, 0.25]);
sash.rotation.z = -0.38;
const belt = box(0.83, 0.15, 0.5, pirateLeather, body, [0, 0.97, 0]);
const buckle = box(0.2, 0.2, 0.08, pirateGold, body, [0, 0.97, 0.28]);
const beltGem = sphere(0.055, pirateBlack, body, [0, 0.97, 0.33]);

// One sturdy boot and one wooden peg leg: the captain's signature silhouette.
const boot = sphere(0.21, pirateLeather, body, [-0.2, 0.14, 0.16], [1.4, 0.72, 1.55]);
boot.rotation.y = -0.12;
const trouserLeg = addMesh(new THREE.CapsuleGeometry(0.16, 0.45, 8, 20), pirateBlack, body, [0.2, 0.39, 0]);
const pegTop = cylinder(0.13, 0.16, 0.16, pirateLeather, body, [0.2, 0.12, 0.02], 18);
const peg = addMesh(new THREE.CylinderGeometry(0.075, 0.11, 0.55, 20), pirateLeather, body, [0.2, -0.2, 0.02]);
const pegFoot = addMesh(new THREE.CylinderGeometry(0.12, 0.17, 0.12, 20), pirateGold, body, [0.2, -0.49, 0.02]);

const arms = [-1, 1].map(side => {
  const pivot = new THREE.Group();
  pivot.position.set(side * 0.43, 1.72, 0);
  body.add(pivot);
  addMesh(new THREE.CapsuleGeometry(0.15, 0.58, 10, 24), pirateRed, pivot, [side * 0.12, -0.35, 0]);
  sphere(0.15, palette.skin, pivot, [side * 0.14, -0.68, 0]);
  return pivot;
});
const legs = [-1, 1].map(side => {
  const pivot = new THREE.Group();
  pivot.position.set(side * 0.2, 0.62, 0);
  body.add(pivot);
  if (side < 0) addMesh(new THREE.CapsuleGeometry(0.15, 0.5, 8, 18), pirateBlack, pivot, [0, -0.2, 0]);
  else addMesh(new THREE.CylinderGeometry(0.075, 0.11, 0.55, 20), pirateLeather, pivot, [0, -0.38, 0]);
  return pivot;
});

// A colourful shoulder parrot, with a beak, eye, wings and tail feathers.
const parrot = new THREE.Group();
parrot.position.set(-0.55, 1.98, 0.08);
body.add(parrot);
sphere(0.23, parrotGreen, parrot, [0, 0.12, 0], [0.82, 1.12, 0.72]);
sphere(0.17, parrotYellow, parrot, [0.015, 0.36, 0.015], [0.95, 0.9, 0.88]);
sphere(0.035, eyeMat, parrot, [0.11, 0.39, 0.14]);
const beak = addMesh(new THREE.ConeGeometry(0.09, 0.2, 5), parrotBeak, parrot, [0.02, 0.28, 0.17]);
beak.rotation.x = Math.PI / 2;
for (const side of [-1, 1]) {
  const wing = sphere(0.16, parrotWingMat, parrot, [side * 0.17, 0.12, 0.015], [0.55, 1.05, 0.42]);
  wing.rotation.z = side * -0.25;
}
const tailFeathers = [parrotBlue, parrotYellow, parrotRed].map((mat, i) => {
  const feather = addMesh(new THREE.ConeGeometry(0.055, 0.48, 8), mat, parrot, [(i - 1) * 0.09, -0.18, -0.13]);
  feather.rotation.x = -0.9;
  feather.rotation.z = (i - 1) * 0.2;
  return feather;
});
const parrotWings = parrot.children.filter(child => child.geometry?.type === 'SphereGeometry').slice(-2);
const parrotBaseY = parrot.position.y;

const shovel = new THREE.Group();
shovel.position.set(0.14, -0.73, 0.06);
shovel.rotation.z = -0.28;
arms[1].add(shovel);
const shovelHandle = cylinder(0.035, 0.045, 0.92, pirateLeather, shovel, [0, -0.43, 0], 16);
const shovelGrip = cylinder(0.075, 0.075, 0.22, pirateGold, shovel, [0, 0.05, 0], 16);
const bladeShape = new THREE.Shape();
bladeShape.moveTo(-0.11, -0.79);
bladeShape.quadraticCurveTo(-0.25, -1.02, -0.19, -1.2);
bladeShape.quadraticCurveTo(0, -1.34, 0.19, -1.2);
bladeShape.quadraticCurveTo(0.25, -1.02, 0.11, -0.79);
bladeShape.lineTo(-0.11, -0.79);
const bladeGeometry = new THREE.ExtrudeGeometry(bladeShape, { depth: 0.055, bevelEnabled: true, bevelSegments: 2, steps: 1, bevelSize: 0.025, bevelThickness: 0.025, curveSegments: 12 });
const shovelBlade = addMesh(bladeGeometry, pirateMetal, shovel, [0, 0, 0.015]);
const bladeRidge = box(0.035, 0.38, 0.07, pirateGold, shovel, [0, -1.05, 0.09]);
const shovelCollar = cylinder(0.07, 0.07, 0.12, pirateLeather, shovel, [0, -0.78, 0], 16);
shovel.visible = false;

const heroBase = hero.position.clone();

const clock = new THREE.Clock();
let introIndex = 0;
let taskIndex = 0;
let locked = false;
let syllablePart = 0;
let chosenSyllables = [];
let muted = false;
let mood = 'idle';
let celebrationStarted = 0;
let pendingAdvanceTimer = null;
let finaleStarted = null;
let finaleHeroStart = null;
let successCallback = null;
let digSequence = null;

let burstParticles = [];
let voiceAvailable = 'speechSynthesis' in window;
function updateKeyProgress() {
  const progress = document.querySelector('#key-progress');
  if (!progress) return;
  const found = keyParts.filter(part => part.collected).length;
  progress.classList.toggle('hidden', found === 0);
  progress.setAttribute('aria-label', found + ' de 3 peças da chave encontradas');
  [...progress.children].forEach((piece, index) => {
    piece.classList.toggle('found', index < found);
    piece.textContent = index < found ? '✦' : '·';
  });
}

const intro = [
  ['CAPITÃO PERNA DE PAU', 'Olá, explorador! Bem-vindo à Ilha das Palavras!'],
  ['CAPITÃO PERNA DE PAU', 'Uma tempestade espalhou três peças de uma chave mágica pela ilha. Ainda não sabemos onde estão!'],
  ['CAPITÃO PERNA DE PAU', 'Vamos observar imagens e descobrir as palavras certas. Sempre que acertares duas vezes, vou procurar uma peça da chave. Quando encontrarmos as três, abrimos o baú!']
];
const tasks = [
  { kind: 'IMAGEM E PALAVRA', q: 'Que palavra corresponde à imagem?', pic: '🍎', say: 'maçã', opts: ['maçã', 'mesa', 'mala', 'mota'], correct: 'maçã',
    ok: 'Muito bem! A imagem mostra uma maçã!', no: 'Boa tentativa. Olha bem para a imagem e ouve a palavra outra vez.' },
  { kind: 'IMAGEM E PALAVRA', q: 'Que palavra corresponde à imagem?', pic: '🦆', say: 'pato', opts: ['gato', 'pato', 'rato', 'sapo'], correct: 'pato',
    ok: 'Excelente! A imagem mostra um pato!', no: 'Boa tentativa. Escuta a palavra outra vez e tenta novamente.' },
  { kind: 'IMAGEM E PALAVRA', q: 'Que palavra corresponde à imagem?', pic: '🌙', say: 'lua', opts: ['rua', 'lua', 'uva', 'luz'], correct: 'lua',
    ok: 'Isso mesmo! A imagem mostra a lua!', no: 'Vamos ouvir a palavra completa: lua. Tenta mais uma vez.' },
  { kind: 'IMAGEM E PALAVRA', q: 'Que palavra corresponde à imagem?', pic: '⚽', say: 'bola', opts: ['bola', 'bota', 'cola', 'mola'], correct: 'bola',
    ok: 'Muito bem! A imagem mostra uma bola!', no: 'Boa tentativa! Observa a imagem e ouve a palavra.' },
  { kind: 'IMAGEM E PALAVRA', q: 'Que palavra corresponde à imagem?', pic: '🐱', say: 'gato', opts: ['pato', 'gato', 'rato', 'galo'], correct: 'gato',
    ok: 'Fantástico! A imagem mostra um gato!', no: 'Ouve com atenção: gato. Experimenta outra vez.' },
  { kind: 'IMAGEM E PALAVRA', q: 'Que palavra corresponde à imagem?', pic: '☀️', say: 'sol', opts: ['sal', 'sol', 'sapo', 'sino'], correct: 'sol',
    ok: 'Muito bem! A imagem mostra o sol!', no: 'Ouve a palavra outra vez: sol. Tenta novamente.' }
];

function speak(text, options = {}) {
  if (muted || !voiceAvailable) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'pt-PT';
  utterance.rate = options.slow ? 0.78 : 0.88;
  utterance.pitch = 1.04;
  const voices = window.speechSynthesis.getVoices();
  const voice = voices.find(v => v.lang.toLowerCase() === 'pt-pt') ||
    voices.find(v => v.lang.toLowerCase().startsWith('pt'));
  if (voice) utterance.voice = voice;
  if (typeof options.onEnd === 'function') {
    utterance.onend = options.onEnd;
    utterance.onerror = options.onEnd;
  }
  window.speechSynthesis.speak(utterance);
}
function stopSpeech() {
  if (voiceAvailable) window.speechSynthesis.cancel();
}
function resize() {
  const width = Math.max(1, stage.clientWidth);
  const height = Math.max(1, stage.clientHeight);
  const portrait = width / height < 0.82;
  camera.aspect = width / height;
  camera.fov = portrait ? 56 : 42;
  camera.position.set(0, portrait ? 7.0 : 5.2, portrait ? 17 : 12.8);
  camera.updateProjectionMatrix();
  if (renderer) renderer.setSize(width, height, false);
}
if ('ResizeObserver' in window) new ResizeObserver(resize).observe(stage);
else window.addEventListener('resize', resize);
resize();

function showIntro() {
  stopSpeech();
  challenge.classList.add('hidden');
  caption.classList.remove('hidden');
  continueBtn.textContent = introIndex === intro.length - 1 ? 'Começar missão ➜' : 'Continuar ➜';
  speaker.textContent = intro[introIndex][0];
  dialogue.textContent = intro[introIndex][1];
  speak(intro[introIndex][1]);
  hint.textContent = 'A história avança ao teu ritmo.';
  mood = 'talk';
}
function startTask() {
  stopSpeech();
  caption.classList.add('hidden');
  challenge.classList.remove('hidden');
  locked = false;
  renderTask();
}
function renderTask() {
  locked = false;
  syllablePart = 0;
  chosenSyllables = [];
  const task = tasks[taskIndex];
  challengeTag.textContent = 'DESAFIO ' + (taskIndex + 1) + ' DE ' + tasks.length;
  challengeKind.textContent = task.kind;
  question.textContent = task.q;
  picture.textContent = task.pic;
  feedback.textContent = '';
  renderTaskOptions(task);
  progressFill.style.width = (taskIndex / tasks.length * 100) + '%';
  hint.textContent = 'Podes ouvir a palavra outra vez. Depois escolhe a resposta.';
  speak(task.q);
}
function shuffledOptions(items) {
  const shuffled = [...items];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

function renderTaskOptions(task) {
  answers.replaceChildren();
  if (task.parts) {
    const builder = document.createElement('div');
    builder.className = 'syllable-builder';
    builder.setAttribute('aria-label', 'Escolhe as sílabas pela ordem correcta');
    for (let i = 0; i < task.parts.length; i++) {
      const slot = document.createElement('div');
      slot.className = 'syllable-slot' + (chosenSyllables[i] ? ' filled' : '');
      slot.dataset.slotIndex = String(i);
      slot.textContent = chosenSyllables[i] || (i === 0 ? '1.ª sílaba' : '2.ª sílaba');
      builder.appendChild(slot);
    }
    answers.appendChild(builder);

    const correctParts = shuffledOptions(task.parts.map(part => part.correct));
    const distractors = shuffledOptions(task.parts.flatMap(part => part.opts.filter(option => option !== part.correct)).slice(0, 2));
    // Keep the two correct syllables separated diagonally in the 2x2 grid.
    // The decoys occupy the other diagonal; rotate the pattern at random.
    const tiles = Math.random() < 0.5
      ? [correctParts[0], distractors[0], distractors[1], correctParts[1]]
      : [distractors[0], correctParts[0], correctParts[1], distractors[1]];
    tiles.forEach(option => {
      if (chosenSyllables.includes(option)) return;
      const button = document.createElement('button');
      button.className = 'answer syllable-answer';
      button.type = 'button';
      button.textContent = option;
      button.dataset.syllable = option;
      button.addEventListener('pointerup', (event) => { event.preventDefault(); placeSyllable(option, chosenSyllables.length, button, task); });
      answers.appendChild(button);
    });
    question.textContent = 'Escolhe as sílabas pela ordem certa para formar ' + task.say.toUpperCase() + '.';
    return;
  }

  const options = shuffledOptions(task.opts);
  options.forEach(option => {
    const button = document.createElement('button');
    button.className = 'answer';
    button.type = 'button';
    button.textContent = option;
    button.addEventListener('pointerup', (event) => { event.preventDefault(); chooseAnswer(option, button); });
    answers.appendChild(button);
  });
}
function placeSyllable(value, slotIndex, button, task) {
  if (locked) return;
  const expectedIndex = chosenSyllables.length;
  if (slotIndex !== expectedIndex || value !== task.parts[slotIndex]?.correct) {
    feedback.textContent = 'Quase! Experimenta outra sílaba ou outro espaço.';
    mood = 'oops';
    speak('Quase! Experimenta outra vez.');
    return;
  }
  chosenSyllables.push(value);
  button.classList.add('correct');
  button.disabled = true;

  // Keep the original four syllable tiles in place throughout the task.
  // Only fill the matching slot; never rebuild or reshuffle the options.
  const slot = answers.querySelector(`.syllable-slot[data-slot-index="${slotIndex}"]`);
  if (slot) {
    slot.textContent = value;
    slot.classList.add('filled');
  }

  if (chosenSyllables.length === task.parts.length) {
    completeTask(button, task);
    return;
  }
  feedback.textContent = 'Muito bem! Falta só mais uma sílaba.';
  mood = 'idle';
  speak('Muito bem! Falta só mais uma sílaba.');
}
function completeTask(button, task) {
  locked = true;
  button.classList.add('correct');
  [...answers.querySelectorAll('button')].forEach(answer => { answer.disabled = true; });
  feedback.textContent = task.ok;
  mood = 'cheer';
  speak(task.ok);
  challenge.classList.add('hidden');
  const advance = () => {
    taskIndex += 1;
    progressFill.style.width = (taskIndex / tasks.length * 100) + '%';
    if (taskIndex < tasks.length) {
      challenge.classList.remove('hidden');
      mood = 'idle';
      renderTask();
    } else finishAdventure();
  };
  if (taskIndex % 2 === 0) {
    hint.textContent = 'Muito bem! Mais uma resposta certa para encontrar uma peça da chave.';
    mood = 'idle';
    pendingAdvanceTimer = window.setTimeout(() => {
      pendingAdvanceTimer = null;
      advance();
    }, 650);
    return;
  }
  const piece = keyParts[Math.floor(taskIndex / 2)];
  if (piece) {
    keyAssembly.visible = true;
    piece.group.visible = true;
    piece.collected = true;
    updateKeyProgress();
    piece.group.traverse(object => {
      if (object.isMesh) {
        object.material = keyGold.clone();
        object.material.emissive = new THREE.Color(0x8a5a08);
        object.material.emissiveIntensity = 0.55;
      }
    });
    piece.group.scale.setScalar(1.18);
  }
  hint.textContent = 'O Capitão Perna de Pau encontrou algo na areia! Está a escavar…';
  runDigAnimation(advance, piece);
}
function chooseAnswer(value, button) {
  if (locked) return;
  const task = tasks[taskIndex];
  if (value !== task.correct) {
    button.classList.add('wrong');
    feedback.textContent = task.no;
    mood = 'oops';
    speak(task.no);
    return;
  }
  completeTask(button, task);
}
function runSuccessAnimation(callback) {
  celebrationStarted = clock.getElapsedTime();
  successCallback = callback;
  mood = 'cheer';
  hero.userData.startX = hero.position.x;
  hero.userData.startZ = hero.position.z;
}
function runDigAnimation(callback, piece) {
  const siteIndex = keyParts.indexOf(piece);
  const site = digSites[siteIndex] || digSites[0];
  const displayPosition = new THREE.Vector3(-3.55, 1.05, -1.15);
  const start = clock.getElapsedTime();
  digSequence = {
    callback, piece, site, displayPosition, start,
    phase: 'walk', revealed: false, voiceDone: false
  };
  hero.userData.startX = hero.position.x;
  hero.userData.startZ = hero.position.z;
  sandMound.position.copy(site);
  sandMound.visible = true;
  dugSandPile.visible = false;
  sandMound.scale.setScalar(1);
  shovel.visible = true;
  mood = 'dig';
  speak('Vou procurar aqui na areia. Vamos escavar!');
}
function makeBurst() {
  for (let i = 0; i < 24; i++) {
    const particle = addMesh(new THREE.SphereGeometry(0.07, 8, 8), palette.gold, scene, [hero.position.x, 2.4, hero.position.z]);
    particle.userData.velocity = new THREE.Vector3((Math.random() - 0.5) * 3, Math.random() * 3 + 1, (Math.random() - 0.5) * 3);
    burstParticles.push(particle);
  }
}
function finishAdventure() {
  stopSpeech();
  challenge.classList.add('hidden');
  // A short finale: the hero carries the assembled key to the chest.
  keyAssembly.visible = true;
  keyParts.forEach(part => { part.group.visible = true; });
  keyAssembly.scale.setScalar(1.15);
  keyAssembly.position.set(-2.2, 1.35, 0.15);
  keyAssembly.rotation.set(0, 0, 0);
  lidPivot.rotation.x = 0;
  finaleHeroStart = hero.position.clone();
  finaleStarted = clock.getElapsedTime();
  celebration.classList.add('hidden');
  hint.textContent = 'A chave está completa! Vamos abrir o baú…';
  mood = 'victory';
}

continueBtn.addEventListener('click', () => {
  if (introIndex < intro.length - 1) {
    introIndex += 1;
    showIntro();
  } else {
    startTask();
  }
});
hearButton?.addEventListener('click', () => {
  const task = tasks[taskIndex];
  if (task) speak(task.say, { slow: true });
});
$('#sound-toggle').addEventListener('click', event => {
  muted = !muted;
  event.currentTarget.textContent = muted ? '🔇' : '🔊';
  if (muted) stopSpeech();
  else if (!challenge.classList.contains('hidden')) speak(tasks[taskIndex].q);
  else speak(dialogue.textContent);
});
$('#restart-btn').addEventListener('click', () => {
  stopSpeech();
  if (pendingAdvanceTimer !== null) {
    window.clearTimeout(pendingAdvanceTimer);
    pendingAdvanceTimer = null;
  }
  taskIndex = 0;
  introIndex = 0;
  keyParts.forEach(part => { part.collected = false; });
  finaleStarted = null;
  finaleHeroStart = null;
  digSequence = null;
  sandMound.visible = false;
  dugSandPile.visible = false;
  shovel.visible = false;
  locked = false;
  mood = 'idle';
  hero.position.copy(heroBase);
  hero.rotation.set(0, 0, 0);
  lidPivot.rotation.set(0, 0, 0);
  keyParts.forEach(part => {
    part.collected = false;
    part.group.visible = false;
    part.group.scale.setScalar(1);
    part.group.position.y = 0;
    part.group.traverse(object => {
      if (object.isMesh) object.material = keyMuted.clone();
    });
  });
  keyAssembly.visible = false;
  updateKeyProgress();
  keyAssembly.position.set(-3.55, 1.05, -1.15);
  keyAssembly.rotation.set(0, 0, -0.12);
  keyAssembly.scale.setScalar(0.78);
  burstParticles.forEach(p => scene.remove(p));
  burstParticles = [];
  celebration.classList.add('hidden');
  progressFill.style.width = '0%';
  updateKeyProgress();
  showIntro();
});

function animate() {
  requestAnimationFrame(animate);
  const delta = Math.min(clock.getDelta(), 0.04);
  const elapsed = clock.elapsedTime;
  palmGroups.forEach((palm, i) => { palm.rotation.z = Math.sin(elapsed * 1.1 + i) * 0.045; });
  parrot.position.y = parrotBaseY + Math.sin(elapsed * 4.2) * 0.035;
  parrot.rotation.z = Math.sin(elapsed * 3.1) * 0.055;
  parrotWings.forEach((wing, index) => { wing.rotation.z = (index === 0 ? -1 : 1) * (0.12 + Math.max(0, Math.sin(elapsed * 9)) * 0.28); });
  if (mood === 'dig') parrot.rotation.y = Math.sin(elapsed * 8) * 0.16;
  hero.position.y = mood === 'cheer' || mood === 'victory' ? Math.abs(Math.sin(elapsed * 8)) * 0.34 : Math.sin(elapsed * 2) * 0.035;
  hero.rotation.y = Math.sin(elapsed * 0.8) * 0.08;
  arms[0].rotation.z = mood === 'cheer' || mood === 'victory' ? Math.sin(elapsed * 10) * 0.75 - 0.8 : mood === 'oops' ? 0.65 : Math.sin(elapsed * 1.8) * 0.08;
  arms[1].rotation.z = mood === 'cheer' || mood === 'victory' ? -Math.sin(elapsed * 10) * 0.75 + 0.8 : mood === 'oops' ? -0.65 : -Math.sin(elapsed * 1.8) * 0.08;
  legs[0].rotation.x = mood === 'cheer' ? Math.sin(elapsed * 10) * 0.45 : 0;
  legs[1].rotation.x = mood === 'cheer' ? -Math.sin(elapsed * 10) * 0.45 : 0;
  if (mood === 'oops') {
    hero.rotation.z = 0.13;
    head.position.x = Math.sin(elapsed * 7) * 0.035;
  } else {
    hero.rotation.z = Math.sin(elapsed * 1.6) * 0.018;
    head.position.x = 0;
  }
  keyParts.forEach((part, i) => {
    if (part.collected && !successCallback) {
      part.group.position.y = Math.sin(elapsed * 3 + i) * 0.045;
    }
  });
  if (digSequence) {
    const d = digSequence;
    const t = elapsed - d.start;
    const walkEnd = 1.5;
    const digEnd = 4.7;
    const revealEnd = 6.8;
    if (t < walkEnd) {
      const p = THREE.MathUtils.clamp(t / walkEnd, 0, 1);
      hero.position.x = THREE.MathUtils.lerp(hero.userData.startX, d.site.x - 0.72, p);
      hero.position.z = THREE.MathUtils.lerp(hero.userData.startZ, d.site.z + 0.35, p);
      hero.rotation.y = THREE.MathUtils.lerp(0, -0.42, p);
      legs[0].rotation.x = Math.sin(t * 13) * 0.42;
      legs[1].rotation.x = -Math.sin(t * 13) * 0.42;
      arms[1].rotation.z = -0.45;
    } else if (t < digEnd) {
      const swing = Math.sin((t - walkEnd) * 11);
      hero.position.x = d.site.x - 0.72;
      hero.position.z = d.site.z + 0.35;
      hero.rotation.y = -0.42;
      legs[0].rotation.x = 0;
      legs[1].rotation.x = 0;
      arms[1].rotation.z = -0.9 + Math.max(0, swing) * 0.9;
      hero.position.y = Math.max(0, swing) * 0.045;
      if (Math.floor((t - walkEnd) * 3.2) !== Math.floor((t - walkEnd - delta) * 3.2)) {
        for (let i = 0; i < 4; i++) {
          const dust = addMesh(new THREE.SphereGeometry(0.045, 8, 8), moundMat, scene,
            [d.site.x + (Math.random() - 0.5) * 0.7, 0.15 + Math.random() * 0.2, d.site.z + (Math.random() - 0.5) * 0.5]);
          dust.userData.velocity = new THREE.Vector3((Math.random() - 0.5) * 0.8, Math.random() * 1.0, (Math.random() - 0.5) * 0.8);
          burstParticles.push(dust);
        }
      }
      sandMound.scale.setScalar(1 - 0.18 * Math.max(0, (t - walkEnd) / (digEnd - walkEnd)));
    } else if (t < revealEnd) {
      if (!d.revealed) {
        d.revealed = true;
        keyAssembly.visible = true;
        keyAssembly.position.copy(d.site).add(new THREE.Vector3(0, 0.34, -0.15));
        d.piece.group.visible = true;
        d.piece.group.scale.setScalar(0.05);
        d.piece.group.traverse(object => {
          if (object.isMesh) {
            object.material = keyGold.clone();
            object.material.emissive = new THREE.Color(0x8a5a08);
            object.material.emissiveIntensity = 0.65;
          }
        });
        makeBurst();
        // Leave a little displaced pile beside the shallow hole while the captain announces the find.
        dugSandPile.position.copy(d.site).add(new THREE.Vector3(0.72, 0.015, 0.16));
        dugSandPile.visible = true;
        sandMound.scale.setScalar(0.28);
        if (muted || !voiceAvailable) {
          d.voiceDone = true;
        } else {
          const voiceFallback = window.setTimeout(() => {
            if (digSequence === d) d.voiceDone = true;
          }, 5000);
          speak('Encontrei uma peça da chave!', {
            onEnd: () => {
              window.clearTimeout(voiceFallback);
              if (digSequence === d) d.voiceDone = true;
            }
          });
        }
      }
      const p = THREE.MathUtils.clamp((t - digEnd) / (revealEnd - digEnd), 0, 1);
      d.piece.group.scale.setScalar(THREE.MathUtils.lerp(0.05, 1.18, p));
      d.piece.group.position.y = p * 0.35 + Math.sin(elapsed * 7) * 0.035;
      hero.rotation.y = -0.42;
      arms[1].rotation.z = -1.25;
      arms[0].rotation.z = -0.8;
      sandMound.scale.setScalar(Math.max(0.05, 0.82 - p * 0.77));
    } else {
      const p = THREE.MathUtils.clamp((t - revealEnd) / 0.8, 0, 1);
      keyAssembly.position.lerpVectors(
        d.site.clone().add(new THREE.Vector3(0, 0.34, -0.15)),
        d.displayPosition,
        p
      );
      hero.position.x = THREE.MathUtils.lerp(d.site.x - 0.72, d.displayPosition.x + 1.15, p);
      hero.position.z = THREE.MathUtils.lerp(d.site.z + 0.35, d.displayPosition.z + 1.3, p);
      arms[0].rotation.z = -Math.sin(elapsed * 9) * 0.65 - 0.65;
      arms[1].rotation.z = Math.sin(elapsed * 9) * 0.65 + 0.65;
      if (p >= 1 && d.voiceDone) {
        keyAssembly.position.copy(d.displayPosition);
        keyAssembly.rotation.set(0, 0, -0.12);
        d.piece.group.position.y = 0;
        sandMound.visible = false;
        shovel.visible = false;
        hero.position.y = 0;
        hero.rotation.set(0, 0, 0);
        arms[0].rotation.set(0, 0, 0);
        arms[1].rotation.set(0, 0, 0);
        legs[0].rotation.set(0, 0, 0);
        legs[1].rotation.set(0, 0, 0);
        mood = 'idle';
        const done = d.callback;
        digSequence = null;
        done();
      }
    }
  }

  if (successCallback && !digSequence) {
    const progress = Math.min(1, (elapsed - celebrationStarted) / 1.35);
    const targetX = taskIndex === tasks.length - 1 ? -0.7 : -1.7 + (taskIndex + 1) * 0.34;
    hero.position.x = THREE.MathUtils.lerp(hero.userData.startX, targetX, progress);
    hero.rotation.y += Math.sin(elapsed * 16) * 0.22;
    if (progress >= 1) {
      const callback = successCallback;
      successCallback = null;
      mood = 'idle';
      hero.rotation.set(0, 0, 0);
      callback();
    }
  }
  burstParticles = burstParticles.filter(particle => {
    particle.position.addScaledVector(particle.userData.velocity, delta);
    particle.userData.velocity.y -= 4.5 * delta;
    particle.scale.multiplyScalar(0.985);
    if (particle.position.y < 0 || particle.scale.x < 0.08) {
      scene.remove(particle);
      return false;
    }
    return true;
  });
  if (finaleStarted !== null) {
    const p = Math.min(1, (elapsed - finaleStarted) / 3.4);
    const travel = Math.min(1, p / 0.68);
    keyAssembly.position.set(
      THREE.MathUtils.lerp(-2.2, 2.78, travel),
      THREE.MathUtils.lerp(1.35, 0.98, travel) + Math.sin(elapsed * 8) * 0.035,
      THREE.MathUtils.lerp(0.15, -2.62, travel)
    );
    hero.position.x = THREE.MathUtils.lerp(finaleHeroStart.x, 2.0, Math.min(1, p / 0.82));
    hero.position.z = THREE.MathUtils.lerp(finaleHeroStart.z, -1.65, Math.min(1, p / 0.82));
    if (p > 0.68) {
      const turn = Math.min(1, (p - 0.68) / 0.16);
      keyAssembly.rotation.y = turn * Math.PI / 2;
    }
    if (p > 0.82) {
      const open = Math.min(1, (p - 0.82) / 0.18);
      lidPivot.rotation.x = -1.42 * open;
      lockPlate.rotation.y = -0.35 * open;
    }
    if (p >= 1) {
      finaleStarted = null;
      makeBurst();
      celebration.classList.remove('hidden');
      hint.textContent = 'A chave abriu o baú! A aventura terminou. Excelente trabalho!';
      speak('A chave abriu o baú! Missão cumprida! Parabéns, explorador!');
    }
  }
  camera.lookAt(0, 1.25, -1);
  if (renderer) renderer.render(scene, camera);
}
showIntro();
animate();

// Mark the full game as ready so the HTML fallback stays dormant.
window.__aaaGameReady = true;
