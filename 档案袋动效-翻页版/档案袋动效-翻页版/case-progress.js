const caseProgress = (() => {
  const key = 'jiaozijin-campaign-v1';
  const acquisitionSound = new Audio(new URL('assets/story/item-acquired.wav', document.currentScript.src));
  acquisitionSound.volume = .5;
  const chapters = ['序章', '第一章 · 外滩平潮', '第二章 · 专案成立', '第三章 · 循钞追查', '第四章 · 自立钞权'];
  const routes = {
    bank: { chapter: 1, segment: 'bank', label: '中国通商银行' },
    'chapter-two-complete': { chapter: 3, label: '源昌老钱庄' },
    warehouse: { chapter: 3, segment: 'warehouse', label: '恒丰旧货栈' },
    'chapter-three-complete': { chapter: 4, label: '中井商社' },
    hsbc: { chapter: 4, segment: 'hsbc', label: '英国汇丰银行' },
    furnace: { chapter: 4, segment: 'furnace', label: '通商银行后院' }
  };
  const missionLimits = {
    accepted: 60 * 3600,
    chapterTwo: 58 * 3600,
    briefing: 55 * 3600,
    yuanchang: 50 * 3600,
    warehouse: 50 * 3600,
    nakai: 48 * 3600 + 30 * 60,
    hsbc: 30 * 3600 + 30 * 60,
    hsbcArrival: 30 * 3600 + 15 * 60
  };
  const mapMissionLimits = new Map(Object.entries({
    'prologue-complete': null, bank: null, 'chapter-one-complete': missionLimits.accepted,
    'chapter-two-complete': missionLimits.yuanchang, warehouse: missionLimits.warehouse,
    'chapter-three-complete': missionLimits.nakai, hsbc: missionLimits.hsbc,
    furnace: null, 'campaign-complete': null
  }));
  const clues = new Map([
    ['red-note', ['晕染红墨的十元假钞×2', '证物', '沈怀安除夕前从衙门支取的公费结余，不知为何出现了劣质假钞']],
    ['hongkou-rent', ['假钞来源指向【虹口东洋商社】', '来源', '年轻书办说，这笔公费来自腊月二十八几家虹口东洋商社缴纳的码头栈租，具体商号尚未查明。']],
    ['credit-attack', ['故意当众拒付', '推论', '沈怀安比对了公费里的假钞和通商银行柜台收缴的假钞。两批纸质松散、沾湿掉色。他推断，有人故意让银行当众验出假钞并拒付，好借机煽动挤兑。']],
    ['case-warrant', ['道台衙门专案签票', '权限公文', '四方专案由沈怀安主理。凭签票调查通商银行挤兑与假钞案。']],
    ['yuan-chang', ['源昌钱庄流水草账', '账册', '账上记有源昌钱庄贷银给小兑换店，以及低价收购的通商真钞。']],
    ['liu', ['兑票贩子：刘癞子', '人物', '裘万山说，刘癞子曾带着一批东洋客商的通商新票找上源昌，开价只要五折。']],
    ['warehouse', ['十六铺·恒丰旧货栈', '地点', '刘癞子常在十六铺码头西侧的恒丰旧货栈落脚。']],
    ['customs', ['江海关报关单抄件', '公文', '神户丸货轮从大阪抵沪。中井商社提走二十箱申报为东洋信纸与石印零件的货物，在十六铺卸货。']],
    ['nakai', ['中井义之助', '人物', '陆铭核对栈租和海关底档，查出缴租的是中井商社。中井商社从大阪运来的货物在十六铺卸货，与刘癞子活动的地点相符。']],
    ['uncut-notes', ['未裁开的四连体假钞印版样张', '核心物证', '从恒丰旧货栈火盆里抢下的半烧毁样张。四张五元假钞连在一起，尚未裁开。']],
    ['seized-notes', ['二十万未拆封假钞', '核心物证', '沈怀安一行在废弃染坊仓库截获约二十万元未拆封的假钞。']],
    ['osaka-telegrams', ['大阪印钞走私密电底稿', '核心物证', '染坊桌上的大阪往来密电写明，共印了三十万元假钞，经九州分批走私入沪。']],
    ['japan-note', ['日方照会译文', '公文', '日方以现行刑法无伪造外国银行纸币条文为由，将中井义之助等人无罪释放。']],
    ['new-note', ['乙巳年新版通商银行钞票铜版样稿', '票据', '旧版通商钞票限期收回销毁，新版票面带有本土设计的微雕暗记。']]
  ]);

  const fresh = () => ({ checkpoint: null, completed: [], evidence: {}, viewed: [], missionClock: null });
  const empty = () => ({ active: fresh(), slots: [null, null, null], unlocked: [] });
  let memory = empty();
  let followingMission = false;

  function read() {
    try {
      const saved = JSON.parse(localStorage.getItem(key));
      if (saved?.active && Array.isArray(saved.slots) && saved.slots.length === 3) return saved;
    } catch { /* Keep the live session available when storage is restricted. */ }
    return memory;
  }

  function write(edit) {
    const data = structuredClone(read());
    edit(data);
    memory = data;
    try { localStorage.setItem(key, JSON.stringify(data)); }
    catch { /* Read back the live session if the browser refuses the write. */ }
    window.dispatchEvent(new Event('case-progress'));
  }

  function sameStory(a, b) {
    return a?.type === 'story' && b.type === 'story' && a.chapter === b.chapter &&
      (a.segment ?? null) === (b.segment ?? null);
  }

  function missionMilliseconds(active, now = Date.now()) {
    const clock = active.missionClock;
    if (!clock) return null;
    return Math.max(0, clock.remaining - (clock.startedAt === null ? 0 : Math.max(0, now - clock.startedAt)));
  }

  function setMission(active, remaining) {
    active.missionClock = remaining === null ? null : {
      remaining,
      startedAt: followingMission && !document.hidden ? Date.now() : null
    };
  }

  function missionCap(previous, limit) {
    if (limit === undefined) return previous;
    if (limit === null) return null;
    const maximum = limit * 1000;
    return previous === null ? maximum : Math.min(previous, maximum);
  }

  function legacyMissionLimit(checkpoint) {
    if (checkpoint?.type === 'map') return mapMissionLimits.get(checkpoint.route);
    if (checkpoint?.chapter === 2) return missionLimits.chapterTwo;
    if (checkpoint?.chapter === 3) return checkpoint.segment === 'warehouse' ? missionLimits.warehouse : missionLimits.yuanchang;
    if (checkpoint?.chapter === 4) return checkpoint.segment === 'furnace' ? null
      : checkpoint.segment === 'hsbc' ? missionLimits.hsbc : missionLimits.nakai;
  }

  function followMission(limit) {
    followingMission = true;
    const { active } = read();
    if (!Object.hasOwn(active, 'missionClock') && limit === undefined) limit = legacyMissionLimit(active.checkpoint);
    const remaining = missionMilliseconds(active);
    const capped = missionCap(remaining, limit);
    if (remaining !== capped) write(data => setMission(data.active, capped));
    syncMissionVisibility(!document.hidden);
  }

  function syncMissionVisibility(visible) {
    if (!followingMission) return;
    const clock = read().active.missionClock;
    if (!clock || (clock.startedAt !== null) === visible) return;
    write(({ active }) => {
      active.missionClock = { remaining: missionMilliseconds(active), startedAt: visible ? Date.now() : null };
    });
  }

  document.addEventListener('visibilitychange', () => syncMissionVisibility(!document.hidden));
  window.addEventListener('pagehide', () => syncMissionVisibility(false));
  window.addEventListener('pageshow', () => syncMissionVisibility(!document.hidden));

  function missionSeconds() {
    const remaining = missionMilliseconds(read().active);
    return remaining === null ? null : Math.ceil(remaining / 1000);
  }

  function formatMission(seconds, compact = false) {
    const hours = Math.floor(seconds / 3600);
    const minutes = String(Math.floor(seconds / 60) % 60).padStart(2, '0');
    const remainder = String(seconds % 60).padStart(2, '0');
    return compact ? `${String(hours).padStart(2, '0')}:${minutes}:${remainder}`
      : `剩余 ${hours} 小时 ${minutes} 分 ${remainder} 秒`;
  }

  function observeMission(update) {
    let displayed;
    const refresh = () => {
      const seconds = missionSeconds();
      if (seconds === displayed) return;
      displayed = seconds;
      update(seconds);
    };
    refresh();
    window.setInterval(refresh, 200);
  }

  function record(checkpoint, beat) {
    const { active: current } = read();
    const previous = current.checkpoint;
    const unchanged = JSON.stringify(previous) === JSON.stringify(checkpoint);
    const limit = checkpoint.type === 'map' ? mapMissionLimits.get(checkpoint.route) : beat?.missionLimit;
    const remaining = missionMilliseconds(current);
    const capped = missionCap(remaining, limit);
    const acquired = [];
    if (unchanged && !beat?.acquire && !beat?.destroy && remaining === capped) return acquired;
    write(({ active }) => {
      if (!unchanged) {
        if (!sameStory(previous, checkpoint) || previous.beat > checkpoint.beat) {
          delete active.storyHistory;
        } else if (previous.beat < checkpoint.beat) {
          const entry = { beat: previous.beat };
          const affected = [...(beat?.acquire ?? []), ...(beat?.destroy ?? [])];
          if (affected.length) entry.evidence = Object.fromEntries(affected.map(id => [id, active.evidence[id] ?? null]));
          if (remaining !== capped) entry.missionRemaining = remaining;
          (active.storyHistory ??= []).push(entry);
        }
      }
      active.checkpoint = checkpoint;
      for (const id of beat?.acquire ?? []) {
        if (clues.has(id) && !active.evidence[id]) {
          active.evidence[id] = 'held';
          acquired.push(id);
        }
      }
      for (const id of beat?.destroy ?? []) {
        if (clues.has(id) && active.evidence[id]) active.evidence[id] = 'destroyed';
      }
      if (remaining !== capped) setMission(active, capped);
    });
    if (acquired.length) playAcquisitionSound();
    return acquired;
  }

  function playAcquisitionSound() {
    acquisitionSound.currentTime = 0;
    return acquisitionSound.play().catch(() => {});
  }

  function rewindStory(checkpoint, fallback, missionLimitAt) {
    let beat = fallback;
    write(({ active }) => {
      const previous = sameStory(active.checkpoint, checkpoint) && active.checkpoint.beat === checkpoint.beat
        ? active.storyHistory?.pop()
        : null;
      if (previous) {
        beat = previous.beat;
        for (const [id, status] of Object.entries(previous.evidence ?? {})) {
          if (status === null) {
            delete active.evidence[id];
            active.viewed = active.viewed.filter(viewed => viewed !== id);
          } else {
            active.evidence[id] = status;
          }
        }
      } else {
        delete active.storyHistory;
      }
      if (previous && Object.hasOwn(previous, 'missionRemaining')) {
        setMission(active, previous.missionRemaining);
      } else {
        const remaining = missionMilliseconds(active);
        const capped = missionCap(remaining, missionLimitAt(beat));
        if (remaining !== capped) setMission(active, capped);
      }
      active.checkpoint = { type: 'story', chapter: checkpoint.chapter, segment: checkpoint.segment, beat };
    });
    return beat;
  }

  function complete(chapter) {
    const current = read();
    if (current.active.completed.includes(chapter) && current.unlocked?.includes(chapter)) return;
    write(data => {
      if (!data.active.completed.includes(chapter)) data.active.completed.push(chapter);
      data.unlocked = [...new Set([...(data.unlocked ?? []), chapter])];
    });
  }

  function startNew() {
    write(data => { data.active = fresh(); });
  }

  function save(slot, replayCheckpoint = null) {
    if (replayCheckpoint) {
      write(data => { data.slots[slot] = { date: Date.now(), replay: replayCheckpoint }; });
      return true;
    }
    if (!read().active.checkpoint) return false;
    write(data => {
      const progress = structuredClone(data.active);
      if (progress.missionClock) progress.missionClock = { remaining: missionMilliseconds(progress), startedAt: null };
      data.slots[slot] = { date: Date.now(), progress };
    });
    return true;
  }

  function load(slot) {
    const save = read().slots[slot];
    if (!save?.progress) return null;
    write(data => { data.active = structuredClone(save.progress); });
    return read().active.checkpoint;
  }

  function view(id) {
    const { evidence, viewed } = read().active;
    if (!evidence[id] || viewed.includes(id)) return;
    write(({ active }) => active.viewed.push(id));
  }

  function furnaceNote(active = read().active) {
    if (active.checkpoint?.action === 'burn-original-notes') return active.evidence['red-note'];
  }

  function takeFurnaceNote() {
    if (furnaceNote() !== 'held') return false;
    write(({ active }) => {
      active.evidence['red-note'] = 'carried';
      if (!active.viewed.includes('red-note')) active.viewed.push('red-note');
    });
    return true;
  }

  function destination(checkpoint, home, map, replay = false) {
    if (!checkpoint) return null;
    const url = new URL(checkpoint.type === 'map' ? map : home, window.location.href);
    url.search = '';
    if (checkpoint.type === 'map') {
      if (checkpoint.route) url.searchParams.set('route', checkpoint.route);
      if (Number.isFinite(checkpoint.scroll)) url.searchParams.set('scroll', checkpoint.scroll);
    } else {
      url.searchParams.set('chapter', checkpoint.chapter);
      if (checkpoint.segment) url.searchParams.set('from', checkpoint.segment);
      if (checkpoint.beat > 0) url.searchParams.set('at', checkpoint.beat);
    }
    if (replay) url.searchParams.set('replay', '1');
    return url;
  }

  return {
    chapters, routes, clues, read, record, rewindStory, complete, startNew, save, load, view, furnaceNote, takeFurnaceNote,
    playAcquisitionSound, destination, key,
    missionLimits, mapMissionLimits, followMission, formatMission, missionSeconds, observeMission
  };
})();
