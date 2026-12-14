const viewport = document.querySelector('#viewport');
const mapSurface = document.querySelector('main');
const strip = document.querySelector('#strip');
const chapterLink = document.querySelector('.map-chapter');
const params = new URLSearchParams(window.location.search);
const route = params.get('route');
const goingToBank = route === 'bank';
const goal = Object.hasOwn(caseProgress.routes, route) ? caseProgress.routes[route] : null;
const questDoors = {
  'chapter-two-complete': ['灯笼老店', 134, 599],
  warehouse: ['街尾楼群', 183, 901],
  'chapter-three-complete': ['门楼与树影', 303, 518],
  hsbc: ['主街街景', 294, 233],
  furnace: ['白石雕花门楼', 401, 240]
};
const questDoor = Object.hasOwn(questDoors, route) ? questDoors[route] : null;
const buildingSeals = {
  merchant: ['merchant', 36, 5.5],
  teahouse: ['teahouse', 84, 5.5],
  bank: ['bank', 61.5, 4.5],
  government: ['government', 44, 4.5],
  hsbc: ['hsbc', 16.5, 5.5],
  'chapter-two-complete': ['yuanchang', 44, 4.5],
  warehouse: ['warehouse', 17, 5.5],
  'chapter-three-complete': ['nakai', 25, 5],
  furnace: ['furnace', 86, 5]
};
const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
const interior = document.querySelector('#interior');
const interiorArt = document.querySelector('#interior-art');
const interiorImage = document.querySelector('#interior-image');
const interiorBack = document.querySelector('#interior-back');
const interiorError = document.querySelector('#interior-error');
const teahouseActions = document.querySelector('#teahouse-actions');
const teahouseGame = document.querySelector('#teahouse-game');
const teahouseGames = {
  shop: { title: '掌柜找零', url: '../../茶馆/掌柜找零.html' },
  collection: { title: '茶馆藏钞', url: '../../茶馆/藏钞/index.html#draw-title' }
};

const sheets = {
  facades: { file: 'facades-restored.webp', width: 1024, height: 1024 },
  streets: { file: 'streets-restored.webp', width: 1024, height: 1024 }
};
const mainStreetHeight = 241;
const referenceMapHeight = 439;
const rooms = {
  bank: { label: '中国通商银行', image: 'bank-interior.png', ratio: 1672 / 941 },
  merchant: { label: '富商宅邸', image: 'merchant-interior.png', ratio: 1456 / 804 },
  teahouse: { label: '茶馆', image: 'teahouse-interior.png', ratio: 1456 / 816 },
  government: { label: '洋务局', image: 'government-interior.png', ratio: 1456 / 816 }
};
let activeEntrance = null;
let roomFade;
let leavingRoom = false;
let activeTeahouseButton = null;

async function enterRoom(room, entrance) {
  if (activeEntrance) return;
  activeEntrance = entrance;
  interior.classList.remove('is-revealed');
  teahouseActions.hidden = room !== rooms.teahouse;
  interiorError.hidden = true;
  interior.setAttribute('aria-label', room.label);
  interiorArt.style.setProperty('--room-ratio', room.ratio);
  interiorImage.alt = `${room.label}室内`;
  interiorImage.src = `assets/${room.image}`;
  try {
    await interiorImage.decode();
    interior.classList.add('is-revealed');
  } catch {
    interiorError.hidden = false;
  }
  interior.showModal();
  roomFade = sceneMotion.fade(interior, 0, 1, 520);
}

function leaveTeahouseGame() {
  teahouseGame.hidden = true;
  teahouseGame.removeAttribute('src');
  teahouseActions.hidden = false;
  interiorArt.hidden = false;
  interiorBack.textContent = '← 返回街景';
  activeTeahouseButton?.focus({ preventScroll: true });
  activeTeahouseButton = null;
}

teahouseActions.addEventListener('click', event => {
  const button = event.target.closest('[data-teahouse-game]');
  if (!button || leavingRoom || !interior.open) return;
  const { title, url } = teahouseGames[button.dataset.teahouseGame];
  activeTeahouseButton = button;
  teahouseActions.hidden = true;
  interiorArt.hidden = true;
  interiorBack.textContent = '← 返回茶馆';
  teahouseGame.title = title;
  teahouseGame.src = url;
  teahouseGame.hidden = false;
  interiorBack.focus({ preventScroll: true });
});

function leaveRoom() {
  if (!interior.open || leavingRoom) return;
  if (!teahouseGame.hidden) {
    leaveTeahouseGame();
    return;
  }
  if (motionPreference.matches) {
    interior.close();
    return;
  }
  leavingRoom = true;
  const opacity = Number(getComputedStyle(interior).opacity);
  roomFade?.cancel();
  roomFade = sceneMotion.fade(interior, opacity, 0, 200, 'forwards');
  roomFade.finished.then(() => interior.close(), () => {});
}

interiorBack.addEventListener('click', leaveRoom);
interior.addEventListener('cancel', event => {
  event.preventDefault();
  leaveRoom();
});
interior.addEventListener('close', () => {
  if (interior.open) return;
  roomFade?.cancel();
  leavingRoom = false;
  activeEntrance?.focus({ preventScroll: true });
  activeEntrance = null;
});

// Crops use the original sheet coordinates. The restored atlases are at twice that resolution.
// Pedestrian centers use scene-local sheet pixels; heights and foot offsets use the 439px Figma map.
const scenes = [
  { sheet: 'streets', name: '主街街景', crop: [19, 20, 986, 241],
    doors: [['merchant', 460, 234], ['teahouse', 847, 243]],
    pedestrians: [
      ['0_0_03', 148, 105], ['0_0_05', 230, 100, 7], ['0_0_04', 354, 103, 2],
      ['0_2', 592, 104, 5], ['0_3 (1)', 720, 108]
    ], decorations: [
    ['wash-peaks', 4, 16, 28, .32], ['seal-tall', 8, 8, 3.8, .55],
    ['brush-swept', 59, 7, 14, .86], ['seal-square', 92, 12, 5, .72]
  ] },
  { sheet: 'facades', name: '白石雕花门楼', crop: [18, 48, 472, 232], doors: [['bank', 263, 240]],
    pedestrians: [['0_0_02', 100, 106], ['0_3 (2)_05', 356, 102, 4]], decorations: [
    ['enso', 22, 7, 32, .34], ['seal-oval', 70, 11, 6.5, .61]
  ] },
  { sheet: 'facades', name: '树荫下的旧商铺', crop: [532, 27, 472, 253],
    pedestrians: [['0_0', 86, 111, 2], ['0_0_04', 220, 108], ['0_3 (2)_02', 392, 108]], decorations: [
    ['wash-ridge', 2, 21, 54, .32], ['brush-long', 50, 4, 23, .61]
  ] },
  { sheet: 'streets', name: '门楼与树影', crop: [35, 347, 950, 194],
    pedestrians: [
      ['0_0_05', 140, 106], ['0_3 (1)', 317, 102, 4],
      ['0_3 (2)_02', 533, 110, 2], ['0_0_02', 790, 103, 6]
    ], decorations: [
    ['wash-peaks', 15, 24, 32, .28], ['brush-long', 34, 6, 12, .8], ['seal-square', 79, 13, 5.8, .64]
  ] },
  { sheet: 'facades', name: '灯笼老店', crop: [18, 390, 472, 236],
    pedestrians: [['0_3 (2)_04', 142, 109, 3], ['0_0', 340, 105]], decorations: [
    ['brush-wild', 14, 7, 25, .75], ['seal-oval', 49, 10, 7, .57]
  ] },
  { sheet: 'facades', name: '蓝门并排的铺面', crop: [532, 390, 472, 236],
    pedestrians: [['0_1', 122, 104, 4], ['0_3 (2)', 260, 108]], decorations: [
    ['wash-ridge', 31, 10, 52, .29], ['seal-tall', 88, 10, 8, .6]
  ] },
  { sheet: 'streets', name: '巷口老铺', crop: [36, 549, 271, 177],
    pedestrians: [['0_0_03', 95, 101, 6], ['0_1', 211, 100], ['0_3', 256, 110]], decorations: [
    ['enso', 9, 9, 31, .34], ['seal-square', 78, 12, 13, .62]
  ] },
  { sheet: 'facades', name: '洋务局门楼', crop: [18, 731, 472, 233], doors: [['government', 252, 928]],
    pedestrians: [['0_3 (2)', 101, 105, 4], ['0_2', 432, 99, 4], ['0_3 (2)_05', 471, 106, 4]], decorations: [
    ['wash-peaks', 10, 12, 62, .3], ['seal-oval', 76, 14, 8, .58]
  ] },
  { sheet: 'facades', name: '白墙黑瓦街屋', crop: [532, 731, 472, 233],
    pedestrians: [['0_3', 168, 106, 3], ['0_3 (2)_03', 332, 111]], decorations: [
    ['brush-long', 28, 6, 17, .72], ['wash-ridge', 54, 21, 45, .26]
  ] },
  { sheet: 'streets', name: '街尾楼群', crop: [31, 733, 827, 197],
    pedestrians: [['0_3 (2)_03', 229, 105, 3], ['0_3 (2)_04', 490, 107]], decorations: [
    ['wash-peaks', 4, 16, 34, .25], ['brush-wild', 40, 6, 16, .76], ['seal-square', 88, 11, 6, .68]
  ] }
];

function placeBuildingSeal(scene, key) {
  const [file, left, top] = buildingSeals[key];
  const seal = document.createElement('img');
  seal.className = 'building-seal';
  seal.src = `assets/building-seals/${file}.png`;
  seal.alt = rooms[key]?.label ?? caseProgress.routes[key].label;
  seal.draggable = false;
  seal.style.left = `${left}%`;
  seal.style.top = `${top}%`;
  scene.append(seal);
}

let sceneOffset = 0;
for (const { sheet, name, crop: [x, y, width, height], doors = [], pedestrians, decorations } of scenes) {
  const source = sheets[sheet];
  const scene = document.createElement('div');
  scene.className = 'scene';
  scene.style.setProperty('--width', width / mainStreetHeight);
  for (const [file, left, top, size, opacity] of decorations) {
    const ornament = document.createElement('img');
    ornament.className = 'ornament';
    ornament.src = `assets/${file}.webp`;
    ornament.alt = '';
    ornament.draggable = false;
    Object.assign(ornament.style, { left: `${left}%`, top: `${top}%`, width: `${size}%`, opacity });
    scene.append(ornament);
  }
  const architecture = document.createElement('div');
  architecture.className = 'architecture';
  architecture.setAttribute('role', 'img');
  architecture.setAttribute('aria-label', name);
  architecture.style.backgroundImage = `url("assets/${source.file}")`;
  architecture.style.setProperty('--height', height / mainStreetHeight);
  architecture.style.setProperty('--sheet-width', `${source.width / width * 100}%`);
  architecture.style.setProperty('--sheet-height', `${source.height / height * 100}%`);
  architecture.style.setProperty('--sheet-x', `${x / (source.width - width) * 100}%`);
  architecture.style.setProperty('--sheet-y', `${y / (source.height - height) * 100}%`);
  scene.append(architecture);
  for (const [destination] of doors) placeBuildingSeal(scene, destination);
  for (const [key, [sceneName]] of Object.entries(questDoors)) {
    if (sceneName === name) placeBuildingSeal(scene, key);
  }
  const storefronts = [...doors];
  if (questDoor?.[0] === name) storefronts.push(['quest', questDoor[1], questDoor[2]]);
  for (const [destination, doorX, doorY] of storefronts) {
    const isRouteEntrance = destination === 'quest' || (goingToBank && destination === 'bank');
    const room = isRouteEntrance ? goal : rooms[destination];
    const entrance = document.createElement('button');
    entrance.className = 'entrance';
    entrance.type = 'button';
    entrance.setAttribute('aria-label', `进入${room.label}`);
    entrance.title = `进入${room.label}`;
    const halo = document.createElement('span');
    halo.className = 'interaction-halo';
    halo.setAttribute('aria-hidden', 'true');
    entrance.append(halo);
    if (!isRouteEntrance) entrance.setAttribute('aria-haspopup', 'dialog');
    entrance.style.left = `${(doorX - x) / width * 100}%`;
    entrance.style.bottom = `calc(var(--street-height) * ${(y + height - doorY) / mainStreetHeight})`;
    entrance.addEventListener('click', () => {
      if (isRouteEntrance) {
        const nextScene = caseProgress.destination({ type: 'story', ...goal }, chapterLink.href, window.location.href);
        sceneMotion.navigate(mapSurface, nextScene);
        return;
      }
      enterRoom(room, entrance);
    });
    scene.append(entrance);
  }
  strip.append(scene);
  for (const [file, center, height, footing = 0] of pedestrians) {
    const person = document.createElement('img');
    person.className = 'pedestrian';
    person.src = `assets/pedestrians/${file}.webp`;
    person.alt = '';
    person.draggable = false;
    person.style.left = `calc(var(--street-height) * ${(sceneOffset + center) / mainStreetHeight})`;
    person.style.height = `${height / referenceMapHeight * 100}%`;
    person.style.bottom = `${footing / referenceMapHeight * 100}%`;
    strip.append(person);
  }
  sceneOffset += width;
}

const scrollLimit = () => viewport.scrollWidth - viewport.clientWidth;
const scrollBehavior = () => motionPreference.matches ? 'instant' : 'smooth';
let drag = null;

function movePage(direction) {
  viewport.scrollBy({ left: direction * viewport.clientWidth * .8, behavior: scrollBehavior() });
}

viewport.addEventListener('pointerdown', event => {
  if (event.pointerType !== 'mouse' || event.button !== 0 || drag || event.target.closest('.entrance')) return;
  drag = { id: event.pointerId, x: event.clientX, left: viewport.scrollLeft };
  viewport.focus({ preventScroll: true });
  viewport.setPointerCapture(event.pointerId);
  viewport.classList.add('is-dragging');
});

viewport.addEventListener('pointermove', event => {
  if (drag?.id === event.pointerId) viewport.scrollLeft = drag.left - (event.clientX - drag.x);
});

function endDrag(event) {
  if (drag?.id !== event.pointerId) return;
  drag = null;
  viewport.classList.remove('is-dragging');
}

viewport.addEventListener('pointerup', endDrag);
viewport.addEventListener('pointercancel', endDrag);
viewport.addEventListener('lostpointercapture', endDrag);

viewport.addEventListener('keydown', event => {
  const { key } = event;
  if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(key)) return;
  event.preventDefault();
  if (key === 'Home' || key === 'End') {
    viewport.scrollTo({ left: key === 'Home' ? 0 : scrollLimit(), behavior: scrollBehavior() });
  } else {
    movePage(key === 'ArrowLeft' ? -1 : 1);
  }
});

document.addEventListener('keydown', event => {
  if (interior.open || event.altKey || event.ctrlKey || event.metaKey || event.isComposing) return;
  if (event.code !== 'KeyA' && event.code !== 'KeyD') return;
  event.preventDefault();
  movePage(event.code === 'KeyA' ? -1 : 1);
});

chapterLink.addEventListener('click', event => {
  if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  sceneMotion.navigate(mapSurface, chapterLink.href);
});
for (const link of document.querySelectorAll('.map-topbar a')) {
  link.addEventListener('click', event => {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (route || caseProgress.read().active.checkpoint?.type === 'map') {
      caseProgress.record({ type: 'map', route, scroll: viewport.scrollLeft });
    }
    sceneMotion.navigate(mapSurface, link.href);
  });
}
if (goal) {
  chapterLink.hidden = true;
  if (goingToBank && !params.has('scroll')) {
    const governmentDoor = strip.querySelector('[aria-label="进入洋务局"]');
    const door = governmentDoor.getBoundingClientRect();
    const view = viewport.getBoundingClientRect();
    viewport.scrollLeft += door.left + door.width / 2 - view.left - view.width / 2;
  }
} else if (route === 'chapter-one-complete') {
  const chapterTwoLink = new URL(chapterLink.href);
  chapterTwoLink.searchParams.set('chapter', '2');
  chapterLink.href = chapterTwoLink;
  chapterLink.textContent = '进入第二章';
} else if (route === 'campaign-complete') {
  chapterLink.hidden = true;
}
const objective = document.querySelector('.map-objective');
const destinationLabel = goal ? `前往${goal.label}` : route === 'campaign-complete' ? '全剧已完成' : '';
caseProgress.followMission(caseProgress.mapMissionLimits.get(route));
caseProgress.observeMission(seconds => {
  const time = seconds === null ? '' : caseProgress.formatMission(seconds);
  const label = [time, destinationLabel].filter(Boolean).join(' · ');
  objective.textContent = label;
  objective.hidden = !label;
});
if (params.has('scroll')) viewport.scrollLeft = Math.max(0, Number(params.get('scroll')) || 0);
viewport.focus({ preventScroll: true });
sceneMotion.fade(mapSurface, 0, 1, 240);
