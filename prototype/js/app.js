// Роутер прототипа: экран = #/id. Состояние сценария хранится в localStorage.
const SCREENS = {};       // id -> { title, group, html(state), mount?(root, state), dark? }
const GROUPS = [];

function screen(id, def) {
  SCREENS[id] = def;
  if (def.group && !GROUPS.includes(def.group)) GROUPS.push(def.group);
}

const DEFAULT_STATE = {
  goal: null,            // sell | buy | own
  onboarded: false,
  tab: "sell",           // вкладка на главной
  sold: false,           // продажа уже прошла (контент после продажи)
  sellMode: "ks",        // ks — Комфортная сделка, sam — самостоятельно
  priceMode: 1,          // 0 быстрее, 1 по рынку, 2 дороже
  stage: null,
  life: [],
  remont: [],
  repairPhoto: false,
  brigades: [],
  services: ["prep", "floor"],
  sheet: "",             // открытая шторка поверх экрана (accuracy — «Высокая точность»)
};
const SHEETS = {};

let state = load();
function load() {
  // ?s={...} в адресе подставляет состояние (для скриншотов и ссылок на конкретный вариант)
  const q = new URLSearchParams(location.search).get("s");
  try { return { ...DEFAULT_STATE, ...JSON.parse(q || localStorage.getItem("moydom-state") || "{}") }; }
  catch { return { ...DEFAULT_STATE }; }
}
function save() { try { localStorage.setItem("moydom-state", JSON.stringify(state)); } catch {} }
function set(patch, rerender = true) { state = { ...state, ...patch }; save(); if (rerender) render(true); }

const historyStack = [];
function go(id) {
  if (id === "back") { history.length > 1 ? history.back() : (location.hash = "#/start"); return; }
  if (!id) return;
  location.hash = "#/" + id;
}

let currentId = null;
let sheetNav = false; // переход из пульта сразу в состояние с открытой шторкой
function render(keepScroll = false) {
  const id = (location.hash.replace(/^#\/?/, "") || (state.onboarded ? "home" : "start")).split("?")[0];
  const def = SCREENS[id] || SCREENS.start;
  const phone = document.querySelector(".phone");
  const old = phone.querySelector(".screen");
  const scroll = keepScroll && id === currentId && old ? old.scrollTop : 0;
  phone.querySelectorAll(".screen").forEach((n) => n.remove());
  const root = document.createElement("div");
  root.className = "screen" + (def.dark ? " dark" : "");
  root.innerHTML = def.html(state);
  phone.prepend(root);
  phone.querySelectorAll(".bs-wrap").forEach((n) => n.remove());
  if (SHEETS[state.sheet]) {
    const wrap = document.createElement("div");
    wrap.className = "bs-wrap" + (currentId === id && def._sheetWas === state.sheet ? "" : " enter");
    wrap.innerHTML = SHEETS[state.sheet](state);
    phone.append(wrap);
  }
  def._sheetWas = state.sheet;
  phone.classList.toggle("dark-ui", !!def.dark);
  phone.classList.toggle("no-ind", !!def.noInd);
  root.scrollTop = scroll;
  currentId = id;
  def.mount && def.mount(root, state);
  heroZoom(root);
  renderPult(id);
}

// Пульт управления: все экраны и их ключевые состояния списком в порядке сценария
const GROUP_ORDER = ["Точки входа", "До онбординга", "Онбординг", "Мой дом", "Примерить ремонт"];
const VARIANTS = {
  home: [
    ["Главная: продать", { tab: "sell", sold: false, goal: "sell", onboarded: true, sheet: "" }],
    ["Высокая точность", { tab: "sell", sold: false, goal: "sell", onboarded: true, sheet: "accuracy" }],
    ["Главная: после продажи", { tab: "sell", sold: true, goal: "sell", onboarded: true, sheet: "" }],
    ["Главная: купить", { tab: "buy", goal: "buy", onboarded: true, sheet: "" }],
    ["Главная: владеть", { tab: "own", goal: "own", onboarded: true, sheet: "" }],
  ],
  "rr-editor": [
    ["Редактор: генерация", { rrPhase: "loading", rrCost: false }],
    ["Редактор: готово", { rrPhase: "ready", rrCost: false }],
    ["Редактор: стоимость", { rrPhase: "ready", rrCost: true }],
  ],
};
const COLORS = [["silver", "Silver", "#e3e4e6"], ["black", "Black", "#2b2c2f"], ["glacier", "Glacier", "#c9d6e0"], ["burgundy", "Burgundy", "#6a2a33"]];

function entries() {
  const groups = [...GROUP_ORDER.filter((g) => GROUPS.includes(g)), ...GROUPS.filter((g) => !GROUP_ORDER.includes(g))];
  const list = [];
  groups.forEach((g) => Object.entries(SCREENS).filter(([, d]) => d.group === g && !d.hidden).forEach(([id, d]) => {
    (VARIANTS[id] || [[d.title, null]]).forEach(([title, patch]) => list.push({ id, title, patch, group: g }));
  }));
  return list;
}
const isOn = (e, id) => e.id === id && (!e.patch || Object.entries(e.patch).every(([k, v]) => state[k] === v));
function activeIndex(list, id) { return list.findIndex((e) => isOn(e, id)); }

function openEntry(e) {
  if (!e) return;
  if (e.patch) { state = { ...state, ...e.patch }; save(); sheetNav = !!state.sheet && location.hash !== "#/" + e.id; }
  if (location.hash === "#/" + e.id) render(); else go(e.id);
}
function step(dir) {
  const list = entries();
  let i = activeIndex(list, currentId);
  if (i < 0) i = list.findIndex((e) => e.id === currentId);
  openEntry(list[Math.max(0, Math.min(list.length - 1, i + dir))]);
}

let thumbsBuilt = false;
function buildThumbs() {
  const box = document.querySelector(".pult-screens");
  if (!box) return;
  const list = entries();
  let html = "", g = null;
  list.forEach((e, i) => {
    if (e.group !== g) { if (g) html += "</div>"; g = e.group; html += `<h2>${g}</h2><div class="pgrid">`; }
    const def = SCREENS[e.id];
    let inner = "";
    try {
      const st = { ...state, ...(e.patch || {}) };
      inner = def.html(st) + (e.patch && SHEETS[e.patch.sheet] ? `<div class="bs-wrap">${SHEETS[e.patch.sheet](st)}</div>` : "");
    } catch { inner = ""; }
    html += `<div class="thumb" role="button" tabindex="0" data-i="${i}" title="${e.title}"><div class="mini"><div class="scale"><div class="screen${def.dark ? " dark" : ""}">${inner}</div></div></div><span>${e.title}</span></div>`;
  });
  box.innerHTML = html + (g ? "</div>" : "");
  box.querySelectorAll(".thumb").forEach((b) => {
    b.addEventListener("click", () => openEntry(list[+b.dataset.i]));
    b.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openEntry(list[+b.dataset.i]); } });
  });
  scaleThumbs();
  thumbsBuilt = true;
}
function scaleThumbs() {
  document.querySelectorAll(".pult .mini").forEach((m) => {
    const sc = m.querySelector(".scale");
    if (sc && m.clientWidth) sc.style.transform = `scale(${m.clientWidth / 375})`;
  });
}

// Хранилище может быть недоступно (встроенный просмотр) — тогда цвет по умолчанию
function deviceColor() { try { return localStorage.getItem("moydom-device") || "silver"; } catch { return "silver"; } }

function renderCtl() {
  const ctl = document.querySelector(".pult-ctl");
  if (!ctl) return;
  const color = deviceColor();
  const seg = (items, cur) => `<div class="seg">${items.map(([v, t, attr]) => `<button class="${v === cur ? "on" : ""}" ${attr}>${t}</button>`).join("")}</div>`;
  ctl.innerHTML = `
    <span class="lbl">Цель</span>${seg([["sell", "Продать"], ["buy", "Купить"], ["own", "Владеть"]].map(([v, t]) => [v, t, `data-ctl='${JSON.stringify({ goal: v, tab: v })}'`]), state.tab)}
    <span class="lbl">Продажа</span>${seg([[false, "До", `data-ctl='{"sold":false}'`], [true, "После", `data-ctl='{"sold":true}'`]], !!state.sold)}
    <span class="lbl">Корпус</span>${seg(COLORS.map(([v, t, c]) => [v, `<i class="sw" style="background:${c}"></i>${t}`, `data-color="${v}"`]), color)}
    <span></span><div><button class="reset">Сбросить сценарий</button></div>`;
}

function renderPult(id) {
  const list = entries();
  const i = activeIndex(list, id);
  const now = document.querySelector(".pult-now");
  if (now) now.textContent = (i >= 0 ? `${i + 1} из ${list.length} · ${list[i].title}` : (SCREENS[id] || {}).title || "");
  if (!thumbsBuilt) buildThumbs();
  document.querySelectorAll(".pult .thumb").forEach((b) => b.classList.toggle("on", +b.dataset.i === i));
  renderCtl();
}

function applyDevice() {
  const d = document.querySelector(".device");
  if (d) d.dataset.color = deviceColor();
}
function fitDevice() {
  // В узком окне рамка делит ширину с пультом: оставляем пульту не меньше 220px
  const kw = innerWidth <= 860 ? (innerWidth - 32 - 16 - 220) / 438 : 1;
  const k = Math.max(0.5, Math.min(1, (innerHeight - 48) / 906, kw));
  document.documentElement.style.setProperty("--k", k.toFixed(3));
  // На телефоне экран в макетной ширине 375 масштабируется под ширину устройства целиком
  document.documentElement.style.setProperty("--m", (innerWidth / 375).toFixed(4));
}

// Фон шапки живой: при прокрутке вниз плавно приближается и уезжает медленнее контента,
// при оттягивании вниз (iOS) — растягивается, не открывая пустоты сверху.
function heroZoom(root) {
  const img = root.querySelector(".hero .hero-img");
  if (!img) return;
  const upd = () => {
    const y = root.scrollTop;
    img.style.transform = y < 0
      ? `translateY(${y}px) scale(${1 - y / 300})`
      : `translateY(${y * 0.35}px) scale(${1 + Math.min(y, 400) / 1600})`;
  };
  root.addEventListener("scroll", upd, { passive: true });
  upd();
}

let toastTimer;
function toast(text) {
  const t = document.querySelector(".toast");
  t.textContent = text;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 2200);
}

// Делегирование кликов: data-go — переход, data-toast — заглушка, data-set — изменить состояние.
document.addEventListener("click", (e) => {
  const clr = e.target.closest("[data-clear]");
  if (clr && clr.closest(".phone")) {
    e.preventDefault();
    const inp = clr.closest(".input").querySelector("input");
    inp.value = ""; inp.focus(); inp.dispatchEvent(new Event("input", { bubbles: true }));
    return;
  }
  const acc = e.target.closest("[data-acc]");
  if (acc && acc.closest(".phone")) { acc.classList.toggle("open"); acc.setAttribute("aria-expanded", acc.classList.contains("open")); return; }
  const el = e.target.closest("[data-go],[data-toast],[data-set]");
  if (!el || !el.closest(".phone")) return;
  if (el.dataset.set) {
    const patch = JSON.parse(el.dataset.set);
    set(patch);
  }
  if (el.dataset.toast) toast(el.dataset.toast);
  if (el.dataset.go) { if (state.sheet) { state.sheet = ""; save(); } go(el.dataset.go); }
});

// Крестик в поле виден, только когда в поле что-то введено
document.addEventListener("input", (e) => {
  const lab = e.target.closest(".phone .input");
  if (lab) lab.classList.toggle("empty", !e.target.value);
  if (e.target.matches("[data-suggest]")) suggest(e.target);
});

// Подсказки адреса при наборе (тестовые адреса, без сервера)
const ADDRESSES = [
  "Санкт-Петербург, Проспект Славы, 51", "Санкт-Петербург, Проспект Славы, 5", "Санкт-Петербург, Проспект Славы, 15к2",
  "Санкт-Петербург, Невский проспект, 28", "Санкт-Петербург, Невский проспект, 114", "Санкт-Петербург, улица Марата, 12",
  "Санкт-Петербург, Московский проспект, 73", "Москва, улица Лубянка, 13", "Москва, Ломоносовский проспект, 43",
  "Москва, Последний переулок, 11", "Москва, улица Байкальская, 247", "Москва, Профсоюзная улица, 56",
];
function suggest(inp) {
  const box = inp.closest(".addr-field")?.querySelector(".suggest");
  if (!box) return;
  const q = inp.value.trim().toLowerCase().replace(/ё/g, "е");
  const words = q.split(/[\s,]+/).filter(Boolean);
  const list = words.length ? ADDRESSES.filter((a) => { const t = a.toLowerCase().replace(/ё/g, "е"); return words.every((w) => t.includes(w)); }).slice(0, 5) : [];
  box.hidden = !list.length || (list.length === 1 && list[0] === inp.value);
  box.innerHTML = list.map((a) => `<button type="button" data-pick="${a}">${a}</button>`).join("");
}
document.addEventListener("mousedown", (e) => {
  const b = e.target.closest(".phone [data-pick]");
  if (!b) return;
  e.preventDefault();
  const inp = b.closest(".addr-field").querySelector("input");
  inp.value = b.dataset.pick; inp.closest(".input").classList.remove("empty");
  b.parentElement.hidden = true;
});
document.addEventListener("focusout", (e) => {
  if (e.target.matches?.("[data-suggest]")) setTimeout(() => { const box = e.target.closest(".addr-field")?.querySelector(".suggest"); if (box) box.hidden = true; }, 0);
});

// Шторка живёт поверх своего экрана: при переходе на другой экран закрываем её
window.addEventListener("hashchange", () => {
  if (state.sheet && !sheetNav) { state.sheet = ""; save(); }
  sheetNav = false;
  render();
});
window.addEventListener("DOMContentLoaded", () => {
  const pult = document.querySelector(".pult");
  pult.addEventListener("click", (e) => {
    const b = e.target.closest("[data-step],[data-ctl],[data-color],.reset");
    if (!b) return;
    if (b.dataset.step) step(+b.dataset.step);
    else if (b.dataset.ctl) { state = { ...state, ...JSON.parse(b.dataset.ctl), onboarded: true }; save(); if (location.hash === "#/home") render(); else go("home"); }
    else if (b.dataset.color) { try { localStorage.setItem("moydom-device", b.dataset.color); } catch {} applyDevice(); renderCtl(); }
    else { state = { ...DEFAULT_STATE }; save(); thumbsBuilt = false; if (location.hash === "#/start") render(); else go("start"); }
  });
  document.addEventListener("keydown", (e) => {
    if (e.target.closest("input,textarea") || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === "ArrowRight") { e.preventDefault(); step(1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); }
  });
  window.addEventListener("resize", () => { fitDevice(); scaleThumbs(); });
  applyDevice(); fitDevice();
  render();
});
