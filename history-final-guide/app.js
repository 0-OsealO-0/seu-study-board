/* ============================================================
   小海豹历史书桌 — 近代史纲要题库陪读
   Pure vanilla JS, no dependencies. All progress stays in localStorage.
   ============================================================ */
(function () {
  'use strict';

  var DATA = window.HISTORY_DATA || null;
  var STORAGE_KEY = 'seal-history-book-v1';
  var PAGE_SIZE = 12;
  var TYPE_LABEL = { single: '单选', multi: '多选', judge: '判断', short: '简答' };
  var TYPE_ORDER = ['single', 'multi', 'judge', 'short'];
  var TONE = { gangyao: 'clay', damnshi: 'cinnabar', dangshi: 'cinnabar', xzg: 'ochre', gaige: 'pine', shehui: 'plum', duoxuan1: 'teal', duoxuan2: 'olive' };
  var NUMERALS = ['壹', '贰', '叁', '肆', '伍', '陆', '柒'];
  var PET_LINES = [
    '错题不是笨，只是还没熟。再见面一次，就多熟一点。',
    '今天只做五道也算数，真的。',
    '先想，再看答案。想错了也没关系，那个“咦”就是记住的开始。',
    '背会议和时间容易混，可以串成一条时间线再回来看。',
    '学一会儿就歇一会儿，小海豹也不会一直游泳。',
    '这一组做完就夸夸自己，我替你记着。',
    '多选要全选对才算对，拿不准就先看看解析，不丢人。',
    '你慢慢翻，我不催。',
    '复习嘛，忘了再捡起来就好了。',
    '累了就把书桌合上，明天它还在这儿。',
    '错题本越翻越薄，才是它该有的样子。',
    '先把会的拿下，心里就稳了一半。'
  ];
  var WELCOME_LINES = [
    '来啦？七本题库都摊开了，想先翻哪本？',
    '今天也慢慢来，我陪你翻。',
    '要不要先来十道热身？错了算我的，记着就好。'
  ];

  /* ---------------------------------------------------------------------
     Seal artwork — reused from chemistry desk so both rooms share a mascot.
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
      <circle cx="127" cy="141" r="2.2" fill="#fff" opacity=".6"/>
    </g>
    <g class="seal-eye">
      <ellipse cx="229" cy="136" rx="10" ry="14" fill="#173f44"/>
      <circle cx="233" cy="131" r="3.8" fill="#fff"/>
      <circle cx="225" cy="141" r="2.2" fill="#fff" opacity=".6"/>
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
    return `<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false"><circle cx="24" cy="24" r="23" fill="#3a2519"/><circle cx="24" cy="24" r="21" fill="none" stroke="#e9b95c" stroke-width="1" stroke-dasharray="2.5 4"/><path d="M10 27 C10 18 15 12 24 12 C33 12 38 18 38 27 C38 34 32 38 24 38 C16 38 10 34 10 27Z" fill="#fbf3e2"/><ellipse cx="18.5" cy="24.5" rx="1.8" ry="2.4" fill="#3a2519"/><ellipse cx="29.5" cy="24.5" rx="1.8" ry="2.4" fill="#3a2519"/><path d="M21.4 28.4 Q24 26.8 26.6 28.4 Q24 30.8 21.4 28.4Z" fill="#b9552f"/><path d="M24 30.4 v1.8 M24 32.2 q-2.2 1.7 -4 .4 M24 32.2 q2.2 1.7 4 .4" stroke="#3a2519" stroke-width="1.1" fill="none" stroke-linecap="round"/></svg>`;
  }

  /* ---------------------------------------------------------------------
     Small helpers
     --------------------------------------------------------------------- */
  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function pickFrom(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function shuffle(arr) {
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  }

  if (!DATA || !Array.isArray(DATA.questions) || !Array.isArray(DATA.banks)) {
    document.addEventListener('DOMContentLoaded', function () {
      var root = document.getElementById('viewRoot');
      if (root) root.innerHTML = '<section class="page-head"><div class="page-head__copy"><span class="eyebrow">题库没有加载出来</span><h1>书桌的<em>抽屉卡住了</em></h1><p class="page-lead">没有读到 data.js。请确认它和 index.html 在同一个文件夹里，然后刷新一下。</p></div></section>';
    });
    return;
  }

  var BANK_BY_ID = {};
  DATA.banks.forEach(function (b) { BANK_BY_ID[b.id] = b; });
  var Q_BY_ID = {};
  DATA.questions.forEach(function (q) { Q_BY_ID[q.id] = q; });
  var TOTAL = DATA.questions.length;
  var RING_C = 2 * Math.PI * 9;

  function searchText(q) {
    var parts = [q.s];
    q.o.forEach(function (o) { parts.push(o[0], o[1]); });
    if (q.e) parts.push(q.e);
    if (q.t === 'short' && q.a.length) parts.push(q.a.join(' '));
    return parts.join(' ').toLowerCase();
  }
  var HAYSTACKS = {};
  DATA.questions.forEach(function (q) { HAYSTACKS[q.id] = searchText(q); });

  /* ---------------------------------------------------------------------
     Progress state (local only)
     --------------------------------------------------------------------- */
  function defaultState() {
    return { mastered: {}, wrong: [], stats: { answered: 0, correct: 0 }, quietUntil: 0 };
  }
  function loadState() {
    var out = defaultState();
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      var s = raw ? JSON.parse(raw) : null;
      if (!s || typeof s !== 'object') return out;
      Object.keys(s.mastered || {}).forEach(function (id) {
        if (Q_BY_ID[id] && s.mastered[id]) out.mastered[id] = true;
      });
      if (Array.isArray(s.wrong)) {
        s.wrong.forEach(function (id) {
          if (Q_BY_ID[id] && !out.mastered[id] && out.wrong.indexOf(id) === -1) out.wrong.push(id);
        });
      }
      if (s.stats && typeof s.stats === 'object') {
        out.stats.answered = Math.max(0, Number(s.stats.answered) || 0);
        out.stats.correct = Math.max(0, Number(s.stats.correct) || 0);
      }
      out.quietUntil = Number(s.quietUntil) || 0;
    } catch (e) { /* private mode / bad json: start clean */ }
    return out;
  }
  function saveState() {
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { /* ignore quota / disabled */ }
  }
  var state = defaultState();

  function masteredIds() { return Object.keys(state.mastered).filter(function (id) { return Q_BY_ID[id]; }); }
  function masteredCount() { return masteredIds().length; }
  function isWrong(id) { return state.wrong.indexOf(id) !== -1; }

  function setWrong(id, on) {
    if (on) {
      if (!isWrong(id)) state.wrong.unshift(id);
      delete state.mastered[id];
    } else {
      state.wrong = state.wrong.filter(function (x) { return x !== id; });
    }
  }
  function setMastered(id, on) {
    if (on) {
      state.mastered[id] = true;
      state.wrong = state.wrong.filter(function (x) { return x !== id; });
    } else {
      delete state.mastered[id];
    }
  }
  function recordResult(q, correct) {
    state.stats.answered += 1;
    if (correct) {
      state.stats.correct += 1;
      setMastered(q.id, true);
    } else {
      setWrong(q.id, true);
    }
    saveState();
  }

  /* ---------------------------------------------------------------------
     Routing + view state
     --------------------------------------------------------------------- */
  var root = document.getElementById('viewRoot');
  var route = { name: 'home', arg: '' };
  var ui = { query: '', type: 'all', highOnly: false, page: 1, quizCfg: { scope: 'all', type: 'all', count: 10 } };
  var quiz = null;
  // 题库里的作答只留在本次页面会话里；「已拿下 / 错题本 / 统计」才写入 localStorage。
  var bankAttempts = {};
  var bankOpen = {};
  var toastTimer = null, bubbleTimer = null, greetTimer = null, lastPetLine = '';

  function readRoute() {
    var h = location.hash || '#/home';
    h = h.replace(/^#\/?/, '');
    var parts = h.split('/').filter(Boolean);
    var name = parts[0] || 'home';
    var arg = '';
    if (parts[1]) { try { arg = decodeURIComponent(parts[1]); } catch (e) { arg = parts[1]; } }
    if (['home', 'banks', 'quiz', 'wrong', 'notes'].indexOf(name) === -1) return { name: 'home', arg: '' };
    return { name: name, arg: arg };
  }

  function scrollTop() {
    // 基础样式里 html 开了 scroll-behavior:smooth，换页时想要瞬间回到顶部。
    try { window.scrollTo({ top: 0, left: 0, behavior: 'instant' }); }
    catch (e) { window.scrollTo(0, 0); }
  }

  function onRoute() {
    route = readRoute();
    ui.page = 1;
    ui.query = '';
    ui.type = 'all';
    ui.highOnly = false;
    hidePetBubble();
    render();
    scrollTop();
  }

  function setActiveNav() {
    var key = route.name;
    var links = document.querySelectorAll('.main-nav a');
    for (var i = 0; i < links.length; i++) {
      var a = links[i];
      var on = a.getAttribute('data-nav') === key;
      a.classList.toggle('active', on);
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    }
  }

  function updateTop() {
    var m = masteredCount();
    var el = document.getElementById('topMastered');
    var totalEl = document.getElementById('topTotal');
    var ring = document.getElementById('topRing');
    if (el) el.textContent = String(m);
    if (totalEl) totalEl.textContent = '/ ' + TOTAL;
    if (ring) {
      ring.style.strokeDasharray = RING_C.toFixed(2);
      ring.style.strokeDashoffset = (RING_C * (1 - (TOTAL ? m / TOTAL : 0))).toFixed(2);
    }
  }

  function setTitle() {
    var names = { home: '今日', banks: '题库', quiz: '自测', wrong: '错题本', notes: '说明' };
    var base = '小海豹历史书桌 · 近代史纲要题库陪读';
    if (route.name === 'home') { document.title = base; return; }
    var bank = route.arg ? BANK_BY_ID[route.arg] : null;
    document.title = (bank ? bank.name + ' · ' : '') + (names[route.name] || '') + ' · 小海豹历史书桌';
  }

  /* ---------------------------------------------------------------------
     Pet / toast
     --------------------------------------------------------------------- */
  function toast(msg) {
    var el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('is-visible'); }, 2600);
  }
  function pickPetLine() {
    var line = pickFrom(PET_LINES);
    for (var i = 0; i < 4 && line === lastPetLine; i++) line = pickFrom(PET_LINES);
    lastPetLine = line;
    return line;
  }
  function showPet(text, duration) {
    var bubble = document.getElementById('petBubble');
    var txt = document.getElementById('petBubbleText');
    if (!bubble || !txt) return;
    txt.textContent = text || pickPetLine();
    bubble.hidden = false;
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(hidePetBubble, duration || 7000);
  }
  function hidePetBubble() {
    var bubble = document.getElementById('petBubble');
    if (bubble) bubble.hidden = true;
    clearTimeout(bubbleTimer);
  }
  function petted(btn) {
    if (btn) {
      btn.classList.remove('is-petted');
      void btn.offsetWidth;
      btn.classList.add('is-petted');
      setTimeout(function () { btn.classList.remove('is-petted'); }, 650);
    }
    showPet(pickPetLine());
  }

  /* ---------------------------------------------------------------------
     Answer rendering (shared by library cards and quiz feedback)
     --------------------------------------------------------------------- */
  function primaryOrigin(q) {
    var b = BANK_BY_ID[q.b];
    if (!b) return '';
    return b.numbered ? b.short + ' 第 ' + q.n + ' 题' : b.short + ' 第 ' + q.local + ' 题';
  }
  function originItem(o) {
    var b = BANK_BY_ID[o.bank];
    if (!b) return '';
    return o.numbered ? b.short + ' 第 ' + o.num + ' 题' : b.short + ' 第 ' + o.local + ' 题（原卷未编号）';
  }
  function originsLine(q) {
    var seen = {};
    return q.also.map(function (o) {
      var t = originItem(o);
      if (seen[t]) return '';
      seen[t] = true;
      return t;
    }).filter(Boolean).join('；');
  }
  function optionsFor(q) {
    if (q.t === 'judge') return [['正确', '正确'], ['错误', '错误']];
    return q.o || [];
  }
  // q.also 保留原始出处；同一题库内重复收录的同一题只算一个题库。
  function distinctBankCount(q) {
    var seen = {};
    var n = 0;
    (q.also || []).forEach(function (o) {
      var k = o && o.bank;
      if (k && !seen[k]) { seen[k] = true; n += 1; }
    });
    return n;
  }
  function answerBodyHtml(q) {
    if (q.t === 'short') return '<p class="short-answer">' + esc(q.a[0]) + '</p>';
    if (q.t === 'judge') return '<p class="q-answer__line"><span class="ans-text">' + esc(q.a[0]) + '</span></p>';
    var opts = q.o.filter(function (o) { return q.a.indexOf(o[0]) !== -1; });
    if (!opts.length) return '<p class="q-answer__line"><span class="ans-text">' + esc(q.a.join('、')) + '</span></p>';
    return opts.map(function (o) {
      return '<div class="ans-opt"><span class="ans-letter">' + esc(o[0]) + '</span><span class="ans-opt__text">' + esc(o[1]) + '</span></div>';
    }).join('');
  }
  function explainHtml(q) {
    if (!q.e) return '';
    return '<div class="q-answer__explain"><span class="q-answer__label">解析</span>' + esc(q.e) + '</div>';
  }
  function originNoteHtml(q) {
    return '<p class="q-answer__origin">出处：' + esc(originsLine(q)) + '</p>';
  }

  function picksAreRight(q, picks) {
    if (!picks || !picks.length) return false;
    if (q.t === 'multi') {
      if (picks.length !== q.a.length) return false;
      for (var i = 0; i < q.a.length; i++) if (picks.indexOf(q.a[i]) === -1) return false;
      return true;
    }
    return q.a.length === 1 && picks.length === 1 && picks[0] === q.a[0];
  }

  function bankFeedbackHtml(q, correct) {
    var icon = correct ? '✓' : '×';
    var title;
    if (correct) title = '答对了，这题拿下了。';
    else if (q.t === 'multi') title = '差一点。多选题要全选对才算对，这题已收进错题本。';
    else if (q.t === 'short') title = '没关系，这题已收进错题本，过一会儿再来翻翻。';
    else title = '答错了，这题已收进错题本。';
    return '<div class="quiz-feedback bank-feedback ' + (correct ? 'is-correct' : 'is-wrong') + '" role="status" aria-live="polite">' +
      '<div class="quiz-feedback__title"><span class="quiz-feedback__icon" aria-hidden="true">' + icon + '</span><span>' + title + '</span></div>' +
      '<button type="button" class="mini-btn bank-feedback__retry" data-action="bank-retry" data-qid="' + esc(q.id) + '">再做一次</button>' +
      '</div>';
  }

  function qCardHtml(q) {
    var wrong = isWrong(q.id);
    var mastered = !!state.mastered[q.id];
    var repro = distinctBankCount(q) > 1 ? '<span class="q-repro">' + distinctBankCount(q) + ' 个题库收录</span>' : '';
    var attempt = bankAttempts[q.id] || null;
    var submitted = !!(attempt && attempt.submitted);
    var picked = attempt ? attempt.picks : [];
    var detailsOpen = !!bankOpen[q.id];
    var opts = '';
    if (q.t !== 'short') {
      opts = '<div class="option-list q-card__options" role="group" aria-label="选项">' + optionsFor(q).map(function (o) {
        var key = o[0];
        var isPicked = picked.indexOf(key) !== -1;
        var cls = 'option-btn';
        var letter = key;
        if (q.t === 'judge') letter = key === '正确' ? '对' : '错';
        if (!submitted) {
          if (isPicked) cls += ' is-selected';
        } else {
          var keyRight = q.a.indexOf(key) !== -1;
          if (keyRight) cls += ' is-correct';
          else if (isPicked) cls += ' is-wrong';
          else cls += ' is-other';
          if (q.t === 'multi' && isPicked) cls += ' is-selected';
        }
        return '<button type="button" class="' + cls + '" data-action="bank-pick" data-qid="' + esc(q.id) + '" data-key="' + esc(key) + '" aria-pressed="' + (isPicked ? 'true' : 'false') + '"' + (submitted ? ' disabled' : '') + '><span class="option-letter">' + esc(letter) + '</span><span class="option-text">' + esc(o[1]) + '</span></button>';
      }).join('') + '</div>';
    }
    var attemptHtml = '';
    if (q.t === 'multi') {
      if (submitted) attemptHtml = bankFeedbackHtml(q, !!attempt.correct);
      else attemptHtml = '<div class="q-attempt-bar"><span class="q-attempt-bar__hint">多选题：选出所有正确选项后提交，全对才算对</span><div class="q-attempt-bar__buttons"><button type="button" class="mini-btn mini-btn--primary" data-action="bank-submit-multi" data-qid="' + esc(q.id) + '"' + (picked.length ? '' : ' disabled') + '>提交答案</button></div></div>';
    } else if (q.t === 'single' || q.t === 'judge') {
      if (submitted) attemptHtml = bankFeedbackHtml(q, !!attempt.correct);
      else attemptHtml = '<div class="q-attempt-bar"><span class="q-attempt-bar__hint">' + (q.t === 'judge' ? '判断题：点一下你的选择就会判分' : '单选题：点一下你的选择就会判分') + '</span></div>';
    }
    var shortPrompt = q.t === 'short' && !submitted ? '<p class="bank-short-prompt">简答题：先自己在纸上写下关键词，再点开下面“看答案' + (q.e ? '与解析' : '') + '”，对照参考答案给自己评一评。</p>' : '';
    var shortAssess = '';
    if (q.t === 'short') {
      if (submitted) shortAssess = bankFeedbackHtml(q, !!attempt.correct);
      else shortAssess = '<div class="q-attempt-self"><span>和参考答案对一下：</span><button type="button" class="self-btn self-btn--right" data-action="bank-short-self" data-self="right" data-qid="' + esc(q.id) + '">我答对了</button><button type="button" class="self-btn self-btn--wrong" data-action="bank-short-self" data-self="wrong" data-qid="' + esc(q.id) + '">没答全 / 答错了</button></div>';
    }
    return `
<article class="q-card" data-qid="${esc(q.id)}">
  <div class="q-card__top">
    <span class="type-badge type-${esc(q.t)}">${TYPE_LABEL[q.t] || esc(q.t)}</span>
    <span class="q-origin">${esc(primaryOrigin(q))}</span>
    ${repro}
  </div>
  <h3 class="q-stem">${esc(q.s)}</h3>
  ${opts}
  ${q.t === 'short' ? shortPrompt : attemptHtml}
  <details class="q-answer" data-qid="${esc(q.id)}"${detailsOpen ? ' open' : ''}>
    <summary>看答案${q.e ? '与解析' : ''}</summary>
    <div class="q-answer__body">
      ${answerBodyHtml(q)}
      ${explainHtml(q)}
      ${originNoteHtml(q)}
    </div>
  </details>
  ${q.t === 'short' ? shortAssess : ''}
  <div class="q-card__foot">
    <button type="button" class="mini-btn mini-btn--wrong ${wrong ? 'is-on' : ''}" data-action="toggle-wrong" data-qid="${esc(q.id)}" aria-pressed="${wrong}">${wrong ? '已在错题本 · 点击移出' : '收进错题本'}</button>
    <button type="button" class="mini-btn ${mastered ? 'is-on' : ''}" data-action="toggle-mastered" data-qid="${esc(q.id)}" aria-pressed="${mastered}">${mastered ? '已拿下 ✓' : '标记已拿下'}</button>
  </div>
</article>`;
  }

  /* ---------------------------------------------------------------------
     Home
     --------------------------------------------------------------------- */
  function renderHome() {
    var wrongCount = state.wrong.length;
    var mastered = masteredCount();
    var nextTitle = wrongCount > 0 ? '错题本里还有 ' + wrongCount + ' 道，等你再翻一次' : '先来十道热身，错了也没关系';
    var nextText = wrongCount > 0
      ? '做错的题会自动收进错题本；再答对一次，它就悄悄挪出去。也可以先做一组新的，让手感热起来。'
      : '随机从 325 道里抽 10 道。单选、判断点一下就判，多选选完再提交，简答自己对照答案打分。答错的会自动留下。';
    var nextAction = wrongCount > 0
      ? '<button type="button" class="button button--sun" data-action="quick-quiz" data-mode="wrong">做一组错题 <span class="arrow">→</span></button><span class="next-step__time">最多 10 道 · 这次只和错题见面</span>'
      : '<button type="button" class="button button--sun" data-action="quick-quiz" data-mode="mix">来 10 道热身 <span class="arrow">→</span></button><span class="next-step__time">随机 10 道 · 约 3 分钟 · 错题会留下</span>';
    var cards = DATA.banks.map(function (b, i) {
      var badges = TYPE_ORDER.filter(function (t) { return b.byType && b.byType[t]; }).map(function (t) {
        return '<span class="type-badge type-' + t + '">' + TYPE_LABEL[t] + (b.byType[t] > 1 ? ' ' + b.byType[t] : '') + '</span>';
      }).join('');
      var raw = b.rawCount && b.rawCount !== b.count ? '<small> · 原 ' + b.rawCount + '</small>' : '';
      return `
<a class="bank-card tone-${TONE[b.id] || 'clay'}" href="#/banks/${esc(b.id)}" data-mark="${NUMERALS[i] || '书'}" aria-label="翻开《${esc(b.name)}》，去重后 ${b.count} 道题">
  <span class="bank-card__kicker">${esc(b.kicker || '题库')}</span>
  <h3>${esc(b.name)}</h3>
  <p class="bank-card__desc">${esc(b.desc || '')}</p>
  <div class="bank-card__types">${badges}</div>
  <div class="bank-card__foot">
    <span class="bank-card__count"><b>${b.count}</b> 道${raw}</span>
    <span class="bank-card__go">翻开 →</span>
  </div>
</a>`;
    }).join('');
    var masteryLine = mastered > 0 ? '你已经拿下 ' + mastered + ' 道了。' : '还没有标记“已拿下”的题，不着急，从第一组开始。';
    return `
<section class="hero" aria-labelledby="heroTitle">
  <div class="hero-copy">
    <p class="hero-kicker">给小海豹的女朋友 · 近代史纲要复习</p>
    <h1 id="heroTitle">历史上的今天，<br><em>先拿下一道题。</em></h1>
    <p class="hero-lead">我把七本近代史题库摊开、对齐、去重，整理成了 325 道可以随手翻的小题。不用一口气背完——搜一道、做一道、错的留给小海豹记着，慢慢就顺了。</p>
    <div class="hero-actions">
      <button type="button" class="button button--primary" data-action="quick-quiz" data-mode="mix">来 10 道热身 <span class="arrow">→</span></button>
      <a class="button button--ghost" href="#/banks">直接翻题库</a>
    </div>
    <ul class="hero-facts" aria-label="题库整理结果">
      <li><b>${DATA.banks.length}</b><span>份原始题库</span></li>
      <li><b>${DATA.meta.rawCount != null ? DATA.meta.rawCount : 489}</b><span>条原始题目</span></li>
      <li><b>${TOTAL}</b><span>道去重后的题</span></li>
      <li><b>${DATA.meta.highfreqCount != null ? DATA.meta.highfreqCount : 126}</b><span>道多库高频</span></li>
    </ul>
  </div>
  <div class="hero-stage" aria-label="小海豹陪读插画">
    <span class="stage-blob" aria-hidden="true"></span>
    <span class="stage-sun" aria-hidden="true"></span>
    <span class="floating-note floating-note--hist1" aria-hidden="true">1921 · 开天辟地<small>先记会议，再顺时间线</small></span>
    <span class="floating-note floating-note--hist2" aria-hidden="true">1978 · 关键一招<small>改革开放，改变中国</small></span>
    <button type="button" class="hero-pet-button" data-action="pet" aria-label="摸摸小海豹，听它说句话">
      ${sealArt()}
    </button>
    <p class="hero-speech"><span class="hero-speech__hello">小海豹说</span><span>近代史纲要的七本题库，我都帮你摊开啦。错题我替你记着，你只管慢慢来。</span></p>
  </div>
</section>

<section class="home-section" aria-labelledby="nextTitle">
  <div class="section-heading section-heading--compact">
    <div><span class="eyebrow">A SMALL FIRST STEP</span><h2 id="nextTitle">${esc(nextTitle)}</h2></div>
    <div class="section-heading__aside"><span class="page-subnote">${esc(masteryLine)}</span></div>
  </div>
  <div class="next-step">
    <div class="next-step__copy">
      <span class="next-step__kicker">小海豹替你抽好了题</span>
      <h2>${wrongCount > 0 ? '先把错题再过一遍' : '不如先做十道小的'}</h2>
      <p>${esc(nextText)}</p>
    </div>
    <div class="next-step__action">${nextAction}</div>
  </div>
  <div class="quick-row">
    <div class="quick-grid">
      <button type="button" class="quick-card tone-ochre" data-action="quick-quiz" data-mode="high">
        <span class="quick-card__icon" aria-hidden="true">频</span>
        <span class="quick-card__text"><strong>只做多库高频</strong><span>在 2 个以上题库里出现过的题，共 ${DATA.meta.highfreqCount != null ? DATA.meta.highfreqCount : 126} 道。不是押题，只是更值得多看一眼。</span></span>
        <span class="quick-card__go">抽 10 道 →</span>
      </button>
      <a class="quick-card tone-cinnabar" href="#/wrong">
        <span class="quick-card__icon" aria-hidden="true">错</span>
        <span class="quick-card__text"><strong>翻开错题本${wrongCount ? ' · ' + wrongCount + ' 道' : ''}</strong><span>${wrongCount ? '做错的题都留在这里，答对一次就移出去。' : '现在是空的。去做几道题，答错了它才会长出第一页。'}</span></span>
        <span class="quick-card__go">去看看 →</span>
      </a>
    </div>
  </div>
</section>

<section class="home-section" aria-labelledby="banksTitle">
  <div class="section-heading">
    <div><span class="eyebrow">SEVEN SMALL BOOKS</span><h2 id="banksTitle">七本口袋书，<em>慢慢翻</em></h2></div>
    <p>按你给的七份资料原样排好。点一本进去，可以搜题干、选项和解析，也可以按题型筛。</p>
  </div>
  <div class="bank-grid">${cards}</div>
</section>

<section class="how-strip" aria-labelledby="howTitle">
  <div>
    <span class="eyebrow">HOW TO USE THIS DESK</span>
    <h2 id="howTitle">选一本、先想、<br>再把错的留下。</h2>
    <p class="how-strip__lead">不用按顺序，也不用一次做完。每一道“拿下”，小海豹都会记着。</p>
  </div>
  <ol class="how-steps">
    <li class="how-step"><b>01</b><strong>选一本顺眼的</strong><span>七本题库都能单独翻、直接做题，也能在“自测”里自定题量抽题。</span></li>
    <li class="how-step"><b>02</b><strong>先想，再看答案</strong><span>题库卡片上直接作答：单选、判断点一下就判，多选选齐再提交，简答自己对照参考答案；想先看答案也随时点得开。</span></li>
    <li class="how-step"><b>03</b><strong>错的留下，对的拿下</strong><span>答错自动进错题本，答对自动移出并标记“已拿下”。进度只存在这台设备。</span></li>
  </ol>
</section>`;
  }

  /* ---------------------------------------------------------------------
     Library (banks)
     --------------------------------------------------------------------- */
  function queryTokens() {
    return ui.query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  }
  function baseIds(bank) {
    var ids = bank ? bank.ids.slice() : DATA.questions.map(function (q) { return q.id; });
    if (ui.highOnly) ids = ids.filter(function (id) { return distinctBankCount(Q_BY_ID[id]) >= 2; });
    var tokens = queryTokens();
    if (tokens.length) {
      ids = ids.filter(function (id) {
        var hay = HAYSTACKS[id];
        for (var i = 0; i < tokens.length; i++) if (hay.indexOf(tokens[i]) === -1) return false;
        return true;
      });
    }
    return ids;
  }
  function typedIds(base) {
    if (ui.type === 'all') return base;
    return base.filter(function (id) { return Q_BY_ID[id].t === ui.type; });
  }
  function bankChipsHtml(activeId) {
    return '<a class="filter-chip' + (!activeId ? ' is-active' : '') + '" href="#/banks"' + (!activeId ? ' aria-current="true"' : '') + '>全部<small>' + TOTAL + '</small></a>' +
      DATA.banks.map(function (b) {
        var on = activeId === b.id;
        return '<a class="filter-chip' + (on ? ' is-active' : '') + '" href="#/banks/' + esc(b.id) + '"' + (on ? ' aria-current="true"' : '') + '>' + esc(b.short) + '<small>' + b.count + '</small></a>';
      }).join('');
  }
  function typeChipsHtml(base) {
    var counts = { single: 0, multi: 0, judge: 0, short: 0 };
    base.forEach(function (id) { counts[Q_BY_ID[id].t] += 1; });
    return ['all'].concat(TYPE_ORDER).map(function (t) {
      var on = ui.type === t;
      return '<button type="button" class="filter-chip' + (on ? ' is-active' : '') + '" data-action="set-type" data-type="' + t + '" aria-pressed="' + on + '">' + (t === 'all' ? '全部题型' : TYPE_LABEL[t]) + '<small>' + (t === 'all' ? base.length : counts[t]) + '</small></button>';
    }).join('');
  }
  function pagerHtml(page, pages, total) {
    if (pages <= 1) return '';
    return '<nav class="pager" aria-label="翻页">' +
      '<button type="button" data-action="page" data-page="' + (page - 1) + '"' + (page <= 1 ? ' disabled' : '') + '>← 上一页</button>' +
      '<span class="pager__info">第 ' + page + ' / ' + pages + ' 页 · 共 ' + total + ' 道</span>' +
      '<button type="button" data-action="page" data-page="' + (page + 1) + '"' + (page >= pages ? ' disabled' : '') + '>下一页 →</button>' +
      '</nav>';
  }
  function bankResultsHtml(ids) {
    if (!ids.length) {
      return '<div class="empty-state"><strong>没有找到这样的题</strong><p>试试换一个关键词，或者把题型、多库高频这些筛选放松一点。</p><button type="button" class="button button--ghost button--small" data-action="clear-filters">清空搜索与筛选</button></div>';
    }
    var pages = Math.max(1, Math.ceil(ids.length / PAGE_SIZE));
    if (ui.page > pages) ui.page = pages;
    if (ui.page < 1) ui.page = 1;
    var slice = ids.slice((ui.page - 1) * PAGE_SIZE, ui.page * PAGE_SIZE);
    return '<div class="q-list">' + slice.map(function (id) { return qCardHtml(Q_BY_ID[id]); }).join('') + '</div>' + pagerHtml(ui.page, pages, ids.length);
  }

  function renderBanks() {
    var bank = route.arg ? BANK_BY_ID[route.arg] : null;
    if (route.arg && !bank) {
      return `<section class="page-head">
  <div class="page-head__copy">
    <span class="eyebrow">没有这本小书</span>
    <h1>这条书架，<em>暂时是空的</em></h1>
    <p class="page-lead">链接里的题库名不在七本题库里。也许是手滑打错了一个字，回题库页重新挑一本就好。</p>
    <div class="hero-actions"><a class="button button--primary" href="#/banks">回到题库 <span class="arrow">→</span></a></div>
  </div>
</section>`;
    }
    var base = baseIds(bank);
    var filtered = typedIds(base);
    var tone = bank ? (TONE[bank.id] || 'clay') : 'clay';
    var head = bank
      ? `<div class="page-head tone-${tone}">
  <div class="page-head__copy">
    <span class="eyebrow">${esc(bank.kicker || '题库')}</span>
    <h1>${esc(bank.name)}</h1>
    <p class="page-lead">${esc(bank.desc || '')}${bank.rawCount && bank.rawCount !== bank.count ? ' 原文件 ' + bank.rawCount + ' 条，去重后 ' + bank.count + ' 道，每道都保留全部出处。' : ''}</p>
  </div>
  <div class="page-head__stamp" aria-hidden="true"><span>本库收录<b>${bank.count}</b>道</span></div>
</div>`
      : `<div class="page-head tone-clay">
  <div class="page-head__copy">
    <span class="eyebrow">题库 · LIBRARY</span>
    <h1>七本口袋书，<em>慢慢翻</em></h1>
    <p class="page-lead">${TOTAL} 道题按来源排好了。可以搜题干、选项或解析；也可以按题型筛，或勾选“只看多库高频”，看看哪些题在多个题库里都出现过。</p>
  </div>
  <div class="page-head__stamp" aria-hidden="true"><span>去重之后<b>${TOTAL}</b>道</span></div>
</div>`;
    return head + `
<div class="lib-tools">
  <div class="map-search">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>
    <input id="bankSearch" type="search" autocomplete="off" spellcheck="false" placeholder="搜题干、选项或解析……" aria-label="搜索题目" value="${esc(ui.query)}">
    <button type="button" class="map-search__clear" id="bankSearchClear" data-action="clear-search" aria-label="清空搜索"${ui.query ? '' : ' hidden'}>×</button>
  </div>
  <div class="filter-row" role="group" aria-label="按题库筛选">${bankChipsHtml(bank ? bank.id : '')}</div>
  <div class="filter-row" id="bankTypeChips" role="group" aria-label="按题型筛选">${typeChipsHtml(base)}</div>
  <div class="map-summary">
    <span>找到 <strong id="bankCount">${filtered.length}</strong> 道 · 每页 ${PAGE_SIZE} 道</span>
    <button type="button" class="filter-toggle" data-action="toggle-high" aria-pressed="${ui.highOnly}">只看多库高频</button>
  </div>
</div>
<div id="bankResults">${bankResultsHtml(filtered)}</div>`;
  }

  function refreshBankResults() {
    if (route.name !== 'banks') return;
    var bank = BANK_BY_ID[route.arg] || null;
    if (route.arg && !bank) return;
    var base = baseIds(bank);
    var filtered = typedIds(base);
    var typeWrap = document.getElementById('bankTypeChips');
    if (typeWrap) typeWrap.innerHTML = typeChipsHtml(base);
    var res = document.getElementById('bankResults');
    if (res) res.innerHTML = bankResultsHtml(filtered);
    var cnt = document.getElementById('bankCount');
    if (cnt) cnt.textContent = String(filtered.length);
    var clear = document.getElementById('bankSearchClear');
    if (clear) clear.hidden = !ui.query;
    var highBtn = document.querySelector('.filter-toggle');
    if (highBtn) highBtn.setAttribute('aria-pressed', String(ui.highOnly));
  }

  /* ---------------------------------------------------------------------
     Wrong book
     --------------------------------------------------------------------- */
  function renderWrong() {
    var ids = state.wrong.slice();
    var stats = state.stats;
    var acc = stats.answered ? Math.round(stats.correct / stats.answered * 100) : 0;
    var head = `<div class="page-head tone-cinnabar">
  <div class="page-head__copy">
    <span class="eyebrow">错题本 · 只记需要再见一面的题</span>
    <h1>错了，就<em>再见一面</em></h1>
    <p class="page-lead">做错的题会自动收进来，答对一次就移出去并标记“已拿下”；也可以自己手动移出。这里只记录这台设备上的进度。</p>
  </div>
  <div class="page-head__stamp" aria-hidden="true"><span>错题本里<b>${ids.length}</b>道</span></div>
</div>
<div class="quiz-bank-summary wrong-stats">
  <div class="quiz-bank-stat"><b>${ids.length}</b><span>道在错题本</span></div>
  <div class="quiz-bank-stat"><b>${masteredCount()}</b><span>道已拿下</span></div>
  <div class="quiz-bank-stat"><b>${stats.answered}</b><span>次累计作答</span></div>
  <div class="quiz-bank-stat"><b>${acc}%</b><span>累计正确率</span></div>
</div>`;
    if (!ids.length) {
      return head + `<div class="empty-state">
  <strong>错题本还是空的</strong>
  <p>${stats.answered ? '这一段时间没有留下错题，挺稳的。想再练练，就去抽一组新的。' : '去做几道题吧。答错了它才会长出第一页；答对了，画上“已拿下”也算数。'}</p>
  <div class="hero-actions" style="justify-content:center">
    <button type="button" class="button button--primary" data-action="quick-quiz" data-mode="mix">来 10 道热身 <span class="arrow">→</span></button>
    <a class="button button--ghost" href="#/banks">去翻题库</a>
  </div>
</div>`;
    }
    var pages = Math.max(1, Math.ceil(ids.length / 10));
    if (ui.page > pages) ui.page = pages;
    if (ui.page < 1) ui.page = 1;
    var slice = ids.slice((ui.page - 1) * 10, ui.page * 10);
    return head + `
<div class="wrong-toolbar">
  <p>答错的题按最近的排在前面；也可以直接把它们再抽出来练一组。</p>
  <button type="button" class="button button--coral button--small" data-action="quick-quiz" data-mode="wrong">用错题开一组自测 <span class="arrow">→</span></button>
</div>
<div class="q-list">${slice.map(function (id) { return qCardHtml(Q_BY_ID[id]); }).join('')}</div>
${pagerHtml(ui.page, pages, ids.length)}`;
  }

  /* ---------------------------------------------------------------------
     Quiz engine
     --------------------------------------------------------------------- */
  function poolFor(cfg) {
    var ids;
    if (cfg.scope === 'all') ids = DATA.questions.map(function (q) { return q.id; });
    else if (cfg.scope === 'high') ids = DATA.questions.filter(function (q) { return distinctBankCount(q) >= 2; }).map(function (q) { return q.id; });
    else if (cfg.scope === 'wrong') ids = state.wrong.slice();
    else ids = BANK_BY_ID[cfg.scope] ? BANK_BY_ID[cfg.scope].ids.slice() : [];
    if (cfg.type && cfg.type !== 'all') ids = ids.filter(function (id) { return Q_BY_ID[id].t === cfg.type; });
    return ids;
  }

  function normalizeCount(value) {
    var n = Math.floor(Number(value));
    if (!isFinite(n) || n < 1) return 1;
    if (n > TOTAL) return TOTAL;
    return n;
  }

  function renderQuizSetup() {
    var cfg = ui.quizCfg;
    cfg.count = normalizeCount(cfg.count);
    var wrongCount = state.wrong.length;
    var scopeOpts = '<option value="all"' + (cfg.scope === 'all' ? ' selected' : '') + '>全部题库（' + TOTAL + ' 道）</option>' +
      '<option value="high"' + (cfg.scope === 'high' ? ' selected' : '') + '>只看多库高频（' + (DATA.meta.highfreqCount != null ? DATA.meta.highfreqCount : 126) + ' 道）</option>' +
      '<option value="wrong"' + (cfg.scope === 'wrong' ? ' selected' : '') + (wrongCount ? '' : ' disabled') + '>只练错题本（' + wrongCount + ' 道）</option>' +
      DATA.banks.map(function (b) {
        return '<option value="' + esc(b.id) + '"' + (cfg.scope === b.id ? ' selected' : '') + '>' + esc(b.name) + '（' + b.count + ' 道）</option>';
      }).join('');
    var typeOpts = '<option value="all"' + (cfg.type === 'all' ? ' selected' : '') + '>全部题型</option>' +
      TYPE_ORDER.map(function (t) {
        return '<option value="' + t + '"' + (cfg.type === t ? ' selected' : '') + '>' + TYPE_LABEL[t] + '</option>';
      }).join('');
    return `
<section class="page-head tone-ochre">
  <div class="page-head__copy">
    <span class="eyebrow">自测 · 抽一小把题，试个手感</span>
    <h1>来一小把，<em>试个手感</em></h1>
    <p class="page-lead">从 325 道里随机抽题，题量随你定（1–325 道）。做错了自动收进错题本，做对了自动标记“已拿下”。单选、判断点一下就判；多选选齐再提交；简答题先自己写，再对照参考答案自评。</p>
  </div>
  <div class="page-head__stamp" aria-hidden="true"><span>去重题库<b>${TOTAL}</b>道</span></div>
</section>
<section class="quiz-start" aria-labelledby="quizSetupTitle">
  <div class="quiz-start__art" aria-hidden="true">${sealArt('quiz-start__mini')}</div>
  <div class="quiz-start__copy">
    <span class="eyebrow">QUIZ SETUP</span>
    <h2 id="quizSetupTitle">这一组，想怎么抽？</h2>
    <p>不设倒计时，也不会催你。选好范围、题型和题数，小海豹就去抽题。</p>
    <div class="quiz-setup__grid">
      <label class="quiz-setup__field"><span class="quiz-setup__label">抽题范围</span>
        <select class="quiz-select" id="quizScope" data-quiz-field="scope">${scopeOpts}</select>
      </label>
      <label class="quiz-setup__field"><span class="quiz-setup__label">题型</span>
        <select class="quiz-select" id="quizType" data-quiz-field="type">${typeOpts}</select>
      </label>
      <label class="quiz-setup__field"><span class="quiz-setup__label">题数（1–${TOTAL} 道，可自定义）</span>
        <input class="quiz-select quiz-count-input" id="quizCount" data-quiz-field="count" type="number" min="1" max="${TOTAL}" step="1" inputmode="numeric" autocomplete="off" value="${normalizeCount(cfg.count)}" aria-label="自定义题数，1 到 ${TOTAL} 道">
      </label>
    </div>
    <p class="quiz-setup__note" id="quizPoolInfo" role="status" aria-live="polite"></p>
    <div class="quiz-setup__actions">
      <button type="button" class="button button--primary" id="quizStartBtn" data-action="start-quiz">抽题，开始这一组 <span class="arrow">→</span></button>
    </div>
  </div>
</section>`;
  }

  function updateQuizCount() {
    var info = document.getElementById('quizPoolInfo');
    var btn = document.getElementById('quizStartBtn');
    if (!info) return;
    var pool = poolFor(ui.quizCfg);
    var wanted = normalizeCount(ui.quizCfg.count);
    var take = Math.min(pool.length, wanted);
    if (!pool.length) {
      info.textContent = '这个范围里暂时没有题。换个范围或题型试试。';
      if (btn) btn.disabled = true;
      return;
    }
    if (btn) btn.disabled = false;
    info.textContent = '这个范围有 ' + pool.length + ' 道可抽；本次会随机抽 ' + take + ' 道' + (pool.length < wanted ? '（不够就全带上）' : '') + '。';
  }

  function startQuiz(cfg) {
    var pool = poolFor(cfg);
    if (!pool.length) { toast('这个范围里暂时没有题，换一个试试。'); return; }
    var wanted = normalizeCount(cfg.count);
    var nextCfg = { scope: cfg.scope, type: cfg.type, count: wanted };
    var ids = shuffle(pool.slice()).slice(0, Math.min(wanted, pool.length));
    quiz = { ids: ids, index: 0, picks: {}, submitted: {}, correct: {}, recorded: {}, finished: false, cfg: nextCfg };
    route = { name: 'quiz', arg: '' };
    if (location.hash !== '#/quiz') {
      history.replaceState(null, '', '#/quiz');
    }
    hidePetBubble();
    render();
    scrollTop();
  }

  function nextActionsHtml(q) {
    var last = quiz.index === quiz.ids.length - 1;
    return '<div class="quiz-actions"><span class="quiz-actions__hint">' + (quiz.correct[q.id] ? '这题已经拿下' : '已经收进错题本了，之后还可以再见面') + '</span><div class="quiz-actions__buttons"><button type="button" class="button button--primary" data-action="next-question">' + (last ? '看这一组的结果' : '下一题') + ' <span class="arrow">→</span></button></div></div>';
  }

  function feedbackHtml(q, isCorrect) {
    var mode = isCorrect === true ? 'is-correct' : (isCorrect === false ? 'is-wrong' : 'is-neutral');
    var icon = isCorrect === true ? '✓' : (isCorrect === false ? '×' : '…');
    var title;
    if (isCorrect === true) title = '答对了，这题拿下了。';
    else if (isCorrect === false) title = q.t === 'multi' ? '差一点。多选题要全选对才算对，已收进错题本。' : '没关系，这题已经收进错题本了。';
    else title = '参考答案在这里，自己对照着评一下。';
    var html = '<div class="quiz-feedback ' + mode + '" role="status" aria-live="polite">' +
      '<div class="quiz-feedback__title"><span class="quiz-feedback__icon" aria-hidden="true">' + icon + '</span><span>' + title + '</span></div>' +
      '<div class="quiz-feedback__answer"><span class="q-answer__label">' + (q.t === 'short' ? '参考答案' : '正确答案') + '</span>' + answerBodyHtml(q) + '</div>';
    if (q.e) html += '<div class="quiz-feedback__explain"><span class="q-answer__label">解析</span><p>' + esc(q.e) + '</p></div>';
    html += '<div class="quiz-feedback__origin">出处：' + esc(originsLine(q)) + '</div>';
    if (q.t === 'short' && isCorrect === undefined) {
      html += '<div class="quiz-feedback__self"><span>和参考答案对一下：</span>' +
        '<button type="button" class="self-btn self-btn--right" data-action="short-self" data-self="right">我答对了</button>' +
        '<button type="button" class="self-btn self-btn--wrong" data-action="short-self" data-self="wrong">没答全 / 答错了</button>' +
        '</div>';
    }
    html += '</div>';
    return html;
  }

  function renderQuizRun() {
    var n = quiz.ids.length;
    var idx = quiz.index;
    var q = Q_BY_ID[quiz.ids[idx]];
    var picked = quiz.picks[q.id] || [];
    var submitted = !!quiz.submitted[q.id];
    var resolved = q.t !== 'short' || quiz.correct[q.id] !== undefined;
    var done = idx + (submitted && resolved ? 1 : 0);
    var pct = Math.round(done / n * 100);
    var opts = '';
    if (q.t !== 'short') {
      opts = '<div class="option-list" role="group" aria-label="选项">' + optionsFor(q).map(function (o) {
        var key = o[0];
        var isPicked = picked.indexOf(key) !== -1;
        var cls = 'option-btn';
        var letter = key;
        if (q.t === 'judge') letter = key === '正确' ? '对' : '错';
        if (!submitted) {
          if (isPicked) cls += ' is-selected';
        } else {
          var keyRight = q.a.indexOf(key) !== -1;
          if (keyRight) cls += ' is-correct';
          else if (isPicked) cls += ' is-wrong';
          else cls += ' is-other';
          if (q.t === 'multi' && isPicked) cls += ' is-selected';
        }
        return '<button type="button" class="' + cls + '" data-action="pick" data-key="' + esc(key) + '" aria-pressed="' + (isPicked ? 'true' : 'false') + '"' + (submitted ? ' disabled' : '') + '><span class="option-letter">' + esc(letter) + '</span><span class="option-text">' + esc(o[1]) + '</span></button>';
      }).join('') + '</div>';
    }
    var feedback = '';
    if (submitted) {
      if (q.t === 'short') feedback = feedbackHtml(q, quiz.correct[q.id]);
      else feedback = feedbackHtml(q, !!quiz.correct[q.id]);
    }
    var actions = '';
    if (q.t === 'short') {
      if (!submitted) {
        actions = '<div class="quiz-actions"><span class="quiz-actions__hint">先自己在纸上写下关键词，再点开参考答案</span><div class="quiz-actions__buttons"><button type="button" class="button button--primary" data-action="reveal-short">看参考答案，自己评 <span class="arrow">→</span></button></div></div>';
      } else if (resolved) {
        actions = nextActionsHtml(q);
      }
    } else if (submitted) {
      actions = nextActionsHtml(q);
    } else if (q.t === 'multi') {
      actions = '<div class="quiz-actions"><span class="quiz-actions__hint">多选题：选出所有正确选项后提交，全对才算对</span><div class="quiz-actions__buttons"><button type="button" class="button button--ghost button--small" data-action="reveal-answer">不会，看答案</button><button type="button" class="button button--primary" data-action="submit-multi"' + (picked.length ? '' : ' disabled') + '>提交答案</button></div></div>';
    } else {
      actions = '<div class="quiz-actions"><span class="quiz-actions__hint">选一个选项就会判分</span><div class="quiz-actions__buttons"><button type="button" class="button button--ghost button--small" data-action="reveal-answer">不会，看答案</button></div></div>';
    }
    var typeBadge = '<span class="type-badge type-' + esc(q.t) + '">' + TYPE_LABEL[q.t] + '</span>';
    var repro = distinctBankCount(q) > 1 ? '<span class="q-repro">' + distinctBankCount(q) + ' 个题库收录</span>' : '';
    return `
<div class="quiz-run">
  <div class="quiz-run__top">
    <span class="quiz-progress-text">第 <b>${idx + 1}</b> / ${n} 题</span>
    <button type="button" class="text-button quiz-leave" data-action="leave-quiz">退出本组</button>
  </div>
  <div class="quiz-progress quiz-progress--bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}" aria-label="本组进度"><span style="width:${pct}%"></span></div>
  <section class="question-card" data-qid="${esc(q.id)}" aria-labelledby="quizStem">
    <div class="question-card__kicker">${typeBadge}<span class="q-origin">${esc(primaryOrigin(q))}</span>${repro}</div>
    <h1 id="quizStem">${esc(q.s)}</h1>
    ${opts}
    ${q.t === 'short' ? '<p class="short-prompt">这是简答题。先自己在纸上写下关键词，再点“看参考答案”，对照着给自己评：答全了就算对，没答全就收进错题本再复习。</p>' : ''}
    ${feedback}
    ${actions}
  </section>
</div>`;
  }

  function finishQuiz() {
    if (!quiz) return;
    quiz.finished = true;
  }

  function renderQuizResult() {
    var n = quiz.ids.length;
    var correctCount = 0;
    quiz.ids.forEach(function (id) { if (quiz.correct[id] === true) correctCount += 1; });
    var unanswered = quiz.ids.filter(function (id) { return !quiz.submitted[id]; });
    var pct = n ? Math.round(correctCount / n * 100) : 0;
    var note = correctCount === n ? '全对！这一组都拿下了，小海豹替你开心。' : (pct >= 60 ? '手感不错，错的几道已经留在错题本里了。' : '没关系，先把错题里的那几道多见几面。');
    var review = quiz.ids.map(function (id, idx) {
      var q = Q_BY_ID[id];
      var ok = quiz.correct[id] === true;
      var my = '';
      if (q.t === 'short') {
        my = quiz.submitted[id] ? '<span class="review-tag">自评：' + (ok ? '答对' : '没答全') + '</span>' : '<span class="review-tag">未作答</span>';
      } else {
        var picked = quiz.picks[id] || [];
        var skipped = !quiz.submitted[id];
        my = '<span class="review-tag">' + (skipped ? '未作答' : '你的答案：' + esc(picked.join('')) ) + '</span>';
      }
      return `<details class="quiz-review__item">
  <summary><span class="review-mark ${ok ? 'ok' : 'no'}" aria-hidden="true">${ok ? '✓' : '×'}</span><span>第 ${idx + 1} 题 · ${TYPE_LABEL[q.t]}${my}</span><span class="review-chevron" aria-hidden="true">⌄</span></summary>
  <div class="quiz-review__body">
    <p class="q-stem">${esc(q.s)}</p>
    ${q.o.length ? '<div class="q-options">' + q.o.map(function (o) { return '<div class="q-opt"><span class="q-opt__key">' + esc(o[0]) + '</span><span class="q-opt__text">' + esc(o[1]) + '</span></div>'; }).join('') + '</div>' : ''}
    <div class="q-answer__body">
      <span class="q-answer__label">正确答案</span>${answerBodyHtml(q)}
      ${explainHtml(q)}
      ${originNoteHtml(q)}
    </div>
  </div>
</details>`;
    }).join('');
    var wrongNow = state.wrong.length;
    return `
<section class="quiz-result" aria-labelledby="quizResultTitle" style="--pct:${pct}%">
  <div class="quiz-result__top">
    <div class="quiz-result__heading">
      <span class="eyebrow">QUIZ COMPLETE</span>
      <h1 id="quizResultTitle">这一组，<em>做完了</em></h1>
      <p class="quiz-result__seal-line">${note} 这一组答对 <b>${correctCount}</b> / ${n} 道${unanswered.length ? '，还有 ' + unanswered.length + ' 道没作答' : ''}；现在错题本里一共 <b>${wrongNow}</b> 道。</p>
    </div>
    <div class="result-score" role="img" aria-label="这一组正确率 ${pct}%"><div class="result-score__inner"><b>${pct}%</b><span>本组正确率</span></div></div>
    <div class="quiz-result__actions">
      <button type="button" class="button button--primary" data-action="retry-quiz">再来一组 <span class="arrow">→</span></button>
      <a class="button button--ghost" href="#/quiz">换个范围</a>
      ${wrongNow ? '<a class="button button--ghost" href="#/wrong">去错题本</a>' : ''}
    </div>
  </div>
  <h2 class="quiz-review-title">逐题回顾 <span>点开就能看题干、答案和出处</span></h2>
  <div class="quiz-review">${review}</div>
</section>`;
  }

  /* ---------------------------------------------------------------------
     Notes / about
     --------------------------------------------------------------------- */
  function renderNotes() {
    var bankRows = DATA.banks.map(function (b) {
      var types = TYPE_ORDER.filter(function (t) { return b.byType && b.byType[t]; }).map(function (t) { return TYPE_LABEL[t] + ' ' + b.byType[t]; }).join(' · ');
      var extra = '';
      if (b.rawCount && b.rawCount !== b.count) extra = '去重合并 ' + (b.rawCount - b.count) + ' 道';
      if (b.missingInRange) extra += (extra ? '；' : '') + '原卷编号跳号 ' + b.missingInRange + ' 处';
      if (b.duplicateNumbers && b.duplicateNumbers.length) extra += (extra ? '；' : '') + '重号 ' + b.duplicateNumbers.join('、') + '（均按原编号保留）';
      return '<tr><td>' + esc(b.name) + '<small>' + esc(b.file || b.kicker || '') + '</small></td><td><b>' + (b.rawCount != null ? b.rawCount : b.count) + '</b></td><td><b>' + b.count + '</b>' + (extra ? '<small>' + esc(extra) + '</small>' : '') + '</td><td>' + esc(types) + '</td></tr>';
    }).join('');
    var fixes = (DATA.fixes || []).map(function (f) {
      var b = BANK_BY_ID[f.bank];
      var where = b ? b.name : f.bank;
      var loc = f.number != null ? '第 ' + f.number + ' 题' : (f.line != null ? '原文件第 ' + f.line + ' 行' : '');
      var io = '';
      if (f.before || f.after) {
        io = '<div class="fix-item__io">' +
          (f.before ? '<span class="fix-item__before"><b>改前</b>' + esc(f.before) + '</span>' : '') +
          (f.after ? '<span class="fix-item__after"><b>改后</b>' + esc(f.after) + '</span>' : '') +
          '</div>';
      }
      return '<div class="fix-item"><div class="fix-item__head"><span class="fix-item__kind">' + esc(f.kind || '校正') + '</span><span>' + esc(where) + (loc ? ' · ' + loc : '') + '</span></div>' +
        (f.stem ? '<div class="fix-item__stem">' + esc(f.stem) + '</div>' : '') +
        (f.note ? '<div class="fix-item__note">' + esc(f.note) + '</div>' : '') + io + '</div>';
    }).join('');
    var multi = DATA.meta.multiBankCounts || { '1': 199, '2': 89, '3': 37 };
    var notes = DATA.notes || {};
    return `
<div class="page-head tone-clay">
  <div class="page-head__copy">
    <span class="eyebrow">说明 · 这些题从哪来，改了什么</span>
    <h1>来路清楚，<em>改动留痕</em></h1>
    <p class="page-lead">七份题库，${DATA.meta.rawCount != null ? DATA.meta.rawCount : 489} 条原始题目，合并后 ${TOTAL} 道。这里把来源、去重规则、校正过的 5 处以及进度保存方式一次说清楚。</p>
  </div>
  <div class="page-head__stamp" aria-hidden="true"><span>原始题目<b>${DATA.meta.rawCount != null ? DATA.meta.rawCount : 489}</b>条</span></div>
</div>
<div class="notes-grid">
  <section class="notes-card notes-card--wide" aria-labelledby="notesSourceTitle">
    <span class="eyebrow">SOURCES</span>
    <h2 id="notesSourceTitle">七份资料的<em>来路</em></h2>
    <p class="notes-card__lead">${esc(notes.sourceIntegrity || '')}</p>
    <div class="table-scroll">
      <table class="notes-table">
        <thead><tr><th>题库</th><th>原始条数</th><th>去重后收录</th><th>题型分布</th></tr></thead>
        <tbody>${bankRows}</tbody>
      </table>
    </div>
    <p style="margin-top:12px">${esc(notes.dedupe || '')} 所以七份题库原始 ${DATA.meta.rawCount != null ? DATA.meta.rawCount : 489} 条，合并掉 ${DATA.meta.mergedAway != null ? DATA.meta.mergedAway : 164} 条重复，最后留下 ${TOTAL} 道。同一道题在几个题库里出现过的次数分布：1 个库 ${multi['1'] || 0} 道、2 个库 ${multi['2'] || 0} 道、3 个库 ${multi['3'] || 0} 道；“多库高频”就是其中出现 ≥2 个库的 ${DATA.meta.highfreqCount != null ? DATA.meta.highfreqCount : 126} 道。</p>
  </section>

  <section class="notes-card notes-card--wide" aria-labelledby="notesFixTitle">
    <span class="eyebrow">WHAT WAS FIXED</span>
    <h2 id="notesFixTitle">整理时改了什么，<em>逐条给你看</em></h2>
    <p class="notes-card__lead">${esc(notes.typo || '')} 除此之外，题干、选项、答案和解析都按原文件保留。</p>
    <div class="fix-list">${fixes || '<p>没有记录校正项。</p>'}</div>
  </section>

  <section class="notes-card" aria-labelledby="notesRulesTitle">
    <span class="eyebrow">HOW SCORING WORKS</span>
    <h2 id="notesRulesTitle">做题与<em>计分规则</em></h2>
    <ul>
      <li><b>单选、判断：</b>点选后立刻判分。选对就拿下，选错就自动收进错题本。</li>
      <li><b>多选：</b>可以选多个，点“提交答案”才判。全选对才算对；少选、错选、多选都算错。</li>
      <li><b>简答：</b>先自己写关键词，点“看参考答案”后自评。自评“我答对了”计为答对；否则算错并收进错题本。只有 1 道简答，它是伟大建党精神那道。</li>
      <li><b>题库里也能直接做：</b>题库和错题本的卡片上同样按上面的规则作答；想先看答案，随时点开“看答案与解析”，不会自动判分。每题答完可以“再做一次”，每次判分都计入累计作答与正确率。</li>
      <li><b>自测题量：</b>1–325 道之间任意整数；题量超过当前范围可抽的数量时，就把范围内能抽的题全带上。</li>
      <li><b>“已拿下”和错题本：</b>答对会自动标记“已拿下”并移出错题本；答错会自动收进错题本并取消“已拿下”。题库里也能手动标记或移出。</li>
      <li><b>“多库高频”：</b>只是“同一道题在 ≥2 个题库里出现过”，共 ${DATA.meta.highfreqCount != null ? DATA.meta.highfreqCount : 126} 道；不是押题，也不保证考试一定考。</li>
      <li><b>不补造：</b>原文件里的跳号、重号都按原样说明，不替它补题或改编号。</li>
    </ul>
  </section>

  <section class="notes-card" aria-labelledby="notesPrivacyTitle">
    <span class="eyebrow">PRIVACY &amp; LIMITS</span>
    <h2 id="notesPrivacyTitle">隐私、进度与<em>边界</em></h2>
    <ul>
      <li><b>只在本机记进度：</b>“已拿下”、错题本和作答统计都存在当前浏览器的 localStorage（键名 <code>seal-history-book-v1</code>），不上传、不跨设备同步，也不影响化学书桌的进度。清除浏览器数据或点页脚“清空本机进度”都会清掉它。</li>
      <li><b>资料敏感：</b>七份题库来自你提供的个人复习资料，其中纲要题库原文件标注“请勿外传”。线上页已加 <code>noindex</code> 元标签；请把链接和离线文件留给自己，不要转发到群聊或公开平台。需要时也可以只保留本地版。</li>
      <li><b>答案校正：</b>整理只动了 5 处明显版式/错字或非正式用语；若原题答案本身有争议，以任课老师的说法为准。</li>
    </ul>
    <div class="privacy-note"><b>小海豹的提醒：</b>这些题是帮你多翻几遍的，不是考前唯一的依靠。把错题看懂，比把题库刷完更重要。</div>
  </section>
</div>`;
  }

  /* ---------------------------------------------------------------------
     Root render + events
     --------------------------------------------------------------------- */
  function render() {
    clearTimeout(greetTimer);
    var html;
    switch (route.name) {
      case 'banks': html = renderBanks(); break;
      case 'quiz': html = quiz ? (quiz.finished ? renderQuizResult() : renderQuizRun()) : renderQuizSetup(); break;
      case 'wrong': html = renderWrong(); break;
      case 'notes': html = renderNotes(); break;
      default: html = renderHome();
    }
    root.innerHTML = html;
    setActiveNav();
    updateTop();
    setTitle();
    afterRender();
  }

  function afterRender() {
    if (route.name === 'quiz' && !quiz) updateQuizCount();
    if (route.name === 'home' && Date.now() >= state.quietUntil) {
      greetTimer = setTimeout(function () {
        if (route.name === 'home' && Date.now() >= state.quietUntil) {
          showPet(pickFrom(WELCOME_LINES));
        }
      }, 2200);
    }
  }

  function currentQuestion() {
    if (!quiz) return null;
    return Q_BY_ID[quiz.ids[quiz.index]] || null;
  }
  function isRecorded(qid) { return !!(quiz && quiz.recorded[qid]); }

  // 结果页的“换个范围”和页头导航里的“自测”href 都是 #/quiz；
  // 在结果页时 hash 不变不会触发 hashchange，所以在 document 上显式回到设置页。
  document.addEventListener('click', function (e) {
    if (!(route.name === 'quiz' && quiz && quiz.finished)) return;
    var a = e.target && e.target.closest ? e.target.closest('a[href="#/quiz"]') : null;
    if (!a) return;
    e.preventDefault();
    quiz = null;
    hidePetBubble();
    render();
    scrollTop();
  });

  root.addEventListener('click', function (e) {
    var el = e.target.closest ? e.target.closest('[data-action]') : null;
    if (!el) return;
    var action = el.getAttribute('data-action');

    if (action === 'pet') { petted(el); return; }

    if (action === 'toggle-wrong') {
      var wid = el.getAttribute('data-qid');
      if (!Q_BY_ID[wid]) return;
      if (isWrong(wid)) { setWrong(wid, false); toast('已移出错题本'); }
      else { setWrong(wid, true); toast('收进错题本了'); }
      saveState(); render(); return;
    }
    if (action === 'toggle-mastered') {
      var mid = el.getAttribute('data-qid');
      if (!Q_BY_ID[mid]) return;
      if (state.mastered[mid]) { setMastered(mid, false); toast('取消“已拿下”了'); }
      else { setMastered(mid, true); toast('已拿下，小海豹替你记着'); }
      saveState(); render(); return;
    }

    /* --- library cards: answer right here --- */
    if (action === 'bank-pick') {
      var bqid = el.getAttribute('data-qid');
      var bq = Q_BY_ID[bqid];
      if (!bq || bq.t === 'short') return;
      var batt = bankAttempts[bqid] || (bankAttempts[bqid] = { picks: [], submitted: false, correct: undefined });
      if (batt.submitted) return;
      var bkey = el.getAttribute('data-key');
      if (bq.t === 'multi') {
        if (batt.picks.indexOf(bkey) === -1) batt.picks.push(bkey);
        else batt.picks = batt.picks.filter(function (k) { return k !== bkey; });
        render();
      } else {
        batt.picks = [bkey];
        batt.submitted = true;
        batt.correct = picksAreRight(bq, batt.picks);
        bankOpen[bqid] = true;
        recordResult(bq, batt.correct);
        toast(batt.correct ? '答对了，已标记“已拿下”' : '答错了，已收进错题本');
        render();
      }
      return;
    }
    if (action === 'bank-submit-multi') {
      var mqid = el.getAttribute('data-qid');
      var mq = Q_BY_ID[mqid];
      var matt = bankAttempts[mqid];
      if (!mq || mq.t !== 'multi' || !matt || matt.submitted || !matt.picks.length) return;
      matt.submitted = true;
      matt.correct = picksAreRight(mq, matt.picks);
      bankOpen[mqid] = true;
      recordResult(mq, matt.correct);
      toast(matt.correct ? '答对了，已标记“已拿下”' : '答错了，已收进错题本');
      render();
      return;
    }
    if (action === 'bank-short-self') {
      var sqid = el.getAttribute('data-qid');
      var sq = Q_BY_ID[sqid];
      var satt = bankAttempts[sqid] || (bankAttempts[sqid] = { picks: [], submitted: false, correct: undefined });
      if (!sq || sq.t !== 'short' || satt.submitted) return;
      satt.submitted = true;
      satt.correct = el.getAttribute('data-self') === 'right';
      bankOpen[sqid] = true;
      recordResult(sq, satt.correct);
      toast(satt.correct ? '已标记“已拿下”' : '已收进错题本');
      render();
      return;
    }
    if (action === 'bank-retry') {
      var rqid = el.getAttribute('data-qid');
      if (!Q_BY_ID[rqid]) return;
      delete bankAttempts[rqid];
      bankOpen[rqid] = false;
      render();
      return;
    }

    if (action === 'set-type') {
      ui.type = el.getAttribute('data-type') || 'all';
      ui.page = 1;
      refreshBankResults();
      return;
    }
    if (action === 'toggle-high') {
      ui.highOnly = !ui.highOnly;
      ui.page = 1;
      refreshBankResults();
      return;
    }
    if (action === 'clear-search') {
      ui.query = '';
      ui.page = 1;
      var input = document.getElementById('bankSearch');
      if (input) { input.value = ''; input.focus(); }
      refreshBankResults();
      return;
    }
    if (action === 'clear-filters') {
      ui.query = ''; ui.type = 'all'; ui.highOnly = false; ui.page = 1;
      render();
      return;
    }
    if (action === 'page') {
      ui.page = Number(el.getAttribute('data-page')) || 1;
      render();
      scrollTop();
      return;
    }

    if (action === 'start-quiz') {
      var wantedCount = normalizeCount(ui.quizCfg.count);
      ui.quizCfg.count = wantedCount;
      var countInput = document.getElementById('quizCount');
      if (countInput) countInput.value = String(wantedCount);
      startQuiz({ scope: ui.quizCfg.scope, type: ui.quizCfg.type, count: wantedCount });
      return;
    }
    if (action === 'quick-quiz') {
      var mode = el.getAttribute('data-mode');
      if (mode === 'high') startQuiz({ scope: 'high', type: 'all', count: 10 });
      else if (mode === 'wrong') {
        if (!state.wrong.length) { toast('错题本现在是空的，先去做几道题吧。'); return; }
        startQuiz({ scope: 'wrong', type: 'all', count: Math.min(10, state.wrong.length) });
      } else startQuiz({ scope: 'all', type: 'all', count: 10 });
      return;
    }
    if (action === 'retry-quiz') {
      if (!quiz) return;
      startQuiz({ scope: quiz.cfg.scope, type: quiz.cfg.type, count: normalizeCount(quiz.cfg.count) });
      return;
    }
    if (action === 'leave-quiz') {
      if (!quiz) return;
      var started = Object.keys(quiz.submitted).length;
      if (started > 0 && !window.confirm('退出这一组？本组还没做完的题不会保留；已经判过的题仍会记在错题本和“已拿下”里。')) return;
      quiz = null;
      hidePetBubble();
      render();
      scrollTop();
      return;
    }

    /* --- quiz interactions --- */
    if (!quiz || quiz.finished) return;
    var q = currentQuestion();
    if (!q) return;

    if (action === 'pick') {
      if (q.t === 'short' || quiz.submitted[q.id]) return;
      var key = el.getAttribute('data-key');
      var cur = quiz.picks[q.id] || [];
      if (q.t === 'multi') {
        if (cur.indexOf(key) === -1) cur.push(key); else cur = cur.filter(function (k) { return k !== key; });
        quiz.picks[q.id] = cur;
        render();
      } else {
        quiz.picks[q.id] = [key];
        quiz.submitted[q.id] = true;
        var ok = q.a.length === 1 && q.a[0] === key;
        quiz.correct[q.id] = ok;
        if (!isRecorded(q.id)) { quiz.recorded[q.id] = true; recordResult(q, ok); }
        render();
      }
      return;
    }
    if (action === 'submit-multi') {
      if (q.t !== 'multi' || quiz.submitted[q.id]) return;
      var chosen = quiz.picks[q.id] || [];
      if (!chosen.length) return;
      quiz.submitted[q.id] = true;
      var allRight = chosen.length === q.a.length && q.a.every(function (k) { return chosen.indexOf(k) !== -1; });
      quiz.correct[q.id] = allRight;
      if (!isRecorded(q.id)) { quiz.recorded[q.id] = true; recordResult(q, allRight); }
      render();
      return;
    }
    if (action === 'reveal-answer') {
      if (q.t === 'short' || quiz.submitted[q.id]) return;
      quiz.submitted[q.id] = true;
      quiz.correct[q.id] = false;
      if (!isRecorded(q.id)) { quiz.recorded[q.id] = true; recordResult(q, false); }
      render();
      return;
    }
    if (action === 'reveal-short') {
      if (q.t !== 'short' || quiz.submitted[q.id]) return;
      quiz.submitted[q.id] = true;
      if (!isRecorded(q.id)) {
        quiz.recorded[q.id] = true;
        state.stats.answered += 1;
        saveState();
      }
      render();
      return;
    }
    if (action === 'short-self') {
      if (q.t !== 'short' || !quiz.submitted[q.id] || quiz.correct[q.id] !== undefined) return;
      var right = el.getAttribute('data-self') === 'right';
      quiz.correct[q.id] = right;
      if (right) { state.stats.correct += 1; setMastered(q.id, true); }
      else { setWrong(q.id, true); }
      saveState();
      render();
      return;
    }
    if (action === 'next-question') {
      if (!quiz.submitted[q.id]) return;
      if (q.t === 'short' && quiz.correct[q.id] === undefined) return;
      if (quiz.index < quiz.ids.length - 1) { quiz.index += 1; render(); scrollTop(); }
      else { finishQuiz(); render(); scrollTop(); }
      return;
    }
  });

  root.addEventListener('input', function (e) {
    if (e.target && e.target.id === 'bankSearch') {
      ui.query = e.target.value;
      ui.page = 1;
      refreshBankResults();
    } else if (e.target && e.target.id === 'quizCount') {
      ui.quizCfg.count = e.target.value;
      updateQuizCount();
    }
  });

  root.addEventListener('change', function (e) {
    var t = e.target;
    if (!t || !t.getAttribute || !t.getAttribute('data-quiz-field')) return;
    var field = t.getAttribute('data-quiz-field');
    if (field === 'count') {
      var n = normalizeCount(t.value);
      ui.quizCfg.count = n;
      if (String(t.value).trim() !== String(n)) t.value = String(n);
    } else if (field === 'scope') ui.quizCfg.scope = t.value;
    else if (field === 'type') ui.quizCfg.type = t.value;
    updateQuizCount();
  });

  // <details> 的 toggle 不冒泡，用捕获阶段记住每张卡答案区的开合，作答重绘时保持展开。
  root.addEventListener('toggle', function (e) {
    var d = e.target;
    if (d && d.matches && d.matches('details.q-answer[data-qid]')) {
      bankOpen[d.getAttribute('data-qid')] = d.open;
    }
  }, true);

  function petFromDock() {
    var btn = document.getElementById('petDockButton');
    if (btn) {
      btn.classList.remove('is-petted');
      void btn.offsetWidth;
      btn.classList.add('is-petted');
      setTimeout(function () { btn.classList.remove('is-petted'); }, 650);
    }
    showPet(pickPetLine());
  }

  function init() {
    var brandEl = document.getElementById('brandMark');
    if (brandEl) brandEl.innerHTML = brandMark();
    var artEl = document.getElementById('petDockArt');
    if (artEl) artEl.innerHTML = sealArt('');
    var dock = document.getElementById('petDock');
    if (dock) dock.hidden = false;

    state = loadState();
    if (!location.hash) history.replaceState(null, '', '#/home');
    route = readRoute();
    render();

    window.addEventListener('hashchange', onRoute);

    var reset = document.getElementById('resetProgress');
    if (reset) reset.addEventListener('click', function () {
      if (!window.confirm('清空历史书桌的全部本机进度？这只会清掉“已拿下”、错题本和统计，不会动题目，也不会动化学书桌。')) return;
      state = defaultState();
      quiz = null;
      bankAttempts = {};
      bankOpen = {};
      saveState();
      render();
      toast('历史书桌的本机进度已清空');
      scrollTop();
    });

    var dockBtn = document.getElementById('petDockButton');
    if (dockBtn) dockBtn.addEventListener('click', petFromDock);
    var quietBtn = document.getElementById('petQuietBtn');
    if (quietBtn) quietBtn.addEventListener('click', function () {
      state.quietUntil = Date.now() + 30 * 60 * 1000;
      saveState();
      hidePetBubble();
      toast('好，小海豹安静 30 分钟，需要时再点我。');
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
