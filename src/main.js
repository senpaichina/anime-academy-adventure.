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
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
const lowPowerDevice = (navigator.hardwareConcurrency || 4) <= 4 || (navigator.deviceMemory || 2) <= 2;
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, lowPowerDevice ? 1 : 1.5));
renderer.shadowMap.enabled = !lowPowerDevice;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
root.appendChild(renderer.domElement);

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
  const mesh = addMesh(new THREE.SphereGeometry(radius, 24, 18), mat, parent, position);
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
  const x = Math.cos(angle) * 8.6;
  const z = -1.5 + Math.sin(angle) * 6.1;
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

// Five crystals light up as the child solves each challenge.
const crystals = [];
for (let i = 0; i < 5; i++) {
  const crystal = new THREE.Group();
  crystal.position.set(-2.2 + i * 1.05, 0.35, 3.3 - i * 0.85);
  scene.add(crystal);
  const gem = addMesh(new THREE.OctahedronGeometry(0.27), palette.gem, crystal, [0, 0.2, 0]);
  gem.material = palette.gem.clone();
  gem.material.emissive = new THREE.Color(0x092e32);
  const halo = addMesh(new THREE.TorusGeometry(0.38, 0.035, 8, 24), palette.gold, crystal, [0, 0.18, 0], false);
  halo.rotation.x = Math.PI / 2;
  halo.material = palette.gold.clone();
  halo.material.transparent = true;
  halo.material.opacity = 0.18;
  crystals.push({ group: crystal, gem, halo, lit: false });
}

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

// Friendly original pirate explorer. Separate limbs allow visible reactions.
const hero = new THREE.Group();
scene.add(hero);
hero.position.set(-1.7, 0, 1.2);
const body = new THREE.Group();
hero.add(body);
const torso = addMesh(new THREE.CapsuleGeometry(0.42, 0.72, 5, 14), palette.red, body, [0, 1.34, 0]);
const head = sphere(0.47, palette.skin, body, [0, 2.22, 0.02]);
const hatBrim = cylinder(0.66, 0.66, 0.12, palette.gold, body, [0, 2.62, 0], 32);
const hatTop = cylinder(0.42, 0.48, 0.42, palette.red, body, [0, 2.88, 0], 24);
const eyeMat = material(0x20243b, 0.45);
const eyes = [-0.16, 0.16].map(x => sphere(0.055, eyeMat, body, [x, 2.25, 0.44]));
const mouth = box(0.15, 0.035, 0.035, eyeMat, body, [0, 2.03, 0.455]);
const arms = [-1, 1].map(side => {
  const pivot = new THREE.Group();
  pivot.position.set(side * 0.43, 1.72, 0);
  body.add(pivot);
  addMesh(new THREE.CapsuleGeometry(0.13, 0.56, 4, 10), palette.skin, pivot, [side * 0.12, -0.35, 0]);
  sphere(0.15, palette.skin, pivot, [side * 0.14, -0.68, 0]);
  return pivot;
});
const legs = [-1, 1].map(side => {
  const pivot = new THREE.Group();
  pivot.position.set(side * 0.2, 0.62, 0);
  body.add(pivot);
  addMesh(new THREE.CapsuleGeometry(0.15, 0.5, 4, 10), palette.blue, pivot, [0, -0.2, 0]);
  return pivot;
});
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
let successCallback = null;
let burstParticles = [];
let voiceAvailable = 'speechSynthesis' in window;

const intro = [
  ['CAPITÃO NICO', 'Olá, explorador! Bem-vindo à Ilha das Palavras!'],
  ['CAPITÃO NICO', 'Uma tempestade baralhou o mapa e espalhou cinco cristais mágicos pela ilha.'],
  ['CAPITÃO NICO', 'Cada desafio recupera um cristal. No fim, abrimos o baú e salvamos a ilha. Vamos a isso?']
];
const tasks = [
  { kind: 'LEITURA', q: 'Que palavra corresponde à imagem?', pic: '🍎', say: 'maçã', opts: ['maçã', 'mesa', 'mala', 'mota'], correct: 'maçã',
    ok: 'Muito bem! Encontraste a palavra maçã!', no: 'Boa tentativa. Escuta a palavra outra vez e tenta novamente.' },
  { kind: 'SÍLABAS', q: 'Vamos construir a palavra PATO. Escolhe a primeira sílaba.', pic: '🦆', say: 'pato', parts: [{ label: 'Primeira sílaba', opts: ['PA', 'PE', 'PO'], correct: 'PA' }, { label: 'Agora escolhe a segunda sílaba.', opts: ['TO', 'TA', 'TU'], correct: 'TO' }],
    ok: 'Excelente! PA com TO forma PATO!', no: 'Boa tentativa! Ouve a palavra inteira: pato. Experimenta outra vez.' },
  { kind: 'LEITURA', q: 'Que palavra está representada na imagem?', pic: '🌙', say: 'lua', opts: ['lata', 'lua', 'lupa', 'lobo'], correct: 'lua',
    ok: 'Isso mesmo! A palavra é LUA!', no: 'Vamos ouvir a palavra completa: lua. Tenta mais uma vez.' },
  { kind: 'MATEMÁTICA', q: 'O capitão encontrou 7 moedas e depois mais 5. Quantas tem?', pic: '🪙', say: 'sete mais cinco são quantas moedas', opts: ['10', '11', '12', '13'], correct: '12',
    ok: 'Doze moedas! A conta está certa!', no: 'Conta comigo: sete mais cinco são doze.' },
  { kind: 'SÍLABAS', q: 'Vamos construir a palavra BOLA. Escolhe a primeira sílaba.', pic: '⚽', say: 'bola', parts: [{ label: 'Primeira sílaba', opts: ['BO', 'BA', 'BU'], correct: 'BO' }, { label: 'Agora escolhe a segunda sílaba.', opts: ['LA', 'LO', 'LE'], correct: 'LA' }],
    ok: 'Conseguimos! BO com LA forma BOLA!', no: 'Ouve com atenção: bola. Experimenta outra vez.' }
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
  renderer.setSize(width, height, false);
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
    builder.setAttribute('aria-label', 'Arrasta cada sílaba para o espaço correto');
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
      button.addEventListener('pointerdown', event => {
        if (locked) return;
        event.preventDefault();
        button.setPointerCapture?.(event.pointerId);
        button.classList.add('dragging');
        button.dataset.dragPointer = String(event.pointerId);
      });
      button.addEventListener('pointerup', event => {
        if (locked || button.dataset.dragPointer !== String(event.pointerId)) return;
        button.classList.remove('dragging');
        delete button.dataset.dragPointer;
        const target = document.elementFromPoint(event.clientX, event.clientY);
        const slot = target?.closest('.syllable-slot');
        if (slot) {
          placeSyllable(option, Number(slot.dataset.slotIndex), button, task);
        } else {
          // Touch fallback: tapping a tile fills the next empty slot.
          // All four choices stay visible; dragging to a slot still works too.
          placeSyllable(option, chosenSyllables.length, button, task);
        }
      });
      button.addEventListener('pointercancel', () => {
        button.classList.remove('dragging');
        delete button.dataset.dragPointer;
      });
      answers.appendChild(button);
    });
    question.textContent = 'Arrasta as sílabas para os espaços e forma ' + task.say.toUpperCase() + '.';
    return;
  }

  const options = shuffledOptions(task.opts);
  options.forEach(option => {
    const button = document.createElement('button');
    button.className = 'answer';
    button.type = 'button';
    button.textContent = option;
    button.addEventListener('click', () => chooseAnswer(option, button));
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
  mood = 'cheer';
  speak('Muito bem! Falta só mais uma sílaba.');
}
function completeTask(button, task) {
  locked = true;
  button.classList.add('correct');
  [...answers.querySelectorAll('button')].forEach(answer => { answer.disabled = true; });
  feedback.textContent = task.ok;
  mood = 'cheer';
  crystals[taskIndex].lit = true;
  crystals[taskIndex].gem.material.emissive.setHex(0x20cbb3);
  crystals[taskIndex].halo.material.opacity = 0.95;
  speak(task.ok);
  challenge.classList.add('hidden');
  hint.textContent = 'Cristal recuperado! Vê a celebração da equipa…';
  runSuccessAnimation(() => {
    taskIndex += 1;
    progressFill.style.width = (taskIndex / tasks.length * 100) + '%';
    if (taskIndex < tasks.length) {
      challenge.classList.remove('hidden');
      mood = 'idle';
      renderTask();
    } else {
      finishAdventure();
    }
  });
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
  lidPivot.rotation.x = -1.45;
  makeBurst();
  celebration.classList.remove('hidden');
  hint.textContent = 'A aventura terminou. Excelente trabalho!';
  speak('Missão cumprida! A ilha está salva. Parabéns, explorador!');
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
  taskIndex = 0;
  introIndex = 0;
  locked = false;
  mood = 'idle';
  hero.position.copy(heroBase);
  hero.rotation.set(0, 0, 0);
  lidPivot.rotation.set(0, 0, 0);
  crystals.forEach(crystal => {
    crystal.lit = false;
    crystal.gem.material.emissive.setHex(0x092e32);
    crystal.halo.material.opacity = 0.18;
  });
  burstParticles.forEach(p => scene.remove(p));
  burstParticles = [];
  celebration.classList.add('hidden');
  progressFill.style.width = '0%';
  showIntro();
});

function animate() {
  requestAnimationFrame(animate);
  const delta = Math.min(clock.getDelta(), 0.04);
  const elapsed = clock.elapsedTime;
  palmGroups.forEach((palm, i) => { palm.rotation.z = Math.sin(elapsed * 1.1 + i) * 0.045; });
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
  crystals.forEach((crystal, i) => {
    crystal.group.rotation.y = elapsed * 0.8 + i;
    if (crystal.lit) crystal.gem.position.y = 0.2 + Math.sin(elapsed * 3 + i) * 0.08;
  });
  if (successCallback) {
    const progress = Math.min(1, (elapsed - celebrationStarted) / 1.35);
    const targetX = -1.7 + (taskIndex + 1) * 0.43;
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
  camera.lookAt(0, 1.25, -1);
  renderer.render(scene, camera);
}
showIntro();
animate();
