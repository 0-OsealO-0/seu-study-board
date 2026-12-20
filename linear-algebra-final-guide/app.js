(function () {
  'use strict';

  const DATA = window.LINEAR_FINAL_DATA;
  if (!DATA) {
    document.body.insertAdjacentHTML('afterbegin', '<p style="padding:20px;background:#ffe8db">学习指南数据未加载。请重新构建 data.js 或改用单文件版。</p>');
    return;
  }

  const $ = (id) => document.getElementById(id);
  const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const modulesById = Object.fromEntries(DATA.modules.map((m) => [m.id, m]));
  const yearsById = Object.fromEntries(DATA.years.map((y) => [y.id, y]));
  const questionsById = Object.fromEntries(DATA.questions.map((q) => [q.id, q]));
  const state = { query: '', year: 'all', kind: 'all', module: 'all', plan: 'p7' };
  const STORAGE_KEY = 'linear-algebra-final-guide.v2';
  let prefs = { checks: [], plan: 'p7' };
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    if (raw && Array.isArray(raw.checks)) prefs = { checks: raw.checks, plan: String(raw.plan || 'p7') };
  } catch (err) { /* file:// or privacy mode: progress simply lives for this page view */ }
  const done = new Set(prefs.checks);
  if (DATA.plans.some((p) => p.id === prefs.plan)) state.plan = prefs.plan;
  const savePrefs = () => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ checks: [...done], plan: state.plan })); } catch (err) { /* memory-only fallback */ } };

  /** Turn compact Unicode/ASCII notation from the question bank into superscript/subscript HTML. Input is escaped first. */
  function notationHTML(value) {
    // Do not let compact-notation rewriting touch authored TeX math spans.
    const parts = String(value ?? '').split(/(\\\([\s\S]*?\\\)|\\\[[\s\S]*?\\\])/g);
    return parts.map((part, index) => {
      let out = esc(part);
      if (index % 2 === 0) {
        out = out.replace(/&lt;br\s*\/?&gt;/gi, '<br>');
        out = out.replace(/\^\{([^{}]+)\}/g, '<sup>$1</sup>');
        out = out.replace(/\^([0-9A-Za-z−+])/g, '<sup>$1</sup>');
        out = out.replace(/_\{([^{}]+)\}/g, '<sub>$1</sub>');
        out = out.replace(/_([A-Za-z]+)/g, '<sub>$1</sub>');
      }
      return out;
    }).join('');
  }

  /** Escape trusted plain source while restoring the small tag whitelist used inside cards. */
  const stemHTML = (value) => esc(value).replace(/&lt;br\s*\/?&gt;/gi, '<br>');
  const solutionHTML = (value) => esc(value).replace(/&lt;(\/?)(p|strong)&gt;/gi, '<$1$2>');

  /** Typeset authored TeX delimiters (\\( … \\) or \\[ … \\]) with KaTeX. Authored strings contain no executable markup. */
  function renderMath(root) {
    if (!root || !window.katex) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) { return /\\[\(\[]/.test(node.nodeValue || '') ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP; }
    });
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    const pattern = /\\\(([\s\S]*?)\\\)|\\\[([\s\S]*?)\\\]/g;
    nodes.forEach((node) => {
      const text = node.nodeValue;
      pattern.lastIndex = 0;
      let match, last = 0, changed = false;
      const frag = document.createDocumentFragment();
      while ((match = pattern.exec(text))) {
        changed = true;
        if (match.index > last) frag.appendChild(document.createTextNode(text.slice(last, match.index)));
        const tex = (match[2] !== undefined ? match[2] : match[1]).trim();
        const holder = document.createElement('span');
        try {
          holder.innerHTML = window.katex.renderToString(tex, { displayMode: match[2] !== undefined, throwOnError: false, strict: 'ignore' });
          while (holder.firstChild) frag.appendChild(holder.firstChild);
        } catch (err) {
          frag.appendChild(document.createTextNode(match[0]));
        }
        last = pattern.lastIndex;
      }
      if (changed) {
        if (last < text.length) frag.appendChild(document.createTextNode(text.slice(last)));
        if (node.parentNode) node.parentNode.replaceChild(frag, node);
      }
    });
  }

  function setText(id, value) { const el = $(id); if (el) el.textContent = value; }

  /* ------------------------------------------------------------------ */
  /* Overview                                                            */
  /* ------------------------------------------------------------------ */
  setText('heroLede', DATA.meta.hero_sub);
  setText('heroFoundationPct', String(Math.round(DATA.stats.foundationPct)));
  setText('heroPapers', String(DATA.stats.papers));
  setText('heroBook', String(DATA.stats.answered));
  setText('heroFill', String(DATA.stats.fillBlanks));
  setText('heroSourceNote', DATA.meta.source_note);
  setText('heroBoundary', DATA.meta.boundary);

  /* ------------------------------------------------------------------ */
  /* Anatomy: eight exam cards                                           */
  /* ------------------------------------------------------------------ */
  $('examStrip').innerHTML = DATA.years.map((y) => {
    const s = y.scores;
    return `<button class="exam-card" type="button" data-year="${y.id}" aria-label="${esc(y.label)}：${y.questions} 题，填空 ${s.fill} 分、计算 ${s.calc} 分、综合 ${s.other} 分。点击筛出该年试卷">
      <span class="exam-top"><span class="exam-year">${esc(y.short)}</span><span class="exam-dot${y.coverage === 'self' ? ' self' : ''}" aria-hidden="true"></span></span>
      <span class="exam-term">${esc(y.term)} · ${y.questions} 题</span>
      <span class="exam-course">${esc(y.course)}</span>
      <span class="exam-stack" aria-hidden="true"><i class="s-fill" style="width:${s.fill}%"></i><i class="s-calc" style="width:${s.calc}%"></i><i class="s-other" style="width:${s.other}%"></i></span>
      <span class="exam-marks"><span>填 <b>${s.fill}</b></span><span>算 <b>${s.calc}</b></span><span>综 <b>${s.other}</b></span></span>
      <span class="exam-status${y.coverage === 'self' ? ' self' : ''}">${y.coverage === 'self' ? '◈ ' : '✓ '}${esc(y.status)}</span>
    </button>`;
  }).join('');
  $('examStrip').addEventListener('click', (event) => {
    const card = event.target.closest('.exam-card');
    if (!card) return;
    Object.assign(state, { query: '', year: card.dataset.year, kind: 'all', module: 'all' });
    syncFilterChips();
    renderQuestions();
    scrollToId('index');
  });
  $('insightGrid').innerHTML = DATA.profile.insights.map((item, i) => `<article class="insight-card${i === 0 ? ' featured' : ''}"><div class="insight-no">0${esc(item.no)}</div><div><h3>${esc(item.title)}</h3><p>${esc(item.body)}</p></div></article>`).join('');

  /* ------------------------------------------------------------------ */
  /* Radar                                                               */
  /* ------------------------------------------------------------------ */
  const ranked = [...DATA.modules].sort((a, b) => b.count - a.count || a.num.localeCompare(b.num));
  const maxCount = ranked[0].count;
  $('radarRows').innerHTML = ranked.map((m, i) => `<button class="radar-row" type="button" data-module="${m.id}" aria-label="筛选 ${esc(m.title)}：${m.count} 题，覆盖 ${m.yearCount} 套">
    <span class="radar-rank">${String(i + 1).padStart(2, '0')}</span>
    <span class="radar-name">${esc(m.title)}<small>覆盖 ${m.yearCount} / 8 套</small></span>
    <span class="radar-track"><span class="radar-fill" style="display:block;width:${Math.max(8, m.count / maxCount * 100)}%;background:${m.color};animation-delay:${i * 35}ms"></span></span>
    <span class="radar-val"><b>${m.count}</b> 题</span>
  </button>`).join('');
  $('radarRows').addEventListener('click', (event) => {
    const row = event.target.closest('.radar-row');
    if (!row) return;
    Object.assign(state, { query: '', year: 'all', kind: 'all', module: row.dataset.module });
    syncFilterChips();
    renderQuestions();
    scrollToId('index');
  });

  /* ------------------------------------------------------------------ */
  /* Atlas: twelve modules                                              */
  /* ------------------------------------------------------------------ */
  $('moduleNav').innerHTML = DATA.modules.map((m) => `<a href="#module-${m.id}" data-module-jump="${m.id}" style="--mc:${m.color}"><i class="mod-dot"></i>${esc(m.num)} ${esc(m.title.split('：')[0])}</a>`).join('');
  $('moduleList').innerHTML = DATA.modules.map((m, idx) => `<details class="module-card" id="module-${m.id}" data-module="${m.id}" style="--mc:${m.color}"${idx === 0 ? ' open' : ''}>
    <summary>
      <span class="module-num">${esc(m.num)}</span>
      <span class="module-heading"><strong>${esc(m.title)}</strong><small>${esc(m.short)}</small></span>
      <span class="module-stats"><span class="mod-badge"><b>${m.count}</b> 题 · ${m.yearCount}/8 套</span></span>
      <span class="module-plus" aria-hidden="true"></span>
    </summary>
    <div class="module-body">
      <p class="module-core"><b>一句话抓分：</b>${esc(m.core)}</p>
      <div class="formula-box"><h4>公式与使用条件</h4><ul class="formula-list">${m.formulas.map((f) => `<li>${esc(f)}</li>`).join('')}</ul></div>
      <div class="module-cols">
        <div class="steps-box"><h4>考场上这样做</h4><ol>${m.steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol></div>
        <aside class="pitfall-box"><h4>最容易丢分</h4><p>${esc(m.pitfall || m.trap || '')}</p></aside>
      </div>
      <div class="anchor-row"><span>试题锚点</span>${m.anchors.map((a) => `<button class="anchor-btn" type="button" data-jump-question="${a}" title="${esc(questionsById[a] ? questionsById[a].title : a)}">${a}</button>`).join('')}</div>
    </div>
  </details>`).join('');
  renderMath($('moduleList'));

  $('moduleNav').addEventListener('click', (event) => {
    const link = event.target.closest('[data-module-jump]');
    if (!link) return;
    event.preventDefault();
    const target = $('module-' + link.dataset.moduleJump);
    if (!target) return;
    target.open = true;
    target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    history.replaceState(null, '', '#module-' + link.dataset.moduleJump);
  });
  $('moduleList').addEventListener('click', (event) => {
    const btn = event.target.closest('[data-jump-question]');
    if (btn) openQuestion(btn.dataset.jumpQuestion);
  });

  /* ------------------------------------------------------------------ */
  /* Question index                                                      */
  /* ------------------------------------------------------------------ */
  function chip(label, value, count, active) {
    return `<button class="chip${active ? ' active' : ''}" type="button" data-value="${esc(value)}">${esc(label)}${count !== null ? `<small>${count}</small>` : ''}</button>`;
  }
  function renderFilters() {
    const allN = DATA.stats.questions;
    $('yearFilters').innerHTML = `<span class="filter-label">年份</span>` + chip('全部', 'all', allN, state.year === 'all') + DATA.years.slice().reverse().map((y) => chip(y.short, y.id, y.questions, state.year === y.id)).join('');
    $('kindFilters').innerHTML = `<span class="filter-label">题型</span>` + chip('全部', 'all', allN, state.kind === 'all') + [['填空', DATA.stats.fillQuestions], ['计算', DATA.stats.calcQuestions], ['综合', DATA.stats.otherQuestions]].map(([value, n]) => chip(value, value, n, state.kind === value)).join('');
    $('moduleFilters').innerHTML = `<span class="filter-label">主考点</span>` + chip('全部', 'all', allN, state.module === 'all') + DATA.modules.map((m) => chip(m.title.split('：')[0], m.id, m.count, state.module === m.id)).join('');
  }
  function syncFilterChips() {
    $('search').value = state.query;
    document.querySelectorAll('#yearFilters .chip').forEach((c) => c.classList.toggle('active', c.dataset.value === state.year));
    document.querySelectorAll('#kindFilters .chip').forEach((c) => c.classList.toggle('active', c.dataset.value === state.kind));
    document.querySelectorAll('#moduleFilters .chip').forEach((c) => c.classList.toggle('active', c.dataset.value === state.module));
  }
  renderFilters();

  // Plain-language aliases so a student can search the wording a teacher uses,
  // even when the exam entry only says “Taylor”, “变限积分” or “二阶方程”.
  const SEARCH_ALIASES = {
    det: '行列式 余子式 代数余子式 伴随 分块矩阵 行列式乘法 三对角 循环矩阵 范德蒙德 克拉默',
    mat: '矩阵 乘法 幂 逆 伴随 分块 矩阵方程 恒等式 左逆 过渡矩阵 正交矩阵 对角阵',
    rank: '秩 行阶梯 等价标准形 满秩 列满秩 行满秩 Sylvester 秩不等式 极大无关组',
    sys: '线性方程组 非齐次 齐次 基础解系 通解 特解 增广矩阵 行化简 无解 唯一解 无穷多解 最小二乘',
    vec: '向量组 线性相关 线性无关 线性表示 基 维数 坐标 张成 向量空间 过渡矩阵',
    orth: '内积 点积 模长 正交 单位化 施密特 Gram Schmidt 标准正交基 正交补 最小二乘 夹角 投影',
    eigen: '特征值 特征向量 特征多项式 相似 对角化 可对角化 迹 谱 实对称 正交对角化',
    jordan: 'Jordan 若尔当 标准形 标准型 最小多项式 重根 代数重数 几何重数 幂零 相似',
    quad: '二次型 对称矩阵 标准形 规范形 合同 惯性定理 正惯性指数 负惯性指数 配方法 正交变换 秩一',
    pd: '正定 半正定 顺序主子式 Sylvester 惯量 特征值 全正 合同 正定矩阵 正惯性',
    eq: '矩阵方程 多项式 幂 高次幂 降次 移项 逆矩阵 幂零 恒等式 矩阵多项式 AX X',
    proof: '证明 充要 必要 充分 反证 线性无关 秩不等式 正定 幂等 分块 Schur 同解'
  };
  function searchAliases(id) { return SEARCH_ALIASES[id] || ''; }

  function filteredQuestions() {
    const tokens = state.query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return DATA.questions.filter((q) => {
      if (state.year !== 'all' && q.year !== state.year) return false;
      if (state.kind !== 'all' && q.kind !== state.kind) return false;
      if (state.module !== 'all' && q.primary !== state.module) return false;
      if (!tokens.length) return true;
      const y = yearsById[q.year];
      const m = modulesById[q.primary];
      const secondaryIds = (q.secondary || '').split(',').filter(Boolean);
      const secondary = secondaryIds.map((id) => modulesById[id] ? modulesById[id].title : id).join(' ');
      const secondaryAliases = secondaryIds.map(searchAliases).join(' ');
      const hay = [q.id, q.year, y ? y.short : '', y ? y.label : '', q.kind, q.title, q.stem, q.entry, q.answer, q.solution, m ? m.title : '', secondary, searchAliases(q.primary), secondaryAliases].join(' ').toLowerCase();
      return tokens.every((token) => hay.includes(token));
    });
  }

  function questionCard(q) {
    const y = yearsById[q.year];
    const m = modulesById[q.primary];
    const secondary = (q.secondary || '').split(',').filter(Boolean).map((id) => modulesById[id] ? modulesById[id].title.split('：')[0] : id);
    const answered = q.answer && q.answer !== '—' && q.answer !== '-';
    const sourceLabel = `原书 · ${y.sol_set} · p.${y.sol_pages}`;
    return `<details class="q-card" id="q-${q.id}" data-id="${q.id}">
      <summary>
        <span class="q-id">${esc(q.id)}</span>
        <span class="q-title">${esc(q.title)}</span>
        <span class="q-meta"><span class="q-kind ${q.kind}">${q.kind}</span><span class="q-mark">${q.marks} 分</span></span>
        <span class="q-chev" aria-hidden="true">+</span>
      </summary>
      <div class="q-body">
        <div class="q-tags"><span class="q-tag primary" style="--mc:${m.color}">${esc(m.title)}</span>${secondary.map((s) => `<span class="q-tag">${esc(s)}</span>`).join('')}<span class="q-source">${esc(sourceLabel)}</span></div>
        <div class="stem-box"><div class="lab">原题 · 完整题干</div><div class="stem-val">${q.stem ? stemHTML(q.stem) : esc(q.title)}</div></div>
        ${answered ? `<div class="answer-box"><div class="lab">答案 / 关键结果</div><div class="answer-val">${notationHTML(q.answer)}</div></div>` : ''}
        ${q.solution ? `<div class="solution-box"><div class="lab">完整解答 <span class="solution-note">${y.sol_set}参考答案 · 已对照原图核验</span></div><div class="solution-val">${solutionHTML(q.solution)}</div></div>` : ''}
        <div class="entry-box"><div class="lab">题眼与思路</div><div class="entry-val">${notationHTML(q.entry || '对照原卷与详解，先写出第一步。')}</div></div>
      </div>
    </details>`;
  }

  function renderQuestions() {
    const list = filteredQuestions();
    $('indexCount').innerHTML = `显示 <b>${list.length}</b> / ${DATA.stats.questions} 题${list.length < DATA.stats.questions ? ' <span aria-hidden="true">·</span> 已应用筛选' : ''}`;
    if (!list.length) {
      $('questionList').innerHTML = `<div class="index-empty"><strong>没有匹配的题</strong><p>换个关键词，或清空年份 / 题型 / 主考点筛选再试。</p><button class="btn btn-primary btn-sm" type="button" data-empty-reset>清空全部筛选</button></div>`;
      return;
    }
    $('questionList').innerHTML = list.map(questionCard).join('');
    renderMath($('questionList'));
  }

  function scrollToId(id) {
    const el = $(id);
    if (el) el.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
  }

  function openQuestion(id) {
    if (!questionsById[id]) return;
    Object.assign(state, { query: '', year: 'all', kind: 'all', module: 'all' });
    syncFilterChips();
    renderQuestions();
    const el = $('q-' + id);
    if (!el) return;
    el.open = true;
    el.classList.remove('hit');
    // Restart the highlight animation without forcing a layout on every keystroke path.
    void el.offsetWidth;
    el.classList.add('hit');
    setTimeout(() => el.classList.remove('hit'), 1900);
    el.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
    const summary = el.querySelector('summary');
    if (summary) summary.focus({ preventScroll: true });
  }

  $('search').addEventListener('input', (event) => { state.query = event.target.value; renderQuestions(); });
  $('yearFilters').addEventListener('click', (event) => { const b = event.target.closest('.chip'); if (!b) return; state.year = b.dataset.value; syncFilterChips(); renderQuestions(); });
  $('kindFilters').addEventListener('click', (event) => { const b = event.target.closest('.chip'); if (!b) return; state.kind = b.dataset.value; syncFilterChips(); renderQuestions(); });
  $('moduleFilters').addEventListener('click', (event) => { const b = event.target.closest('.chip'); if (!b) return; state.module = b.dataset.value; syncFilterChips(); renderQuestions(); });
  $('resetFilters').addEventListener('click', () => { Object.assign(state, { query: '', year: 'all', kind: 'all', module: 'all' }); syncFilterChips(); renderQuestions(); });
  $('questionList').addEventListener('click', (event) => { if (event.target.closest('[data-empty-reset]')) $('resetFilters').click(); });
  $('collapseQuestions').addEventListener('click', () => { $('questionList').querySelectorAll('details[open]').forEach((d) => { d.open = false; }); });
  $('randomQuestion').addEventListener('click', () => {
    let pool = filteredQuestions();
    if (!pool.length) pool = DATA.questions;
    const q = pool[Math.floor(Math.random() * pool.length)];
    openQuestion(q.id);
  });
  renderQuestions();

  /* ------------------------------------------------------------------ */
  /* Fill-in answer wall                                                 */
  /* ------------------------------------------------------------------ */
  function renderAnswerYear(y) {
    const qs = DATA.questions.filter((q) => q.year === y.id && q.kind === '填空').sort((a, b) => Number(a.no) - Number(b.no));
    return `<section class="answer-year" aria-label="${y.label} 填空答案">
      <div class="answer-year-head"><h3>${esc(y.label)}</h3><span class="answer-status${y.coverage === 'self' ? ' self' : ''}">${esc(y.coverage === 'self' ? '原书答案 · 速查' : `原书（${y.sol_set}）参考答案`)}</span><button class="answer-filter" type="button" data-answer-year="${y.id}">筛这年填空 →</button></div>
      <div class="answer-list">${qs.map((q) => `<div class="answer-item"><span class="ans-no">F${esc(q.no)}</span><span class="ans-val">${notationHTML(q.answer)}</span></div>`).join('')}</div>
      <div class="answer-year-foot">${esc(y.coverage === 'self' ? '无对应原书照片；9 个结果由独立推导并作数值 / 符号复核。' : `${y.photos}。答案与关键结果对照原书整理。`)}</div>
    </section>`;
  }
  const answerOrder = [DATA.years[0], ...DATA.years.slice(1).reverse()];
  $('answerWall').innerHTML = answerOrder.map(renderAnswerYear).join('');
  renderMath($('answerWall'));
  $('answerWall').addEventListener('click', (event) => {
    const b = event.target.closest('[data-answer-year]');
    if (!b) return;
    Object.assign(state, { query: '', year: b.dataset.answerYear, kind: '填空', module: 'all' });
    syncFilterChips();
    renderQuestions();
    scrollToId('index');
  });

  /* ------------------------------------------------------------------ */
  /* Exam-day timeline                                                   */
  /* ------------------------------------------------------------------ */
  $('strategyTimeline').innerHTML = DATA.strategy.map((s) => `<article class="timeline-card"><div class="timeline-dot"><b>${esc(s.k)}</b></div><div class="timeline-body"><div class="timeline-time">${esc(s.time)}</div><h3>${esc(s.title)}</h3><p>${esc(s.body)}</p></div></article>`).join('');

  /* ------------------------------------------------------------------ */
  /* Sprint plans, saved locally                                         */
  /* ------------------------------------------------------------------ */
  const planKey = (planId, di, ti) => `plan-${planId}-${di}-${ti}`;
  $('planTabs').innerHTML = DATA.plans.map((p) => `<button class="plan-tab${p.id === state.plan ? ' active' : ''}" type="button" role="tab" aria-selected="${p.id === state.plan}" data-plan="${p.id}" title="${esc(p.tag)}">${esc(p.label)}</button>`).join('');
  function renderPlan() {
    const plan = DATA.plans.find((p) => p.id === state.plan) || DATA.plans[0];
    document.querySelectorAll('.plan-tab').forEach((tab) => { const on = tab.dataset.plan === plan.id; tab.classList.toggle('active', on); tab.setAttribute('aria-selected', String(on)); });
    $('planLead').innerHTML = `<strong>${esc(plan.tag)}</strong>${esc(plan.lead)}`;
    $('planDays').innerHTML = plan.days.map((day, di) => `<section class="plan-day"><div class="plan-day-side"><div class="plan-day-label">${esc(day.day)}</div><h3>${esc(day.theme)}</h3><div class="plan-day-time">${esc(day.time)}</div></div><div class="plan-day-tasks">${day.tasks.map((task, ti) => { const key = planKey(plan.id, di, ti); return `<label class="plan-task"><input type="checkbox" data-key="${key}"${done.has(key) ? ' checked' : ''}><span>${esc(task)}</span></label>`; }).join('')}</div></section>`).join('');
    renderMath($('planDays'));
    updatePlanProgress();
  }
  function updatePlanProgress() {
    const plan = DATA.plans.find((p) => p.id === state.plan) || DATA.plans[0];
    const keys = [];
    plan.days.forEach((day, di) => day.tasks.forEach((task, ti) => keys.push(planKey(plan.id, di, ti))));
    const complete = keys.filter((k) => done.has(k)).length;
    setText('planProgressText', `${complete} / ${keys.length}`);
    $('planProgressFill').style.width = keys.length ? `${complete / keys.length * 100}%` : '0%';
  }
  $('planTabs').addEventListener('click', (event) => { const tab = event.target.closest('.plan-tab'); if (!tab) return; state.plan = tab.dataset.plan; savePrefs(); renderPlan(); });
  $('planDays').addEventListener('change', (event) => { const input = event.target.closest('input[data-key]'); if (!input) return; if (input.checked) done.add(input.dataset.key); else done.delete(input.dataset.key); savePrefs(); updatePlanProgress(); });
  $('planReset').addEventListener('click', () => { const plan = DATA.plans.find((p) => p.id === state.plan); if (!plan) return; plan.days.forEach((day, di) => day.tasks.forEach((task, ti) => done.delete(planKey(plan.id, di, ti)))); savePrefs(); renderPlan(); });
  renderPlan();

  /* ------------------------------------------------------------------ */
  /* Last-page cheat sheet + printing                                    */
  /* ------------------------------------------------------------------ */
  setText('cheatTitle', DATA.cheatsheet.title);
  setText('cheatSubtitle', DATA.cheatsheet.subtitle);
  $('cheatGrid').innerHTML = DATA.cheatsheet.groups.map((group) => `<section class="cheat-group"><h3>${esc(group.name.replace(/^\d+\s+/, ''))}</h3><div class="cheat-items">${group.items.map((item) => `<div class="cheat-item">${esc(item)}</div>`).join('')}</div></section>`).join('');
  renderMath($('cheatGrid'));
  function printLastPage() {
    document.body.classList.add('print-last');
    const cleanup = () => document.body.classList.remove('print-last');
    window.addEventListener('afterprint', cleanup, { once: true });
    try { window.print(); } finally { setTimeout(cleanup, 1200); }
  }
  $('printTop').addEventListener('click', printLastPage);
  $('cheatPrint').addEventListener('click', printLastPage);

  /* ------------------------------------------------------------------ */
  /* Twenty-question active recall                                       */
  /* ------------------------------------------------------------------ */
  $('recallGrid').innerHTML = DATA.recall.map((item, i) => `<details class="flash" id="recall-${i + 1}">
    <summary><span class="flash-num">${String(i + 1).padStart(2, '0')}</span><span class="flash-q">${esc(item.q)}</span><span class="flash-toggle" aria-hidden="true">+</span></summary>
    <div class="flash-answer">${esc(item.a)}</div>
  </details>`).join('');
  renderMath($('recallGrid'));
  function updateRecallCount() { const open = $('recallGrid').querySelectorAll('details[open]').length; $('recallCount').innerHTML = `已翻开 <b>${open}</b> / ${DATA.recall.length} 题 · 先说出口，再核对`; }
  $('recallGrid').addEventListener('toggle', updateRecallCount, true);
  $('recallAll').addEventListener('click', () => { $('recallGrid').querySelectorAll('details').forEach((d) => { d.open = true; }); updateRecallCount(); });
  $('recallClose').addEventListener('click', () => { $('recallGrid').querySelectorAll('details').forEach((d) => { d.open = false; }); updateRecallCount(); });
  updateRecallCount();

  /* ------------------------------------------------------------------ */
  /* Evidence table                                                      */
  /* ------------------------------------------------------------------ */
  $('sourceBody').innerHTML = DATA.years.map((y) => `<tr>
    <td>${y.short}</td>
    <td><strong>${esc(y.term)}</strong> · ${y.questions} 题<br><span class="t-pages">填空 ${y.counts['填空']} · 计算 ${y.counts['计算']} · 综合 ${y.counts['综合']}</span></td>
    <td>原书（${esc(y.sol_set)}）<br><span class="t-pages">${esc(y.photos)}</span></td>
    <td><span class="t-status">${esc(y.status)}</span><br><span class="t-pages">原书答案逐题对照 · 15 道补全过程已复核</span></td>
  </tr>`).join('');

  /* ------------------------------------------------------------------ */
  /* Navigation, reading progress, back to top                           */
  /* ------------------------------------------------------------------ */
  const header = $('siteHeader');
  const navToggle = $('navToggle');
  const navLinks = Array.from(document.querySelectorAll('.primary-nav a'));
  function closeNav() { header.classList.remove('nav-open'); navToggle.setAttribute('aria-expanded', 'false'); navToggle.setAttribute('aria-label', '打开章节导航'); }
  navToggle.addEventListener('click', () => { const open = header.classList.toggle('nav-open'); navToggle.setAttribute('aria-expanded', String(open)); navToggle.setAttribute('aria-label', open ? '关闭章节导航' : '打开章节导航'); });
  document.querySelectorAll('.primary-nav a').forEach((a) => a.addEventListener('click', closeNav));
  document.addEventListener('click', (event) => { if (header.classList.contains('nav-open') && !event.target.closest('.site-header')) closeNav(); });
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape') closeNav(); });
  $('toTop').addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }));

  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      const scrolled = window.scrollY || document.documentElement.scrollTop || 0;
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      $('read-progress').style.width = `${Math.min(100, Math.max(0, scrolled / max * 100))}%`;
      $('toTop').classList.toggle('show', scrolled > 650);
      let current = navLinks[0];
      navLinks.forEach((link) => { const sec = document.querySelector(link.getAttribute('href')); if (sec && sec.getBoundingClientRect().top <= 150) current = link; });
      navLinks.forEach((link) => link.classList.toggle('active', link === current));
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  onScroll();

  // Optional direct links such as index.html#q-Y24-C6 open the matching card.
  function openHashTarget() {
    const hash = decodeURIComponent(location.hash || '');
    if (hash.startsWith('#q-') && questionsById[hash.slice(3)]) openQuestion(hash.slice(3));
    else if (hash.startsWith('#module-')) { const card = $(hash.slice(1)); if (card) { card.open = true; card.scrollIntoView({ block: 'start' }); } }
  }
  window.addEventListener('hashchange', openHashTarget);
  if (location.hash) setTimeout(() => {
    const target = $(location.hash.slice(1));
    if (target && location.hash.startsWith('#q-')) openHashTarget();
    else if (target) target.scrollIntoView({ block: 'start' });
  }, 60);

  // Mark the document ready for printing / QA tooling.
  document.documentElement.dataset.guideReady = 'true';
})();
