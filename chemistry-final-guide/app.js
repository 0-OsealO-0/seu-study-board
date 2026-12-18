/* 小海豹化学书桌 — 无依赖前端逻辑 */
(function () {
  "use strict";

  const DATA = window.CHEM_DATA;
  if (!DATA) return;
  const chapters = DATA.chapters || [];
  const quizzes = DATA.quizzes || [];
  const formulas = DATA.formulas || [];
  const modules = DATA.modules || [];
  const chapterById = new Map(chapters.map((c) => [c.id, c]));
  const moduleById = new Map(modules.map((m) => [m.id, m]));
  const quizById = new Map(quizzes.map((q) => [q.id, q]));
  const pointIndex = new Map();
  chapters.forEach((c) => c.points.forEach((p) => pointIndex.set(p.id, { chapter: c, point: p })));
  const allPoints = chapters.flatMap((c) => c.points);
  const STATE_KEY = "seal-chem-book-v1";
  const TOTAL_POINTS = allPoints.length;
  const RING_C = 2 * Math.PI * 9;

  let appState = loadState();
  let currentRoute = { name: "home", parts: [] };
  let mapModule = "all";
  let mapQuery = "";
  let formulaModule = "all";
  let formulaQuery = "";
  let quizInitialScope = "all";
  let quizSession = null;
  let pendingPointId = null;
  let currentPetLine = "";
  let lastSpokenLine = "";
  let lastInteraction = Date.now();
  let bubbleTimer = null;
  let toastTimer = null;
  let scrollRaf = 0;
  let storageWarned = false;

  const viewRoot = document.getElementById("viewRoot");
  const petDock = document.getElementById("petDock");
  const petBubble = document.getElementById("petBubble");
  const petBubbleText = document.getElementById("petBubbleText");
  const petDockButton = document.getElementById("petDockButton");
  const toastEl = document.getElementById("toast");

  function freshState() {
    return { points: {}, wrong: [], stats: { answered: 0, correct: 0 }, practiced: {}, lastChapter: "", quietUntil: 0 };
  }

  function loadState() {
    const clean = freshState();
    try {
      const raw = localStorage.getItem(STATE_KEY);
      if (!raw) return clean;
      const parsed = JSON.parse(raw) || {};
      if (parsed.points && typeof parsed.points === "object") {
        Object.keys(parsed.points).forEach((id) => {
          if (pointIndex.has(id) && (parsed.points[id] === "known" || parsed.points[id] === "shaky")) {
            clean.points[id] = parsed.points[id];
          }
        });
      }
      if (Array.isArray(parsed.wrong)) {
        clean.wrong = [...new Set(parsed.wrong.filter((id) => quizById.has(id)))];
      }
      if (parsed.stats) {
        clean.stats.answered = Math.max(0, Number(parsed.stats.answered) || 0);
        clean.stats.correct = Math.max(0, Number(parsed.stats.correct) || 0);
      }
      if (parsed.practiced && typeof parsed.practiced === "object") {
        Object.keys(parsed.practiced).forEach((id) => {
          if (quizById.has(id)) clean.practiced[id] = Math.max(0, Number(parsed.practiced[id]) || 0);
        });
      }
      if (chapterById.has(parsed.lastChapter)) clean.lastChapter = parsed.lastChapter;
      clean.quietUntil = Math.max(0, Number(parsed.quietUntil) || 0);
      return clean;
    } catch (error) {
      return clean;
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STATE_KEY, JSON.stringify(appState));
    } catch (error) {
      if (!storageWarned) {
        storageWarned = true;
        showToast("浏览器暂时不允许保存进度，本次浏览仍可正常使用。");
      }
    }
  }

  function escapeHTML(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  }

  function stripHTML(value) {
    return String(value == null ? "" : value)
      .replace(/<[^>]*>/g, " ")
      .replace(/&nbsp;/g, " ")
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&times;/g, "×")
      .replace(/&minus;/g, "−")
      .replace(/&rarr;/g, "→")
      .replace(/&harr;/g, "↔")
      .replace(/\s+/g, " ")
      .trim();
  }

  function searchable(value) {
    return stripHTML(value).toLowerCase().normalize("NFKC");
  }

  function normalizeQuery(value) {
    return searchable(value)
      .split(/\s+/)
      .filter(Boolean);
  }

  function tokensMatch(text, tokens) {
    return tokens.every((token) => text.includes(token));
  }

  function shuffle(list) {
    const arr = list.slice();
    for (let i = arr.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function pickOne(list) {
    return list[Math.floor(Math.random() * list.length)];
  }

  function chooseFresh(list) {
    if (!list.length) return "";
    if (list.length === 1) return list[0];
    const candidates = list.filter((line) => line !== lastSpokenLine);
    return pickOne(candidates.length ? candidates : list);
  }

  function quizCountForChapter(id) {
    return quizzes.filter((q) => q.chapterId === id).length;
  }

  function knownCountForChapter(ch) {
    return ch.points.filter((p) => appState.points[p.id] === "known").length;
  }

  function overallKnown() {
    return allPoints.filter((p) => appState.points[p.id] === "known").length;
  }

  function moduleOfChapter(ch) {
    return moduleById.get(ch.module) || { id: ch.module, title: "复习专题", no: "00" };
  }

  function moduleForPoint(pointId) {
    const entry = pointIndex.get(pointId);
    return entry ? moduleOfChapter(entry.chapter) : null;
  }

  /* ---------------------------------------------------------------------
     Seal artwork. Original hand-built SVG; no external images.
     --------------------------------------------------------------------- */
  function sealArt(extraClass) {
    return `
<svg class="seal-art ${extraClass || ""}" viewBox="0 0 360 352" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
  <ellipse cx="180" cy="329" rx="119" ry="14" fill="#143c41" opacity=".12"/>
  <g>
    <path d="M279 275 C310 254 329 256 348 231 C349 267 337 296 309 313 C289 323 267 310 279 275Z" fill="#84adb1"/>
    <path d="M48 277 C33 247 44 199 81 165 C67 122 89 70 144 51 C190 34 248 42 276 79 C293 102 294 137 286 160 C316 185 334 222 322 264 C307 318 229 341 148 332 C104 328 67 308 48 277Z" fill="#aac6c8"/>
    <path d="M101 275 C108 229 140 207 186 207 C236 207 277 228 282 275 C240 313 145 318 101 275Z" fill="#f4e6ce"/>
    <ellipse cx="98" cy="103" rx="14" ry="7" transform="rotate(-34 98 103)" fill="#8fb2b6"/>
    <ellipse cx="268" cy="112" rx="9" ry="4.5" transform="rotate(28 268 112)" fill="#8fb2b6"/>
    <circle cx="73" cy="194" r="5" fill="#8fb2b6" opacity=".8"/>
    <circle cx="294" cy="199" r="4" fill="#8fb2b6" opacity=".8"/>
    <path d="M159 46 C159 32 170 25 180 34 C188 25 200 30 198 42" fill="none" stroke="#6a969b" stroke-width="4" stroke-linecap="round"/>
    <path d="M259 88 l3.4 7.8 8.3 .9 -6.2 5.8 1.7 8.3 -7.2 -4.1 -7.2 4.1 1.7 -8.3 -6.2 -5.8 8.3 -.9z" fill="#f2c66f"/>
    <ellipse cx="101" cy="171" rx="22" ry="11" fill="#ee9c87" opacity=".5"/>
    <ellipse cx="259" cy="171" rx="22" ry="11" fill="#ee9c87" opacity=".5"/>
    <g class="seal-eye">
      <ellipse cx="131" cy="136" rx="10" ry="14" fill="#173f44"/>
      <circle cx="135" cy="131" r="3.8" fill="#fff"/>
      <circle cx="127" cy="141" r="1.8" fill="#fff" opacity=".6"/>
    </g>
    <g class="seal-eye">
      <ellipse cx="229" cy="136" rx="10" ry="14" fill="#173f44"/>
      <circle cx="233" cy="131" r="3.8" fill="#fff"/>
      <circle cx="225" cy="141" r="1.8" fill="#fff" opacity=".6"/>
    </g>
    <path d="M117 110 Q131 103 144 109" fill="none" stroke="#719a9e" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M216 109 Q229 103 243 110" fill="none" stroke="#719a9e" stroke-width="3.5" stroke-linecap="round"/>
    <ellipse cx="180" cy="164" rx="38" ry="29" fill="#f8f2e5" opacity=".9"/>
    <path d="M161 155 Q180 146 199 155 Q199 165 183 172 Q180 173 177 171 Q162 165 161 155Z" fill="#24484c"/>
    <path d="M180 171 C179 180 174 185 164 184 C157 183 153 178 152 174" fill="none" stroke="#24484c" stroke-width="3.6" stroke-linecap="round"/>
    <path d="M180 171 C181 180 186 185 196 184 C203 183 207 178 208 174" fill="none" stroke="#24484c" stroke-width="3.6" stroke-linecap="round"/>
    <g fill="#71979a">
      <circle cx="131" cy="166" r="2"/><circle cx="121" cy="174" r="1.8"/><circle cx="133" cy="178" r="1.6"/>
      <circle cx="229" cy="166" r="2"/><circle cx="239" cy="174" r="1.8"/><circle cx="227" cy="178" r="1.6"/>
    </g>
    <path d="M76 202 C119 232 241 237 294 196 L299 224 C272 249 237 257 181 260 C128 258 94 244 66 220Z" fill="#e27960"/>
    <path d="M283 210 C310 201 330 219 317 244 C309 257 297 261 286 254 C287 239 277 231 267 232Z" fill="#cc654e"/>
    <path d="M275 211 C258 203 243 209 235 228 C252 237 267 254 270 268 C291 254 298 233 275 211Z" fill="#ee9176"/>
    <circle cx="279" cy="214" r="11" fill="#f2ac8b"/>
    <path d="M280 208 l2.2 4.4 4.8 .7 -3.5 3.4 .8 4.8 -4.3 -2.3 -4.3 2.3 .8 -4.8 -3.5 -3.4 4.8 -.7z" fill="#ffe6b2"/>
    <path d="M88 231 C51 218 27 248 43 276 C59 301 100 292 121 263 C117 244 107 235 88 231Z" fill="#89afb2"/>
    <path d="M287 237 C321 222 350 244 338 274 C325 302 286 299 266 275 C266 255 273 244 287 237Z" fill="#89afb2"/>
    <path d="M53 264 q14 16 35 11" fill="none" stroke="#b7d2d2" stroke-width="3" stroke-linecap="round" opacity=".65"/>
    <path d="M315 259 q-3 20 -27 23" fill="none" stroke="#b7d2d2" stroke-width="3" stroke-linecap="round" opacity=".65"/>
  </g>
</svg>`;
  }

  function brandMark() {
    return `<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false"><circle cx="24" cy="24" r="23" fill="#1f5d62"/><circle cx="24" cy="24" r="21" fill="none" stroke="#68a29e" stroke-width="1" stroke-dasharray="2.5 4"/><path d="M10 27 C10 18 15 12 24 12 C33 12 38 18 38 27 C38 34 32 38 24 38 C16 38 10 34 10 27Z" fill="#cfe5de"/><ellipse cx="18.5" cy="24.5" rx="1.8" ry="2.4" fill="#143c41"/><ellipse cx="29.5" cy="24.5" rx="1.8" ry="2.4" fill="#143c41"/><path d="M21.4 28.4 Q24 26.8 26.6 28.4 Q24 30.8 21.4 28.4Z" fill="#143c41"/><path d="M24 30.4 v1.8 M24 32.2 q-2.2 1.7 -4 .4 M24 32.2 q2.2 1.7 4 .4" stroke="#143c41" stroke-width="1.1" fill="none" stroke-linecap="round"/></svg>`;
  }

  const ICONS = {
    foundation: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 3h6M10 3v6.2L5.2 17a2.2 2.2 0 0 0 1.9 3.3h9.8a2.2 2.2 0 0 0 1.9-3.3L14 9.2V3"/><path d="M7.6 15.5h8.8"/><circle cx="10.5" cy="18.1" r=".65" fill="currentColor" stroke="none"/><circle cx="13.8" cy="17.3" r=".5" fill="currentColor" stroke="none"/></svg>`,
    aqueous: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.8C8.2 7.5 5.6 10.4 5.6 14.1a6.4 6.4 0 0 0 12.8 0C18.4 10.4 15.8 7.5 12 2.8Z"/><path d="M8.2 14.5c1 1.4 2 1.4 3.8.6s2.8-.8 3.8.6"/><circle cx="15.8" cy="10.2" r=".8" fill="currentColor" stroke="none"/></svg>`,
    change: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13.1 2.6 5 13.8h5.6l-1 7.6L18.5 10h-5.7l.3-7.4Z"/><path d="M18.8 3.4v3.2M17.2 5h3.2"/></svg>`,
    structure: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" aria-hidden="true"><ellipse cx="12" cy="12" rx="9.4" ry="3.8"/><ellipse cx="12" cy="12" rx="9.4" ry="3.8" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="9.4" ry="3.8" transform="rotate(120 12 12)"/><circle cx="12" cy="12" r="1.7" fill="currentColor"/></svg>`,
    instrument: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 18.5h2.2l1.8-6 2.2 7 2.3-12.5 2.3 12 1.9-5.3 1.7 4.8H21"/><path d="M3 21h18" opacity=".45"/></svg>`
  };

  function iconFor(moduleId) {
    return ICONS[moduleId] || ICONS.foundation;
  }

  /* ---------------------------------------------------------------------
     Pet voice. Short, humane, never a fake examiner.
     --------------------------------------------------------------------- */
  const PET_TIMED = [
    "小海豹冒个泡：看累了就眨眨眼，我在这儿。",
    "能坐在这儿继续看，本身就已经很厉害了。",
    "这一页看不懂也没关系，先给它混个脸熟，多见几次就认识了。",
    "公式多记不住？没事，先记住它什么时候出场。",
    "小海豹把鳍都拍红了：你认真起来的样子真好看。",
    "别把一道难题当成整门课。先看一句，再走一步。",
    "今天的任务不用漂亮，做完就很好。",
    "不着急，我们不跟别人比进度。只和刚才的自己比。",
    "脑子转不动的时候，喝两口水再回来，小海豹替你看着书。",
    "忘掉一点很正常。回头再看一眼，它就更像你的了。"
  ];
  const PET_PRAISE = [
    "拿下了！这一块已经装进你的口袋啦。",
    "小海豹鼓掌：记得这么稳，考试那天的你会感谢现在多看的一眼。",
    "看吧，你不是不会，你只是刚刚才学。",
    "这一分很实在，小海豹已经替你记上啦。",
    "又点亮一格。你今天的脑子很给面子。",
    "慢慢来，但每一步都算数。这一小格算你的了。"
  ];
  const PET_GENTLE = [
    "今天也来啦？先喝口水，我们只拿下一小块。",
    "不用一口气游完全程。今天往前一点，就算。",
    "要是有点累，就先从最短的那张卡开始。小海豹陪你。",
    "小海豹把鳍借你握一下：慢慢来，来得及。",
    "翻开一页，就已经比刚才多知道一点了。"
  ];
  const PET_CORRECT = [
    "答对啦！小海豹掀起一片小水花。",
    "稳稳的，就是它！继续往前。",
    "这题被你拿捏了。小海豹给你盖个章。",
    "对啦！你看，认出来就不难。"
  ];
  const PET_WRONG = [
    "这题先放进错题本。错一次，正好知道下一次该看哪儿。",
    "没关系，小海豹把这一题从水里捞起来递给你了。",
    "差一点。解释就在下面，读完它就是你的了。",
    "这道不急着生气，先把错因看清楚，就赚回来了。"
  ];

  function defaultPetLine() {
    const known = overallKnown();
    if (known === TOTAL_POINTS && TOTAL_POINTS > 0) return "整张地图都亮起来了。接下来不用冲刺，稳稳地保持手感就好。";
    if (appState.stats.answered === 0 && known === 0 && appState.wrong.length === 0) return "今天也来啦？先喝口水，我们只拿下一小块。";
    if (appState.wrong.length > 0) return `错题本里收着 ${appState.wrong.length} 道题，等你想练的时候，我们一道一道捞回来。`;
    const ratio = known / Math.max(1, TOTAL_POINTS);
    if (ratio < 0.25) return "开头最难。你已经把第一页翻开了，慢慢来。";
    if (ratio < 0.6) return "这张地图已经被你点亮不少啦，今天再往前一点。";
    return "已经走到这儿了。别急，把剩下的也一块一块收好。";
  }

  function timedPetLine() {
    const known = overallKnown();
    if (known === TOTAL_POINTS && TOTAL_POINTS > 0) return "整张地图都亮了。今天就做个轻一点的复习，别把自己催太紧。";
    if (appState.wrong.length >= 2 && Math.random() < 0.35) return `错题本里还有 ${appState.wrong.length} 道题。等你想收服它们了，点自测里的小按钮就好。`;
    if (appState.stats.answered > 0 && appState.stats.correct / appState.stats.answered >= 0.8 && Math.random() < 0.28) return "刚才那几道答得挺稳呀。小海豹偷偷替你骄傲一下。";
    return chooseFresh(PET_TIMED);
  }

  /* ---------------------------------------------------------------------
     Shell chrome
     --------------------------------------------------------------------- */
  function updateTopProgress() {
    const known = overallKnown();
    const pct = TOTAL_POINTS ? known / TOTAL_POINTS : 0;
    const topMastered = document.getElementById("topMastered");
    const topTotal = document.getElementById("topTotal");
    const ring = document.getElementById("topRing");
    if (topMastered) topMastered.textContent = String(known);
    if (topTotal) topTotal.textContent = `/ ${TOTAL_POINTS}`;
    if (ring) {
      ring.style.strokeDasharray = String(RING_C);
      ring.style.strokeDashoffset = String(RING_C * (1 - pct));
    }
    document.querySelectorAll(".top-progress").forEach((el) => {
      el.setAttribute("aria-label", `查看复习进度：已拿下 ${known} / ${TOTAL_POINTS} 个考点`);
    });
  }

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("is-visible"), 2600);
  }

  function setActiveNav() {
    const activeKey = currentRoute.name === "chapter" ? "map" : currentRoute.name;
    document.querySelectorAll(".main-nav a").forEach((link) => {
      const isActive = link.dataset.nav === activeKey;
      link.classList.toggle("active", isActive);
      if (isActive) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
  }

  function showPetBubble(autoHide) {
    if (!petBubble) return;
    petBubble.hidden = false;
    clearTimeout(bubbleTimer);
    if (autoHide !== false) {
      bubbleTimer = setTimeout(() => { petBubble.hidden = true; }, 11500);
    }
  }

  function sayPet(text, withBubble) {
    if (!text) return;
    currentPetLine = text;
    lastSpokenLine = text;
    const heroText = document.getElementById("heroSpeechText");
    if (heroText) heroText.textContent = text;
    if (petBubbleText) petBubbleText.textContent = text;
    if (withBubble && petDock && !petDock.hidden) showPetBubble(true);
  }

  function updateDockVisibility() {
    if (!petDock) return;
    const shouldShow = currentRoute.name !== "home" || window.scrollY > 430;
    if (shouldShow) {
      petDock.hidden = false;
    } else {
      petDock.hidden = true;
      if (petBubble) petBubble.hidden = true;
      clearTimeout(bubbleTimer);
    }
  }

  function spawnHearts(button) {
    if (!button) return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    for (let i = 0; i < 7; i += 1) {
      const heart = document.createElement("span");
      heart.className = "pet-heart";
      heart.textContent = i % 3 === 0 ? "✦" : "♥";
      heart.style.setProperty("--tx", `${(Math.random() * 126 - 63).toFixed(1)}px`);
      heart.style.setProperty("--ty", `${(-62 - Math.random() * 60).toFixed(1)}px`);
      heart.style.setProperty("--rot", `${Math.round(Math.random() * 50 - 25)}deg`);
      heart.style.animationDelay = `${(i * 0.055).toFixed(2)}s`;
      if (i % 3 === 0) heart.style.color = "#f4bd55";
      heart.addEventListener("animationend", () => heart.remove(), { once: true });
      button.appendChild(heart);
      setTimeout(() => heart.remove(), 2200);
    }
  }

  function petMoment(button) {
    lastInteraction = Date.now();
    const known = overallKnown();
    let pool;
    if (appState.wrong.length > 0 && Math.random() < 0.35) pool = PET_WRONG;
    else if (known > 0) pool = [...PET_PRAISE.slice(0, 3), ...PET_TIMED.slice(0, 4), ...PET_GENTLE.slice(1)];
    else pool = PET_GENTLE;
    sayPet(chooseFresh(pool), true);
    if (button) {
      button.classList.remove("is-petted");
      void button.offsetWidth;
      button.classList.add("is-petted");
      spawnHearts(button);
    }
  }

  function beginQuiet() {
    appState.quietUntil = Date.now() + 30 * 60 * 1000;
    saveState();
    if (petBubble) petBubble.hidden = true;
    clearTimeout(bubbleTimer);
    showToast("好，小海豹先安静陪着你。想听它说话，摸摸它就行。");
  }

  /* ---------------------------------------------------------------------
     Routing
     --------------------------------------------------------------------- */
  function parseHash() {
    const raw = (location.hash || "").replace(/^#\/?/, "");
    const path = raw.split("?")[0];
    let parts = [];
    try {
      parts = path.split("/").filter(Boolean).map((p) => decodeURIComponent(p));
    } catch (error) {
      parts = path.split("/").filter(Boolean);
    }
    if (!parts.length) return { name: "home", parts: [] };
    if (parts[0] === "chapter" && chapterById.has(parts[1])) return { name: "chapter", parts };
    if (["home", "map", "formulas", "quiz"].includes(parts[0])) return { name: parts[0], parts };
    return { name: "notfound", parts };
  }

  function handleRoute() {
    currentRoute = parseHash();
    if (currentRoute.name === "map") {
      mapModule = moduleById.has(currentRoute.parts[1]) ? currentRoute.parts[1] : "all";
      mapQuery = "";
    }
    if (currentRoute.name === "formulas") {
      formulaModule = moduleById.has(currentRoute.parts[1]) ? currentRoute.parts[1] : "all";
      formulaQuery = "";
    }
    if (currentRoute.name === "quiz") {
      const param = currentRoute.parts[1];
      if (param !== "run") {
        quizSession = null;
        if (param && chapterById.has(param)) quizInitialScope = `chapter:${param}`;
        else if (param && moduleById.has(param)) quizInitialScope = `module:${param}`;
        else quizInitialScope = "all";
      }
    }
    setActiveNav();
    renderRoute({ animate: true });
    window.scrollTo(0, 0);
    updateDockVisibility();
  }

  function renderRoute(options) {
    const opts = options || {};
    const name = currentRoute.name;
    let html;
    let pageTitle = "小海豹化学书桌 · 期末陪读指南";
    if (name === "home") {
      html = renderHome();
    } else if (name === "map") {
      html = renderMap();
      pageTitle = "知识地图 · 小海豹化学书桌";
    } else if (name === "chapter") {
      const ch = chapterById.get(currentRoute.parts[1]);
      html = renderChapter(ch);
      pageTitle = `${ch.title} · 小海豹化学书桌`;
    } else if (name === "formulas") {
      html = renderFormulasPage();
      pageTitle = "公式口袋 · 小海豹化学书桌";
    } else if (name === "quiz") {
      if (currentRoute.parts[1] === "run" && quizSession) html = renderQuizRun();
      else html = renderQuizStart();
      pageTitle = "原创自测 · 小海豹化学书桌";
    } else {
      html = renderNotFound();
      pageTitle = "这一页游丢了 · 小海豹化学书桌";
    }
    viewRoot.innerHTML = html;
    viewRoot.classList.remove("is-entering");
    if (opts.animate !== false) {
      void viewRoot.offsetWidth;
      viewRoot.classList.add("is-entering");
    }
    document.title = pageTitle;
    updateTopProgress();
    if (name === "map") applyMapFilter();
    if (name === "formulas") applyFormulaFilter();
    if (name === "quiz") updateQuizScopeCount();
    if (name === "chapter" && pendingPointId) {
      const targetId = pendingPointId;
      pendingPointId = null;
      requestAnimationFrame(() => {
        const target = document.getElementById(targetId);
        if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }
  }

  /* ---------------------------------------------------------------------
     Home
     --------------------------------------------------------------------- */
  function greetingWord() {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 11) return "早上好";
    if (hour >= 11 && hour < 14) return "中午好";
    if (hour >= 14 && hour < 18) return "下午好";
    return "晚上好";
  }

  function pickNextPoint() {
    const ordered = chapters.flatMap((ch) => ch.points.map((p) => ({ chapter: ch, point: p })));
    const shaky = ordered.find((x) => appState.points[x.point.id] === "shaky");
    if (shaky) return { ...shaky, reason: "上次给它标了「还模糊」。再看一眼，它就没那么陌生了。" };
    const last = chapterById.get(appState.lastChapter);
    if (last) {
      const lastOpen = last.points.find((p) => appState.points[p.id] !== "known");
      if (lastOpen) return { chapter: last, point: lastOpen, reason: "接着你上次翻到的地方，不重新开头，也不从头再来。" };
    }
    const firstOpen = ordered.find((x) => appState.points[x.point.id] !== "known");
    if (firstOpen) return { ...firstOpen, reason: "从还没标记的地方开始。今天不用做太多，只把这一小块看明白。" };
    return null;
  }

  function nextStepHtml() {
    const next = pickNextPoint();
    if (!next) {
      return `
      <div class="next-step next-step-empty">
        <div class="next-step__copy">
          <span class="next-step__kicker">整张地图已点亮</span>
          <h3>都拿下了，也别忘了让它们出来透透气。</h3>
          <p>现在可以不再逐章背了：抽一组题保持手感，或去公式口袋把容易混的几条并排看一眼。</p>
        </div>
        <div class="next-step__action">
          <a class="button button--sun" href="#/quiz">去抽一组题 <span class="arrow">→</span></a>
          <span class="next-step__time">每轮最多 6 题 · 错题会留下</span>
        </div>
      </div>`;
    }
    const { chapter, point, reason } = next;
    return `
      <div class="next-step">
        <div class="next-step__copy">
          <span class="next-step__kicker">小海豹替你翻到下一页 · 第 ${escapeHTML(chapter.number)} 个专题</span>
          <h3><span>${escapeHTML(chapter.title)}</span>${escapeHTML(point.title)}</h3>
          <p>${escapeHTML(reason)}</p>
        </div>
        <div class="next-step__action">
          <button class="button button--sun" type="button" data-action="start-point" data-chapter="${escapeHTML(chapter.id)}" data-point="${escapeHTML(point.id)}">就翻这一页 <span class="arrow">→</span></button>
          <span class="next-step__time">约 ${Number(chapter.minutes) || 12} 分钟 · 读懂 + 标记</span>
        </div>
      </div>`;
  }

  function renderHome() {
    const known = overallKnown();
    const quizDone = appState.stats.answered;
    const trails = modules.map((m) => {
      const chs = m.chapters.map((id) => chapterById.get(id)).filter(Boolean);
      const pts = chs.flatMap((c) => c.points);
      const mKnown = pts.filter((p) => appState.points[p.id] === "known").length;
      const pct = pts.length ? Math.round((mKnown / pts.length) * 100) : 0;
      return `
        <a class="trail-card" data-module="${escapeHTML(m.id)}" data-number="${escapeHTML(m.no)}" href="#/map/${escapeHTML(m.id)}">
          <div class="trail-card__top">
            <span class="trail-icon">${iconFor(m.id)}</span>
            <span class="trail-card__count">小径 ${escapeHTML(m.no)} · ${chs.length} 个专题</span>
            <span class="trail-card__arrow" aria-hidden="true">↗</span>
          </div>
          <h3>${escapeHTML(m.title)}</h3>
          <p class="trail-card__desc">${escapeHTML(m.desc)}</p>
          <div class="trail-card__foot">
            <div class="trail-bar" aria-hidden="true"><i style="width:${pct}%"></i></div>
            <span>${mKnown} / ${pts.length} 已拿下</span>
          </div>
        </a>`;
    }).join("");

    return `
      <section class="hero" aria-labelledby="heroTitle">
        <div class="hero-copy">
          <p class="hero-kicker">${escapeHTML(greetingWord())}，今天也辛苦啦。 · 给小海豹的女朋友</p>
          <h1 id="heroTitle">化学慢慢来，<br><em>小海豹在呢。</em></h1>
          <p class="hero-lead">把 14 份课件整理成一张能走通的地图：先用一句话弄懂，再看清公式出场的条件，最后用几道题试一试。不用一口气都会，我们一块一块拿下来。</p>
          <div class="hero-actions">
            <a class="button button--primary" href="#/map">翻开知识地图 <span class="arrow">→</span></a>
            <button class="button button--ghost" type="button" data-action="start-point">小海豹帮我挑一个</button>
          </div>
          <ul class="hero-facts" aria-label="指南包含的内容">
            <li><b>14</b><span>份课件</span></li>
            <li><b>${Number(DATA.meta.totalPages) || 773}</b><span>页原稿</span></li>
            <li><b>${TOTAL_POINTS}</b><span>个考点</span></li>
            <li><b>${quizzes.length}</b><span>道原创自测</span></li>
          </ul>
        </div>
        <div class="hero-stage" aria-label="小海豹陪读插画">
          <div class="stage-blob" aria-hidden="true"></div>
          <div class="stage-sun" aria-hidden="true"></div>
          <span class="stage-dot stage-dot--1" aria-hidden="true"></span>
          <span class="stage-dot stage-dot--2" aria-hidden="true"></span>
          <span class="stage-dot stage-dot--3" aria-hidden="true"></span>
          <p class="floating-note floating-note--ph" aria-hidden="true">pH = −lg c(H⁺)<small>先看它是酸还是碱</small></p>
          <p class="floating-note floating-note--word" aria-hidden="true">小海豹的复习法<small>懂一句 · 认条件 · 做一题</small></p>
          <button class="hero-pet-button" type="button" data-action="pet-hero" aria-label="摸摸小海豹，听它说句话">
            ${sealArt()}
          </button>
          <p class="hero-speech"><span class="hero-speech__hello">小海豹说</span><span id="heroSpeechText">${escapeHTML(currentPetLine)}</span></p>
        </div>
      </section>

      <section class="home-section" aria-labelledby="nextTitle">
        <div class="section-heading section-heading--compact">
          <div><span class="eyebrow">A SMALL FIRST STEP</span><h2 id="nextTitle">今天，先从这一小块开始</h2></div>
          <div class="section-heading__aside"><a class="text-link" href="#/map">看完整地图 →</a></div>
        </div>
        ${nextStepHtml()}
      </section>

      <section class="home-section" aria-labelledby="trailsTitle">
        <div class="section-heading">
          <div><span class="eyebrow">FIVE LITTLE TRAILS</span><h2 id="trailsTitle">五条复习小径，挑一条顺眼的</h2></div>
          <p>从最前面走到最后也可以；先补最没底的那条也可以。每一格进度都算数。</p>
        </div>
        <div class="trail-grid">${trails}</div>
      </section>

      <section class="how-strip" aria-labelledby="howTitle">
        <div>
          <span class="eyebrow">HOW TO USE THIS DESK</span>
          <h2 id="howTitle">一页三问：<br>是什么、何时用、哪里错。</h2>
          <p class="how-strip__lead">先自己答，再翻开解析。看懂了不等于会了，能说出来才算。</p>
        </div>
        <ol class="how-steps">
          <li class="how-step"><b>01</b><strong>看一句就够</strong><span>先读重点卡里的白话解释，不用一上来就背公式。</span></li>
          <li class="how-step"><b>02</b><strong>认出它的出场</strong><span>看“题目怎么认”，把公式和条件绑在一起记。</span></li>
          <li class="how-step"><b>03</b><strong>试一道，再标记</strong><span>做错了就收进错题本；拿下了就坦然给自己掌声。</span></li>
        </ol>
      </section>`;
  }

  /* ---------------------------------------------------------------------
     Map
     --------------------------------------------------------------------- */
  function chapterSearchText(ch) {
    return searchable([
      ch.number, ch.title, ch.subtitle, ch.courseFile, ch.bigIdea,
      ...(ch.keywords || []), ...(ch.requirements || []),
      ...ch.points.flatMap((p) => [p.title, p.body, p.formula || "", p.cue, p.pitfall, p.level, p.source])
    ].join(" "));
  }

  function chapterCardHtml(ch) {
    const mod = moduleOfChapter(ch);
    const known = knownCountForChapter(ch);
    const pct = ch.points.length ? Math.round((known / ch.points.length) * 100) : 0;
    return `
      <a class="chapter-card" data-module="${escapeHTML(mod.id)}" data-chapter="${escapeHTML(ch.id)}" data-search="${escapeHTML(chapterSearchText(ch))}" href="#/chapter/${escapeHTML(ch.id)}">
        <div class="chapter-card__top">
          <span class="chapter-no">${escapeHTML(ch.number)}<small> / 14</small></span>
          <span class="module-badge">${escapeHTML(mod.title)}</span>
        </div>
        <h2>${escapeHTML(ch.title)}</h2>
        <p class="chapter-card__sub">${escapeHTML(ch.subtitle)}</p>
        <div class="chapter-card__meta">
          <span>${ch.points.length} 个考点</span>
          <span>${quizCountForChapter(ch.id)} 道巩固题</span>
          <span>约 ${Number(ch.minutes) || 12} 分钟</span>
        </div>
        <div class="chapter-card__progress" aria-label="已拿下 ${known} / ${ch.points.length}">
          <div class="chapter-card__bar"><i style="width:${pct}%"></i></div>
          <span>${known} / ${ch.points.length} 已拿下</span>
        </div>
        <span class="chapter-card__go" aria-hidden="true">翻开这一章 →</span>
      </a>`;
  }

  function renderMap() {
    const chips = [
      `<button type="button" class="filter-chip ${mapModule === "all" ? "is-active" : ""}" data-action="map-module" data-module="all" aria-pressed="${mapModule === "all"}">全部 · ${chapters.length}</button>`,
      ...modules.map((m) => {
        const count = chapters.filter((c) => c.module === m.id).length;
        return `<button type="button" class="filter-chip ${mapModule === m.id ? "is-active" : ""}" data-action="map-module" data-module="${escapeHTML(m.id)}" aria-pressed="${mapModule === m.id}">${escapeHTML(m.title)} · ${count}</button>`;
      })
    ].join("");
    return `
      <header class="page-head">
        <div class="page-head__copy">
          <span class="eyebrow">THE STUDY ATLAS · 2026</span>
          <h1>14 份课件，<br><em>一张能走通的地图。</em></h1>
          <p class="page-lead">按课件重新排成 14 个专题。每一张卡都能直接翻开；每个考点旁都标着<strong>原课件页码</strong>，方便你回到原稿再确认一遍。</p>
        </div>
        <div class="page-head__stamp" aria-hidden="true"><span><b>${Number(DATA.meta.sourceCount) || 14}</b>FILES<br>${Number(DATA.meta.totalPages) || 774} PAGES</span></div>
      </header>
      <section class="map-tools" aria-label="搜索和筛选知识地图">
        <div class="map-search">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="10.6" cy="10.6" r="6.4"/><path d="m15.5 15.5 5 5"/></svg>
          <input id="mapSearch" type="search" placeholder="搜一个考点，例如：能斯特、杂化、Ksp、分离度…" aria-label="搜索考点或关键词" autocomplete="off" value="${escapeHTML(mapQuery)}">
          <button class="map-search__clear" type="button" data-action="clear-map-search" aria-label="清空搜索" ${mapQuery ? "" : "hidden"}>×</button>
        </div>
        <div class="filter-row" role="group" aria-label="按复习小径筛选">${chips}</div>
        <div class="map-summary"><span id="mapCount" aria-live="polite"></span><span class="map-summary__hint">点开一张卡，就能开始</span></div>
      </section>
      <div class="chapter-grid" id="mapList">${chapters.map(chapterCardHtml).join("")}</div>
      <div class="map-empty" id="mapEmpty" hidden>
        ${sealArt()}
        <strong>这一小块还没有卡片</strong>
        <p id="mapEmptyText">换一个词，或者把筛选放宽一点试试。</p>
      </div>`;
  }

  function applyMapFilter() {
    const list = document.getElementById("mapList");
    const countEl = document.getElementById("mapCount");
    if (!list) return;
    const tokens = normalizeQuery(mapQuery);
    let visible = 0;
    list.querySelectorAll(".chapter-card").forEach((card) => {
      const moduleOk = mapModule === "all" || card.dataset.module === mapModule;
      const queryOk = !tokens.length || tokensMatch(card.dataset.search || "", tokens);
      const show = moduleOk && queryOk;
      card.hidden = !show;
      if (show) visible += 1;
    });
    list.hidden = visible === 0;
    const empty = document.getElementById("mapEmpty");
    if (empty) empty.hidden = visible !== 0;
    if (countEl) {
      if (tokens.length) countEl.innerHTML = `“${escapeHTML(mapQuery.trim())}” · 找到 <strong>${visible}</strong> / ${chapters.length} 个专题`;
      else if (mapModule !== "all") countEl.innerHTML = `当前小径 · <strong>${visible}</strong> 个专题`;
      else countEl.innerHTML = `全部专题 · <strong>${chapters.length}</strong> 个`;
    }
    const emptyText = document.getElementById("mapEmptyText");
    if (emptyText) {
      emptyText.textContent = mapQuery.trim() ? `没有找到“${mapQuery.trim()}”。换一个更短的关键词，或点“全部”试试。` : "换一个小径，或者回到全部专题看看。";
    }
    const clear = document.querySelector('[data-action="clear-map-search"]');
    if (clear) clear.hidden = !mapQuery;
    document.querySelectorAll('[data-action="map-module"]').forEach((btn) => {
      const active = btn.dataset.module === mapModule;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
  }

  /* ---------------------------------------------------------------------
     Chapter detail
     --------------------------------------------------------------------- */
  function renderPoint(p, index) {
    const state = appState.points[p.id] || "";
    return `
      <article class="point-card" id="${escapeHTML(p.id)}" data-point="${escapeHTML(p.id)}" data-point-state="${escapeHTML(state)}">
        <header class="point-card__head">
          <span class="point-card__no" aria-hidden="true">${String(index + 1).padStart(2, "0")}</span>
          <div class="point-card__titlewrap">
            <div class="point-tags">
              <span class="level-tag" data-level="${escapeHTML(p.level)}">${escapeHTML(p.level)}</span>
              <span class="point-source">课件 ${escapeHTML(p.source)}</span>
            </div>
            <h3>${escapeHTML(p.title)}</h3>
          </div>
          <span class="known-stamp" aria-hidden="true">✓ 已拿下</span>
        </header>
        <div class="point-card__body">
          ${p.body}
          ${p.formula ? `<div class="formula-strip"><span class="formula-strip__label">要会写的式子</span><div class="formula-strip__expr">${p.formula}</div>${p.formulaNote ? `<p class="formula-strip__note">${p.formulaNote}</p>` : ""}</div>` : ""}
        </div>
        <div class="point-notes">
          <div class="point-note"><span>看到题怎么认</span><p>${p.cue}</p></div>
          <div class="point-note point-note--warn"><span>这里容易丢分</span><p>${p.pitfall}</p></div>
        </div>
        <footer class="point-card__foot">
          <span class="point-ref">来源：原课件 ${escapeHTML(p.source)} · ${escapeHTML(p.level)}层级</span>
          <div class="point-mark" role="group" aria-label="标记「${escapeHTML(p.title)}」的掌握程度">
            <button type="button" class="mark-btn" data-action="set-point" data-point="${escapeHTML(p.id)}" data-state="shaky" aria-pressed="${state === "shaky"}">还模糊</button>
            <button type="button" class="mark-btn" data-action="set-point" data-point="${escapeHTML(p.id)}" data-state="known" aria-pressed="${state === "known"}">拿下了</button>
          </div>
        </footer>
      </article>`;
  }

  function renderExample(ex, index) {
    return `
      <details class="example-card">
        <summary>
          <span class="example-num">例 ${String(index + 1).padStart(2, "0")}</span>
          <span class="example-question">${ex.q}</span>
          <span class="example-open" aria-hidden="true">想好了再看解析</span>
        </summary>
        <div class="example-answer">
          <span class="example-answer-label">解题思路 · 来自课件</span>
          ${ex.a}
          <span class="example-source">对应原课件 ${escapeHTML(ex.source)}</span>
        </div>
      </details>`;
  }

  function renderChapter(ch) {
    const mod = moduleOfChapter(ch);
    const known = knownCountForChapter(ch);
    const pct = ch.points.length ? Math.round((known / ch.points.length) * 100) : 0;
    if (appState.lastChapter !== ch.id) {
      appState.lastChapter = ch.id;
      saveState();
    }
    const idx = chapters.findIndex((c) => c.id === ch.id);
    const nextCh = idx >= 0 && idx < chapters.length - 1 ? chapters[idx + 1] : null;
    const quizN = quizCountForChapter(ch.id);
    const quizHref = quizN > 0 ? `#/quiz/${ch.id}` : `#/quiz/${mod.id}`;
    const quizLabel = quizN > 0 ? `做本章自测 · ${quizN} 题` : "去小径自测里练这一块";
    const pointsHtml = ch.points.map(renderPoint).join("");
    const examplesHtml = (ch.examples || []).map(renderExample).join("");
    const tocHtml = ch.points.map((p, i) => `<button type="button" data-action="jump-point" data-target="${escapeHTML(p.id)}"><span>${String(i + 1).padStart(2, "0")}</span>${escapeHTML(p.title)}</button>`).join("");
    return `
      <nav class="breadcrumb" aria-label="面包屑">
        <a href="#/map">知识地图</a><span aria-hidden="true">/</span>
        <button type="button" class="filter-chip" data-action="map-module" data-module="${escapeHTML(mod.id)}" style="min-height:0;padding:2px 9px;font-size:11.5px">${escapeHTML(mod.title)}</button><span aria-hidden="true">/</span>
        <span>专题 ${escapeHTML(ch.number)}</span>
      </nav>
      <header class="chapter-head" data-module="${escapeHTML(mod.id)}">
        <span class="chapter-head__ghost" aria-hidden="true">${escapeHTML(ch.number)}</span>
        <div class="chapter-head__body">
          <div class="chapter-head__meta">
            <span class="module-badge">${iconFor(mod.id)} ${escapeHTML(mod.title)}</span>
            <span class="chapter-head__file">原稿：${escapeHTML(ch.courseFile)} · ${Number(ch.pdfPages) || "—"} 页</span>
          </div>
          <span class="eyebrow">TOPIC ${escapeHTML(ch.number)} · ${escapeHTML(mod.no)} / 05</span>
          <h1>${escapeHTML(ch.title)}</h1>
          <p class="chapter-head__sub">${escapeHTML(ch.subtitle)}</p>
          <div class="req-box"><strong>课件里的教学要求</strong><ul>${(ch.requirements || []).map((r) => `<li>${escapeHTML(r)}</li>`).join("")}</ul></div>
          <div class="chapter-progress-row" aria-label="本章已掌握进度">
            <div class="chapter-progress-row__bar"><i data-chapter-fill style="width:${pct}%"></i></div>
            <span>已拿下 <b data-chapter-mastered>${known}</b> / ${ch.points.length}</span>
          </div>
        </div>
      </header>

      <section class="big-idea" aria-label="本章一句话">
        <span class="big-idea__label">先记这一句</span>
        <p>${escapeHTML(ch.bigIdea)}</p>
      </section>
      <nav class="point-toc" aria-label="本章考点速览">${tocHtml}</nav>

      <section class="points-section" aria-labelledby="pointsTitle">
        <div class="section-heading section-heading--compact">
          <div><span class="eyebrow">WHAT TO KNOW</span><h2 id="pointsTitle">重点卡 · 一条一条慢慢看</h2></div>
          <div class="section-heading__aside"><span class="page-subnote">看完一点，就给它做个记号</span></div>
        </div>
        ${pointsHtml}
      </section>

      <section class="chapter-examples" aria-labelledby="examplesTitle">
        <div class="section-heading section-heading--compact">
          <div><span class="eyebrow">EXAMPLES FROM YOUR SLIDES</span><h2 id="examplesTitle">课件里的例题，先盖住解析</h2></div>
          <div class="section-heading__aside"><span class="page-subnote">点开才看见答案</span></div>
        </div>
        ${examplesHtml || "<p class=\"page-subnote\">这一章的课件没有单独列例题，直接做下面的原创题也是一样的。</p>"}
      </section>

      <nav class="chapter-footer-nav" aria-label="本章后续">
        <div class="chapter-footer-nav__quiz">
          <a class="button button--primary" href="${quizHref}">${escapeHTML(quizLabel)} <span class="arrow">→</span></a>
          <a class="button button--ghost button--small" href="#/formulas">去公式口袋</a>
        </div>
        ${nextCh ? `<div class="chapter-next"><small>顺着地图，下一站</small><a href="#/chapter/${escapeHTML(nextCh.id)}">${escapeHTML(nextCh.number)} · ${escapeHTML(nextCh.title)} →</a></div>` : `<div class="chapter-next"><small>14 个专题走到这里了</small><a href="#/map">收好这一页，回地图看看 →</a></div>`}
      </nav>`;
  }

  function setPointState(pointId, newState) {
    const entry = pointIndex.get(pointId);
    if (!entry) return;
    const oldState = appState.points[pointId] || "";
    const nextState = oldState === newState ? "" : newState;
    if (nextState) appState.points[pointId] = nextState;
    else delete appState.points[pointId];
    saveState();
    const card = document.querySelector(`.point-card[data-point="${CSS.escape(pointId)}"]`);
    if (card) {
      card.dataset.pointState = nextState;
      card.querySelectorAll('[data-action="set-point"]').forEach((btn) => {
        btn.setAttribute("aria-pressed", String(btn.dataset.state === nextState));
      });
      const ch = entry.chapter;
      const known = knownCountForChapter(ch);
      const pct = ch.points.length ? Math.round((known / ch.points.length) * 100) : 0;
      document.querySelectorAll("[data-chapter-mastered]").forEach((el) => { el.textContent = String(known); });
      document.querySelectorAll("[data-chapter-fill]").forEach((el) => { el.style.width = `${pct}%`; });
    }
    updateTopProgress();
    let line;
    if (nextState === "known") {
      const ch = entry.chapter;
      const chDone = ch.points.every((p) => appState.points[p.id] === "known");
      if (overallKnown() === TOTAL_POINTS) line = "整张地图，被你一点一点点亮了。你不是突然变厉害，是一直在往前走。";
      else if (chDone) line = "这一章全部拿下了！小海豹把整片水花都拍起来了。";
      else line = chooseFresh(PET_PRAISE);
    } else if (nextState === "shaky") {
      line = "好，我给它留个记号。会回头再看一眼的人，才是真的在学。";
    } else {
      line = "把记号拿掉了也没关系。空着的时候，它只是还没被你收进口袋。";
    }
    sayPet(line, true);
  }

  /* ---------------------------------------------------------------------
     Formula pocket
     --------------------------------------------------------------------- */
  function formulaSearchText(f) {
    const ch = chapterById.get(f.chapterId);
    return searchable([f.title, stripHTML(f.formula), f.when, f.caution, f.source, ch ? `${ch.number} ${ch.title} ${ch.subtitle}` : ""].join(" "));
  }

  function renderFormulasPage() {
    const chips = [
      `<button type="button" class="filter-chip ${formulaModule === "all" ? "is-active" : ""}" data-action="formula-module" data-module="all" aria-pressed="${formulaModule === "all"}">全部 · ${formulas.length}</button>`,
      ...modules.map((m) => {
        const count = formulas.filter((f) => chapterById.get(f.chapterId) && chapterById.get(f.chapterId).module === m.id).length;
        return `<button type="button" class="filter-chip ${formulaModule === m.id ? "is-active" : ""}" data-action="formula-module" data-module="${escapeHTML(m.id)}" aria-pressed="${formulaModule === m.id}">${escapeHTML(m.title)} · ${count}</button>`;
      })
    ].join("");
    const cards = formulas.map((f, i) => {
      const ch = chapterById.get(f.chapterId);
      return `
        <article class="formula-card" data-formula="${escapeHTML(f.id)}" data-module="${escapeHTML(ch ? ch.module : "all")}" data-search="${escapeHTML(formulaSearchText(f))}">
          <div class="formula-card__top">
            <a class="formula-card__chapter" href="#/chapter/${escapeHTML(f.chapterId)}">${ch ? `${escapeHTML(ch.number)} · ${escapeHTML(ch.title)}` : "化学专题"} ↗</a>
            <span class="formula-card__number" aria-hidden="true">${String(i + 1).padStart(2, "0")}</span>
          </div>
          <h2>${escapeHTML(f.title)}</h2>
          <div class="formula-card__expr ${i % 3 === 1 ? "eq-coral" : ""}">${f.formula}</div>
          <p class="formula-card__when"><strong>什么时候用</strong>${f.when}</p>
          <p class="formula-card__caution"><strong>先看条件</strong>${f.caution}</p>
          <div class="formula-card__foot">原课件 ${escapeHTML(f.source)} · <a href="#/chapter/${escapeHTML(f.chapterId)}">回这一章看上下文</a></div>
        </article>`;
    }).join("");
    return `
      <header class="page-head">
        <div class="page-head__copy">
          <span class="eyebrow">FORMULA POCKET · ${formulas.length} ENTRIES</span>
          <h1>公式别散着记，<br><em>按“出场时机”排一排。</em></h1>
          <p class="page-lead">每条都带着：写什么、什么时候用、先检查哪个条件。考前翻一翻，比从头再读一遍更省力。要查出处，点卡片底部的章节链接就能回去。</p>
        </div>
        <div class="page-head__stamp" aria-hidden="true"><span><b>∑</b>FORMULAE<br>CONDITIONS</span></div>
      </header>
      <section class="formula-tools" aria-label="搜索和筛选公式">
        <div class="map-search">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="10.6" cy="10.6" r="6.4"/><path d="m15.5 15.5 5 5"/></svg>
          <input id="formulaSearch" type="search" placeholder="搜公式名、符号或使用条件，例如：能斯特、速率、单位…" aria-label="搜索公式或条件" autocomplete="off" value="${escapeHTML(formulaQuery)}">
          <button class="map-search__clear" type="button" data-action="clear-formula-search" aria-label="清空公式搜索" ${formulaQuery ? "" : "hidden"}>×</button>
        </div>
        <div class="filter-row" role="group" aria-label="按复习小径筛选公式">${chips}</div>
        <div class="formula-intro"><span id="formulaCount" aria-live="polite"></span><strong>提醒：</strong><span>公式里的符号含义、单位、适用条件，比字母本身更容易丢分。</span></div>
      </section>
      <div class="formula-grid" id="formulaList">${cards}</div>
      <div class="formula-empty" id="formulaEmpty" hidden>没有匹配的公式。试试只看一个关键词，或回到「全部」。</div>`;
  }

  function applyFormulaFilter() {
    const list = document.getElementById("formulaList");
    if (!list) return;
    const tokens = normalizeQuery(formulaQuery);
    let visible = 0;
    list.querySelectorAll(".formula-card").forEach((card) => {
      const okModule = formulaModule === "all" || card.dataset.module === formulaModule;
      const okQuery = !tokens.length || tokensMatch(card.dataset.search || "", tokens);
      const show = okModule && okQuery;
      card.hidden = !show;
      if (show) visible += 1;
    });
    list.hidden = visible === 0;
    const empty = document.getElementById("formulaEmpty");
    if (empty) empty.hidden = visible !== 0;
    const count = document.getElementById("formulaCount");
    if (count) count.textContent = tokens.length ? `“${formulaQuery.trim()}” · 找到 ${visible} / ${formulas.length} 条` : `当前显示 ${visible} / ${formulas.length} 条公式`;
    const clear = document.querySelector('[data-action="clear-formula-search"]');
    if (clear) clear.hidden = !formulaQuery;
    document.querySelectorAll('[data-action="formula-module"]').forEach((btn) => {
      const active = btn.dataset.module === formulaModule;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
  }

  /* ---------------------------------------------------------------------
     Quiz
     --------------------------------------------------------------------- */
  function questionsForScope(scope) {
    if (scope === "all") return quizzes.slice();
    if (scope === "wrong") return quizzes.filter((q) => appState.wrong.includes(q.id));
    if (scope.startsWith("module:")) return quizzes.filter((q) => chapterById.get(q.chapterId) && chapterById.get(q.chapterId).module === scope.slice(7));
    if (scope.startsWith("chapter:")) return quizzes.filter((q) => q.chapterId === scope.slice(8));
    return [];
  }

  function scopeLabel(scope) {
    if (scope === "all") return "全部章节";
    if (scope === "wrong") return "错题本";
    if (scope.startsWith("module:")) return moduleById.get(scope.slice(7))?.title || "复习小径";
    if (scope.startsWith("chapter:")) return chapterById.get(scope.slice(8))?.title || "本章";
    return "全部章节";
  }

  function renderQuizStart() {
    const opts = [`<option value="all">全部章节 · ${quizzes.length} 道</option>`];
    const moduleOpts = modules.map((m) => {
      const n = questionsForScope(`module:${m.id}`).length;
      return `<option value="module:${escapeHTML(m.id)}"${quizInitialScope === `module:${m.id}` ? " selected" : ""}>${escapeHTML(m.title)} · ${n} 道</option>`;
    }).join("");
    const chapterOpts = chapters.map((ch) => {
      const n = quizCountForChapter(ch.id);
      return `<option value="chapter:${escapeHTML(ch.id)}"${quizInitialScope === `chapter:${ch.id}` ? " selected" : ""}${n === 0 ? " disabled" : ""}>${escapeHTML(ch.number)} · ${escapeHTML(ch.title)} · ${n} 道</option>`;
    }).join("");
    const wrongCount = appState.wrong.length;
    return `
      <section class="quiz-start" aria-labelledby="quizTitle">
        <div class="quiz-start__art">
          <div class="quiz-start__mini" aria-hidden="true">${sealArt()}</div>
          <div><span class="eyebrow">A LITTLE CHECK-IN · ORIGINAL PRACTICE</span><p class="quiz-start__aside">不排名，不吓人。只是看看哪里已经站稳了。</p></div>
        </div>
        <div class="page-head">
          <div class="page-head__copy">
            <h1 id="quizTitle">先看看哪里站稳了，<br><em>不是先给自己打分。</em></h1>
            <p class="page-lead">这里的题全部是依据课件写的<strong>原创巩固题</strong>，不是历年真题。每轮最多抽 6 道，优先抽你还没练过的；答错自动进错题本，答对就把它捞出去。</p>
          </div>
        </div>
        <div class="quiz-setup">
          <label class="quiz-setup__label" for="quizScope">想从哪儿开始？</label>
          <select class="quiz-select" id="quizScope">
            ${opts}
            <optgroup label="按复习小径">${moduleOpts}</optgroup>
            <optgroup label="按专题">${chapterOpts}</optgroup>
          </select>
          <p class="quiz-setup__count" id="quizScopeCount" aria-live="polite"></p>
          <div class="quiz-setup__actions">
            <button class="button button--primary" type="button" data-action="start-quiz">开始抽一组 <span class="arrow">→</span></button>
            ${wrongCount > 0 ? `<button class="button button--ghost" type="button" data-action="start-wrong">重练错题本 · ${wrongCount} 题</button>` : ""}
          </div>
          <p class="quiz-setup__note">题目、选项和解析都在本页；“先选一个，再点提交”才会显示答案。你的作答和错题只记在当前浏览器。</p>
        </div>
        <div class="quiz-bank-summary" aria-label="自测概况">
          <div class="quiz-bank-stat"><b>${quizzes.length}</b><span>道原创巩固题</span></div>
          <div class="quiz-bank-stat"><b>${appState.stats.answered}</b><span>道已作答</span></div>
          <div class="quiz-bank-stat"><b>${appState.stats.correct}</b><span>道答对</span></div>
          <div class="quiz-bank-stat"><b>${wrongCount}</b><span>道在错题本</span></div>
        </div>
      </section>`;
  }

  function updateQuizScopeCount() {
    const select = document.getElementById("quizScope");
    if (!select) return;
    const n = questionsForScope(select.value).length;
    const count = document.getElementById("quizScopeCount");
    const startBtn = document.querySelector('[data-action="start-quiz"]');
    if (count) count.textContent = n ? `${scopeLabel(select.value)}有 ${n} 道原创巩固题。每轮最多抽 6 道，优先抽你还没练过的。` : "这个范围暂时还没有题目，换一个试试。";
    if (startBtn) startBtn.disabled = n === 0;
    const wrongBtn = document.querySelector('.quiz-setup [data-action="start-wrong"]');
    if (wrongBtn) wrongBtn.disabled = appState.wrong.length === 0;
  }

  function beginQuiz(scope) {
    let pool = questionsForScope(scope);
    if (scope === "wrong" && !pool.length) {
      showToast("错题本现在是空的，去抽一组新题吧。");
      return;
    }
    if (!pool.length) {
      showToast("这个范围暂时没有题目。");
      return;
    }
    const seenCounts = pool.map((q) => appState.practiced[q.id] || 0);
    const minSeen = Math.min(...seenCounts);
    const leastSeen = shuffle(pool.filter((q) => (appState.practiced[q.id] || 0) === minSeen));
    const rest = shuffle(pool.filter((q) => (appState.practiced[q.id] || 0) > minSeen));
    const chosen = leastSeen.concat(rest).slice(0, 6);
    quizSession = {
      ids: chosen.map((q) => q.id),
      index: 0,
      pending: null,
      locked: false,
      answers: {},
      correct: 0,
      scope,
      finished: false
    };
    if (location.hash === "#/quiz/run") {
      renderRoute({ animate: false });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      location.hash = "#/quiz/run";
    }
  }

  function optionClass(index, q, session) {
    if (!session.locked) return `option-btn${session.pending === index ? " is-selected" : ""}`;
    if (index === q.answer) return "option-btn is-correct is-locked";
    if (session.pending === index) return "option-btn is-wrong is-locked";
    return "option-btn is-other is-locked";
  }

  function renderQuizRun() {
    if (!quizSession) return renderQuizStart();
    if (quizSession.finished) return renderQuizResult();
    const session = quizSession;
    const q = quizById.get(session.ids[session.index]);
    if (!q) return renderQuizStart();
    const ch = chapterById.get(q.chapterId);
    const mod = ch ? moduleOfChapter(ch) : null;
    const prog = session.ids.map((_, i) => `<i class="${i === session.index ? "is-current" : i < session.index ? "is-done" : ""}"></i>`).join("");
    const letters = ["A", "B", "C", "D", "E", "F"];
    const options = q.options.map((opt, i) => `
      <button type="button" class="${optionClass(i, q, session)}" data-action="pick-option" data-option="${i}" ${session.locked ? "disabled" : ""} aria-pressed="${session.pending === i}">
        <span class="option-letter" aria-hidden="true">${letters[i]}</span><span>${opt}</span>
      </button>`).join("");
    let feedback = "";
    if (session.locked) {
      const isCorrect = session.pending === q.answer;
      feedback = `
        <div class="quiz-feedback ${isCorrect ? "is-correct" : "is-wrong"}" role="status">
          <p class="quiz-feedback__title"><span class="quiz-feedback__icon" aria-hidden="true">${isCorrect ? "✓" : "×"}</span>${isCorrect ? "答对了，这一小格站稳了。" : "这题先记一下，错因比分数有用。"}</p>
          <p>${q.why}</p>
          <span class="quiz-feedback__source">${escapeHTML(q.source || "根据对应课件编写的原创巩固题，非历年真题。")}</span>
        </div>`;
    }
    return `
      <section class="quiz-run" aria-labelledby="questionTitle">
        <div class="quiz-run__top">
          <a class="quiz-leave" href="#/quiz" data-action="leave-quiz">← 先不做了，回到选题</a>
          <span class="quiz-progress-text">第 ${session.index + 1} / ${session.ids.length} 题 <span>· ${escapeHTML(scopeLabel(session.scope))}</span></span>
        </div>
        <div class="quiz-progress" aria-hidden="true">${prog}</div>
        <article class="question-card">
          <div class="question-card__kicker"><span class="quiz-original-tag">原创巩固题 · 非历年真题</span><span class="question-card__chapter">${ch ? `${escapeHTML(ch.number)} ${escapeHTML(ch.title)}` : ""}${mod ? ` · ${escapeHTML(mod.title)}` : ""}</span></div>
          <h1 id="questionTitle">${q.q}</h1>
          <div class="option-list" role="group" aria-label="选项">${options}</div>
          ${feedback}
          <div class="quiz-actions">
            <span class="quiz-actions__hint">${session.locked ? (session.pending === q.answer ? "很好，带着这个感觉去下一题。" : "把解析读慢一点，就已经值回这一题了。") : "先在脑子里做完，再选最像的那个。"}</span>
            <div class="quiz-actions__buttons">
              ${session.locked ? "" : `<button type="button" class="button button--primary" data-action="submit-answer" ${session.pending === null ? "disabled" : ""}>${session.pending === null ? "先选一个选项" : "提交这一题"} <span class="arrow">→</span></button>`}
              ${session.locked ? `<button type="button" class="button button--primary" data-action="next-question">${session.index + 1 >= session.ids.length ? "看这一组的结果" : "下一题"} <span class="arrow">→</span></button>` : ""}
            </div>
          </div>
        </article>
      </section>`;
  }

  function pickOption(index) {
    const s = quizSession;
    if (!s || s.locked || s.finished) return;
    if (!Number.isInteger(index) || index < 0 || index >= quizById.get(s.ids[s.index]).options.length) return;
    s.pending = index;
    renderRoute({ animate: false });
  }

  function submitAnswer() {
    const s = quizSession;
    if (!s || s.locked || s.finished || s.pending === null) return;
    const q = quizById.get(s.ids[s.index]);
    const isCorrect = s.pending === q.answer;
    s.answers[q.id] = s.pending;
    s.locked = true;
    appState.practiced[q.id] = (appState.practiced[q.id] || 0) + 1;
    appState.stats.answered += 1;
    if (isCorrect) {
      s.correct += 1;
      appState.stats.correct += 1;
      appState.wrong = appState.wrong.filter((id) => id !== q.id);
    } else if (!appState.wrong.includes(q.id)) {
      appState.wrong.push(q.id);
    }
    saveState();
    renderRoute({ animate: false });
    sayPet(isCorrect ? chooseFresh(PET_CORRECT) : chooseFresh(PET_WRONG), true);
  }

  function nextQuestion() {
    const s = quizSession;
    if (!s || !s.locked || s.finished) return;
    if (s.index + 1 >= s.ids.length) {
      s.finished = true;
    } else {
      s.index += 1;
      s.pending = null;
      s.locked = false;
    }
    renderRoute({ animate: false });
    window.scrollTo({ top: 0, behavior: "smooth" });
    if (s.finished) {
      const pct = s.ids.length ? Math.round((s.correct / s.ids.length) * 100) : 0;
      let line;
      if (pct === 100) line = "一整组全对！小海豹已经在岸上给你鼓掌了。";
      else if (pct >= 67) line = "这一组游得很稳，没拿下的那几题正好告诉你下一步看哪儿。";
      else if (pct >= 34) line = "已经会了一部分啦。把错题解析读一遍，下一组再来。";
      else line = "这一组有点费鳍，但它只负责找漏洞，不负责给你打分。先把错题读一遍。";
      sayPet(line, true);
    }
  }

  function renderQuizResult() {
    const s = quizSession;
    const total = s.ids.length;
    const pct = total ? Math.round((s.correct / total) * 100) : 0;
    const wrongHere = s.ids.filter((id) => s.answers[id] !== quizById.get(id).answer);
    const review = s.ids.map((id, i) => {
      const q = quizById.get(id);
      const answer = s.answers[id];
      const ok = answer === q.answer;
      const letters = ["A", "B", "C", "D", "E", "F"];
      return `
        <details class="quiz-review__item">
          <summary><span class="review-mark ${ok ? "ok" : "no"}" aria-hidden="true">${ok ? "✓" : "×"}</span><span>第 ${i + 1} 题 · ${q.q}</span></summary>
          <div class="quiz-review__body">
            <p><strong>正确答案：</strong>${letters[q.answer]}. ${q.options[q.answer]}</p>
            ${ok ? "" : `<p><strong>你选的是：</strong>${letters[answer]}. ${q.options[answer]}</p>`}
            <p><strong>为什么：</strong>${q.why}</p>
          </div>
        </details>`;
    }).join("");
    const allCorrect = s.correct === total;
    return `
      <section class="quiz-result" aria-labelledby="resultTitle">
        <div class="quiz-result__top">
          <div class="result-score" style="--pct:${pct}%" aria-label="正确率 ${pct}%"><div class="result-score__inner"><b>${pct}%</b><span>${s.correct} / ${total} 答对</span></div></div>
          <div class="quiz-result__heading">
            <span class="eyebrow">${allCorrect ? "A VERY STEADY ROUND" : "ONE SMALL CHECK-IN"}</span>
            <h1 id="resultTitle">${allCorrect ? "这一组，全都很稳。" : `这一组，拿下 ${s.correct} / ${total} 题。`}</h1>
            <p>${allCorrect ? "把这份手感保持住，不必再加码。可以换一个范围，或者把刚才的知识点再复述给自己听。" : `错的 ${wrongHere.length} 道已经夹进错题本了。它们只是在提前告诉你：考场上再见时，该先看哪里。`}</p>
          </div>
        </div>
        <p class="quiz-result__seal-line">${allCorrect ? "小海豹说：这一轮，水花很漂亮。你今天已经做得很好。" : "小海豹说：分数只说明这一小组，不说明你。把不会的捞回来，就已经赚了。"}</p>
        <p class="quiz-review-title">点开每一题，对照一下它为什么对</p>
        <div class="quiz-review">${review}</div>
        <div class="quiz-result__actions">
          <button type="button" class="button button--primary" data-action="retry-quiz">再选一组 <span class="arrow">→</span></button>
          ${appState.wrong.length > 0 ? `<button type="button" class="button button--ghost" data-action="start-wrong">重练错题本 · ${appState.wrong.length} 题</button>` : ""}
          <a class="button button--ghost" href="#/map">回地图看看</a>
        </div>
      </section>`;
  }

  function renderNotFound() {
    return `
      <section class="not-found">
        ${sealArt()}
        <span class="eyebrow no-rule">LOST IN THE TIDE</span>
        <h1>这一页被潮水带走了。</h1>
        <p>别担心，你的学习进度还在。回到地图上重新挑一个专题就好。</p>
        <a class="button button--primary" href="#/map">回知识地图 <span class="arrow">→</span></a>
      </section>`;
  }

  /* ---------------------------------------------------------------------
     Events
     --------------------------------------------------------------------- */
  viewRoot.addEventListener("click", (event) => {
    const el = event.target.closest("[data-action]");
    if (!el || !viewRoot.contains(el)) return;
    const action = el.dataset.action;
    if (action === "pet-hero") {
      petMoment(el);
      return;
    }
    if (action === "start-point") {
      if (!el.dataset.chapter) {
        const allEntries = Array.from(pointIndex.values());
        const openEntries = allEntries.filter((entry) => appState.points[entry.point.id] !== "known");
        const pool = openEntries.length ? openEntries : allEntries;
        if (!pool.length) return;
        const pick = pool[Math.floor(Math.random() * pool.length)];
        pendingPointId = pick.point.id;
        location.hash = `#/chapter/${pick.chapter.id}`;
        return;
      }
      const chapter = chapterById.get(el.dataset.chapter);
      if (!chapter) return;
      pendingPointId = el.dataset.point || null;
      if (currentRoute.name === "chapter" && currentRoute.parts[1] === chapter.id) {
        const target = document.getElementById(pendingPointId || "");
        pendingPointId = null;
        if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      } else {
        location.hash = `#/chapter/${chapter.id}`;
      }
      return;
    }
    if (action === "jump-point") {
      const target = document.getElementById(el.dataset.target || "");
      if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    if (action === "map-module") {
      mapModule = el.dataset.module || "all";
      applyMapFilter();
      if (currentRoute.name === "map") {
        const nextHash = mapModule === "all" ? "#/map" : `#/map/${mapModule}`;
        if (location.hash !== nextHash) history.replaceState(null, "", nextHash);
      }
      return;
    }
    if (action === "clear-map-search") {
      mapQuery = "";
      const input = document.getElementById("mapSearch");
      if (input) { input.value = ""; input.focus(); }
      applyMapFilter();
      return;
    }
    if (action === "formula-module") {
      formulaModule = el.dataset.module || "all";
      applyFormulaFilter();
      if (currentRoute.name === "formulas") {
        const nextHash = formulaModule === "all" ? "#/formulas" : `#/formulas/${formulaModule}`;
        if (location.hash !== nextHash) history.replaceState(null, "", nextHash);
      }
      return;
    }
    if (action === "clear-formula-search") {
      formulaQuery = "";
      const input = document.getElementById("formulaSearch");
      if (input) { input.value = ""; input.focus(); }
      applyFormulaFilter();
      return;
    }
    if (action === "set-point") {
      setPointState(el.dataset.point, el.dataset.state);
      return;
    }
    if (action === "start-quiz") {
      const select = document.getElementById("quizScope");
      if (select) beginQuiz(select.value);
      return;
    }
    if (action === "start-wrong") {
      beginQuiz("wrong");
      return;
    }
    if (action === "pick-option") {
      pickOption(Number(el.dataset.option));
      return;
    }
    if (action === "submit-answer") {
      submitAnswer();
      return;
    }
    if (action === "next-question") {
      nextQuestion();
      return;
    }
    if (action === "leave-quiz" || action === "retry-quiz") {
      quizInitialScope = action === "retry-quiz" && quizSession ? quizSession.scope : "all";
      quizSession = null;
      if (location.hash === "#/quiz") renderRoute({ animate: true });
      else location.hash = "#/quiz";
      window.scrollTo(0, 0);
      return;
    }
    if (action === "reset") {
      resetProgress();
    }
  });

  viewRoot.addEventListener("input", (event) => {
    const target = event.target;
    if (target.id === "mapSearch") {
      mapQuery = target.value;
      applyMapFilter();
    } else if (target.id === "formulaSearch") {
      formulaQuery = target.value;
      applyFormulaFilter();
    }
  });

  viewRoot.addEventListener("change", (event) => {
    if (event.target && event.target.id === "quizScope") updateQuizScopeCount();
  });

  window.addEventListener("hashchange", handleRoute);
  window.addEventListener("scroll", () => {
    if (scrollRaf) return;
    scrollRaf = requestAnimationFrame(() => {
      scrollRaf = 0;
      updateDockVisibility();
    });
  }, { passive: true });

  document.addEventListener("pointerdown", () => { lastInteraction = Date.now(); }, true);
  document.addEventListener("keydown", () => { lastInteraction = Date.now(); }, true);

  if (petDockButton) {
    petDockButton.addEventListener("click", () => petMoment(petDockButton));
  }
  const petQuietBtn = document.getElementById("petQuietBtn");
  if (petQuietBtn) petQuietBtn.addEventListener("click", beginQuiet);

  function resetProgress() {
    const ok = window.confirm("要清空这台设备上的考点标记、错题和自测记录吗？这一步不能撤销。");
    if (!ok) return;
    appState = freshState();
    quizSession = null;
    saveState();
    if (currentRoute.name === "quiz") {
      quizInitialScope = "all";
      if (location.hash === "#/quiz") {
        renderRoute({ animate: true });
        window.scrollTo(0, 0);
      } else {
        location.hash = "#/quiz";
      }
    } else {
      renderRoute({ animate: false });
    }
    updateTopProgress();
    updateDockVisibility();
    sayPet("记录清空了，没关系。想从哪里重新开始，都可以。", false);
    showToast("这台设备上的学习记录已清空。");
  }

  function boot() {
    document.getElementById("brandMark").innerHTML = brandMark();
    const dockArt = document.getElementById("petDockArt");
    if (dockArt) dockArt.innerHTML = sealArt("seal-art--dock");
    currentPetLine = defaultPetLine();
    updateTopProgress();
    handleRoute();
    document.getElementById("resetProgress")?.addEventListener("click", resetProgress);
    window.setInterval(() => {
      if (document.visibilityState !== "visible") return;
      if (Date.now() < appState.quietUntil) return;
      if (Date.now() - lastInteraction < 6000) return;
      if (currentRoute.name === "quiz" && quizSession && !quizSession.locked) return;
      sayPet(timedPetLine(), true);
    }, 42000);
  }

  boot();
})();
