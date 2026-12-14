/* 12월 블로그 연계. 개인 입력이나 결과값을 수집하지 않는다. */
(() => {
  "use strict";
  const guide = {"site": "tools", "publisher": "머니가이드랩", "title": "12월 자동차세, 정기분과 연납은 어떻게 다를까?", "text": "고지서에서 납부 대상과 기간을 확인하는 방법을 정리했습니다.", "article": "auto_tax", "anchor": "#resultCard", "start": "2026-12-14T00:00:00+09:00", "affiliate": false, "url": "https://money.niceluckydays.com/2026/12/12-2-16-2000cc-26-0.html"};
  const start = Date.parse(guide.start);
  const stop = Date.parse("2026-12-28T00:00:00+09:00");
  const anchor = document.querySelector(guide.anchor);
  if (!anchor || document.getElementById("nld-reading") || Date.now() >= stop) return;

  const card = document.createElement("aside");
  card.id = "nld-reading";
  card.setAttribute("aria-label", "관련 블로그 글");
  card.hidden = true;

  const child = (tag, parent, text) => {
    const el = document.createElement(tag);
    if (text) el.textContent = text;
    parent.appendChild(el);
    return el;
  };
  let imageReady = !guide.affiliate;
  let done = false;
  let shown = false;
  let opened = false;
  const active = () => Date.now() >= start && Date.now() < stop;
  const sync = () => {
    const show = done && active() && imageReady;
    card.hidden = !show || (guide.affiliate && !getComputedStyle(card.firstChild).getPropertyValue("--u"));
  };
  function track(name) {
    if (!active() || typeof window.gtag !== "function") return;
    try {
      window.gtag("event", name, {
        guide_site: guide.site, guide_article: guide.article,
        page_location: location.origin + location.pathname
      });
    } catch (_) { /* 분석 도구와 무관하게 원래 기능과 링크는 동작한다. */ }
  }
  function view() {
    if (!shown && !card.hidden && !document.hidden) {
      shown = true;
      track("nld_guide_view");
    }
  }
  function finish() {
    if (!done && active()) track("nld_tool_done");
    done = true;
    sync();
  }
  function clear() {
    done = shown = opened = false;
    sync();
  }
  if (guide.affiliate) {
    const note = child("div", card);
    note.className = "nld-disclosure";
    note.setAttribute("role", "img");
    note.setAttribute("aria-label", "이 게시물은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.");
    for (let i = 0; i < 3; i++) child("span", note);
    const picture = new Image();
    picture.onload = () => {
      imageReady = picture.naturalWidth === 1748 && picture.naturalHeight === 72;
      sync();
    };
    picture.src = "reading-disclosure.png";
  }
  const url = new URL(guide.url);
  url.searchParams.set("utm_source", guide.site + ".niceluckydays.com");
  url.searchParams.set("utm_medium", "referral");
  url.searchParams.set("utm_campaign", "reading_dec26");
  url.searchParams.set("utm_content", guide.article);
  const link = child("a", card);
  link.href = url.href;
  link.rel = guide.affiliate ? "sponsored nofollow noopener noreferrer" : "noopener noreferrer";
  link.target = "_blank";
  child("small", link, guide.publisher + (guide.affiliate ? "  ·  제휴 글" : "  ·  관련 글"));
  child("strong", link, guide.title);
  child("span", link, guide.text);
  child("em", link, "블로그에서 읽기  ↗");
  function open() {
    if (opened || card.hidden || !active()) return;
    view();
    opened = true;
    track("nld_guide_open");
  }
  link.addEventListener("click", open);
  link.addEventListener("auxclick", event => { if (event.button === 1) open(); });
  if (guide.site === "game" || guide.site === "text") anchor.after(card);
  else anchor.appendChild(card);

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting && entry.intersectionRatio >= 0.5)) view();
    }, { threshold: [0.5] });
    observer.observe(card);
  }
  window.addEventListener("pageshow", sync);
  window.addEventListener("load", sync);
  document.addEventListener("visibilitychange", sync);
  for (const date of [start, stop]) {
    const wait = date - Date.now();
    if (wait > 0 && wait < 2147483647) setTimeout(sync, wait + 10);
  }
  const form = document.getElementById("carForm");
  form.addEventListener("submit", event => { if (event.defaultPrevented) finish(); });
  form.addEventListener("input", clear);
  form.addEventListener("click", event => {
    if (event.target.closest('button[type="button"]')) clear();
  });
})();
