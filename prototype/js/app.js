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
};

let state = load();
function load() {
  // ?s={...} в адресе подставляет состояние (для скриншотов и ссылок на конкретный вариант)
  const q = new URLSearchParams(location.search).get("s");
  try { return { ...DEFAULT_STATE, ...JSON.parse(q || localStorage.getItem("moydom-state") || "{}") }; }
  catch { return { ...DEFAULT_STATE }; }
}
function save() { localStorage.setItem("moydom-state", JSON.stringify(state)); }
function set(patch, rerender = true) { state = { ...state, ...patch }; save(); if (rerender) render(true); }

const historyStack = [];
function go(id) {
  if (id === "back") { history.length > 1 ? history.back() : (location.hash = "#/start"); return; }
  if (!id) return;
  location.hash = "#/" + id;
}

let currentId = null;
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
  phone.classList.toggle("dark-ui", !!def.dark);
  root.scrollTop = scroll;
  currentId = id;
  def.mount && def.mount(root, state);
  renderMap(id);
}

// Порядок разделов в карте экранов и состояния главной, на которые можно перейти сразу
const GROUP_ORDER = ["До онбординга", "Онбординг", "Мой дом", "Примерить ремонт"];
const HOME_STATES = [
  ["Продать — до продажи", { tab: "sell", sold: false }],
  ["Продать — после продажи", { tab: "sell", sold: true }],
  ["Купить", { tab: "buy" }],
  ["Владеть", { tab: "own" }],
];

function renderMap(activeId) {
  const map = document.querySelector(".map nav");
  if (!map) return;
  const groups = [...GROUP_ORDER.filter((g) => GROUPS.includes(g)), ...GROUPS.filter((g) => !GROUP_ORDER.includes(g))];
  map.innerHTML = groups.map((g) => `<h2>${g}</h2>` + Object.entries(SCREENS)
    .filter(([, d]) => d.group === g && !d.hidden)
    .map(([id, d]) => {
      if (id !== "home") return `<a href="#/${id}" class="${id === activeId ? "on" : ""}">${d.title}</a>`;
      return HOME_STATES.map(([t, patch]) => {
        const on = activeId === "home" && Object.entries(patch).every(([k, v]) => state[k] === v);
        return `<a href="#/home" class="${on ? "on" : ""}" data-map-set='${JSON.stringify({ ...patch, onboarded: true })}'>Главная: ${t}</a>`;
      }).join("");
    }).join("")).join("");
  map.querySelectorAll("[data-map-set]").forEach((a) => a.addEventListener("click", (e) => {
    e.preventDefault();
    state = { ...state, ...JSON.parse(a.dataset.mapSet) }; save();
    if (location.hash === "#/home") render(); else go("home");
  }));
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
  const el = e.target.closest("[data-go],[data-toast],[data-set]");
  if (!el || !el.closest(".phone")) return;
  if (el.dataset.set) {
    const patch = JSON.parse(el.dataset.set);
    set(patch);
  }
  if (el.dataset.toast) toast(el.dataset.toast);
  if (el.dataset.go) go(el.dataset.go);
});

window.addEventListener("hashchange", () => render());
window.addEventListener("DOMContentLoaded", () => {
  document.querySelector(".map .reset").addEventListener("click", (e) => {
    e.preventDefault();
    state = { ...DEFAULT_STATE }; save(); go("start"); render();
  });
  render();
});
