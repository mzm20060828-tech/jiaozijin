const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d');
const stage = document.querySelector('.stage');
const rope = document.querySelector('.rope');
const coverHandle = document.querySelector('.cover');
const evidence = document.querySelector('.evidence');
const startGame = document.querySelector('.start-game');
const openingScene = document.querySelector('.opening-scene');
const reset = document.querySelector('#reset');
const hint = document.querySelector('#hint');
const coverSound = new Audio('assets/story/archive-paper-open.wav');
coverSound.volume = .65;
const { width: W, height: H } = canvas;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

const photos = [
  {
    name: '弄口照片', corners: [[284, 91], [572, 91], [572, 365], [284, 365]],
    fasteners: [
      { outline: [[552, 180], [565, 180], [574, 188], [573, 201], [583, 213], [578, 219], [564, 210], [551, 210], [543, 202], [543, 188]], sample: [-33, 0] }
    ]
  },
  {
    name: '钱庄柜台照片', corners: [[590, 228], [825, 238], [813, 544], [575, 532]], pin: [812, 356],
    clearance: [[583, 221], [832, 231], [820, 551], [568, 539]],
    fasteners: [
      { outline: [[588, 222], [611, 234], [620, 234], [630, 242], [632, 255], [624, 267], [611, 268], [600, 261], [598, 247], [584, 229]], sample: [43, 5] },
      { outline: [[806, 340], [819, 341], [827, 348], [827, 353], [836, 354], [836, 362], [827, 362], [820, 371], [808, 373], [799, 367], [796, 357], [799, 346]], sample: [-37, 0] }
    ]
  },
  {
    name: '银元与算盘照片', corners: [[278, 396], [548, 344], [593, 567], [315, 620]], pin: [584, 544],
    hitCorners: [[278, 396], [439, 365], [552, 365], [593, 567], [315, 620]],
    clearance: [[270, 391], [554, 337], [602, 574], [308, 628]],
    fasteners: [
      { outline: [[579, 529], [591, 531], [599, 539], [600, 550], [592, 559], [578, 560], [563, 578], [557, 574], [570, 553], [568, 543], [572, 534]], sample: [-39, -15] }
    ]
  },
  {
    name: '室内证据照片', corners: [[1208, 163], [1399, 163], [1399, 543], [1208, 543]], pin: [1214, 356],
    clearance: [[1201, 156], [1405, 156], [1405, 550], [1201, 550]],
    fasteners: [
      { outline: [[1207, 340], [1220, 340], [1228, 348], [1230, 359], [1224, 369], [1213, 373], [1204, 369], [1198, 362], [1191, 362], [1191, 354], [1198, 352], [1201, 345]], sample: [37, 0] }
    ]
  }
];
// Recover the edges hidden where the three left photos overlap in the artwork.
const photoOverlaps = [
  { back: 1, front: 2, sample: [34, 2] },
  { back: 2, front: 0, sample: [-115, 22] }
];
const cover = [[567, 93], [1108, 93], [1108, 842], [567, 842]];
const coverWidth = cover[2][0] - cover[0][0];
const coverHeight = cover[2][1] - cover[0][1];
const fold = 856;
const spread = { left: 26, top: 62, right: 1601, bottom: 888 };
const artworkTop = 44;
const artworkBottom = 894;
const leftBoundary = [[127, 892], [115, 881], [84, 870], [95, 791], [82, 775],
  [93, 739], [69, 636], [54, 633], [29, 482], [30, 463], [26, 457], [47, 330],
  [51, 314], [58, 314], [114, 75], [116, 59], [202, 59], [207, 64], [369, 64],
  [379, 49], [391, 44], [404, 45], [414, 52], [417, 64]];
const spreadShape = [[1501, 64], [1505, 58], [1586, 58], [1601, 65], [1601, 886],
  [1585, 892], ...leftBoundary];
const ropePullDistance = 148;
const ropeDuration = 1180;
const ropeReturnDuration = 220;
const ropeHint = '向右拉绳结，拉到底后松手';
const coverHint = '按住封面往左拖，翻开档案袋';
const bookCenterY = (spread.top + spread.bottom) / 2;
const leafHeight = spread.bottom - spread.top;
const closedScale = leafHeight / coverWidth;
const frontWidth = coverHeight * closedScale;
const closedFold = (W - frontWidth) / 2;
const frontTravel = closedFold + frontWidth - fold;
const backTravel = fold - spread.left;
const coverDragDistance = W * .47;
const photoMaxAngle = 7 * Math.PI / 180;
const photoReturnDuration = 300;
const clamp = (value, min = 0, max = 1) => Math.max(min, Math.min(max, value));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t * t * (3 - 2 * t);
const progress = (value, start, end) => clamp((value - start) / (end - start));

let assets;
let state = 'loading';
let drag = null;
let pull = 0;
let coverTurn = 0;
let animation = null;
let frameId = 0;
let photoSwing = null;

function loadImage(name) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(name));
    image.src = 'assets/' + name + '.png';
  });
}

function applyArchivePalette(image, preservePaper = false) {
  const surface = document.createElement('canvas');
  surface.width = W;
  surface.height = H;
  const layer = surface.getContext('2d');
  layer.drawImage(image, 0, 0, W, H);
  if (preservePaper) {
    layer.beginPath();
    layer.rect(0, 0, W, H);
    layer.rect(272, 81, 1129, 785);
    layer.clip('evenodd');
  }
  layer.filter = 'url(#archive-palette)';
  layer.drawImage(image, 0, 0, W, H);
  return surface;
}

function trace(points, target = ctx) {
  target.beginPath();
  target.moveTo(...points[0]);
  for (const point of points.slice(1)) target.lineTo(...point);
  target.closePath();
}

function draw(image) {
  ctx.drawImage(image, 0, 0, W, H);
}

function clipped(points, paint) {
  ctx.save();
  trace(points);
  ctx.clip();
  paint();
  ctx.restore();
}

function prepareDesk(closed) {
  const surface = document.createElement('canvas');
  surface.width = W;
  surface.height = H;
  const desk = surface.getContext('2d');
  desk.drawImage(closed, 0, 0);

  // Blend the replacement desktop texture around the old portrait cover.
  const patch = document.createElement('canvas');
  patch.width = 613;
  patch.height = 808;
  const blend = patch.getContext('2d');
  blend.drawImage(closed, 1130, 76, 402, 808, 0, 0, patch.width, patch.height);
  blend.globalCompositeOperation = 'destination-in';
  for (const [width, height, fade] of [[patch.width, 0, .049], [0, patch.height, .018]]) {
    const mask = blend.createLinearGradient(0, 0, width, height);
    mask.addColorStop(0, 'transparent');
    mask.addColorStop(fade, 'black');
    mask.addColorStop(1 - fade, 'black');
    mask.addColorStop(1, 'transparent');
    blend.fillStyle = mask;
    blend.fillRect(0, 0, patch.width, patch.height);
  }
  desk.drawImage(patch, 533, 76);
  return surface;
}

function strokeCord(points, gauge = 1) {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const samples = [];
  let length = 0;
  const add = (x, y) => {
    const last = samples.at(-1);
    if (last) length += Math.hypot(x - last.x, y - last.y);
    samples.push({ x, y, length });
  };
  add(...points[0]);
  for (let i = 1; i < points.length; i++) {
    const [cx, cy] = points[i];
    const next = points[i + 1];
    const [x0, y0] = [samples.at(-1).x, samples.at(-1).y];
    const x1 = next ? (cx + next[0]) / 2 : cx;
    const y1 = next ? (cy + next[1]) / 2 : cy;
    const steps = Math.ceil((Math.hypot(cx - x0, cy - y0) + Math.hypot(x1 - cx, y1 - cy)) / 2);
    for (let j = 1; j <= steps; j++) {
      const t = j / steps;
      add(lerp(lerp(x0, cx, t), lerp(cx, x1, t), t), lerp(lerp(y0, cy, t), lerp(cy, y1, t), t));
    }
  }

  for (const [index, point] of samples.entries()) {
    const before = samples[Math.max(0, index - 1)];
    const after = samples[Math.min(samples.length - 1, index + 1)];
    const length = Math.hypot(after.x - before.x, after.y - before.y) || 1;
    point.tx = (after.x - before.x) / length;
    point.ty = (after.y - before.y) / length;
  }

  const stroke = (color, width, across = 0, down = 0) => {
    ctx.beginPath();
    for (const [i, point] of samples.entries()) {
      const x = point.x - point.ty * across * gauge;
      const y = point.y + point.tx * across * gauge + down;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = color;
    ctx.lineWidth = width * gauge;
    ctx.stroke();
  };
  stroke('#31190f38', 17, 0, 4);
  stroke('#2c1b1266', 14.5, 0, 3);
  stroke('#513721', 12.5);
  stroke('#947047', 11.4);
  stroke('#b69669', 8.5, -.8);
  stroke('#ceb183', 3.4, -1.65);

  const ridges = [];
  let nextRidge = 3;
  for (const point of samples) {
    if (point.length < nextRidge) continue;
    ridges.push(point);
    nextRidge += (6.7 + .55 * Math.sin(ridges.length * 1.7)) * gauge;
  }
  const local = (point, along, across) => [
    point.x + (point.tx * along - point.ty * across) * gauge,
    point.y + (point.ty * along + point.tx * across) * gauge
  ];
  const ridge = (shade, width, along, from, to) => {
    ctx.beginPath();
    for (const point of ridges) {
      ctx.moveTo(...local(point, -2.7 + along, from));
      ctx.quadraticCurveTo(...local(point, .3 + along, -.65), ...local(point, 3.1 + along, to));
    }
    ctx.strokeStyle = shade;
    ctx.lineWidth = width * gauge;
    ctx.stroke();
  };
  ridge('#604223b8', 1.5, .6, -5.0, 4.8);
  ridge('#e1c99cbf', 1.05, -1, -4.7, 4.1);
  ridge('#c3a77caa', .58, -2.16, -3.8, 4.4);

  ctx.lineWidth = .45 * gauge;
  ctx.beginPath();
  for (const [i, point] of ridges.entries()) {
    const side = i % 3 === 0 ? 1 : -1;
    ctx.moveTo(...local(point, -.5, 4.8 * side));
    ctx.quadraticCurveTo(...local(point, 1.75, 6.3 * side),
      ...local(point, 2.4 + i % 4, (6.3 + i % 3 * .65) * side));
    const fiber = Math.sin(i * 4.91) * 3.2;
    ctx.moveTo(...local(point, -2, fiber));
    ctx.lineTo(...local(point, 3, fiber + .65));
  }
  ctx.strokeStyle = '#e7c99a8c';
  ctx.stroke();
  ctx.restore();
}

function drawRope(amount, released = 0) {
  const join = 670 + amount;
  const ends = 810 + amount * 0.52;
  const loosen = ease(progress(released, 0, 0.36));
  const slip = ease(progress(released, 0.12, 0.46));
  const fall = progress(released, 0.30, 1);
  const drop = 525 * fall * fall;

  // The middle of the cord feeds out from behind the flap as both ends slip free.
  const arms = [-1, 1].map(direction => {
    const points = [
      [838 + direction * 79, 657],
      [838 + direction * 47, lerp(662, join, 0.44)],
      [838 + direction * (12 + loosen * 14), join - 6],
      [838 + direction * lerp(-3, 27, loosen), join + 4],
      [838 + direction * lerp(-5, 29, loosen), join + 27],
      [838 + direction * lerp(-11, 22, loosen), lerp(join, ends, 0.63)],
      [838 + direction * lerp(-20, 19, loosen), ends + (direction < 0 ? 6 : -6)]
    ];
    return points.map(([x, y], i) => [
      x + direction * (slip * (8 + i * 1.5) + fall * (14 + 9 * Math.sin(i + fall * 4))) - drop,
      y + slip * (44 - i * 4) + fall * i * 2
    ]);
  });
  const [left, right] = arms;
  if (slip > 0) {
    const [lx, ly] = left[0];
    const [rx, ry] = right[0];
    ctx.save();
    ctx.beginPath();
    ctx.rect(cover[0][0] - H, 689, W, H - 689);
    ctx.clip();
    strokeCord([[lx, ly], [lx + 26, ly + slip * 28], [(lx + rx) / 2 + fall * 10, ly + slip * 42],
      [rx - 26, ry + slip * 25], [rx, ry]]);
    ctx.restore();
  }
  strokeCord(right, .98);
  strokeCord(left);
  if (loosen < 1) {
    ctx.save();
    ctx.globalAlpha = 1 - loosen;
    strokeCord([[826 - loosen * 6, join - 4], [837, join - 10], [848 + loosen * 7, join - 3],
      [849 + loosen * 5, join + 7], [839, join + 13], [830 - loosen * 6, join + 9]], .79);
    ctx.restore();
  }
}

function drawCover() {
  draw(assets.desk);
  ctx.save();
  ctx.shadowColor = '#001211a8';
  ctx.shadowBlur = 27;
  ctx.shadowOffsetY = 17;
  ctx.drawImage(assets.book.exterior, closedFold, spread.top, frontWidth, leafHeight);
  ctx.restore();
}

function drawHorizontalRope(amount, released = 0) {
  ctx.save();
  ctx.translate(closedFold, spread.bottom);
  ctx.scale(closedScale, closedScale);
  ctx.rotate(-Math.PI / 2);
  ctx.translate(-cover[0][0], -cover[0][1]);
  drawRope(amount, released);
  ctx.restore();
}

function prepareBookLayers(closed, open) {
  const makeLayer = (width, height) => {
    const layer = document.createElement('canvas');
    layer.width = width;
    layer.height = height;
    return layer.getContext('2d');
  };
  const exterior = makeLayer(coverHeight, coverWidth);
  exterior.translate(0, coverWidth);
  exterior.rotate(-Math.PI / 2);
  exterior.drawImage(closed, ...cover[0], coverWidth, coverHeight, 0, 0, coverWidth, coverHeight);

  const page = (leftEdge, rightEdge) => {
    const layer = makeLayer(rightEdge - leftEdge, artworkBottom - artworkTop);
    layer.translate(-leftEdge, -artworkTop);
    trace(spreadShape, layer);
    layer.clip();
    layer.drawImage(open, 0, 0);
    return layer.canvas;
  };

  return { exterior: exterior.canvas, left: page(spread.left, fold), right: page(fold, spread.right) };
}

function drawBoundPage(texture, project) {
  // The free edge rises toward the viewer, making it appear taller than the bound edge.
  // Thin strips keep the artwork attached to the turning cover under that perspective.
  const stripCount = 68;
  for (let i = 0; i < stripCount; i++) {
    const left = project(i / stripCount);
    const right = project((i + 1) / stripCount);
    const width = right.x - left.x;
    if (width < .02) continue;
    const middle = project((i + .5) / stripCount);
    ctx.drawImage(texture, i * texture.width / stripCount, 0, texture.width / stripCount, texture.height,
      left.x, middle.top, width + .85, middle.bottom - middle.top);
  }
}

function drawOpening(turn) {
  if (turn <= 0) {
    drawCover();
    return;
  }
  if (turn >= 1) {
    draw(assets.open);
    return;
  }

  draw(assets.desk);
  const { exterior, left, right } = assets.book;
  // Map the horizontal gesture to the free edge, including the point where it passes the spine.
  const travel = turn * (frontTravel + backTravel);
  const inside = travel >= frontTravel;
  const cosine = inside ? (frontTravel - travel) / backTravel : 1 - travel / frontTravel;
  const lift = Math.sqrt(Math.max(0, 1 - cosine ** 2));
  const hinge = lerp(fold, closedFold, Math.max(0, cosine));
  const movingWidth = inside ? left.width : frontWidth;
  const leafTop = spread.top;
  const bottom = spread.bottom;
  const project = u => {
    const magnification = 16000 / (16000 - u * frontWidth * lift);
    return { x: hinge + u * movingWidth * cosine,
      top: bookCenterY - leafHeight * magnification / 2, bottom: bookCenterY + leafHeight * magnification / 2 };
  };

  ctx.drawImage(right, hinge, artworkTop);
  const edge = project(1);
  const shadowWidth = Math.min(right.width, Math.max(16, edge.x - hinge + 110 * lift));
  const shadow = ctx.createLinearGradient(hinge, 0, hinge + shadowWidth, 0);
  shadow.addColorStop(0, `rgba(32, 15, 10, ${lift * .51})`);
  shadow.addColorStop(.61, `rgba(32, 15, 10, ${lift * .24})`);
  shadow.addColorStop(1, 'rgba(32, 15, 10, 0)');
  ctx.fillStyle = shadow;
  ctx.fillRect(hinge, leafTop, shadowWidth, leafHeight);

  const face = inside ? left : exterior;
  const outline = [[hinge, leafTop], [edge.x, edge.top], [edge.x, edge.bottom], [hinge, bottom]];
  const movingOutline = inside ? [
    [hinge, leafTop], [hinge, 892],
    ...leftBoundary.map(([x, y]) => {
      const p = project((fold - x) / movingWidth);
      return [p.x, lerp(p.top, p.bottom, (y - leafTop) / leafHeight)];
    })
  ] : outline;

  const thickness = 6.5 * lift;
  if (thickness > .1) {
    const edgeOffset = inside ? thickness : -thickness;
    ctx.save();
    ctx.translate(edgeOffset, thickness * .6);
    trace(movingOutline);
    ctx.fillStyle = '#4a2018';
    ctx.fill();
    ctx.restore();

    if (!inside) {
      const freeEdge = outline.slice(1, 3);
      trace([...freeEdge, ...freeEdge.toReversed().map(([x, y]) => [x + edgeOffset, y + thickness * .6])]);
      ctx.fillStyle = '#743425';
      ctx.fill();
    }
  }
  clipped(movingOutline, () => {
    const projectArtwork = u => {
      const { x, top, bottom } = project(1 - u);
      return { x, top: lerp(top, bottom, (artworkTop - leafTop) / leafHeight),
        bottom: lerp(top, bottom, (artworkBottom - leafTop) / leafHeight) };
    };
    drawBoundPage(face, inside ? projectArtwork : project);
    if (lift > 0) {
      ctx.fillStyle = `rgba(35, 15, 11, ${lift * (inside ? .20 : .14)})`;
      ctx.fillRect(0, 0, W, H);
    }
  });
  if (thickness > .1) {
    const spine = ctx.createLinearGradient(hinge - 8, 0, hinge + 11, 0);
    spine.addColorStop(0, 'rgba(28, 12, 8, 0)');
    spine.addColorStop(.48, `rgba(28, 12, 8, ${lift * .5})`);
    spine.addColorStop(1, 'rgba(28, 12, 8, 0)');
    ctx.fillStyle = spine;
    ctx.fillRect(hinge - 8, leafTop, 19, leafHeight);
  }
}

function drawSample([x, y]) {
  ctx.drawImage(assets.open, -x, -y, W, H);
}

function preparePhotoBacking({ clearance }, paper) {
  const backing = document.createElement('canvas');
  backing.width = W;
  backing.height = H;
  const layer = backing.getContext('2d');
  layer.filter = 'blur(2px)';
  trace(clearance, layer);
  layer.fill();
  layer.filter = 'none';
  layer.globalCompositeOperation = 'source-in';
  layer.drawImage(paper, 0, 0, W, H);
  return backing;
}

function drawPhotoFace(index) {
  const { corners, fasteners } = photos[index];
  clipped(corners, () => {
    draw(assets.open);
    for (const { back, front, sample } of photoOverlaps) {
      if (back === index) clipped(photos[front].corners, () => drawSample(sample));
    }
    for (const { outline, sample } of fasteners) {
      clipped(outline, () => drawSample(sample));
    }
  });
}

function drawPhotoSwing(index, angle) {
  draw(assets.open);
  if (!angle) return;
  const { clearance, pin: [x, y] } = photos[index];

  draw(assets.photoBackings[index]);
  clipped(clearance, () => {
    for (const { back, front } of photoOverlaps) {
      if (front === index) drawPhotoFace(back);
    }
  });

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.translate(-x, -y);
  drawPhotoFace(index);
  ctx.restore();

  for (const { back, front } of photoOverlaps) {
    if (back === index) clipped(photos[front].corners, () => draw(assets.open));
  }
  for (const { fasteners } of photos) {
    for (const { outline } of fasteners) clipped(outline, () => draw(assets.open));
  }
}

function render(time) {
  frameId = 0;
  if (state === 'closed') {
    if (animation) {
      const t = clamp((time - animation.start) / ropeReturnDuration);
      pull = lerp(animation.from, 0, ease(t));
      if (t < 1) requestFrame();
      else animation = null;
    }
    drawCover();
    drawHorizontalRope(pull);
  } else if (state === 'untying') {
    const { start, from, releaseAt } = animation;
    if (time < releaseAt) pull = lerp(from, ropePullDistance, ease(progress(time, start, releaseAt)));
    else pull = ropePullDistance;
    const t = progress(time, releaseAt, releaseAt + ropeDuration);
    drawCover();
    drawHorizontalRope(pull, t);
    if (t >= 1) finishUntying();
    else requestFrame();
  } else if (state === 'unlocked') {
    drawOpening(coverTurn);
  } else if (state === 'opening') {
    // Keep the manual action's result visible even if a browser frame is delayed.
    if (animation.lastFrame !== null) animation.elapsed += clamp(time - animation.lastFrame, 0, 50);
    animation.lastFrame = time;
    const t = clamp(animation.elapsed / animation.duration);
    coverTurn = lerp(animation.from, animation.to, ease(t));
    if (t < 1) {
      drawOpening(coverTurn);
      requestFrame();
    } else if (animation.to === 1) {
      finishOpen();
    } else {
      state = 'unlocked';
      animation = null;
      hint.textContent = coverHint;
      drawCover();
    }
  } else if (state === 'open') {
    if (drag?.kind === 'photo') {
      drawPhotoSwing(drag.index, drag.angle);
    } else if (photoSwing && time - photoSwing.start < photoReturnDuration) {
      const age = Math.max(0, time - photoSwing.start);
      const sway = (1 - age / photoReturnDuration) ** 3;
      drawPhotoSwing(photoSwing.index, photoSwing.angle * sway);
      requestFrame();
    } else {
      photoSwing = null;
      draw(assets.open);
    }
  }
}

function requestFrame() {
  if (!frameId) frameId = requestAnimationFrame(render);
}

function finishOpen() {
  state = 'open';
  animation = null;
  coverHandle.hidden = true;
  evidence.hidden = false;
  startGame.hidden = false;
  reset.disabled = false;
  hint.textContent = '左右拨动照片下摆，松手后自然回摆';
  draw(assets.open);
  if (document.activeElement === coverHandle || document.activeElement === document.body) {
    evidence.querySelector('.photo').focus({ preventScroll: true });
  }
}

function finishUntying() {
  state = 'unlocked';
  animation = null;
  rope.hidden = true;
  coverHandle.hidden = false;
  reset.disabled = false;
  hint.textContent = coverHint;
  coverHandle.focus({ preventScroll: true });
  requestFrame();
}

function untieFolder() {
  if (state !== 'closed') return;
  const now = performance.now();
  state = 'untying';
  animation = { start: now, from: pull, releaseAt: now + 400 * (1 - pull / ropePullDistance) };
  rope.disabled = true;
  hint.textContent = '绳子正在散落';
  if (reducedMotion.matches) finishUntying();
  else requestFrame();
}

function settleCover(target) {
  state = 'opening';
  const duration = target === 1 ? Math.max(400, (1 - coverTurn) * 1350) : Math.max(180, coverTurn * 650);
  animation = { from: coverTurn, to: target, duration, elapsed: 0, lastFrame: null };
  if (target === 1) {
    hint.textContent = '正在翻开档案袋';
    gameSoundtrack.signal('opening');
    coverSound.currentTime = 0;
    coverSound.play().catch(() => {});
  }
  requestFrame();
}

function closeFolder() {
  coverSound.pause();
  state = 'closed';
  animation = null;
  drag = null;
  pull = 0;
  coverTurn = 0;
  photoSwing = null;
  coverHandle.hidden = true;
  evidence.hidden = true;
  startGame.hidden = true;
  reset.disabled = true;
  rope.hidden = false;
  rope.disabled = false;
  hint.textContent = ropeHint;
  requestFrame();
}

function scenePoint(event) {
  const rect = stage.getBoundingClientRect();
  return [(event.clientX - rect.left) * W / rect.width, (event.clientY - rect.top) * H / rect.height];
}

function positionHandle(button, left, top, width, height) {
  Object.assign(button.style, {
    left: left / W * 100 + '%', top: top / H * 100 + '%',
    width: width / W * 100 + '%', height: height / H * 100 + '%'
  });
}

function capture(event, kind, index) {
  if (event.button !== 0 || drag) return;
  if ((kind === 'rope' && state !== 'closed') ||
      (kind === 'cover' && state !== 'unlocked') ||
      (kind === 'photo' && state !== 'open')) return;
  event.preventDefault();
  event.currentTarget.focus({ preventScroll: true });
  event.currentTarget.setPointerCapture(event.pointerId);
  photoSwing = null;
  if (kind === 'rope') animation = null;
  drag = { kind, index, pointer: event.pointerId, start: scenePoint(event), startPull: pull, angle: 0 };
}

function startSwing(index, angle) {
  if (angle && !reducedMotion.matches) photoSwing = { index, angle, start: performance.now() };
}

function photoAngle(dx) {
  return -clamp(dx / 58, -1, 1) * photoMaxAngle;
}

function move(event) {
  if (drag?.pointer !== event.pointerId) return;
  const [x] = scenePoint(event);
  const dx = x - drag.start[0];
  if (drag.kind === 'rope') {
    pull = clamp(drag.startPull + dx / closedScale, 0, ropePullDistance);
    const instruction = pull >= ropePullDistance ? '已拉到底，松手解绳' : ropeHint;
    if (hint.textContent !== instruction) hint.textContent = instruction;
  } else if (drag.kind === 'cover') {
    coverTurn = clamp(-dx / coverDragDistance);
  } else {
    drag.angle = photoAngle(dx);
  }
  requestFrame();
}

function release(event) {
  if (drag?.pointer !== event.pointerId) return;
  const gesture = drag;
  drag = null;
  const cancelled = event.type !== 'pointerup';
  const [x] = scenePoint(event);
  const dx = x - gesture.start[0];
  if (gesture.kind === 'rope') {
    if (!cancelled) pull = clamp(gesture.startPull + dx / closedScale, 0, ropePullDistance);
    if (!cancelled && pull >= ropePullDistance) {
      untieFolder();
    } else {
      if (pull && !reducedMotion.matches) animation = { start: performance.now(), from: pull };
      else pull = 0;
      hint.textContent = ropeHint;
    }
  } else if (gesture.kind === 'cover') {
    if (!cancelled) coverTurn = clamp(-dx / coverDragDistance);
    if (!cancelled && coverTurn >= .24) settleCover(1);
    else if (coverTurn > 0) settleCover(0);
  } else {
    startSwing(gesture.index, cancelled ? gesture.angle : photoAngle(dx));
  }
  requestFrame();
}

function bindPointer(button, kind, index) {
  button.addEventListener('pointerdown', event => capture(event, kind, index));
}

window.addEventListener('pointermove', move);
window.addEventListener('pointerup', release);
window.addEventListener('pointercancel', release);

positionHandle(coverHandle, closedFold, spread.top, frontWidth, leafHeight);
positionHandle(rope, closedFold + (635 - cover[0][1]) * closedScale,
  spread.bottom - (935 - cover[0][0]) * closedScale, (852 - 635) * closedScale, 196 * closedScale);

for (const [index, { corners, hitCorners = corners, name, pin }] of photos.entries()) {
  if (!pin) continue;
  const x = corners.map(point => point[0]);
  const y = corners.map(point => point[1]);
  const [left, top, right, bottom] = [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)];
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'photo';
  button.setAttribute('aria-label', '左右拨动' + name + '的下摆');
  positionHandle(button, left, top, right - left, bottom - top);
  button.style.clipPath = 'polygon(' + hitCorners.map(([px, py]) =>
    ((px - left) / (right - left) * 100) + '% ' + ((py - top) / (bottom - top) * 100) + '%').join(',') + ')';
  bindPointer(button, 'photo', index);
  button.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    startSwing(index, photoAngle(event.key === 'ArrowLeft' ? -34 : 34));
    requestFrame();
  });
  evidence.append(button);
}

bindPointer(rope, 'rope');
bindPointer(coverHandle, 'cover');
const saveMenu = document.querySelector('.save-menu');
const saveSlots = document.querySelector('#save-slots');
const replayChapters = document.querySelector('#replay-chapters');
const resumeGame = document.querySelector('#resume-game');
const saveStatus = document.querySelector('#save-status');
const mapFile = '../../街景地图/街景地图/index.html';
const homeFile = 'index.html';
let replaySavePoint = null;
let saveMenuTrigger = null;

function resume(checkpoint, replay = false) {
  const destination = caseProgress.destination(checkpoint, homeFile, mapFile, replay);
  if (!destination) return;
  gameSoundtrack.signal('story');
  sceneMotion.navigate(saveMenu.open ? saveMenu : stage, destination);
}

function checkpointLabel(checkpoint) {
  if (checkpoint.type === 'story') return caseProgress.chapters[checkpoint.chapter];
  if (checkpoint.route === 'campaign-complete') return '全剧完结';
  const route = caseProgress.routes[checkpoint.route];
  return route ? `街景 · ${route.label}` : '街景地图';
}

function menuButton(label, activate, disabled = false) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'game-button';
  button.textContent = label;
  button.disabled = disabled;
  button.addEventListener('click', activate);
  return button;
}

function updateSaves() {
  const { active, slots } = caseProgress.read();
  saveSlots.replaceChildren(...slots.map((save, index) => {
    const row = document.createElement('div');
    row.className = 'save-slot';
    const summary = document.createElement('div');
    const title = document.createElement('strong');
    title.textContent = `存档 ${index + 1}`;
    const detail = document.createElement('span');
    detail.textContent = save
      ? `${save.replay ? '回看 · ' : ''}${checkpointLabel(save.replay ?? save.progress.checkpoint)} · ${new Date(save.date).toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai', hour12: false })}`
      : '空存档';
    summary.append(title, detail);
    row.append(summary,
      menuButton(save ? '覆盖' : '保存', () => {
        if (caseProgress.save(index, replaySavePoint)) saveStatus.textContent = `已保存到存档 ${index + 1}`;
        saveSlots.children[index]?.querySelector('button')?.focus();
      }, !replaySavePoint && !active.checkpoint),
      menuButton('读取', () => save.replay ? resume(save.replay, true) : resume(caseProgress.load(index)), !save));
    return row;
  }));
  replayChapters.replaceChildren(...caseProgress.chapters.map((label, chapter) =>
    menuButton(label, () => resume({ type: 'story', chapter, beat: 0 }, true))));
}

function updateResume() {
  resumeGame.disabled = !caseProgress.read().active.checkpoint;
}

function openSaves(trigger = null, replayCheckpoint = null) {
  saveMenuTrigger = trigger;
  replaySavePoint = replayCheckpoint;
  saveStatus.textContent = '';
  updateSaves();
  saveMenu.showModal();
}

document.querySelector('#open-saves').addEventListener('click', event => openSaves(event.currentTarget));
document.querySelector('.opening-scene-save').addEventListener('click', event => {
  prologue.finishDialogueTyping();
  openSaves(event.currentTarget, prologue.replayCheckpoint());
});
saveMenu.addEventListener('close', () => {
  if (!saveMenu.open) saveMenuTrigger?.focus({ preventScroll: true });
});
resumeGame.addEventListener('click', () => resume(caseProgress.read().active.checkpoint));
window.addEventListener('case-progress', () => {
  updateResume();
  if (saveMenu.open) updateSaves();
});
window.addEventListener('storage', event => {
  if (event.key !== caseProgress.key) return;
  updateResume();
  if (saveMenu.open) updateSaves();
});
window.addEventListener('pageshow', updateResume);
updateResume();
const menuRoute = new URLSearchParams(window.location.search);
if (!menuRoute.has('chapter') && menuRoute.get('panel') === 'saves') {
  openSaves();
}
startGame.addEventListener('click', () => {
  if (state !== 'open' || openingScene.open) return;
  caseProgress.startNew();
  prologue.start();
});
openingScene.addEventListener('close', () => {
  if (!openingScene.open && !startGame.hidden) startGame.focus({ preventScroll: true });
});
rope.addEventListener('click', event => { if (event.detail === 0) untieFolder(); });
coverHandle.addEventListener('click', event => {
  if (event.detail === 0 && state === 'unlocked' && !drag) settleCover(1);
});
coverHandle.addEventListener('keydown', event => {
  if (state !== 'unlocked' || drag || event.key !== 'ArrowLeft') return;
  event.preventDefault();
  settleCover(1);
});
reset.addEventListener('click', () => {
  closeFolder();
  rope.focus({ preventScroll: true });
});

Promise.all(['closed', 'open', 'paper'].map(loadImage)).then(([closedImage, openImage, paperImage]) => {
  const closed = applyArchivePalette(closedImage);
  const open = applyArchivePalette(openImage, true);
  const paper = applyArchivePalette(paperImage, true);
  assets = { desk: prepareDesk(closed), open, book: prepareBookLayers(closed, open),
    photoBackings: photos.map(photo => photo.pin ? preparePhotoBacking(photo, paper) : null) };
  closeFolder();
  const root = document.documentElement;
  if (root.classList.contains('archive-arrival')) {
    const surface = stage.closest('main');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    surface.inert = true;
    requestAnimationFrame(() => {
      root.classList.remove('archive-arrival');
      document.body.animate([{ backgroundColor: '#000' }, { backgroundColor: '#091615' }], {
        duration: reduced ? 500 : 1700,
        easing: 'ease-in-out'
      });
      surface.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: reduced ? 500 : 1700,
        easing: 'ease-in-out'
      }).finished.then(() => { surface.inert = false; });
    });
  }
}).catch(() => {
  document.documentElement.classList.remove('archive-arrival');
  hint.textContent = '档案图片加载失败，请检查 assets 文件夹';
});
