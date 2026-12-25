(function () {
  "use strict";

  const sourceChapters = (window.LINEAR_REVIEW_CHAPTERS || []).slice().sort((a, b) =>
    String(a.number).localeCompare(String(b.number), undefined, { numeric: true })
  );
  const sectionMeta = window.LINEAR_REVIEW_SECTIONS || [];
  const chapterByNumber = new Map(sourceChapters.map((chapter) => [String(chapter.number), chapter]));

  const chapters = sourceChapters.map((chapter) => {
    const meta = sectionMeta.find((item) => String(item.number) === String(chapter.number)) || {};
    return Object.assign({}, meta, chapter, {
      kind: "chapter",
      lead: chapter.lead || meta.lead || "",
      map: chapter.map && chapter.map.length ? chapter.map : meta.map || [],
      entries: chapter.entries || []
    });
  });

  const placeholders = sectionMeta
    .filter((section) => section.placeholder && !chapterByNumber.has(String(section.number)))
    .map((section) => Object.assign({}, section, { kind: "placeholder", entries: [] }));

  const blocks = [...placeholders, ...chapters];
  const typeNames = {
    definition: "定义",
    property: "性质",
    formula: "公式",
    method: "方法",
    example: "例子",
    pitfall: "易错点",
    note: "备注",
    proof: "证明"
  };

  const state = { query: "", type: "all" };
  let navigationLockUntil = 0;

  const elements = {
    nav: document.getElementById("chapter-nav"),
    content: document.getElementById("chapter-content"),
    search: document.getElementById("search-input"),
    searchStatus: document.getElementById("search-status"),
    searchResults: document.getElementById("search-results"),
    filterTabs: document.getElementById("filter-tabs"),
    resultCount: document.getElementById("result-count"),
    expandAll: document.getElementById("expand-all"),
    sidebarToggle: document.getElementById("sidebar-toggle"),
    sidebarBackdrop: document.getElementById("sidebar-backdrop"),
    sidebar: document.getElementById("sidebar")
  };

  function createElement(tagName, className, text) {
    const element = document.createElement(tagName);
    if (className) {
      element.className = className;
    }
    if (text !== undefined && text !== null) {
      element.textContent = text;
    }
    return element;
  }

  function appendMath(parent, expression) {
    const span = createElement("span", "math-inline");
    try {
      if (window.katex) {
        window.katex.render(expression, span, {
          displayMode: false,
          throwOnError: false,
          strict: "ignore"
        });
      } else {
        span.textContent = expression;
      }
    } catch (error) {
      span.textContent = expression;
    }
    parent.appendChild(span);
  }

  function appendRichText(parent, value) {
    const text = value === undefined || value === null ? "" : String(value);
    const pattern = /(`[^`\n]+`|\$[^$\n]+\$)/g;
    let cursor = 0;
    let match = pattern.exec(text);
    while (match) {
      if (match.index > cursor) {
        parent.appendChild(document.createTextNode(text.slice(cursor, match.index)));
      }
      const token = match[0];
      if (token.startsWith("`")) {
        parent.appendChild(createElement("code", "inline-code", token.slice(1, -1)));
      } else {
        appendMath(parent, token.slice(1, -1));
      }
      cursor = match.index + token.length;
      match = pattern.exec(text);
    }
    if (cursor < text.length) {
      parent.appendChild(document.createTextNode(text.slice(cursor)));
    }
  }

  function appendBlocks(parent, values) {
    if (!values) {
      return;
    }
    const list = Array.isArray(values) ? values : [values];
    list.filter(Boolean).forEach((value) => {
      const block = createElement("div", "text-block");
      appendRichText(block, value);
      parent.appendChild(block);
    });
  }

  function flattenText(entry) {
    return [
      entry.label,
      entry.title,
      entry.gist,
      entry.statement,
      entry.conditions,
      entry.conclusion,
      entry.derivation,
      entry.code,
      entry.pitfalls,
      entry.notes,
      entry.source
    ]
      .flat(Infinity)
      .filter(Boolean)
      .join(" ");
  }

  function createBadge(type) {
    return createElement("span", `entry-badge entry-badge--${type}`, typeNames[type] || type);
  }

  function createField(title, values, className) {
    if (!values || !values.length) {
      return null;
    }
    const section = createElement("section", `detail-section${className ? ` ${className}` : ""}`);
    section.appendChild(createElement("h4", "detail-title", title));
    const list = createElement("ul", "detail-list");
    const items = Array.isArray(values) ? values : [values];
    items.filter(Boolean).forEach((value) => {
      const item = createElement("li");
      appendRichText(item, value);
      list.appendChild(item);
    });
    if (!list.children.length) {
      return null;
    }
    section.appendChild(list);
    return section;
  }

  function createDerivation(values) {
    if (!values || !values.length) {
      return null;
    }
    const detail = createElement("details", "proof-disclosure");
    const summary = createElement("summary", "proof-disclosure__summary");
    summary.appendChild(createElement("span", "proof-disclosure__title", "推演与步骤"));
    summary.appendChild(createElement("span", "proof-disclosure__count", `${values.length} 步`));
    detail.appendChild(summary);
    const list = createElement("ol", "proof-list");
    values.forEach((value) => {
      const item = createElement("li");
      appendRichText(item, value);
      list.appendChild(item);
    });
    detail.appendChild(list);
    return detail;
  }

  function createCodeSection(values) {
    if (!values || !values.length) {
      return null;
    }
    const section = createElement("section", "detail-section detail-section--code");
    const head = createElement("div", "code-head");
    head.appendChild(createElement("h4", "detail-title", "代码 / 示例"));
    const copy = createElement("button", "copy-code", "复制代码");
    copy.type = "button";
    head.appendChild(copy);
    section.appendChild(head);

    values.forEach((value) => {
      const pre = createElement("pre", "code-block");
      const code = createElement("code");
      code.textContent = String(value).replace(/\t/g, "    ");
      pre.appendChild(code);
      section.appendChild(pre);
    });
    return section;
  }

  function createSource(source) {
    if (!source) {
      return null;
    }
    const line = createElement("p", "source-line");
    line.appendChild(createElement("span", "source-label", "来源"));
    line.appendChild(document.createTextNode(String(source)));
    return line;
  }

  function createEntryCard(entry, chapter) {
    const article = createElement(
      "article",
      `entry-card entry-card--${entry.type}`
    );
    article.id = entry.id || `${chapter.number}-${entry.label}`.replace(/[\s.]+/g, "-");
    article.dataset.type = entry.type;
    article.dataset.chapter = String(chapter.number);
    article.dataset.label = entry.label;
    article.dataset.title = String(entry.title || "").replace(/[`$]/g, "");
    article.dataset.search = flattenText(entry).toLowerCase();
    article.dataset.derivation = (entry.derivation || []).join(" ").toLowerCase();

    const summary = createElement("button", "entry-summary");
    summary.type = "button";
    summary.setAttribute("aria-expanded", "false");

    const topLine = createElement("span", "entry-topline");
    topLine.appendChild(createBadge(entry.type));
    topLine.appendChild(createElement("span", "entry-label", entry.label));
    summary.appendChild(topLine);

    const title = createElement("span", "entry-title");
    appendRichText(title, entry.title);
    summary.appendChild(title);

    const preview = createElement("span", "entry-preview");
    appendBlocks(preview, entry.gist || entry.statement);
    summary.appendChild(preview);

    const indicator = createElement("span", "entry-indicator");
    indicator.setAttribute("aria-hidden", "true");
    summary.appendChild(indicator);

    const details = createElement("div", "entry-details");
    details.hidden = true;

    const fields = [
      createField(entry.type === "definition" ? "定义陈述" : "展开说明", entry.statement),
      createField("条件 / 语法", entry.conditions, "detail-section--conditions"),
      createField("结论 / 用法", entry.conclusion, "detail-section--conclusion"),
      createDerivation(entry.derivation),
      createCodeSection(entry.code),
      createField("易错点", entry.pitfalls, "detail-section--warning"),
      createField("备注", entry.notes, "detail-section--note"),
      createSource(entry.source)
    ];
    fields.forEach((field) => {
      if (field) {
        details.appendChild(field);
      }
    });

    article.appendChild(summary);
    article.appendChild(details);
    return article;
  }

  function chapterAnchor(chapter) {
    if (chapter.kind === "placeholder") {
      return "chapter-missing";
    }
    return `chapter-${String(chapter.number).replace(".", "-")}`;
  }

  function createPlaceholderSection(chapter) {
    const section = createElement("section", "chapter-section chapter-placeholder");
    section.id = chapterAnchor(chapter);
    section.dataset.chapter = String(chapter.number);
    const header = createElement("header", "chapter-header");
    header.appendChild(createElement("p", "chapter-eyebrow", "BEFORE CHAPTER 03 · 留白"));
    header.appendChild(createElement("h2", "chapter-title", chapter.title || "待补前置章"));
    const lead = createElement("p", "chapter-lead");
    appendRichText(lead, chapter.lead || "缺章先留空，不猜内容。");
    header.appendChild(lead);

    const map = createElement("div", "chapter-map");
    (chapter.map || []).forEach((item) => {
      map.appendChild(createElement("span", "chapter-map__item", item));
    });
    header.appendChild(map);
    section.appendChild(header);

    const slot = createElement("div", "placeholder-slot");
    const marker = createElement("span", "placeholder-slot__index", "空位 00");
    const title = createElement("strong", "placeholder-slot__title", "这一章先不填内容");
    const note = createElement(
      "p",
      "placeholder-slot__note",
      "现有四份讲义从第 3 章开始。第 1、2 章还没有写入本页；等拿到原稿，再把定义、例子和易错点补进来。"
    );
    slot.appendChild(marker);
    slot.appendChild(title);
    slot.appendChild(note);
    section.appendChild(slot);
    return section;
  }

  function createChapterSection(chapter) {
    if (chapter.kind === "placeholder") {
      return createPlaceholderSection(chapter);
    }

    const section = createElement("section", "chapter-section");
    section.id = chapterAnchor(chapter);
    section.dataset.chapter = String(chapter.number);
    if (chapter.color) {
      section.style.setProperty("--chapter-accent", chapter.color);
    }

    const header = createElement("header", "chapter-header");
    header.appendChild(createElement("p", "chapter-eyebrow", chapter.kicker || `CHAPTER ${chapter.number}`));
    header.appendChild(createElement("h2", "chapter-title", chapter.title));

    if (chapter.lead) {
      const lead = createElement("p", "chapter-lead");
      appendRichText(lead, chapter.lead);
      header.appendChild(lead);
    }
    if (chapter.summary) {
      const summary = createElement("p", "chapter-summary");
      appendRichText(summary, chapter.summary);
      header.appendChild(summary);
    }

    if (chapter.objectives && chapter.objectives.length) {
      const objectives = createElement("div", "chapter-objectives");
      objectives.appendChild(createElement("p", "chapter-objectives__title", "这一章要能回答"));
      const list = createElement("ul", "chapter-objectives__list");
      chapter.objectives.forEach((item) => {
        const li = createElement("li");
        appendRichText(li, item);
        list.appendChild(li);
      });
      objectives.appendChild(list);
      header.appendChild(objectives);
    }

    if (chapter.exam) {
      const exam = createElement("div", "exam-note");
      exam.appendChild(createElement("span", "exam-note__label", "刷题先练"));
      const text = createElement("span", "exam-note__text");
      appendRichText(text, chapter.exam);
      exam.appendChild(text);
      header.appendChild(exam);
    }

    if (chapter.map && chapter.map.length) {
      const map = createElement("div", "chapter-map");
      chapter.map.forEach((item, index) => {
        if (index > 0) {
          const separator = createElement("span", "chapter-map__separator", "→");
          separator.setAttribute("aria-hidden", "true");
          map.appendChild(separator);
        }
        map.appendChild(createElement("span", "chapter-map__item", item));
      });
      header.appendChild(map);
    }

    const body = createElement("div", "chapter-body");
    const entryList = createElement("div", "entry-list");
    chapter.entries.forEach((entry) => {
      entryList.appendChild(createEntryCard(entry, chapter));
    });
    body.appendChild(entryList);
    section.appendChild(header);
    section.appendChild(body);
    return section;
  }

  function buildNavigation() {
    blocks.forEach((chapter) => {
      const link = createElement("a", "chapter-nav-link");
      if (chapter.kind === "placeholder") {
        link.classList.add("chapter-nav-link--placeholder");
      }
      link.href = `#${chapterAnchor(chapter)}`;
      link.appendChild(
        createElement(
          "span",
          "chapter-nav__number",
          chapter.kind === "placeholder" ? "—" : String(chapter.number)
        )
      );
      link.appendChild(createElement("span", "chapter-nav__title", chapter.title));
      link.appendChild(
        createElement(
          "span",
          "chapter-nav__count",
          chapter.kind === "placeholder" ? "待补" : String(chapter.entries.length)
        )
      );
      elements.nav.appendChild(link);
    });
  }

  function buildContent() {
    blocks.forEach((chapter) => {
      elements.content.appendChild(createChapterSection(chapter));
    });
  }

  function toggleCard(card, forceState) {
    const button = card.querySelector(".entry-summary");
    const details = card.querySelector(".entry-details");
    const shouldOpen =
      forceState === undefined ? button.getAttribute("aria-expanded") !== "true" : forceState;
    button.setAttribute("aria-expanded", String(shouldOpen));
    details.hidden = !shouldOpen;
    card.classList.toggle("is-open", shouldOpen);
  }

  function updateExpandAllLabel() {
    const cards = Array.from(document.querySelectorAll(".entry-card")).filter((card) => !card.hidden);
    const allOpen = cards.length > 0 && cards.every((card) => card.classList.contains("is-open"));
    elements.expandAll.textContent = allOpen ? "全部收起" : "全部展开";
    elements.expandAll.dataset.expanded = String(allOpen);
  }

  function setFilter(type) {
    state.type = type;
    Array.from(elements.filterTabs.querySelectorAll(".filter-tab")).forEach((button) => {
      button.classList.toggle("is-active", button.dataset.filter === type);
      button.setAttribute("aria-pressed", String(button.dataset.filter === type));
    });
    applyFilters();
  }

  function setActiveNavigation(targetId) {
    document.querySelectorAll(".chapter-nav-link").forEach((link) => {
      const isActive = link.getAttribute("href") === `#${targetId}`;
      link.classList.toggle("is-active", isActive);
      if (isActive) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  function updateActiveNavigationFromScroll() {
    if (Date.now() < navigationLockUntil) {
      return;
    }
    const sections = Array.from(document.querySelectorAll(".chapter-section")).filter(
      (section) => !section.hidden
    );
    if (!sections.length) {
      return;
    }
    const threshold = window.innerWidth <= 900 ? 190 : 150;
    let activeSection = sections[0];
    sections.forEach((section) => {
      if (section.getBoundingClientRect().top <= threshold) {
        activeSection = section;
      }
    });
    const nearPageBottom =
      window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4;
    if (nearPageBottom) {
      activeSection = sections[sections.length - 1];
    }
    setActiveNavigation(activeSection.id);
  }

  function renderSearchResults(query, matchingCards) {
    elements.searchResults.textContent = "";
    if (!query) {
      elements.searchResults.hidden = true;
      return;
    }
    const list = createElement("div", "search-results__list");
    matchingCards.slice(0, 8).forEach((card) => {
      const button = createElement("button", "search-result");
      button.type = "button";
      button.dataset.target = card.id;
      const meta = createElement("span", "search-result__meta");
      meta.appendChild(createElement("span", "search-result__chapter", `§${card.dataset.chapter}`));
      meta.appendChild(createElement("span", "search-result__label", card.dataset.label));
      button.appendChild(meta);
      button.appendChild(createElement("span", "search-result__title", card.dataset.title));
      list.appendChild(button);
    });
    if (matchingCards.length > 8) {
      list.appendChild(
        createElement(
          "p",
          "search-results__more",
          `另有 ${matchingCards.length - 8} 条匹配，继续输入关键词可缩小范围。`
        )
      );
    }
    elements.searchResults.appendChild(list);
    elements.searchResults.hidden = false;
  }

  function applyFilters() {
    const query = state.query.trim().toLowerCase();
    let visible = 0;
    const matchingCards = [];

    document.querySelectorAll(".entry-card").forEach((card) => {
      const matchesType = state.type === "all" || card.dataset.type === state.type;
      const matchesQuery = !query || card.dataset.search.includes(query);
      const show = matchesType && matchesQuery;
      card.hidden = !show;
      if (show) {
        visible += 1;
        matchingCards.push(card);
        if (query) {
          toggleCard(card, true);
          const proofDisclosure = card.querySelector(".proof-disclosure");
          if (proofDisclosure && card.dataset.derivation.includes(query)) {
            proofDisclosure.open = true;
          }
        }
      }
    });

    document.querySelectorAll(".chapter-section").forEach((section) => {
      if (section.classList.contains("chapter-placeholder")) {
        section.hidden = Boolean(query) || state.type !== "all";
        return;
      }
      const hasVisibleCards = Array.from(section.querySelectorAll(".entry-card")).some(
        (card) => !card.hidden
      );
      section.hidden = !hasVisibleCards;
    });

    const countLabel = visible === 1 ? "1 条内容" : `${visible} 条内容`;
    elements.resultCount.textContent = countLabel;
    elements.searchStatus.textContent = query ? `${visible} 条匹配` : countLabel;
    renderSearchResults(query, matchingCards);
  }

  function openSidebar() {
    document.body.classList.add("sidebar-open");
    elements.sidebarToggle.setAttribute("aria-expanded", "true");
    elements.sidebarBackdrop.hidden = false;
  }

  function closeSidebar() {
    document.body.classList.remove("sidebar-open");
    elements.sidebarToggle.setAttribute("aria-expanded", "false");
    elements.sidebarBackdrop.hidden = true;
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.left = "-9999px";
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return ok ? Promise.resolve() : Promise.reject(new Error("copy failed"));
  }

  function wireEvents() {
    elements.content.addEventListener("click", (event) => {
      const copyButton = event.target.closest(".copy-code");
      if (copyButton) {
        const section = copyButton.closest(".detail-section--code");
        const text = Array.from(section.querySelectorAll("pre code"))
          .map((node) => node.textContent)
          .join("\n\n");
        const original = copyButton.textContent;
        copyText(text)
          .then(() => {
            copyButton.textContent = "已复制";
            window.setTimeout(() => {
              copyButton.textContent = original;
            }, 1400);
          })
          .catch(() => {
            copyButton.textContent = "复制失败";
            window.setTimeout(() => {
              copyButton.textContent = original;
            }, 1400);
          });
        return;
      }

      const summary = event.target.closest(".entry-summary");
      if (summary) {
        toggleCard(summary.closest(".entry-card"));
        updateExpandAllLabel();
      }
    });

    elements.search.addEventListener("input", () => {
      state.query = elements.search.value;
      applyFilters();
    });
    elements.search.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" || !state.query.trim()) {
        return;
      }
      const firstMatch = Array.from(document.querySelectorAll(".entry-card")).find(
        (card) => !card.hidden
      );
      if (firstMatch) {
        event.preventDefault();
        toggleCard(firstMatch, true);
        firstMatch.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
    elements.searchResults.addEventListener("click", (event) => {
      const result = event.target.closest(".search-result");
      if (!result) {
        return;
      }
      const card = document.getElementById(result.dataset.target);
      if (card) {
        toggleCard(card, true);
        setActiveNavigation(card.closest(".chapter-section").id);
        card.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });

    elements.filterTabs.addEventListener("click", (event) => {
      const button = event.target.closest(".filter-tab");
      if (button) {
        setFilter(button.dataset.filter);
      }
    });

    elements.expandAll.addEventListener("click", () => {
      const shouldOpen = elements.expandAll.dataset.expanded !== "true";
      document.querySelectorAll(".entry-card").forEach((card) => {
        if (!card.hidden) {
          toggleCard(card, shouldOpen);
        }
      });
      updateExpandAllLabel();
    });

    elements.sidebarToggle.addEventListener("click", () => {
      if (document.body.classList.contains("sidebar-open")) {
        closeSidebar();
      } else {
        openSidebar();
      }
    });
    elements.sidebarBackdrop.addEventListener("click", closeSidebar);
    elements.sidebar.addEventListener("click", (event) => {
      const link = event.target.closest(".chapter-nav-link");
      if (link) {
        const targetId = link.getAttribute("href").slice(1);
        navigationLockUntil = Date.now() + 700;
        setActiveNavigation(targetId);
        closeSidebar();
        window.setTimeout(updateActiveNavigationFromScroll, 720);
      }
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeSidebar();
      }
    });
  }

  function wireNavigationTracking() {
    let framePending = false;
    const scheduleUpdate = () => {
      if (framePending) {
        return;
      }
      framePending = true;
      window.requestAnimationFrame(() => {
        framePending = false;
        updateActiveNavigationFromScroll();
      });
    };
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);
    window.addEventListener("hashchange", scheduleUpdate);
    updateActiveNavigationFromScroll();
  }

  function updateStats() {
    const entries = chapters.flatMap((chapter) => chapter.entries);
    const itemCount = entries.length;
    const formulaCount = entries.filter((entry) => ["formula", "method"].includes(entry.type)).length;
    document.getElementById("stat-items").textContent = String(itemCount);
    document.getElementById("stat-formulas").textContent = String(formulaCount);
    document.getElementById("stat-chapters").textContent = String(chapters.length);
  }

  function initialize() {
    buildNavigation();
    buildContent();
    wireEvents();
    wireNavigationTracking();
    updateStats();
    updateExpandAllLabel();
    applyFilters();
  }

  initialize();
})();
