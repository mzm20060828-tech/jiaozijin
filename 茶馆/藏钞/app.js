(() => {
  "use strict";

  const catalog = noteGroups.flatMap((group) => group.cards);
  const ids = new Set(catalog.map((card) => card.id));
  const storageKey = "tea-banknote-collection-v1";
  const repeatLimit = 4;

  const byId = (id) => document.getElementById(id);
  const catalogGroups = byId("catalog-groups");
  const batchResults = byId("batch-results");
  const detail = byId("card-detail");
  const achievement = byId("achievement");
  const achievementDetail = byId("achievement-detail");
  const artifact = byId("artifact-button");
  const displayTray = byId("display-tray");
  const stack = byId("card-stack");
  const resultStamp = byId("result-stamp");
  const drawImage = byId("draw-image");
  const resultTitle = byId("result-title");
  const resultCaption = byId("result-caption");
  const initialTitle = resultTitle.textContent;
  const initialCaption = resultCaption.textContent;
  const resetDialog = byId("reset-dialog");
  const slots = new Map();
  let selectedCard;

  function loadCollection() {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey));
      const counts = new Map(Object.entries(saved?.counts || {}).filter(
        ([id, count]) => ids.has(id) && Number.isSafeInteger(count) && count > 0
      ));
      const total = [...counts.values()].reduce((sum, count) => sum + count, 0);
      const streak = Number.isInteger(saved?.streak) ? Math.max(0, Math.min(repeatLimit, saved.streak)) : 0;
      return { counts, total, streak };
    } catch {
      return { counts: new Map(), total: 0, streak: 0 };
    }
  }

  const state = loadCollection();

  function saveCollection() {
    try {
      localStorage.setItem(storageKey, JSON.stringify({
        counts: Object.fromEntries(state.counts),
        streak: state.streak,
      }));
    } catch {
      // The page still works when local storage is unavailable.
    }
  }

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function imagePath(card) {
    return `assets/${card.image}`;
  }

  function buildCatalog() {
    for (const group of noteGroups) {
      const section = element("section", "catalog-group");
      const heading = element("h3", "", group.title);
      const list = element("ul");
      for (const card of group.cards) {
        const item = element("li");
        const button = element("button", "catalog-card");
        button.type = "button";
        const thumb = element("span", "catalog-thumb", "藏");
        thumb.setAttribute("aria-hidden", "true");
        const copy = element("span", "catalog-copy");
        const title = element("strong", "", card.short || card.title);
        const status = element("small");
        copy.append(title, status);
        button.append(thumb, copy);
        item.append(button);
        list.append(item);
        slots.set(card.id, { button, thumb, status });
        button.addEventListener("click", () => {
          if (state.counts.has(card.id)) showDetail(card);
        });
      }
      section.append(heading, list);
      catalogGroups.append(section);
    }
  }

  function updateCatalog() {
    const owned = state.counts.size;
    for (const card of catalog) {
      const { button, thumb, status } = slots.get(card.id);
      const count = state.counts.get(card.id);
      button.dataset.owned = String(Boolean(count));
      button.setAttribute("aria-disabled", String(!count));
      button.tabIndex = count ? 0 : -1;
      status.textContent = count ? `${card.year} · ×${count}` : `${card.year} · 未收录`;
      const thumbnail = thumb.querySelector("img");
      if (!count && thumbnail) thumb.textContent = "藏";
      if (count && !thumbnail) {
        const image = element("img");
        image.src = imagePath(card);
        image.alt = "";
        image.loading = "lazy";
        thumb.replaceChildren(image);
      }
    }
    byId("draw-total").textContent = `已抽 ${state.total} 张`;
    byId("owned-count").textContent = owned;
    byId("catalog-count").textContent = `/ ${catalog.length}`;
    byId("progress").max = catalog.length;
    byId("progress").value = owned;
    const earned = owned === catalog.length;
    achievement.dataset.earned = String(earned);
    achievement.setAttribute("aria-disabled", String(!earned));
    achievement.tabIndex = earned ? 0 : -1;
    byId("achievement-status").textContent = earned ? "已解锁 · 点击查看" : "集齐整册后解锁";
  }

  function showDetail(card) {
    byId("detail-meta").textContent = `${card.era} · ${card.year} · ${card.kind}`;
    byId("detail-title").textContent = card.title;
    const image = byId("detail-image");
    image.src = imagePath(card);
    image.alt = `${card.title}${card.kind}`;
    byId("detail-credit").textContent = card.credit;
    byId("detail-history").textContent = card.history;
    byId("detail-source").href = card.source;
    detail.showModal();
  }

  function showAchievement() {
    byId("achievement-description").textContent = `你已集齐全部 ${catalog.length} 张藏钞。从宋代交子到第五套人民币，千年的纸币史都收进了这一本。`;
    achievementDetail.showModal();
  }

  function drawCard() {
    const missing = catalog.length - state.counts.size;
    const pool = missing && state.streak >= repeatLimit
      ? catalog.filter((card) => !state.counts.has(card.id))
      : catalog;
    const card = pool[Math.floor(Math.random() * pool.length)];
    const previous = state.counts.get(card.id) || 0;
    state.counts.set(card.id, previous + 1);
    state.total += 1;
    state.streak = previous && missing ? Math.min(repeatLimit, state.streak + 1) : 0;
    return { card, isNew: previous === 0 };
  }

  function showResult(result, batchIndex, animate) {
    selectedCard = result.card;
    stack.hidden = true;
    artifact.hidden = false;
    drawImage.src = imagePath(selectedCard);
    drawImage.alt = `${selectedCard.title}${selectedCard.kind}`;
    resultStamp.hidden = false;
    resultStamp.dataset.kind = result.isNew ? "new" : "repeat";
    resultStamp.textContent = result.isNew ? "新收录" : "重复";
    resultTitle.textContent = selectedCard.title;
    resultCaption.textContent = `${selectedCard.era} · ${selectedCard.year} · ${selectedCard.kind}`;
    for (const [index, button] of Array.from(batchResults.children).entries()) {
      button.setAttribute("aria-pressed", String(index === batchIndex));
    }
    if (animate) {
      displayTray.classList.remove("reveal");
      void displayTray.offsetWidth;
      displayTray.classList.add("reveal");
    }
  }

  function runDraw(amount) {
    const alreadyComplete = state.counts.size === catalog.length;
    const results = Array.from({ length: amount }, drawCard);
    saveCollection();
    updateCatalog();
    batchResults.replaceChildren();
    batchResults.hidden = amount === 1;
    if (amount > 1) {
      for (const [index, result] of results.entries()) {
        const button = element("button", "", result.card.short || result.card.title);
        button.type = "button";
        if (result.isNew) button.append(element("small", "", " · 新"));
        button.addEventListener("click", () => showResult(result, index, false));
        batchResults.append(button);
      }
    }
    const firstNew = Math.max(0, results.findIndex((result) => result.isNew));
    showResult(results[firstNew], firstNew, true);
    if (!alreadyComplete && state.counts.size === catalog.length) showAchievement();
  }

  function resetCollection() {
    state.counts.clear();
    state.total = 0;
    state.streak = 0;
    saveCollection();
    updateCatalog();
    selectedCard = undefined;
    displayTray.classList.remove("reveal");
    stack.hidden = false;
    artifact.hidden = true;
    drawImage.removeAttribute("src");
    drawImage.alt = "";
    resultStamp.hidden = true;
    resultTitle.textContent = initialTitle;
    resultCaption.textContent = initialCaption;
    batchResults.replaceChildren();
    batchResults.hidden = true;
  }

  for (let angle = 0; angle < 180; angle += 15) {
    const curve = element("i");
    curve.style.setProperty("--turn", `${angle}deg`);
    byId("engraving").append(curve);
  }
  buildCatalog();
  updateCatalog();
  for (const button of document.querySelectorAll("[data-draw]")) {
    button.addEventListener("click", () => runDraw(Number(button.dataset.draw)));
  }
  artifact.addEventListener("click", () => {
    if (selectedCard) showDetail(selectedCard);
  });
  achievement.addEventListener("click", () => {
    if (state.counts.size === catalog.length) showAchievement();
  });
  byId("reset-collection").addEventListener("click", () => resetDialog.showModal());
  byId("reset-form").addEventListener("submit", (event) => {
    if (event.submitter?.value === "reset") resetCollection();
  });
})();
