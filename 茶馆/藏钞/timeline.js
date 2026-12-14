(() => {
  "use strict";

  const events = [
    {
      date: "11世纪初",
      title: "交子在四川流通",
      note: "四川铁钱笨重，商人用可兑铁钱的纸券交易。1023 年，北宋设益州交子务，次年发行官交子。",
      artifact: "jiaozi",
      caption: "北宋交子旧版拓片",
      source: "https://www.nopss.gov.cn/n1/2024/0122/c219544-40163919.html",
    },
    {
      date: "1160",
      title: "南宋开始发行会子",
      note: "南宋朝廷在临安设会子务。会子从一贯开始，后来增发二百文、三百文和五百文等面额。",
      artifact: "huizi",
      caption: "行在会子库铜钞版",
      source: "https://www.chnmuseum.cn/zp/zpml/201812/t20181218_26121.shtml",
    },
    {
      date: "1260",
      title: "中统元宝交钞发行",
      note: "忽必烈发行官钞。中统钞可用于缴纳税赋，纸币也随元朝统治范围扩大而推广。",
      artifact: "zhongtong",
      caption: "中统元宝交钞",
      source: "https://www.chnmuseum.cn/portals/0/web/zt/202102gdqianbi/",
    },
    {
      date: "1375",
      title: "大明宝钞与铜钱并行",
      note: "明初开始印造大明通行宝钞。壹贯钞在制度上合一千文，票面画着十串铜钱。",
      artifact: "ming",
      caption: "大明通行宝钞壹贯",
    },
    {
      date: "1853",
      title: "咸丰年间再发官钞",
      note: "清廷推出户部官票与大清宝钞。前者按银两计价，后者按制钱计价。",
      artifact: "guanpiao",
      caption: "1854 年户部官票伍拾两",
      source: "https://app.xinhuanet.com/news/article.html?articleId=7d6541c1-e858-4719-8255-4fd4134f9d6a",
    },
    {
      date: "1897",
      title: "近代商业银行发钞",
      note: "中国通商银行开业，随后发行银行兑换券。持票人可以按票面承诺兑换银两或银圆。",
      artifact: "bank",
      caption: "1898 年中国通商银行拾两银票",
      source: "https://sum.scu.edu.cn/info/1038/1065.htm",
    },
    {
      date: "1935",
      title: "法币改革",
      note: "中央、中国、交通三家银行发行的纸币被定为法币，中国农民银行后来加入。市面交易改用法币。",
      artifact: "fabi",
      caption: "1936 年中央银行壹百圆法币",
      source: "https://sum.scu.edu.cn/info/1038/1065.htm",
    },
    {
      date: "1941",
      title: "陕甘宁边区发行边币",
      note: "陕甘宁边区银行发行边币，供边区交易使用。那时不同地区仍流通着不同机构发行的纸币。",
      artifact: "border",
      caption: "陕甘宁边区银行伍圆券",
      source: "https://www.hbjmkz.com/07197.html",
    },
    {
      date: "1948",
      monthAndDay: "12月1日",
      title: "第一套人民币发行",
      note: "中国人民银行成立，同日发行第一套人民币。各解放区原有货币随后逐步兑换，走向统一。",
      artifact: "rmb1",
      caption: "第一套人民币拾圆票样",
      source: "https://guiyang.pbc.gov.cn/guiyang/113337/114084/3540759/2018051811593716305.pdf",
    },
  ];

  const byId = (id) => document.getElementById(id);
  const artifacts = new Map(noteGroups.flatMap((group) => group.cards).map((card) => [card.id, card]));
  const scroller = byId("timeline-scroll");
  const track = byId("timeline-track");
  const curve = byId("timeline-curve");
  const range = byId("timeline-range");
  const previous = byId("timeline-prev");
  const next = byId("timeline-next");
  const detail = byId("timeline-detail");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let press;
  let dragged = false;
  let pendingFrame = null;

  function make(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function showArtifact(event, card) {
    byId("detail-title").textContent = event.title;
    byId("detail-date").textContent = [event.date, event.monthAndDay].filter(Boolean).join(" 年 ");
    byId("detail-image").src = `assets/${card.image}`;
    byId("detail-image").alt = event.caption;
    byId("detail-caption").textContent = `${event.caption} · ${card.credit}`;
    byId("detail-context").textContent = event.note;
    byId("detail-history-source").href = event.source || card.source;
    byId("detail-image-source").href = card.source;
    byId("detail-image-source").hidden = !event.source || event.source === card.source;
    detail.showModal();
  }

  for (const [index, event] of events.entries()) {
    const card = artifacts.get(event.artifact);
    const milestone = make("li", "milestone");
    const date = make("div", "milestone-date");
    date.append(make("span", event.date.length > 4 ? "date-era" : "date-year", event.date));
    if (event.monthAndDay) date.append(make("small", "date-day", event.monthAndDay));

    const yearLabel = event.monthAndDay ? `${event.date}年${event.monthAndDay}` : event.date;
    const entry = make("article", "milestone-entry");
    entry.setAttribute("aria-label", `${yearLabel} ${event.title}`);
    const figure = make("figure", "artifact-figure");
    const imageButton = make("button", "artifact-zoom");
    imageButton.type = "button";
    imageButton.setAttribute("aria-label", `查看${event.caption}大图`);
    const picture = make("img");
    picture.src = `assets/${card.image}`;
    picture.alt = "";
    picture.draggable = false;
    if (index > 3) picture.loading = "lazy";
    imageButton.append(picture);
    imageButton.addEventListener("click", () => showArtifact(event, card));
    figure.append(imageButton, make("figcaption", "", event.caption));
    const copy = make("div", "milestone-copy");
    copy.append(make("h2", "", event.title), make("p", "", event.note));
    entry.append(figure, copy);
    milestone.append(date, entry);

    if (index < events.length - 1) {
      const bird = make("img", "swallow");
      bird.src = `assets/timeline-swallow-${index % 4 + 1}.png`;
      bird.alt = "";
      bird.draggable = false;
      milestone.append(bird);
    }
    track.append(milestone);
  }

  function limit() {
    return Math.max(0, scroller.scrollWidth - scroller.clientWidth);
  }

  const fadeText = Array.from(track.querySelectorAll(".milestone-date, .milestone-copy, figcaption"));

  function smoothstep(value) {
    const progress = Math.min(1, Math.max(0, value));
    return progress * progress * (3 - 2 * progress);
  }

  function drawCurve() {
    const context = curve.getContext("2d");
    const width = curve.clientWidth;
    const height = curve.clientHeight;
    if (!context || !width || !height) return;

    const points = Array.from(track.children, (milestone, index) => {
      const style = getComputedStyle(milestone);
      const x = milestone.offsetLeft + milestone.clientWidth * Number.parseFloat(style.getPropertyValue("--point-x")) / 100;
      const labelSpace = milestone.querySelector(".milestone-date").offsetHeight + 14;
      const level = [.35, .65, .32, .70, .37, .68, .33, .69, .38][index] ?? (index % 2 ? .67 : .33);
      const y = index % 2
        ? Math.max(height / 2, Math.min(height - labelSpace, height * level))
        : Math.min(height / 2, Math.max(labelSpace, height * level));
      return { x, y, milestone };
    });

    const scale = Math.min(2, window.devicePixelRatio || 1);
    curve.width = Math.ceil(width * scale);
    curve.height = Math.ceil(height * scale);
    context.scale(scale, scale);
    context.strokeStyle = getComputedStyle(curve).getPropertyValue("--red").trim();
    context.globalAlpha = .85;
    context.lineWidth = 2.5;
    context.lineCap = "round";
    context.beginPath();
    let from = { x: 5, y: height * .79 };
    context.moveTo(from.x, from.y);

    for (const point of points) {
      const control = (point.x - from.x) / 3;
      context.bezierCurveTo(from.x + control, from.y, point.x - control, point.y, point.x, point.y);
      from = point;
      point.milestone.style.setProperty("--point-y", `${point.y}px`);
    }
    context.stroke();

    for (let index = 0; index < points.length - 1; index++) {
      const start = points[index];
      const end = points[index + 1];
      const progress = .54;
      const horizontal = end.x - start.x;
      const vertical = end.y - start.y;
      const bird = start.milestone.querySelector(".swallow");
      const angle = Math.atan2(vertical * 6 * progress * (1 - progress), horizontal) * 180 / Math.PI;
      bird.style.setProperty("--bird-x", `${start.x - start.milestone.offsetLeft + progress * horizontal}px`);
      bird.style.setProperty("--bird-y", `${start.y + smoothstep(progress) * vertical}px`);
      bird.style.setProperty("--bird-angle", `${Math.max(-13, Math.min(13, angle))}deg`);
    }
  }

  function syncTimeline() {
    const max = limit();
    const position = scroller.scrollLeft;
    const viewportLeft = scroller.getBoundingClientRect().left;
    const fadeWidth = Math.max(1, Math.min(155, scroller.clientWidth * .24));
    const strength = smoothstep(position / (fadeWidth * .55));
    const opacityByText = fadeText.map((label) => {
      const { left, width } = label.getBoundingClientRect();
      const cushion = Math.min(width * .24, fadeWidth * .38);
      const visibility = smoothstep((left - viewportLeft + cushion) / (fadeWidth + cushion));
      return 1 - strength * (1 - visibility);
    });

    range.max = max;
    range.value = Math.round(position);
    range.style.setProperty("--progress", `${max ? position / max * 100 : 0}%`);
    previous.disabled = position < 1;
    next.disabled = max - position < 1;
    for (const [index, label] of fadeText.entries()) {
      const opacity = String(Math.round(opacityByText[index] * 1000) / 1000);
      if (label.style.opacity !== opacity) label.style.opacity = opacity;
    }
  }

  function scheduleSync() {
    if (pendingFrame !== null) return;
    pendingFrame = requestAnimationFrame(() => {
      pendingFrame = null;
      syncTimeline();
    });
  }

  function moveTo(left) {
    scroller.scrollTo({ left, behavior: reducedMotion.matches ? "auto" : "smooth" });
  }

  function step(direction) {
    const start = track.firstElementChild.offsetLeft;
    const positions = Array.from(track.children, (card) => Math.min(limit(), card.offsetLeft - start));
    const x = scroller.scrollLeft;
    const target = direction > 0
      ? positions.find((position) => position > x + 2) ?? limit()
      : positions.findLast((position) => position < x - 2) ?? 0;
    moveTo(target);
  }

  previous.addEventListener("click", () => step(-1));
  next.addEventListener("click", () => step(1));
  range.addEventListener("input", () => { scroller.scrollLeft = Number(range.value); });
  scroller.addEventListener("scroll", scheduleSync, { passive: true });
  new ResizeObserver(scheduleSync).observe(scroller);
  function updateLayout() {
    drawCurve();
    scheduleSync();
  }
  new ResizeObserver(updateLayout).observe(track);
  document.fonts.ready.then(updateLayout);
  drawCurve();
  syncTimeline();

  scroller.addEventListener("keydown", (event) => {
    if (event.target !== scroller) return;
    const actions = {
      ArrowLeft: () => step(-1),
      ArrowRight: () => step(1),
      Home: () => moveTo(0),
      End: () => moveTo(limit()),
    };
    if (!actions[event.key]) return;
    event.preventDefault();
    actions[event.key]();
  });

  scroller.addEventListener("pointerdown", (event) => {
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    dragged = false;
    press = { id: event.pointerId, x: event.clientX, scroll: scroller.scrollLeft };
  });
  scroller.addEventListener("pointermove", (event) => {
    if (!press || press.id !== event.pointerId || !(event.buttons & 1)) return;
    const distance = event.clientX - press.x;
    if (!dragged && Math.abs(distance) < 5) return;
    if (!dragged) {
      dragged = true;
      scroller.setPointerCapture(event.pointerId);
      scroller.classList.add("dragging");
    }
    scroller.scrollLeft = press.scroll - distance;
  });
  function releasePointer() {
    press = undefined;
    scroller.classList.remove("dragging");
  }
  scroller.addEventListener("lostpointercapture", releasePointer);
  scroller.addEventListener("pointerup", releasePointer);
  scroller.addEventListener("pointercancel", releasePointer);
  scroller.addEventListener("pointerleave", () => { if (!dragged) releasePointer(); });
  scroller.addEventListener("click", (event) => {
    if (!dragged || event.detail === 0) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    dragged = false;
  }, true);
})();
