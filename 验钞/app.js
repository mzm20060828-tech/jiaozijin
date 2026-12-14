'use strict';

const desk = document.querySelector('.desk');
const surface = document.querySelector('#surface');
const lens = document.querySelector('#lens');
const glass = document.querySelector('#glass');
const count = document.querySelector('#count');
const findings = document.querySelector('#findings');
const marks = document.querySelector('#marks');
const message = document.querySelector('#message');
const verdict = document.querySelector('#verdict');
const verdictPaper = document.querySelector('#verdict-paper');
const embedded = location.hash === '#prologue' && window.parent !== window;
const buttons = {
  record: document.querySelector('#record'),
  submit: document.querySelector('#submit'),
  reset: document.querySelector('#reset')
};

const noteArt = { width: 600, height: 402 };
const noteHeight = 500;
const noteWidth = noteHeight * noteArt.height / noteArt.width;
const notes = [...document.querySelectorAll('.note')].map((element, index) => ({
  element, x: [610, 1082][index] - noteWidth / 2, y: 267, width: noteWidth, height: noteHeight
}));
const [reference, review] = notes;
const home = { x: 1480, y: 540 };
const zoom = 2.65;
const clues = [
  {
    name: '花纹细线粘连', location: '右上 · 蓝花框',
    description: '送检票右上的蓝色花框里，几处细线糊在了一起。',
    x: 167, y: 116, width: 76, height: 74, effect: 'soften'
  },
  {
    name: '圆印轮廓错位', location: '中右 · 双龙之间',
    description: '送检票双龙之间的圆印比留样略向右偏。',
    x: 306, y: 114, width: 78, height: 72, effect: 'shift'
  },
  {
    name: '红墨印纹重影', location: '左下 · 朱红印纹',
    description: '送检票左下的朱红印纹边缘拖着一层淡淡的红影。',
    x: 472, y: 272, width: 64, height: 56, effect: 'ghost'
  }
];

const clueRows = clues.map(({ name, location }) => {
  const row = document.createElement('li');
  const title = document.createElement('span');
  title.className = 'clue-name';
  title.textContent = name;
  const hint = document.createElement('span');
  hint.className = 'clue-location';
  hint.textContent = location;
  row.append(title, hint);
  findings.append(row);
  return row;
});

let assets;
let position = { ...home };
let lastInspection = { note: reference, u: .5, v: .5 };
let drag = null;
let submitted = false;
const recorded = new Set();

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(src));
    image.src = src;
  });
}

function canvas(width, height) {
  const element = document.createElement('canvas');
  element.width = width;
  element.height = height;
  return element.getContext('2d');
}

function featherEdges(layer, fadeX, fadeY) {
  const { width, height } = layer.canvas;
  layer.save();
  layer.globalCompositeOperation = 'destination-in';
  for (const [x, y, fade] of [[width, 0, fadeX], [0, height, fadeY]]) {
    const feather = layer.createLinearGradient(0, 0, x, y);
    feather.addColorStop(0, 'transparent');
    feather.addColorStop(fade, 'black');
    feather.addColorStop(1 - fade, 'black');
    feather.addColorStop(1, 'transparent');
    layer.fillStyle = feather;
    layer.fillRect(0, 0, width, height);
  }
  layer.restore();
}

function prepareNotes(photo) {
  const { naturalWidth: width, naturalHeight: height } = photo;
  const scale = width / noteArt.width;
  const original = canvas(width, height);
  original.drawImage(photo, 0, 0);

  const suspect = canvas(width, height);
  suspect.drawImage(original.canvas, 0, 0);
  // Keep the supplied photographic texture and add three local differences for the puzzle.
  for (const clue of clues) {
    const left = Math.round((clue.x - clue.width / 2) * scale);
    const top = Math.round((clue.y - clue.height / 2) * scale);
    const patch = canvas(Math.round(clue.width * scale), Math.round(clue.height * scale));
    if (clue.effect === 'soften') patch.filter = `blur(${1.95 * scale}px)`;
    if (clue.effect === 'ghost') patch.filter = 'saturate(1.22)';
    const dx = clue.effect === 'ghost' ? 7 * scale : 0;
    const dy = clue.effect === 'shift' ? -7 * scale : 0;
    patch.drawImage(original.canvas, -left + dx, -top + dy);
    patch.filter = 'none';
    featherEdges(patch, .17, .17);
    suspect.globalAlpha = clue.effect === 'ghost' ? .56 : 1;
    suspect.drawImage(patch.canvas, left, top);
  }
  return [original.canvas, suspect.canvas].map(image => {
    const portrait = canvas(height, width);
    portrait.translate(height, 0);
    portrait.rotate(Math.PI / 2);
    portrait.drawImage(image, 0, 0);
    return portrait.canvas;
  });
}

function place(element, x, y) {
  element.style.setProperty('--x', x);
  element.style.setProperty('--y', y);
}

function drawDesk() {
  const context = surface.getContext('2d');
  context.imageSmoothingQuality = 'high';
  context.drawImage(assets.desk, 0, 0);
  // Cover the painted-in plates before the live SVG buttons are laid over the desk.
  const actionBacking = canvas(884, 80);
  actionBacking.drawImage(assets.desk, 398, 800, 884, 26, 0, 0, 884, 80);
  featherEdges(actionBacking, .012, .08);
  context.drawImage(actionBacking.canvas, 398, 820);

  const toolBacking = canvas(98, 320);
  toolBacking.drawImage(assets.desk, 1425, 507, 98, 248, 0, 0, 98, 320);
  featherEdges(toolBacking, .045, .024);
  context.drawImage(toolBacking.canvas, 1425, 160);

  const pointerBacking = canvas(248, 60);
  pointerBacking.drawImage(assets.desk, 1231, 670, 248, 60, 0, 0, 248, 60);
  featherEdges(pointerBacking, .025, .08);
  context.drawImage(pointerBacking.canvas, 1231, 434);

  // Clear the two painted heading rules behind the live banknote captions.
  for (const left of [406, 885]) {
    const paper = canvas(235, 53);
    paper.drawImage(assets.desk, left, 642, 235, 53, 0, 0, 235, 53);
    featherEdges(paper, .035, .065);
    context.drawImage(paper.canvas, left, 196);
  }

  // Use clean paper from the same page to cover the old mounts and their corners.
  const mountTop = 284;
  const mountHeight = 363;
  for (const [left, right] of [[423, 801], [881, 1263]]) {
    const width = right - left;
    const paper = canvas(width, mountHeight);
    paper.drawImage(assets.desk, left, 631, width, 129, 0, 0, width, mountHeight);
    featherEdges(paper, .035, .035);
    context.drawImage(paper.canvas, left, mountTop);
  }
  for (const note of notes) {
    context.save();
    context.shadowColor = '#4d331e55';
    context.shadowBlur = 7;
    context.shadowOffsetY = 2;
    context.drawImage(note.image, note.x, note.y, note.width, note.height);
    context.restore();
  }
}

function drawVerdictPaper(deskImage) {
  const { width, height } = verdictPaper;
  const paper = verdictPaper.getContext('2d');
  paper.drawImage(deskImage, 173, 218, 194, 233, 0, 0, width, height);

  const ornament = canvas(126, 30);
  ornament.drawImage(deskImage, 206, 186, 126, 30, 0, 0, 126, 30);
  featherEdges(ornament, .09, .14);
  paper.drawImage(ornament.canvas, (width - 146) / 2, 31, 146, 35);
}

function inspect(point) {
  for (const note of notes) {
    const u = (point.x - note.x) / note.width;
    const v = (point.y - note.y) / note.height;
    if (u >= 0 && u <= 1 && v >= 0 && v <= 1) return { note, u, v };
  }
  return null;
}

function bound(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function moveLens(x, y) {
  position = { x: bound(x, 65, surface.width - 65), y: bound(y, 65, surface.height - 65) };
  place(lens, position.x, position.y);
  const inspection = inspect(position);
  const context = glass.getContext('2d');
  context.imageSmoothingQuality = 'high';
  context.clearRect(0, 0, glass.width, glass.height);
  const nearby = inspection?.note === review ? clueAt(position) : -1;
  lens.dataset.aim = !inspection ? '' : nearby >= 0 && !recorded.has(nearby) ? 'clue' : 'note';
  if (!inspection) return;
  lastInspection = inspection;
  const scale = glass.width / 101 * zoom;
  const size = glass.width / scale;
  context.drawImage(surface, position.x - size / 2, position.y - size / 2, size, size,
    0, 0, glass.width, glass.height);
  const { note } = inspection;
  context.drawImage(note.image, glass.width / 2 + (note.x - position.x) * scale,
    glass.height / 2 + (note.y - position.y) * scale, note.width * scale, note.height * scale);
}

function pointFrom(event) {
  const rect = surface.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * surface.width / rect.width,
    y: (event.clientY - rect.top) * surface.height / rect.height
  };
}

function cluePosition(clue, note = review) {
  // Clue patches use the source scan's coordinates. The desk shows the scan turned clockwise.
  return {
    x: note.x + (1 - clue.y / noteArt.height) * note.width,
    y: note.y + clue.x / noteArt.width * note.height
  };
}

function clueAt(center) {
  return clues.findIndex(clue => {
    const point = cluePosition(clue);
    const radius = Math.max(32, Math.min(clue.width, clue.height) * .52);
    return Math.hypot(point.x - center.x, point.y - center.y) <= radius;
  });
}

function recordClue() {
  if (submitted) return;
  const inspection = inspect(position);
  if (inspection?.note !== review) {
    message.textContent = '把放大镜移到右页票券的疑点上再记录。';
    return;
  }
  const index = clueAt(position);
  if (index < 0 || recorded.has(index)) {
    message.textContent = index < 0 ? '还没对准疑点。按清单上的位置提示再找一找。' : '这处已找到，继续查找清单上的其他疑点。';
    return;
  }
  recorded.add(index);
  lens.dataset.aim = 'note';
  clueRows[index].classList.add('clue-found');
  const mark = document.createElement('span');
  mark.className = 'mark';
  mark.textContent = index + 1;
  const clue = clues[index];
  const point = cluePosition(clue);
  place(mark, point.x, point.y);
  marks.append(mark);
  count.textContent = '已找到 ' + recorded.size + '／' + clues.length + ' 处';
  message.textContent = clue.description;
  const complete = recorded.size === clues.length;
  buttons.submit.disabled = !complete;
  if (complete) message.textContent += ' 三处已找齐，可以提交查验。';
}

function resetInspection() {
  submitted = false;
  recorded.clear();
  for (const row of clueRows) row.classList.remove('clue-found');
  marks.replaceChildren();
  buttons.record.disabled = false;
  buttons.submit.disabled = true;
  count.textContent = '已找到 0／' + clues.length + ' 处';
  message.textContent = '点右页票券或拖动放大镜。镜心亮起后，点「记录疑点」。';
  lastInspection = { note: reference, u: .5, v: .5 };
  moveLens(home.x, home.y);
}

lens.addEventListener('pointerdown', event => {
  if (event.button !== 0 || drag) return;
  const point = pointFrom(event);
  drag = {
    id: event.pointerId, x: position.x - point.x, y: position.y - point.y,
    startX: event.clientX, startY: event.clientY, moved: false
  };
  lens.setPointerCapture(event.pointerId);
});
lens.addEventListener('pointermove', event => {
  if (drag?.id !== event.pointerId) return;
  if (!drag.moved && Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) < 4) return;
  drag.moved = true;
  const point = pointFrom(event);
  moveLens(point.x + drag.x, point.y + drag.y);
});
lens.addEventListener('pointerup', event => {
  if (drag?.id !== event.pointerId || drag.moved) return;
  const point = pointFrom(event);
  // A tap can also select a part of the note covered by the magnifier's handle.
  if (inspect(point)) moveLens(point.x, point.y);
});
lens.addEventListener('lostpointercapture', () => { drag = null; });
lens.addEventListener('keydown', event => {
  const directions = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  if (event.key === 'Escape') moveLens(home.x, home.y);
  else if (event.code === 'KeyC' && !event.ctrlKey && !event.metaKey && !event.altKey) {
    const { note, u, v } = lastInspection;
    const other = note === reference ? review : reference;
    moveLens(other.x + u * other.width, other.y + v * other.height);
  } else if (event.key in directions) {
    const [dx, dy] = directions[event.key];
    const step = event.shiftKey ? 28 : 9;
    moveLens(position.x + dx * step, position.y + dy * step);
  } else return;
  event.preventDefault();
});
lens.addEventListener('click', event => {
  if (event.detail === 0) recordClue();
});

for (const note of notes) {
  place(note.element, note.x, note.y);
  note.element.style.setProperty('--w', note.width);
  note.element.style.setProperty('--h', note.height);
  note.element.addEventListener('click', event => {
    const point = event.detail === 0 ?
      { x: note.x + note.width / 2, y: note.y + note.height / 2 } : pointFrom(event);
    moveLens(point.x, point.y);
    lens.focus({ preventScroll: true });
  });
}

buttons.record.addEventListener('click', recordClue);
buttons.reset.addEventListener('click', resetInspection);
verdict.addEventListener('close', () => buttons.reset.focus({ preventScroll: true }));
if (embedded) {
  document.querySelector('#title').textContent = '周朝奉验钞';
  const form = verdict.querySelector('form');
  form.querySelector('button').textContent = '继续剧情';
  verdict.addEventListener('cancel', event => event.preventDefault());
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (verdict.open && submitted) window.parent.postMessage({ type: 'prologue-inspected' }, '*');
  });
  document.addEventListener('wheel', event => {
    if (event.ctrlKey || -event.deltaY <= Math.abs(event.deltaX)) return;
    event.preventDefault();
    window.parent.postMessage({ type: 'prologue-rewind' }, '*');
  }, { passive: false });
}
buttons.submit.addEventListener('click', () => {
  if (submitted || recorded.size !== clues.length) return;
  submitted = true;
  buttons.record.disabled = true;
  buttons.submit.disabled = true;
  message.textContent = '';
  verdict.showModal();
});

Promise.all(['desk.png', 'note-1898-peking-10-taels.webp', 'objects.png'].map(file => loadImage('assets/' + file)))
  .then(([deskImage, photo]) => {
    assets = { desk: deskImage };
    prepareNotes(photo).forEach((image, index) => { notes[index].image = image; });
    drawDesk();
    drawVerdictPaper(deskImage);
    for (const note of notes) note.element.disabled = false;
    buttons.reset.disabled = false;
    lens.hidden = false;
    resetInspection();
  })
  .catch(error => {
    message.textContent = '票券素材加载失败，请检查 assets 文件夹。';
    console.error(error);
  });
