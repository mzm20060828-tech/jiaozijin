'use strict';

const sampleEvidence = [
  {
    id: 'rice', title: '萬盛米號', category: '街市照片', image: 'rice-shop.png',
    description: '門楣上寫着「萬盛米號」。沿街查問時，可先用店招比對地點，再向掌櫃核實最近的收付款。',
    pins: [[84, 12]]
  },
  {
    id: 'exchange', title: '仁泰錢莊', category: '街市照片', image: 'money-exchange.png',
    description: '照片上的英文招牌標明這裏可兌換貨幣。查訪時，可把錢莊的兌付記錄與米號收來的票據對照。',
    pins: [[9, 4], [72, 19]]
  },
  {
    id: 'letter', title: '匿名來信', category: '抄錄文書', image: 'letter.png',
    description: '信上沒有署名，部分字跡被墨痕蓋住。先記下仍能辨認的字句，再比對信中所指的商號。',
    pins: [[8, 6], [93, 7], [73, 73]]
  },
  {
    id: 'register', title: '戶籍登記', category: '公文留樣', image: 'register.png',
    description: '登記頁上有姓名、本籍和出生年月等欄。若查到送票人的姓名，可循本籍與住址進一步核實。',
    pins: [[10, 60]]
  },
  {
    id: 'ticket', title: '戲院入場券', category: '留存票據', image: 'ticket-crop.png',
    description: '票面記有樓座 05、座號 21，以及編號 B 047532。可拿這張票向戲院查問場次和持票人的去向。',
    pins: [[5, 8], [91, 14], [6, 94]]
  }
];

// Each position uses the matching photograph mount and pin positions from the original board.
const archivePages = [
  [['warehouse', 'liu'], ['customs', 'nakai'], ['red-note', 'hongkou-rent', 'credit-attack'], ['case-warrant'], ['yuan-chang']],
  [['japan-note'], ['seized-notes'], ['osaka-telegrams'], ['uncut-notes'], ['new-note']]
];
const archiveCaptions = { 'uncut-notes': '四連體假鈔樣張' };
const archiveImages = {
  warehouse: 'warehouse-exterior', customs: 'customs-record', 'red-note': 'red-note',
  'case-warrant': 'warrant', 'yuan-chang': 'yuanchang-ledger', 'seized-notes': 'seized-notes',
  'osaka-telegrams': 'osaka-telegrams', 'uncut-notes': 'uncut-notes', 'new-note': 'new-note',
  'japan-note': 'japan-note'
};

const links = [
  ['index-pin', 'letter-1'],
  ['letter-1', 'letter-2'],
  ['letter-2', 'exchange-1'],
  ['letter-2', 'margin-pin'],
  ['margin-pin', 'ticket-2'],
  ['exchange-1', 'ticket-1'],
  ['letter-3', 'ticket-2'],
  ['register-1', 'rice-1'],
  ['letter-1', 'rice-1'],
  ['rice-1', 'ticket-1'],
  ['ticket-1', 'ticket-2'],
  ['ticket-1', 'ticket-3']
];

const cards = document.querySelector('#clues');
const board = document.querySelector('.board');
const leaf = document.querySelector('.folio-leaf');
const pageNav = document.querySelector('.folio-pages');
const previousPage = document.querySelector('#folio-prev');
const nextPage = document.querySelector('#folio-next');
const pageNumber = document.querySelector('#folio-position');
const surface = document.querySelector('#threads');
const ctx = surface.getContext('2d');
const title = document.querySelector('#detail-title');
const category = document.querySelector('#detail-type');
const description = document.querySelector('#detail-description');
const detailClues = document.querySelector('.detail-clues');
const photo = document.querySelector('#detail-image');
const detailFigure = photo.closest('figure');
const investigate = document.querySelector('.investigate');
const inspection = document.querySelector('#inspection');
const inspectionPhoto = document.querySelector('#inspection-image');
const inspectionTitle = document.querySelector('#inspection-title');
const inspectionDescription = document.querySelector('#inspection-description');
const relatedEvidence = document.querySelector('#related-evidence');
const fullScreen = document.querySelector('.expand');
const archiveReturn = document.querySelector('.archive-return');
const takeNote = document.querySelector('.take-furnace-note');
const route = new URLSearchParams(window.location.search);
const campaign = route.get('campaign') === '1';
const fromStory = route.get('origin') === 'story';
const depositIds = new Set(campaign && window.parent !== window && route.get('origin') === 'deposit'
  ? route.getAll('deposit').filter(id => caseProgress.clues.has(id))
  : []);
const depositReplay = depositIds.size > 0 && route.get('replay') === '1';
const isFurnaceReplay = campaign && fromStory && route.get('replay') === '1' && /^\d+$/.test(route.get('at') ?? '');
const furnaceNotePending = () => fromStory && (isFurnaceReplay || caseProgress.furnaceNote() === 'held');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const seen = new Set();
const clueButtons = new Map();
const largeImage = clue => campaign
  ? `../../档案袋动效-翻页版/档案袋动效-翻页版/assets/story/${clue.image}.webp`
  : `assets/${clue.image}`;
let selected;
let page = Math.max(0, archivePages.findIndex(positions => positions.some(ids => ids.some(id => depositIds.has(id)))));
let turning = false;

function createCard(clue) {
  const card = document.createElement('button');
  card.type = 'button';
  const layout = clue.layout ?? clue.id;
  card.className = 'card card-' + layout;
  card.classList.toggle('deposit-card', depositIds.has(clue.id));
  card.setAttribute('aria-pressed', 'false');
  card.disabled = !clue.title;
  const art = document.createElement('span');
  art.className = 'card-art';
  const caption = document.createElement('span');
  caption.className = 'card-caption';
  caption.textContent = campaign ? archiveCaptions[clue.id] ?? clue.title : clue.title;
  if (clue.title) card.setAttribute('aria-label', clue.title);
  if (clue.image) {
    const image = document.createElement('img');
    image.src = largeImage(clue);
    image.alt = '';
    image.draggable = false;
    art.append(image);
  } else if (clue.title && clue.description) {
    const memo = document.createElement('span');
    memo.className = 'card-memo';
    const kind = document.createElement('span');
    kind.className = 'card-memo-kind';
    kind.textContent = clue.category;
    const entry = document.createElement('span');
    entry.className = 'card-memo-entry';
    entry.textContent = clue.description;
    memo.append(kind, entry);
    art.append(memo);
  }
  card.append(art);
  if (clue.title) card.append(caption);
  card.classList.toggle('is-destroyed', clue.status === 'destroyed');
  if (clue.id === 'red-note' && furnaceNotePending()) {
    const halo = document.createElement('span');
    halo.className = 'interaction-halo';
    halo.setAttribute('aria-hidden', 'true');
    card.append(halo);
  }

  for (const [index, [x, y]] of (clue.pins ?? []).entries()) {
    const pin = document.createElement('span');
    pin.className = 'pin-point';
    pin.id = layout + '-' + (index + 1);
    pin.style.setProperty('--pin-x', x + '%');
    pin.style.setProperty('--pin-y', y + '%');
    pin.setAttribute('aria-hidden', 'true');
    card.append(pin);
  }
  card.addEventListener('click', () => selectClue(clue));
  clueButtons.set(clue.id, card);
  return card;
}

function selectClue(clue, mark = true) {
  if (selected) clueButtons.get(selected.id).setAttribute('aria-pressed', 'false');
  selected = clue;
  clueButtons.get(clue.id).setAttribute('aria-pressed', 'true');
  if (mark && !isFurnaceReplay) {
    seen.add(clue.id);
    if (campaign) caseProgress.view(clue.id);
  }
  title.textContent = clue.title;
  category.textContent = clue.status === 'destroyed' ? `${clue.category} · 已销毁`
    : clue.status === 'carried' ? `${clue.category} · 已取出` : clue.category;
  description.textContent = clue.description + (clue.status === 'destroyed' ? ' 两张原钞已在通商银行后院投入化纸炉。' : '');
  const related = clue.related ?? [];
  detailClues.replaceChildren(...related.map(record => {
    const item = document.createElement('li');
    item.textContent = record.title;
    return item;
  }));
  detailClues.hidden = !related.length;
  photo.hidden = !clue.image;
  if (clue.image) photo.src = largeImage(clue);
  detailFigure.dataset.id = clue.id;
  takeNote.hidden = clue.id !== 'red-note' || !furnaceNotePending();
  investigate.hidden = !takeNote.hidden;
  document.querySelector('#evidence-seen').textContent = String(seen.size).padStart(2, '0');
}

function drawThreads() {
  const rect = board.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) return;
  const scale = window.devicePixelRatio || 1;
  surface.width = Math.round(rect.width * scale);
  surface.height = Math.round(rect.height * scale);
  ctx.scale(surface.width / rect.width, surface.height / rect.height);
  const weight = Math.max(.7, rect.width / 980);
  const points = new Map();
  for (const names of links) {
    for (const name of names) {
      if (points.has(name)) continue;
      const pin = document.getElementById(name).getBoundingClientRect();
      points.set(name, [pin.left - rect.left, pin.top - rect.top]);
    }
  }
  ctx.lineCap = 'round';
  for (const [from, to] of links) {
    const [x1, y1] = points.get(from);
    const [x2, y2] = points.get(to);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo((x1 + x2) / 2, (y1 + y2) / 2 + 3 * weight, x2, y2);
    ctx.strokeStyle = '#2c1212aa';
    ctx.lineWidth = 3.15 * weight;
    ctx.stroke();
    ctx.strokeStyle = '#a34c40';
    ctx.lineWidth = 1.65 * weight;
    ctx.stroke();
  }
  for (const [x, y] of points.values()) {
    const radius = 4.85 * weight;
    ctx.save();
    ctx.shadowColor = '#050301c0';
    ctx.shadowOffsetY = 2 * weight;
    ctx.shadowBlur = 3 * weight;
    const brass = ctx.createRadialGradient(x - radius * .33, y - radius * .40, 0, x, y, radius);
    brass.addColorStop(0, '#d4bc8c');
    brass.addColorStop(.41, '#a48e66');
    brass.addColorStop(.86, '#6e5e43');
    brass.addColorStop(1, '#4d3f30');
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fillStyle = brass;
    ctx.fill();
    ctx.restore();
  }
}

function readArchive(active) {
  return archivePages.map(positions => positions.map((ids, index) => {
    const available = ids.filter(id => depositIds.has(id) ||
      (!depositReplay && (active.evidence[id] || (isFurnaceReplay && id === 'red-note'))));
    const ordered = [...available.filter(id => depositIds.has(id)), ...available.filter(id => !depositIds.has(id))];
    const records = ordered.map(id => {
      const [title, category, description] = caseProgress.clues.get(id);
      const status = (isFurnaceReplay && id === 'red-note') || depositIds.has(id) ? 'held' : active.evidence[id];
      return { id, title, category, description, image: archiveImages[id], status };
    });
    const [clue, ...related] = records;
    const { id: layout, pins } = sampleEvidence[index];
    return { id: ids[0], title: '', ...clue, related, layout, pins };
  }));
}

function populateBoard() {
  const previous = selected?.id;
  let evidence = sampleEvidence;
  let recorded = evidence;
  if (campaign) {
    const { active } = caseProgress.read();
    const pages = readArchive(active);
    evidence = pages[page];
    recorded = pages.flat().filter(clue => clue.title);
    seen.clear();
    for (const clue of recorded) if (active.viewed.includes(clue.id)) seen.add(clue.id);
    previousPage.disabled = page === 0;
    nextPage.disabled = page === pages.length - 1;
    pageNumber.textContent = `${page + 1} / ${pages.length}`;
    leaf.querySelector('.file-slip b').textContent = page === 0 ? '街市票據' : '追查物證';
  }
  selected = null;
  clueButtons.clear();
  cards.replaceChildren(...evidence.map(createCard));
  document.querySelector('#evidence-total').textContent = String(recorded.length).padStart(2, '0');
  document.querySelector('#evidence-seen').textContent = String(seen.size).padStart(2, '0');
  const available = evidence.filter(clue => clue.title);
  const initial = available.find(clue => clue.id === previous) ??
    available.find(clue => depositIds.has(clue.id)) ?? available.at(-1);
  investigate.disabled = !initial;
  if (initial) selectClue(initial, !campaign);
  else {
    investigate.hidden = false;
    takeNote.hidden = true;
    title.textContent = '暫無證物';
    category.textContent = '';
    description.textContent = '取得的證物會收在這一頁。';
    detailClues.hidden = true;
    photo.hidden = true;
  }
  drawThreads();
}

async function turnPage(step) {
  const target = page + step;
  if (turning || target < 0 || target >= archivePages.length) return;
  turning = true;
  const focusOnNav = pageNav.contains(document.activeElement);
  const style = { duration: 230, easing: 'cubic-bezier(.33, .06, .25, 1)' };
  const flat = { transform: 'rotateY(0)', opacity: 1 };
  const edge = { transform: `rotateY(${step * -83}deg)`, opacity: .16 };
  const animate = !reducedMotion.matches;
  leaf.inert = true;
  if (animate) await leaf.animate([flat, edge], style).finished;
  page = target;
  populateBoard();
  if (animate) await leaf.animate([edge, flat], style).finished;
  leaf.inert = false;
  turning = false;
  if (focusOnNav) {
    (step > 0 ? previousPage : nextPage).focus({ preventScroll: true });
  }
}

if (campaign) {
  document.body.classList.add('campaign-board');
  document.title = '交子金 · 档案袋';
  archiveReturn.hidden = false;
  pageNav.hidden = false;
  const watch = board.querySelector('.pocket-watch');
  const remaining = watch.querySelector('output');
  if (!isFurnaceReplay && !depositReplay) {
    watch.hidden = false;
    caseProgress.followMission();
    caseProgress.observeMission(seconds => {
      remaining.hidden = seconds === null;
      if (seconds !== null) remaining.value = caseProgress.formatMission(seconds, true);
      const time = seconds ?? 0;
      watch.style.setProperty('--watch-hour', `${(time % 43200) / 120}deg`);
      watch.style.setProperty('--watch-minute', `${(time % 3600) / 10}deg`);
      watch.style.setProperty('--watch-second', `${(time % 60) * 6}deg`);
    });
  }
  leaf.querySelector('.narrow-slip span').replaceChildren('票據', document.createElement('br'), '公文', document.createElement('br'), '記錄');
  previousPage.addEventListener('click', () => turnPage(-1));
  nextPage.addEventListener('click', () => turnPage(1));
  document.addEventListener('keydown', event => {
    if (document.body.dataset.deposit || inspection.open || event.altKey || event.ctrlKey || event.metaKey || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    if (!event.repeat) turnPage(event.key === 'ArrowLeft' ? -1 : 1);
  });
  if (['map', 'story'].includes(route.get('origin'))) {
    const checkpoint = isFurnaceReplay ? { type: 'story', chapter: 4, segment: 'furnace', beat: Number(route.get('at')) }
      : caseProgress.read().active.checkpoint;
    const destination = caseProgress.destination(checkpoint, archiveReturn.href, '../../街景地图/街景地图/index.html', isFurnaceReplay);
    if (destination) archiveReturn.href = destination;
  }
  window.addEventListener('storage', event => { if (event.key === caseProgress.key) populateBoard(); });
}
takeNote.addEventListener('click', () => {
  if (!furnaceNotePending() || selected?.id !== 'red-note') return;
  const destination = new URL(archiveReturn.href);
  if (isFurnaceReplay) {
    destination.searchParams.set('note', 'ready');
    window.location.replace(destination);
    return;
  }
  if (!caseProgress.takeFurnaceNote()) return;
  caseProgress.playAcquisitionSound();
  window.setTimeout(() => window.location.replace(destination), 260);
});
if (depositIds.size) {
  const caseboard = board.closest('.caseboard');
  document.body.dataset.deposit = 'waiting';
  caseboard.inert = true;
  archiveReturn.textContent = '继续剧情';
  function continueStory() {
    parent.postMessage({ type: 'archive-deposit-continue' }, '*');
  }
  archiveReturn.addEventListener('click', event => {
    event.preventDefault();
    continueStory();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !inspection.open) continueStory();
  });
  window.addEventListener('message', async event => {
    if (event.source !== parent || event.data?.type !== 'archive-deposit-reveal' ||
        document.body.dataset.deposit !== 'waiting') return;
    document.body.dataset.deposit = 'revealing';
    const reveal = document.getAnimations().filter(animation => animation.animationName?.startsWith('archive-deposit-'));
    await Promise.allSettled(reveal.map(animation => animation.finished));
    delete document.body.dataset.deposit;
    caseboard.inert = false;
    archiveReturn.focus({ preventScroll: true });
  });
}
populateBoard();
new ResizeObserver(drawThreads).observe(board);

investigate.addEventListener('click', () => {
  if (!selected) return;
  if (campaign && !isFurnaceReplay) {
    selectClue(selected);
    for (const clue of selected.related) caseProgress.view(clue.id);
  }
  inspectionTitle.textContent = selected.title;
  inspectionPhoto.hidden = !selected.image;
  if (selected.image) {
    inspectionPhoto.src = largeImage(selected);
    inspectionPhoto.alt = selected.title;
  }
  inspectionDescription.textContent = description.textContent;
  const notes = (selected.related ?? []).map(clue => {
    const note = document.createElement('p');
    const label = document.createElement('strong');
    label.textContent = clue.title;
    note.append(label, clue.description);
    return note;
  });
  relatedEvidence.replaceChildren(...notes);
  relatedEvidence.hidden = !notes.length;
  inspection.showModal();
  if (!inspectionPhoto.hidden) caseProgress.playAcquisitionSound();
});

if (!document.fullscreenEnabled || !document.documentElement.requestFullscreen) fullScreen.hidden = true;
fullScreen.addEventListener('click', async () => {
  if (document.fullscreenElement) await document.exitFullscreen();
  else await document.documentElement.requestFullscreen();
});
document.addEventListener('fullscreenchange', () => {
  const label = document.fullscreenElement ? '退出全螢幕' : '全螢幕';
  fullScreen.title = label;
  fullScreen.setAttribute('aria-label', label);
});
