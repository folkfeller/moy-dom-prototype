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
  sellMode: "sam",       // ks — Комфортная сделка, sam — самостоятельно (по умолчанию)
  buyStatus: "",         // "", "book" — бронь/проверка, "ks" — покупка с КС
  sellStatus: "",        // "", "ad" — активное объявление, "ks" — под присмотром КС
  priceMode: 1,          // 0 быстрее, 1 по рынку, 2 дороже
  stage: null,
  life: [],
  remont: [],
  repairPhoto: false,
  brigades: [],
  services: ["prep", "floor"],
  imvGoal: "sell",       // цель оценки: sell | ltr (сдать надолго) | str (посуточно)
  imvData: "ok",         // ok | loading | approx | noarea | nosimilar | nosimilar-ks | error
  acc: "high",           // точность: high | limited | photo | few
  blocks: "ok",          // ленты в блоках: ok | loading | empty | error
  night: false,          // шапка «Мой дом»: день или ночь (Хиро-баннер, 8186:100120)
  quizDone: false,       // квиз покупки (экраны 4—6) пройден: на «Купить» появляются чипсы условий
  addrEdit: false,       // экран адреса открыт из оценки (данные жилья заполнены), а не при добавлении нового
  entryFrom: "",         // точка входа, с которой пользователь пришёл в «Мой дом»
  addrPage: 0,           // адрес в шапке «Мой дом» (0, 1; следом идёт добавление нового)
  phState: 0,            // блок «Поиск по фото» на «Купить»: 0 — пусто, 1 — своя подборка, 2 — две подборки
  insured: false,        // полис страхования жилья оформлен (карточка «Страховка активна» во «Владеть»)
  mortgage: false,       // платёж по ипотеке добавлен (блок «Владеть»)
  mortTerm: 10,          // выбранный срок в «Снизить ставку»: 8 | 10 | 15
  mortFill: false,       // форма платежа заполнена
  mortBanks: [1, 1, 0],  // выбранные банки в «Предложения банков»
  ksKbd: false,          // форма КС: открыта клавиатура
  obPassed: [],          // пройденные шаги онбординга (id экранов)
  planDone: [],          // выполненные шаги плана
  sheet: "",             // открытая шторка поверх экрана (accuracy — «Высокая точность»)
};
const SHEETS = {};

const NO_DATA_RESET = { imvData: "ok", blocks: "ok" };
let state = load();
function load() {
  // ?s={...} в адресе подставляет состояние (для скриншотов и ссылок на конкретный вариант)
  const q = new URLSearchParams(location.search).get("s");
  // Состояния «без данных» (загрузка, пусто, ошибка) включаются только из пульта и не переживают перезагрузку
  try { return { ...DEFAULT_STATE, ...JSON.parse(q || localStorage.getItem("moydom-state") || "{}"), ...(q ? {} : NO_DATA_RESET) }; }
  catch { return { ...DEFAULT_STATE }; }
}
function save() { try { localStorage.setItem("moydom-state", JSON.stringify(state)); } catch {} }
function set(patch, rerender = true) { state = { ...state, ...patch }; save(); if (rerender) render(true); }

function go(id) {
  if (id[0] === "~") { location.replace("#/" + id.slice(1)); return; }
  if (id === "back") { history.length > 1 ? history.back() : (location.hash = "#/start"); return; }
  if (!id) return;
  // Вход в «Мой дом»: в первый раз всегда онбординг, потом — главная
  // Запоминаем точку входа, с которой пришли в «Мой дом»: «Назад» на главной ведёт обратно на неё
  if (id === "my-dom" && SCREENS[currentId]?.group === "Точки входа") { state = { ...state, entryFrom: currentId }; save(); }
  if (id === "entry") id = state.entryFrom && SCREENS[state.entryFrom] ? state.entryFrom : "start";
  if (id === "my-dom") id = state.onboarded ? "home" : "ob-goal";
  location.hash = "#/" + id;
}

// Карточки шагов плана: выполненный шаг перелистывается на следующий, если пользователь сам не листал шаги
let planUser = false, planProg = 0;
function planFirstOpen(ps) { const c = ps.querySelector(".plan-card:not(.done)"); return c ? Math.max(0, c.offsetLeft - 16) : 0; }
function planStepsPosition(root, keepLeft) {
  const ps = root.querySelector(".plan-steps");
  if (!ps) return;
  planProg = Date.now();
  ps.scrollLeft = planUser && keepLeft !== null ? keepLeft : planFirstOpen(ps);
  ps.addEventListener("scroll", () => { if (Date.now() - planProg > 700) planUser = true; }, { passive: true });
}

let currentId = null;
let softIn = ""; // направление свайпа адресов
let heroDir = ""; // направление последнего свайпа шапки: для анимации смены адреса
let sheetNav = false;
let keepData = false; // переход из пульта сразу в состояние без данных — не сбрасывать его // переход из пульта сразу в состояние с открытой шторкой
function render(keepScroll = false) {
  const id = (location.hash.replace(/^#\/?/, "") || (state.onboarded ? "home" : "ob-goal")).split("?")[0];
  const def = SCREENS[id] || SCREENS.start;
  const phone = document.querySelector(".phone");
  const old = phone.querySelector(".screen");
  const scroll = keepScroll && id === currentId && old ? old.scrollTop : 0;
  const oldPlan = keepScroll && id === currentId && old ? old.querySelector(".plan-steps") : null, planLeft = oldPlan ? oldPlan.scrollLeft : 0;
  const oldSeg = old ? old.querySelector(".segments") : null, segFrom = oldSeg && id === currentId ? oldSeg.dataset.i : null;
  phone.querySelectorAll(".screen").forEach((n) => n.remove());
  const root = document.createElement("div");
  root.className = "screen" + (def.dark ? " dark" : "");
  root.innerHTML = def.html(state);
  if (currentId && currentId !== id && root.querySelector(".purchase-step")) {
    const flow = obFlow(state);
    const previous = flow.indexOf(currentId);
    if (previous >= 0) root.dataset.quizMotion = previous < flow.indexOf(id) ? "forward" : "back";
  }
  phone.prepend(root);
  phone.querySelectorAll(".bs-wrap, .floating.pinned").forEach((n) => n.remove());
  // Нижняя панель с кнопками всегда пришита к низу экрана телефона: выносим её из прокрутки,
  // а экрану добавляем отступ снизу на её высоту (sticky внутри масштаба вёл себя нестабильно)
  const fl = root.querySelector(".floating");
  if (fl) {
    fl.classList.add("pinned"); phone.append(fl);
    const pad = () => { const last = root.firstElementChild; if (last) last.style.paddingBottom = fl.offsetHeight + "px"; };
    pad(); requestAnimationFrame(pad);
  }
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
  planStepsPosition(root, oldPlan ? planLeft : null);
  currentId = id;
  if (["ob-buy-terms", "ob-stage", "ob-life", "ob-remont", "ob-district"].includes(id) && state.goal === "buy" && !state.quizDone) {
    set({ buyQuizResume: id }, false);
  }
  const planRail = root.querySelector(".plan-steps");
  if (planRail) bindQuizDrag(planRail);
  def.mount && def.mount(root, state);
  heroZoom(root);
  // Плавный переезд белой плашки вкладок со старого места на новое
  const segInd = root.querySelector(".segments .seg-ind");
  if (segInd && segFrom !== null && segFrom !== segInd.parentElement.dataset.i && !heroDir) {
    const to = segInd.style.getPropertyValue("--i");
    segInd.style.transition = "none"; segInd.style.setProperty("--i", segFrom);
    void segInd.offsetWidth;
    segInd.style.transition = ""; segInd.style.setProperty("--i", to);
  }
  if (softIn) { root.querySelectorAll(".hero-cta, .segments, .sheet-body").forEach((n) => n.classList.add("stage-" + softIn)); softIn = ""; }
  if (heroDir) { root.querySelector(".hero .geo, .hero .hero-title")?.parentElement.classList.add("slide-" + heroDir); heroDir = ""; }
  renderPult(id);
}

// Мягкая перерисовка: шапка, тело и нижняя панель экрана обновляются на месте, без моргания всего экрана
function softRender() {
  const phone = document.querySelector(".phone"), old = phone.querySelector(".screen"), def = SCREENS[currentId];
  const wrap = old && old.firstElementChild;
  if (!def || !wrap) return render(true);
  const tmp = document.createElement("div");
  tmp.innerHTML = def.html(state);
  const nw = tmp.firstElementChild;
  const cards = wrap.querySelector(".goal-cards"), left = cards ? cards.scrollLeft : 0;
  for (const sel of [".ob-top", ".ob-body"]) { const a = wrap.querySelector(sel), b = nw.querySelector(sel); if (a && b) a.replaceWith(b); }
  const fl = phone.querySelector(".floating.pinned"), nf = nw.querySelector(".floating");
  if (fl && nf) { nf.classList.add("pinned"); fl.replaceWith(nf); }
  const c2 = wrap.querySelector(".goal-cards"); if (c2) c2.scrollLeft = left;
  thumbsBuilt = false; renderPult(currentId);
}

// Пульт управления: все экраны и их ключевые состояния списком в порядке сценария
const GROUP_ORDER = ["Точки входа", "До онбординга", "Онбординг", "Квиз покупки", "Мой дом", "Комфортная сделка", "Оплата ЖКХ", "Проверка жилья", "Ипотека", "Поиск по фото", "Выдача и карточка", "Бронирование", "Ассистент", "Купить: после сделки", "Страхование жилья", "Страхование ипотеки", "Продать: новые состояния", "Примерить ремонт"];
const VARIANTS = {
  "mort-refi": [
    ["Срок 10 лет", { mortTerm: 10, sheet: "" }],
    ["Срок 8 лет", { mortTerm: 8, sheet: "" }],
    ["Срок 15 лет", { mortTerm: 15, sheet: "" }],
    ["Расходы на переход", { mortTerm: 10, sheet: "mortCosts" }],
  ],
  "mort-add": [
    ["Форма пустая", { mortFill: false }],
    ["Форма заполнена", { mortFill: true }],
  ],
  "ob-buy-terms": [["Условия покупки", { goal: "buy", sellingToo: false }], ["Условия покупки с продажей", { goal: "buy", sellingToo: true }]],
  "ob-sell-terms": [["Условия продажи", { goal: "sell" }]],
  "ob-stage": [["Этап продажи", { goal: "sell" }], ["Этап покупки", { goal: "buy", sellingToo: false }], ["Этап покупки с продажей", { goal: "buy", sellingToo: true }]],
  "ks-form": [
    ["Форма заявки КС на продажу", { ksKbd: false, ksFor: "sell" }],
    ["Форма заявки КС на покупку", { ksKbd: false, ksFor: "buy" }],
    ["Форма заявки КС: ввод номера", { ksKbd: true }],
  ],
  home: [
    ["Главная: продать", { tab: "sell", sold: false, goal: "sell", onboarded: true, sheet: "", sellStatus: "" }],
    ["Высокая точность", { tab: "sell", sold: false, goal: "sell", onboarded: true, sheet: "accuracy" }],
    ["Продать: активное объявление", { tab: "sell", sold: false, goal: "sell", onboarded: true, sheet: "", sellStatus: "ad" }],
    ["Продать: под присмотром КС", { tab: "sell", sold: false, goal: "sell", onboarded: true, sheet: "", sellStatus: "ks" }],
    ["Главная: после продажи", { tab: "sell", sold: true, goal: "sell", onboarded: true, sheet: "" }],
    ["Главная: купить", { tab: "buy", goal: "buy", onboarded: true, quizDone: false, sheet: "", buyStatus: "", buyDealDone: false }],
    ["Главная: купить после квиза", { tab: "buy", goal: "buy", onboarded: true, quizDone: true, sheet: "", buyStatus: "", buyDealDone: false }],
    ["Купить: поиск по фото, своя подборка", { tab: "buy", goal: "buy", onboarded: true, quizDone: true, sheet: "", phState: 1 }],
    ["Купить: поиск по фото, две подборки", { tab: "buy", goal: "buy", onboarded: true, quizDone: true, sheet: "", phState: 2 }],
    ["Купить: мои проверки, проверяются", { tab: "buy", goal: "buy", onboarded: true, quizDone: true, sheet: "", chkFilter: "wait" }],
    ["Купить: бронь и проверка", { tab: "buy", goal: "buy", onboarded: true, quizDone: true, sheet: "", buyStatus: "book", buyDealDone: false }],
    ["Купить: с Комфортной сделкой", { tab: "buy", goal: "buy", onboarded: true, quizDone: true, sheet: "", buyStatus: "ks", buyDealDone: false }],
    ["Главная: владеть", { tab: "own", goal: "own", onboarded: true, sheet: "", mortgage: false, hasAddress: true }],
    ["Владеть: ипотека добавлена", { tab: "own", goal: "own", onboarded: true, sheet: "", mortgage: true, hasAddress: true }],
    ["Владеть: без адреса", { tab: "own", goal: "own", onboarded: true, sheet: "", hasAddress: false }],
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
    (VARIANTS[id] || [[d.title, d.group === "Квиз покупки" ? { goal: "buy" } : null]]).forEach(([title, patch]) => list.push({ id, title, patch, group: g }));
  }));
  return list;
}
const isOn = (e, id) => e.id === id && (!e.patch || Object.entries(e.patch).every(([k, v]) => state[k] === v));
function activeIndex(list, id) { return list.findIndex((e) => isOn(e, id)); }

function openEntry(e) {
  if (!e) return;
  setPultOpen(false);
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
    html += `<div class="thumb" role="button" tabindex="0" data-i="${i}" title="${e.title}"><div class="mini">${thumbScale(e.id, { ...state, ...(e.patch || {}) })}</div><span>${e.title}</span></div>`;
  });
  box.innerHTML = html + (g ? "</div>" : "");
  box.querySelectorAll(".mini .scale").forEach(pinThumb);
  box.querySelectorAll(".thumb").forEach((b) => {
    b.addEventListener("click", () => openEntry(list[+b.dataset.i]));
    b.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openEntry(list[+b.dataset.i]); } });
  });
  scaleThumbs();
  thumbsBuilt = true;
}
// Превью повторяет телефон: экран, нижняя панель у низа, шторка поверх, полоска iPhone
function thumbScale(id, st) {
  const def = SCREENS[id];
  let inner = "", sheet = "";
  try { inner = def.html(st); sheet = SHEETS[st.sheet] ? `<div class="bs-wrap">${SHEETS[st.sheet](st)}</div>` : ""; } catch { inner = ""; }
  return `<div class="scale${def.dark ? " dark-ui" : ""}"><div class="screen${def.dark ? " dark" : ""}">${inner}</div>${sheet}${def.noInd ? "" : `<i class="home-ind"></i>`}</div>`;
}
function pinThumb(sc) {
  const fl = sc.querySelector(".screen .floating");
  if (fl) { fl.classList.add("pinned"); sc.insertBefore(fl, sc.querySelector(":scope > .bs-wrap, :scope > .home-ind")); }
}
// Миниатюра открытого экрана обновляется вместе с ним
function refreshActiveThumb(i) {
  const t = document.querySelector(`.pult .thumb[data-i="${i}"] .mini`);
  if (!t) return;
  t.innerHTML = thumbScale(currentId, state);
  pinThumb(t.querySelector(".scale"));
  const sc = t.querySelector(".scale");
  if (t.clientWidth) sc.style.transform = `scale(${t.clientWidth / 375})`;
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
    <span class="lbl">Оценка</span>${seg([["sell", "Продать"], ["ltr", "Надолго"], ["str", "Посуточно"]].map(([v, t]) => [v, t, `data-ctl='{"imvGoal":"${v}"}'`]), state.imvGoal)}
    <span class="lbl">Данные</span>${seg([["ok", "Есть"], ["loading", "Загрузка"], ["approx", "Примерно"], ["noarea", "Нет площади"], ["nosimilar", "Нет похожих"], ["nosimilar-ks", "Нет похожих + агент"], ["error", "Ошибка"]].map(([v, t]) => [v, t, `data-ctl='{"imvData":"${v}"}'`]), state.imvData)}
    <span class="lbl">Точность</span>${seg([["high", "Высокая"], ["limited", "Снижена"], ["photo", "Нет фото"], ["few", "Мало похожих"]].map(([v, t]) => [v, t, `data-ctl='{"acc":"${v}"}'`]), state.acc)}
    <span class="lbl">Блоки</span>${seg([["ok", "Есть"], ["loading", "Загрузка"], ["empty", "Пусто"], ["error", "Ошибка"]].map(([v, t]) => [v, t, `data-ctl='{"blocks":"${v}"}'`]), state.blocks)}
    <span class="lbl">Шапка</span>${seg([[false, "День", `data-ctl='{"night":false}'`], [true, "Ночь", `data-ctl='{"night":true}'`]], !!state.night)}
    <span class="lbl">Корпус</span>${seg(COLORS.map(([v, t, c]) => [v, `<i class="sw" style="background:${c}"></i>${t}`, `data-color="${v}"`]), color)}
    <span></span><div><button class="reset pbtn">Начать с начала</button></div>`;
}

function renderPult(id) {
  const list = entries();
  const i = activeIndex(list, id);
  const now = document.querySelector(".pult-now");
  if (now) now.textContent = (i >= 0 ? `${i + 1} из ${list.length} · ${list[i].title}` : (SCREENS[id] || {}).title || "");
  if (!thumbsBuilt) buildThumbs();
  document.querySelectorAll(".pult .thumb").forEach((b) => b.classList.toggle("on", +b.dataset.i === i));
  if (i >= 0) refreshActiveThumb(i);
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
  // Сервисное уведомление — низко, чуть выше полоски iPhone; если внизу закреплена панель с кнопками — над ней
  const fl = document.querySelector(".phone > .floating.pinned");
  t.style.bottom = (fl ? fl.offsetHeight + 8 : 28) + "px";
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
  if (acc && acc.closest(".phone")) {
    const box = acc.closest(".acc-row") || acc;
    box.classList.toggle("open"); acc.setAttribute("aria-expanded", box.classList.contains("open")); return;
  }
  const ps = e.target.closest("[data-pass]");
  if (ps && ps.closest(".phone") && !state.obPassed.includes(ps.dataset.pass)) { state = { ...state, obPassed: [...state.obPassed, ps.dataset.pass] }; save(); }
  // «К следующему шагу» внизу экрана: наверх, к первой карточке плана, которую ещё не выполнили
  const nx = e.target.closest("[data-next-step]");
  if (nx && nx.closest(".phone")) {
    const scr = document.querySelector(".phone .screen"), ps = scr && scr.querySelector(".plan-steps");
    if (scr) scr.scrollTo({ top: 0, behavior: "smooth" });
    if (ps) { planProg = Date.now(); ps.scrollTo({ left: planFirstOpen(ps), behavior: "smooth" }); }
    return;
  }
  const plan = e.target.closest(".phone [data-plan]");
  if (plan) {
    const [goal, index] = plan.dataset.plan.split(":");
    followPlan(goal, Number(index));
    return;
  }
  const el = e.target.closest("[data-go],[data-toast],[data-set]");
  if (!el || !el.closest(".phone")) return;
  if (el.dataset.go === "bk-booked" && state.tab === "buy") {
    completePlanStep("buy", 7);
    set({ buyStatus: "book" }, false);
  }
  if (el.dataset.go === "ks-form") {
    if (!el.dataset.set?.includes('"ksFor"')) set({ ksFor: state.tab === "buy" ? "buy" : "sell", ksOnboarding: false }, false);
  }
  if (el.dataset.go?.startsWith("ob-") && currentId === "ob-filters" && !el.dataset.set?.includes("geoFromFilters")) set({ geoFromFilters: false }, false);
  if (el.dataset.go === "ob-filters" && currentId !== "ob-district-picker" && currentId !== "ob-region-picker") set({ geoFromFilters: false }, false);
  if (el.dataset.go?.startsWith("chk-") && el.getAttribute("aria-label") === "Отправить запрос на проверку" && state.tab === "buy") completePlanStep("buy", 5);
  if (el.dataset.set) {
    const patch = JSON.parse(el.dataset.set);
    // data-soft: меняется только содержимое экрана ниже, без перерисовки всего экрана (цель в онбординге)
    if (el.hasAttribute("data-soft")) { set(patch, false); softRender(); }
    else if (currentId === "home" && patch.tab && patch.tab !== state.tab) { set(patch, false); planUser = false; render(); }
    else set(patch);
  }
  if (el.dataset.toast) toast(el.dataset.toast);
  if (el.dataset.go === "home" && currentId === "sell-deal" && state.sold) completePlanStep("sell", 7);
  if (el.dataset.go) { if (state.sheet) { state.sheet = ""; save(); } go(el.dataset.go); }
});

// Шапку «Мой дом» можно свайпать: между адресами, а после последнего — «Добавить новый адрес»
(function initHeroSwipe() {
  // Шапка следует за пальцем/курсором. Страницы: 0, 1 — адреса, 2 — «Добавить новый» (шапка экрана добавления).
  // На соседний экран переходим после доезда, шапки на обоих экранах совпадают, поэтому без скачка.
  let sx = null, sy = 0, dragging = false, swiped = false, track = null, w = 1, cur = 0;
  const hero = (t) => t.closest && t.closest(".phone .hero.swipeable, .phone .hero.addnew");
  const curPage = () => (document.querySelector(".phone .hero.addnew") ? 2 : state.addrPage === 1 ? 1 : 0);
  const to = (pg) => { if (track) { track.style.transition = ""; track.style.transform = `translateX(${-pg * 100}%)`; } };
  document.addEventListener("dragstart", (e) => { if (hero(e.target)) e.preventDefault(); });
  document.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    const h = hero(e.target);
    sx = h ? e.clientX : null; sy = e.clientY; swiped = false; dragging = false;
    track = h ? h.querySelector(".geo-track") : null; cur = curPage();
    w = track ? track.parentElement.offsetWidth || 1 : 1;
  });
  document.addEventListener("pointermove", (e) => {
    if (sx === null) return;
    const dx = e.clientX - sx, dy = e.clientY - sy;
    if (!dragging) { if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy) * 1.2) dragging = true; else return; }
    if (!track) return;
    let off = dx;
    if ((cur === 0 && dx > 0) || (cur === 2 && dx < 0)) off = dx * 0.3; // упор в край
    track.style.transition = "none";
    track.style.transform = `translateX(${-cur * w + off}px)`;
  });
  const end = (e) => {
    if (sx === null) return;
    const dx = e.clientX - sx, dy = e.clientY - sy; sx = null;
    if (!dragging || Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy) * 1.2) { to(cur); return; }
    swiped = true;
    const next = Math.max(0, Math.min(2, cur + (dx < 0 ? 1 : -1)));
    to(next);
    if (next === cur) return;
    const dir = dx < 0 ? "l" : "r", low = () => document.querySelectorAll(".phone .hero .segments, .phone .hero .hero-cta, .phone .sheet-body");
    // Низ экрана уезжает против движения и въезжает с противоположной стороны, как при смене этапа
    low().forEach((n) => { n.style.transition = "transform .14s ease-out, opacity .14s ease-out"; n.style.transform = `translateX(${dx < 0 ? -40 : 40}px)`; n.style.opacity = "0"; });
    const setDots = (p) => document.querySelectorAll(".phone .hero .dots i").forEach((d, i) => d.classList.toggle("on", i === p));
    setTimeout(() => {
      if (cur === 2) { state = { ...state, addrPage: 1 }; save(); softIn = dir; go("home"); }
      else if (next === 2) { softIn = dir; go("new-address"); }
      else {
        state = { ...state, addrPage: next }; save(); setDots(next);
        low().forEach((n) => { n.style.transition = ""; n.style.transform = ""; n.style.opacity = ""; n.classList.remove("stage-l", "stage-r"); void n.offsetWidth; n.classList.add("stage-" + dir); });
      }
    }, 130);
  };
  document.addEventListener("pointerup", end);
  document.addEventListener("pointercancel", (e) => { if (dragging) end(e); else sx = null; });
  // Протягивание не должно нажимать кнопки под пальцем
  document.addEventListener("click", (e) => { if (swiped) { swiped = false; e.stopPropagation(); e.preventDefault(); } }, true);
})();

// Крестик в поле виден, только когда в поле что-то введено
document.addEventListener("input", (e) => {
  const lab = e.target.closest(".phone .input");
  if (lab) lab.classList.toggle("empty", !e.target.value);
  if (e.target.matches("[data-suggest]")) suggest(e.target);
  const key = e.target.dataset.quizValue;
  if (key && e.target.closest(".phone")) set({ [key]: e.target.value }, false);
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
  inp.value = b.dataset.pick; inp.dispatchEvent(new Event("input", { bubbles: true }));
  b.parentElement.hidden = true;
});
document.addEventListener("focusout", (e) => {
  if (e.target.matches?.("[data-suggest]")) setTimeout(() => { const box = e.target.closest(".addr-field")?.querySelector(".suggest"); if (box) box.hidden = true; }, 0);
});

// Шторка живёт поверх своего экрана: при переходе на другой экран закрываем её
window.addEventListener("hashchange", () => {
  if (state.sheet && !sheetNav) { state.sheet = ""; save(); }
  // При переходе по сценарию оценка и ленты всегда с данными; другие состояния — только из пульта
  if (!keepData && (state.imvData !== "ok" || state.blocks !== "ok")) { state = { ...state, ...NO_DATA_RESET }; save(); thumbsBuilt = false; }
  sheetNav = false; keepData = false; planUser = false;
  render();
});
// «Начать с начала»: сбрасываем весь прогресс и открываем случайную точку входа
function restart() {
  state = { ...DEFAULT_STATE }; save(); thumbsBuilt = false;
  const pool = ENTRY.map(([id]) => id).filter((id) => "#/" + id !== location.hash);
  setPultOpen(false);
  go(pool[Math.floor(Math.random() * pool.length)]);
}

// Мобильный пульт: шторка сверху. Открывается нажатием на язычок или протягиванием вниз,
// закрывается язычком внизу шторки, нажатием на затемнение или выбором экрана.
function setPultOpen(open) {
  document.body.classList.toggle("pult-open", open);
  const pull = document.querySelector(".pult-pull"), scrim = document.querySelector(".pult-scrim");
  if (pull) pull.setAttribute("aria-expanded", open);
  if (scrim) scrim.hidden = !open;
  if (open) { const a = document.querySelector(".pult .thumb.on"); a && a.scrollIntoView({ block: "center" }); }
}
function initPultPull() {
  const pull = document.querySelector(".pult-pull");
  if (!pull) return;
  let y0 = null;
  pull.addEventListener("pointerdown", (e) => { y0 = e.clientY; pull.setPointerCapture(e.pointerId); });
  pull.addEventListener("pointermove", (e) => { if (y0 !== null && e.clientY - y0 > 24) { y0 = null; setPultOpen(true); } });
  pull.addEventListener("pointerup", () => { if (y0 !== null) setPultOpen(true); y0 = null; });
  document.querySelector(".pult-scrim").addEventListener("click", () => setPultOpen(false));
  document.querySelector(".pult-grab").addEventListener("click", () => setPultOpen(false));
  // Свайп вверх по шторке, когда она прокручена до конца, закрывает её
  const pult = document.querySelector(".pult");
  let ty = null;
  pult.addEventListener("touchstart", (e) => { ty = e.touches[0].clientY; }, { passive: true });
  pult.addEventListener("touchend", (e) => {
    const dy = e.changedTouches[0].clientY - (ty ?? 0);
    if (dy < -60 && pult.scrollTop + pult.clientHeight >= pult.scrollHeight - 2) setPultOpen(false);
    ty = null;
  }, { passive: true });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setPultOpen(false); });
}

window.addEventListener("DOMContentLoaded", () => {
  initPultPull();
  const pult = document.querySelector(".pult");
  pult.addEventListener("click", (e) => {
    const b = e.target.closest("[data-step],[data-ctl],[data-color],.reset");
    if (!b) return;
    if (b.dataset.step) step(+b.dataset.step);
    else if (b.dataset.ctl) {
      const patch = JSON.parse(b.dataset.ctl);
      // Цель и продажа меняют главную — переходим на неё; остальные переключатели меняют текущий экран
      // Состояния оценки и лент видны на главной (оценка — ещё и на старте): с других экранов ведём туда
      const onImvScreen = ["#/home", "#/start"].includes(location.hash) && !("blocks" in patch && location.hash === "#/start");
      const toHome = "goal" in patch || "sold" in patch || (["imvGoal", "imvData", "acc", "blocks"].some((k) => k in patch) && !onImvScreen);
      keepData = toHome && location.hash !== "#/home";
      state = { ...state, ...patch, ...(toHome ? { onboarded: true } : {}) }; save(); thumbsBuilt = false;
      if (!toHome || location.hash === "#/home") render(); else go("home");
    }
    else if (b.dataset.color) { try { localStorage.setItem("moydom-device", b.dataset.color); } catch {} applyDevice(); renderCtl(); }
    else restart();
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
