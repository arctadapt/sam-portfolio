const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
document.documentElement.classList.add("js");
$("#year").textContent = new Date().getFullYear();

// Tema
$("#theme").addEventListener("click", () => {
  const t = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = t;
  try { localStorage.setItem("theme", t); } catch (e) {}
});

// Menu mobile
const burger = $("#burger"), menu = $("#menu");
const setMenu = (o) => { menu.classList.toggle("open", o); burger.setAttribute("aria-expanded", o); };
burger.addEventListener("click", () => setMenu(!menu.classList.contains("open")));
$$("#menu a").forEach((a) => a.addEventListener("click", () => setMenu(false)));

// Progress bar + garis timeline
const bar = $(".progress"), tl = $(".tl");
const onScroll = () => {
  const h = document.documentElement.scrollHeight - innerHeight;
  bar.style.transform = `scaleX(${h > 0 ? scrollY / h : 0})`;
  const r = tl.getBoundingClientRect();
  tl.style.setProperty("--p", Math.min(1, Math.max(0, (innerHeight * 0.65 - r.top) / r.height)));
};
addEventListener("scroll", onScroll, { passive: true }); onScroll();

// Reveal saat scroll (dengan jeda berurutan antar elemen bersaudara)
const io = new IntersectionObserver((es) => es.forEach((e) => {
  if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
}), { threshold: 0.15 });
$$(".rv").forEach((el) => {
  el.style.setProperty("--d", [...el.parentElement.children].filter((c) => c.classList.contains("rv")).indexOf(el) * 0.09 + "s");
  io.observe(el);
});

// Menu aktif sesuai bagian yang terlihat
const links = $$("#menu a[href^='#']");
const spy = new IntersectionObserver((es) => es.forEach((e) => {
  if (e.isIntersecting) links.forEach((a) => a.classList.toggle("on", a.hash === "#" + e.target.id));
}), { rootMargin: "-45% 0px -50% 0px" });
$$("main section").forEach((s) => spy.observe(s));

// Hitung naik angka statistik
const count = new IntersectionObserver((es) => es.forEach((e) => {
  if (!e.isIntersecting) return; count.unobserve(e.target);
  const el = e.target, n = +el.dataset.n, suf = el.dataset.suf || "";
  if (reduce) { el.textContent = n + suf; return; }
  const t0 = performance.now();
  (function tick(t) {
    const p = Math.min(1, (t - t0) / 1400);
    el.textContent = Math.round(n * (1 - Math.pow(1 - p, 3))) + suf;
    if (p < 1) requestAnimationFrame(tick);
  })(t0);
}), { threshold: 0.6 });
$$("[data-n]").forEach((el) => count.observe(el));

// Terminal: baris diketik satu per satu lalu muncul ringkasan
const lines = $$("#term li"), sum = $("#sum");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function run() {
  if (reduce) { lines.forEach((l) => l.classList.add("in")); sum.classList.add("in"); return; }
  const texts = lines.map((l) => l.dataset.t);
  lines.forEach((l) => (l.textContent = ""));
  await sleep(1100);
  for (let i = 0; i < lines.length; i++) {
    lines[i].classList.add("in", "typing");
    for (const ch of texts[i]) { lines[i].textContent += ch; await sleep(14); }
    lines[i].classList.remove("typing"); await sleep(180);
  }
  sum.classList.add("in");
}
run();

// Detail proyek: isi yang tertutup tidak ikut urutan fokus keyboard.
const projectGrid = $("#project-grid");
const projectCards = $$("#project-grid > .card");
function setProjectOpen(card, open) {
  const button = $(".card-h", card), detail = $(".more", card);
  card.classList.toggle("open", open);
  button.setAttribute("aria-expanded", String(open));
  detail.setAttribute("aria-hidden", String(!open));
  detail.inert = !open;
}
projectCards.forEach((card, index) => {
  const button = $(".card-h", card), detail = $(".more", card);
  detail.id = "project-detail-" + (index + 1);
  button.setAttribute("aria-controls", detail.id);
  setProjectOpen(card, false);
  button.addEventListener("click", () => setProjectOpen(card, !card.classList.contains("open")));
});

// Browser proyek: filter dan halaman, tanpa dependensi eksternal.
if (projectGrid && projectCards.length) {
  const toolbar = $("#project-toolbar"), navigation = $("#project-pages");
  const buttons = $$("[data-project-filter]", toolbar);
  const result = $("#project-result"), pageNumber = $("#project-page-number");
  const previous = $("#project-prev"), next = $("#project-next");
  const compact = matchMedia("(max-width: 860px)");
  const pageSize = () => compact.matches ? 2 : 4;
  let category = "all", page = 0, lastSize = pageSize();
  const animations = new WeakMap();
  const selectedCards = () => projectCards.filter(card => category === "all" || card.dataset.category === category);

  function render(animate = false) {
    const matches = selectedCards(), size = pageSize(), pages = Math.max(1, Math.ceil(matches.length / size));
    page = Math.max(0, Math.min(page, pages - 1));
    const first = page * size, visible = matches.slice(first, first + size), selected = new Set(visible);
    projectCards.forEach(card => {
      animations.get(card)?.cancel();
      card.hidden = !selected.has(card);
      if (card.hidden) setProjectOpen(card, false);
      if (animate && !card.hidden) card.classList.add("in");
    });
    buttons.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.projectFilter === category)));
    result.textContent = matches.length ? `Menampilkan ${first + 1}–${first + visible.length} dari ${matches.length} proyek` : "Tidak ada proyek dalam kategori ini.";
    pageNumber.textContent = `Halaman ${page + 1} / ${pages}`;
    previous.disabled = page === 0;
    next.disabled = page >= pages - 1;
    navigation.hidden = pages <= 1;
    lastSize = size;
    if (animate && !reduce) visible.forEach((card, index) => {
      if (typeof card.animate !== "function") return;
      animations.set(card, card.animate([{opacity: 0, translate: "0 8px"}, {opacity: 1, translate: "0 0"}], {duration: 310, delay: index * 45, easing: "cubic-bezier(.2,.7,.2,1)", fill: "backwards"}));
    });
    onScroll();
    return visible;
  }

  function changePage(delta) {
    page += delta;
    const visible = render(true);
    if (visible[0]) $(".card-h", visible[0]).focus({preventScroll: true});
    if (toolbar.getBoundingClientRect().top < 80) toolbar.scrollIntoView({block: "start", behavior: reduce ? "instant" : "smooth"});
  }
  buttons.forEach(button => button.addEventListener("click", () => {
    category = button.dataset.projectFilter;
    page = 0;
    render(true);
  }));
  previous.addEventListener("click", () => changePage(-1));
  next.addEventListener("click", () => changePage(1));
  compact.addEventListener("change", () => {
    const first = page * lastSize, focusWasInNav = navigation.contains(document.activeElement);
    page = Math.floor(first / pageSize());
    const visible = render(false);
    if (focusWasInNav && (navigation.hidden || document.activeElement.disabled)) {
      (visible[0] ? $(".card-h", visible[0]) : buttons[0]).focus({preventScroll: true});
    }
  });
  const projectCount = $("#project-count"), logCount = $("#term-project-count");
  if (projectCount) projectCount.dataset.n = String(projectCards.length);
  if (logCount) logCount.textContent = String(projectCards.length);
  toolbar.hidden = false;
  render();
}

// Kemiringan halus mengikuti kursor (hanya perangkat dengan mouse)
if (!reduce && matchMedia("(hover: hover)").matches) {
  $$("[data-tilt]").forEach((el) => {
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty("--ry", ((e.clientX - r.left) / r.width - 0.5) * 6 + "deg");
      el.style.setProperty("--rx", (0.5 - (e.clientY - r.top) / r.height) * 6 + "deg");
    });
    el.addEventListener("pointerleave", () => { el.style.setProperty("--rx", "0deg"); el.style.setProperty("--ry", "0deg"); });
  });
}
