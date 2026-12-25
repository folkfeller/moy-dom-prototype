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
  heroSeason: "summer",
  quizDone: false,       // квиз покупки (экраны 4—6) пройден: на «Купить» появляются чипсы условий
  addrEdit: false,       // экран адреса открыт из оценки (данные жилья заполнены), а не при добавлении нового
  entryFrom: "",         // точка входа, с которой пользователь пришёл в «Мой дом»
  addrPage: 0,           // выбранный адрес в шапке «Мой дом»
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
const reviewPreview = new URLSearchParams(location.search).has("review");
let state = load();
function load() {
  // ?s={...} в адресе подставляет состояние (для скриншотов и ссылок на конкретный вариант)
  const q = new URLSearchParams(location.search).get("s");
  // Состояния «без данных» (загрузка, пусто, ошибка) включаются только из пульта и не переживают перезагрузку
  try { return { ...DEFAULT_STATE, ...JSON.parse(q || localStorage.getItem("moydom-state") || "{}"), ...(q ? {} : NO_DATA_RESET) }; }
  catch { return { ...DEFAULT_STATE }; }
}
function save() { if (reviewPreview) return; try { localStorage.setItem("moydom-state", JSON.stringify(state)); } catch {} }
function set(patch, rerender = true) { state = { ...state, ...patch }; save(); if (rerender) render(true); }

const flowOrigins = {};
const visitPositions = new Map();
const recentPositions = new Map();
const scrollableParts = ".hscroll, .chips.scroll, .goal-cards, .photo-cards, .district-chips, .rr-tools, .rs-list, .acc-snips, .maintenance-rail, .ins-tariffs, .live-rail, .photo-results-scroll";
let visitNumber = 0;
let renderedVisit;
let renderedView;
let returnPosition;
let addressSlideSource;

function visitId() {
  const saved = history.state?.myHomeVisit;
  if (saved?.hash === location.hash) return saved.id;
  const id = `${Date.now()}-${++visitNumber}`;
  history.replaceState({ ...history.state, myHomeVisit:{ id, hash:location.hash } }, "");
  return id;
}

function viewKey(id) {
  return id === "home" ? `home:${state.tab}:${!!state.sold}` : id;
}

function scrollParts(root) {
  const occurrences = new Map();
  return Array.from(root.querySelectorAll(scrollableParts), part => {
    const type = part.getAttribute("aria-label") || part.className;
    const index = occurrences.get(type) || 0;
    occurrences.set(type, index + 1);
    return [`${type}:${index}`, part];
  });
}

function readScrollPosition(root = document.querySelector(".phone > .screen")) {
  if (!root) return null;
  const photoSheet = root.querySelector(".photo-results-sheet");
  return {
    view:renderedView, top:root.scrollTop,
    parts:new Map(scrollParts(root).map(([key, part]) => [key, [part.scrollLeft, part.scrollTop]])),
    photoResults:photoSheet && {
      expanded:photoSheet.dataset.expanded === "true",
      category:photoSheet.querySelector(".chip.on").dataset.photoResults,
    },
  };
}

function restoreScrollPosition(root, position) {
  if (!position) return;
  root.scrollTop = position.top;
  for (const [key, part] of scrollParts(root)) {
    const scroll = position.parts.get(key);
    if (scroll) part.scrollTo({ left:scroll[0], top:scroll[1], behavior:"instant" });
  }
}
function addressSlideOrigin(s = state) {
  return addressSlideSource || (s.onboarded ? "home" : "start");
}
function screenFlow(id = "") {
  if (id.startsWith("ai-")) return "assistant";
  if (id.startsWith("chk-")) return "check";
  if (id.startsWith("bk-") || id.startsWith("card-")) return "booking";
  if (id.startsWith("zhkh-")) return "utilities";
  if (id.startsWith("ins-")) return "insurance";
  if (["mort-preapproval", "buy-mortgage-approval", "mort-offers"].includes(id)) return "mortgage";
}

function go(id, { back = false, resetScroll = false } = {}) {
  if (!id) return;
  const replace = id.startsWith("~");
  if (replace) id = id.slice(1);
  if (id.startsWith("return-")) {
    const flow = id.slice("return-".length);
    const origin = flowOrigins[flow];
    delete flowOrigins[flow];
    returnPosition = resetScroll || origin?.completed ? null : origin?.position;
    if (!origin && flow !== "assistant") set({ tab: ["utilities","insurance"].includes(flow) ? "own" : "buy", onboarded: true }, false);
    location.replace("#/" + (origin?.id || "home"));
    return;
  }
  if (id === "back") { history.length > 1 ? history.back() : (location.hash = "#/start"); return; }
  if (id === "home" && (state.filtersFromHome || state.budgetEdit || state.geoFromHome)) {
    back = true;
    set({ filtersFromHome:false, filterFocus:"", budgetEdit:false, geoFromHome:false }, false);
  }
  if (id === "quiz-home") { set(quizHomeState(state), false); id = "home"; }
  if (id === "new-address" && (currentId === "home" || currentId === "start")) addressSlideSource = currentId;
  if (id === "add-address") set({ addingNewAddress:currentId === "new-address" }, false);
  const flow = screenFlow(id);
  if (flow && currentId && screenFlow(currentId) !== flow) {
    flowOrigins[flow] = { id: currentId, position:readScrollPosition() };
  }
  // Вход в «Мой дом»: в первый раз всегда онбординг, потом — главная
  // Запоминаем точку входа, с которой пришли в «Мой дом»: «Назад» на главной ведёт обратно на неё
  if (id === "my-dom" && SCREENS[currentId]?.group?.startsWith("Точки входа")) { state = { ...state, entryFrom: currentId }; save(); }
  if (id === "entry") id = state.entryFrom && SCREENS[state.entryFrom] ? state.entryFrom : "start";
  if (id === "my-dom") id = state.onboarded ? "home" : "ob-goal";
  if (back) returnPosition = recentPositions.get(viewKey(id));
  if (replace) location.replace("#/" + id);
  else location.hash = "#/" + id;
}

let currentId = null;
let addressSlideTransition = false;
let sheetNav = false;
let keepData = false; // переход из пульта сразу в состояние без данных — не сбрасывать его // переход из пульта сразу в состояние с открытой шторкой
const sheetAnimations = new WeakMap();
function revealSheet(panel, dim) {
  const animations = [];
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    animations.push(panel.animate([{ transform: "translateY(100%)" }, { transform: "translateY(0)" }],
      { duration: 480, easing: "cubic-bezier(.33,.1,.2,1)", fill: "both" }));
    if (dim) animations.push(dim.animate([{ opacity: 0 }, { opacity: 1 }],
      { duration: 380, easing: "ease-out", fill: "both" }));
  }
  sheetAnimations.set(panel, animations);
}

function dismissSheet(panel, dim, onFinish) {
  if (panel.dataset.dismissing) return;
  panel.dataset.dismissing = "true";
  panel.inert = true;
  if (dim) dim.inert = true;
  if (!sheetAnimations.has(panel)) {
    revealSheet(panel, dim);
    sheetAnimations.get(panel).forEach(animation => animation.finish());
  }
  const animations = sheetAnimations.get(panel);
  animations.forEach(animation => animation.reverse());
  Promise.allSettled(animations.map(animation => animation.finished)).then(() => {
    (panel.closest(".bs-wrap") || panel).remove();
    onFinish();
  });
}

function mountSheetGesture(panel, close) {
  const grip = panel.querySelector(".grabber");
  if (!grip) return;
  let start;
  grip.addEventListener("pointerdown", (event) => {
    start = event.clientY;
    grip.setPointerCapture(event.pointerId);
  });
  grip.addEventListener("pointerup", (event) => {
    if (start !== undefined && event.clientY - start >= 28) close();
    start = undefined;
  });
  grip.addEventListener("pointercancel", () => { start = undefined; });
}

// Переход с экрана на экран: новый выезжает справа, прежний плавно уходит влево; при «назад» — наоборот
const navStack = [];
function slideScreens(phone, root, old, oldTop, id) {
  let dir = 1;
  if (!navStack.length) navStack.push(id);
  else if (currentId !== id) {
    if (navStack[navStack.length - 2] === id) { navStack.pop(); dir = -1; } else navStack.push(id);
    if (navStack.length > 50) navStack.shift();
  }
  if (!currentId || currentId === id || !old || root.dataset.quizMotion || addressSlideTransition) return;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  old.className = "screen-leaving" + (old.classList.contains("dark") ? " dark" : "");
  old.inert = true;
  if (dir > 0) phone.insertBefore(old, root); else root.after(old);
  old.scrollTop = oldTop;
  const options = { duration: 360, easing: "cubic-bezier(.32,.72,0,1)", fill: "both" };
  const pinned = phone.querySelector(":scope > .floating.pinned");
  const enter = [{ transform: `translateX(${dir * 100}%)` }, { transform: "none" }];
  const shift = [{ transform: "none", opacity: 1 }, { transform: `translateX(${-dir * 28}%)`, opacity: .6 }];
  if (dir > 0) {
    root.animate(enter, options);
    pinned?.animate(enter, options);
    old.animate(shift, options).finished.then(() => old.remove()).catch(() => old.remove());
  } else {
    root.animate([{ transform: `translateX(${-28}%)`, opacity: .6 }, { transform: "none", opacity: 1 }], options);
    old.animate([{ transform: "none" }, { transform: "translateX(100%)" }], options).finished.then(() => old.remove()).catch(() => old.remove());
  }
}

function render(keepScroll = false) {
  const id = (location.hash.replace(/^#\/?/, "") || (state.onboarded ? "home" : "ob-goal")).split("?")[0];
  const quizGoal = id === "ob-sell-terms" ? "sell"
    : ["ob-buy-terms", "ob-life", "ob-remont", "ob-district"].includes(id) ? "buy" : state.goal;
  if (quizGoal !== state.goal) set({ goal: quizGoal }, false);
  if (id === "home") {
    if (state.geoFromHome) set({ geoFromHome:false }, false);
    syncKsDeal();
  }
  const def = SCREENS[id] || SCREENS.start;
  const phone = document.querySelector(".phone");
  const old = phone.querySelector(".screen");
  const previousSheet = phone.querySelector(":scope > .bs-wrap");
  if (previousSheet && (previousSheet.dataset.sheet !== state.sheet || currentId !== id)) {
    dismissSheet(previousSheet.querySelector(".bs"), previousSheet.querySelector(".bs-dim"), () => render(keepScroll));
    return;
  }
  const inlineSheet = old?.querySelector(".rr-ed > .rr-sheet, .aa-sheet");
  if (inlineSheet && (id !== currentId || (currentId === "rr-editor" && !state.rrCost))) {
    dismissSheet(inlineSheet, null, () => render(keepScroll));
    return;
  }
  const view = viewKey(id);
  const scroll = returnPosition?.view === view ? returnPosition
    : keepScroll && id === currentId && renderedView === view ? readScrollPosition(old) : null;
  returnPosition = null;
  const oldSeg = old ? old.querySelector(".segments") : null, segFrom = oldSeg && id === currentId ? oldSeg.dataset.i : null;
  const leavingTop = old ? old.scrollTop : 0;
  phone.querySelectorAll(".screen").forEach((n) => n.remove());
  const root = document.createElement("div");
  root.className = "screen" + (def.dark ? " dark" : "");
  root.innerHTML = def.html(state);
  const oldVideo = old?.querySelector("[data-hero-video]");
  const newVideo = root.querySelector("[data-hero-video]");
  if (oldVideo && newVideo?.dataset.heroVideo === oldVideo.dataset.heroVideo) newVideo.replaceWith(oldVideo);
  if (currentId && currentId !== id && root.querySelector(".purchase-step")) {
    const flow = obFlow(state);
    const previous = flow.indexOf(currentId);
    if (previous >= 0) root.dataset.quizMotion = previous < flow.indexOf(id) ? "forward" : "back";
  }
  phone.prepend(root);
  phone.querySelectorAll(".bs-wrap, .floating.pinned, .home-scroll-nav").forEach((n) => n.remove());
  // Нижняя панель с кнопками всегда пришита к низу экрана телефона: выносим её из прокрутки,
  // а экрану добавляем отступ снизу на её высоту (sticky внутри масштаба вёл себя нестабильно)
  const fl = root.querySelector(".floating");
  if (fl) {
    fl.classList.add("pinned"); phone.append(fl);
    const pad = () => {
      const last = id === "home" ? root.querySelector(".sheet-body") : root.firstElementChild;
      const inset = parseFloat(getComputedStyle(fl).bottom) || 0;
      if (last) last.style.paddingBottom = fl.offsetHeight + inset + "px";
    };
    pad(); requestAnimationFrame(pad);
  }
  slideScreens(phone, root, old, leavingTop, id);
  if (SHEETS[state.sheet]) {
    const wrap = document.createElement("div");
    wrap.className = "bs-wrap";
    wrap.dataset.sheet = state.sheet;
    wrap.innerHTML = SHEETS[state.sheet](state);
    phone.append(wrap);
    const panel = wrap.querySelector(".bs");
    if (!previousSheet) revealSheet(panel, wrap.querySelector(".bs-dim"));
    mountSheetGesture(panel, () => set({ sheet: "" }));
    mountHomeInteractions(wrap);
  }
  const nextInlineSheet = root.querySelector(".rr-ed > .rr-sheet, .aa-sheet");
  if (nextInlineSheet) {
    if (!inlineSheet) revealSheet(nextInlineSheet);
    mountSheetGesture(nextInlineSheet, () => id === "rr-editor" ? set({ rrCost: false }) : go("back"));
  }
  phone.classList.toggle("dark-ui", !!def.dark);
  phone.classList.toggle("no-ind", !!def.noInd);
  mountPlan(root);
  currentId = id;
  renderedView = view;
  renderedVisit = visitId();
  if (!state.budgetEdit && (obFlow(state).includes(id) || id === "ks-form" && state.ksOnboarding)) {
    const goal = id === "ks-form" ? state.ksFor : state.goal;
    if (state.quizResume?.[goal] !== id) set({ quizResume: { ...state.quizResume, [goal]: id } }, false);
  }
  def.mount && def.mount(root, state, scroll);
  mountHomeInteractions(root);
  heroZoom(root);
  restoreScrollPosition(root, scroll);
  mountHomeNavbar(root);
  // Плавный переезд белой плашки вкладок со старого места на новое
  const segInd = root.querySelector(".segments .seg-ind");
  if (segInd && segFrom !== null && segFrom !== segInd.parentElement.dataset.i) {
    const to = segInd.style.getPropertyValue("--i");
    segInd.style.transition = "none"; segInd.style.setProperty("--i", segFrom);
    void segInd.offsetWidth;
    segInd.style.transition = ""; segInd.style.setProperty("--i", to);
  }
  addressSlideTransition = false;
  renderPult(id);
}

// Мягкая перерисовка: шапка, тело и нижняя панель экрана обновляются на месте, без моргания всего экрана
function mountHomeInteractions(root) {
  root.querySelectorAll(".goal-cards, .hscroll, .chips.scroll, .rr-tools, .ins-tariffs, .acc-snips, .live-rail").forEach(rail => {
    const coast = rail.classList.contains("mort-program-rail") ? (_, left, velocity) => {
      if (Math.abs(velocity) < .06 || quizScrollBehavior() === "instant") return;
      const distance = Math.max(-76, Math.min(76, velocity * 105));
      rail.scrollTo({ left: left + distance, behavior: "smooth" });
    } : undefined;
    bindQuizDrag(rail, coast);
  });
  root.querySelectorAll(".imv-scale").forEach(mountPriceScale);
  mountMaintenance(root);
}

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
  mountHomeInteractions(wrap);
  thumbsBuilt = false; renderPult(currentId);
}

// Пульт управления: все экраны и их ключевые состояния списком в порядке сценария
const GROUP_ORDER = ["Точки входа: постоянные", "Точки входа: промо", "До онбординга", "Онбординг", "Квиз покупки", "Мой дом", "Комфортная сделка", "Оплата ЖКХ", "Проверка жилья", "Ипотека", "Поиск по фото", "Выдача и карточка", "Бронирование", "Ассистент", "Купить: после сделки", "Страхование жилья", "Страхование ипотеки", "Продать: новые состояния", "Примерить ремонт"];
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
  ],
  home: [
    ["Главная: продать", { tab: "sell", sold: false, goal: "sell", onboarded: true, sheet: "", sellStatus: "" }],
    ["Высокая точность", { tab: "sell", sold: false, goal: "sell", onboarded: true, sheet: "accuracy" }],
    ["Продать: активное объявление", { tab: "sell", sold: false, goal: "sell", onboarded: true, sheet: "", sellStatus: "ad" }],
    ["Продать: под присмотром КС", { tab: "sell", sold: false, goal: "sell", onboarded: true, sheet: "", sellStatus: "ks" }],
    ["Главная: после продажи", { tab: "sell", sold: true, goal: "sell", onboarded: true, sheet: "" }],
    ["Главная: купить", { tab: "buy", goal: "buy", onboarded: true, quizDone: false, sheet: "", buyStatus: "", buyDealDone: false }],
    ["Главная: купить после квиза", { tab: "buy", goal: "buy", onboarded: true, quizDone: true, sheet: "", buyStatus: "", buyDealDone: false }],
    ["Главная: купить, шаг «Сходите на просмотр»", { tab: "buy", goal: "buy", onboarded: true, quizDone: true, sheet: "", buyStatus: "", buyDealDone: false, buyViewing: true, buyViewingReview: "", buyCheckPreview: true, planCursor: { buy: 4 } }],
    ["Купить: поиск по фото, своя подборка", { tab: "buy", goal: "buy", onboarded: true, quizDone: true, sheet: "", phState: 1 }],
    ["Купить: поиск по фото, две подборки", { tab: "buy", goal: "buy", onboarded: true, quizDone: true, sheet: "", phState: 2 }],
    ["Купить: мои проверки, проверяются", { tab: "buy", goal: "buy", onboarded: true, quizDone: true, sheet: "", buyStatus:"", buyDealDone:false, buyCheckPreview:true, chkFilter: "wait" }],
    ["Купить: забронировано, суммы не хватает", { tab: "buy", goal: "buy", onboarded: true, quizDone: true, sheet: "", buyStatus: "book", buyDealDone: false, buyBookingPreview:true, buyFunding: "short" }],
    ["Купить: забронировано, суммы хватает", { tab: "buy", goal: "buy", onboarded: true, quizDone: true, sheet: "", buyStatus: "book", buyDealDone: false, buyBookingPreview:true, buyFunding: "enough" }],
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

// Состояния главной в пульте разложены по целям пользователя.
const HOME_GOAL_GROUPS = { sell: "Мой дом: продать", buy: "Мой дом: купить", own: "Мой дом: владеть" };

function entries() {
  const groups = [...GROUP_ORDER.filter((g) => GROUPS.includes(g)), ...GROUPS.filter((g) => !GROUP_ORDER.includes(g))];
  const list = [];
  groups.forEach((g) => Object.entries(SCREENS).filter(([, d]) => d.group === g && !d.hidden).forEach(([id, d]) => {
    (VARIANTS[id] || [[d.title, d.group === "Квиз покупки" ? { goal: "buy" } : null]]).forEach(([title, patch]) => list.push({ id, title, patch, group: id === "home" && HOME_GOAL_GROUPS[patch?.goal] || g }));
  }));
  return list;
}
const isOn = (e, id) => e.id === id && (!e.patch || Object.entries(e.patch).every(([k, v]) => v && typeof v === "object" ? JSON.stringify(state[k]) === JSON.stringify(v) : state[k] === v));
function activeIndex(list, id) { return list.findIndex((e) => isOn(e, id)); }

function openEntry(e) {
  if (!e) return;
  setPultOpen(false);
  if (e.group === "Проверка жилья") set({ checkListing:"", checkRequests:{}, checkSelection:{}, checkExpertSelection:{} }, false);
  if (e.id === "home") set({ buyCheckPreview:false, buyBookingPreview:false, ksCabinetDeal:{}, planCursor:{} }, false);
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
    html += `<div class="thumb" role="button" tabindex="0" data-i="${i}" title="${e.title}"><div class="mini">${thumbScale(e.id, { ...state, sheet:"", ...(e.patch || {}) })}</div><span>${e.title}</span></div>`;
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
  return `<div class="scale${def.dark ? " dark-ui" : ""}" inert><div class="screen${def.dark ? " dark" : ""}">${inner}</div>${sheet}${def.noInd ? "" : `<i class="home-ind"></i>`}</div>`;
}
function pinThumb(sc) {
  sc.querySelectorAll("form[id]").forEach(form => form.removeAttribute("id"));
  sc.querySelectorAll("[form]").forEach(button => button.removeAttribute("form"));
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
  const { tab } = state;
  const ksCabinet = (tab === "sell" || tab === "buy") && state[tab + "Status"] === "ks";
  const seg = (items, cur) => `<div class="seg">${items.map(([v, t, attr]) => `<button class="${v === cur ? "on" : ""}" ${attr}>${t}</button>`).join("")}</div>`;
  ctl.innerHTML = `
    <span class="lbl">Цель</span>${seg([["sell", "Продать"], ["buy", "Купить"], ["own", "Владеть"]].map(([v, t]) => [v, t, `data-ctl='${JSON.stringify({ goal: v, tab: v })}'`]), state.tab)}
    <span class="lbl">Продажа</span>${seg([[false, "До", `data-ctl='{"sold":false,"hasAddress":true}'`], [true, "После", `data-ctl='{"sold":true,"hasAddress":false,"sellingToo":false}'`]], !!state.sold)}
    ${ksCabinet ? `<span class="lbl">Кабинет КС · Демо</span>${seg([["completed", "Сделка завершена", `data-ctl='${JSON.stringify({ksCabinetDeal:{...state.ksCabinetDeal,[tab]:"completed"}})}'`]], state.ksCabinetDeal?.[tab])}` : ""}
    <span class="lbl">Оценка</span>${seg([["sell", "Продать"], ["ltr", "Надолго"], ["str", "Посуточно"]].map(([v, t]) => [v, t, `data-ctl='{"imvGoal":"${v}"}'`]), state.imvGoal)}
    <span class="lbl">Данные</span>${seg([["ok", "Есть"], ["loading", "Загрузка"], ["approx", "Примерно"], ["noarea", "Нет площади"], ["nosimilar", "Нет похожих"], ["nosimilar-ks", "Нет похожих + агент"], ["error", "Ошибка"]].map(([v, t]) => [v, t, `data-ctl='{"imvData":"${v}"}'`]), state.imvData)}
    <span class="lbl">Точность</span>${seg([["high", "Высокая"], ["limited", "Снижена"], ["photo", "Нет фото"], ["few", "Мало похожих"]].map(([v, t]) => [v, t, `data-ctl='{"acc":"${v}"}'`]), state.acc)}
    <span class="lbl">Блоки</span>${seg([["ok", "Есть"], ["loading", "Загрузка"], ["empty", "Пусто"], ["error", "Ошибка"]].map(([v, t]) => [v, t, `data-ctl='{"blocks":"${v}"}'`]), state.blocks)}
    <span class="lbl">Шапка</span>${seg([[false, "День", `data-ctl='{"night":false}'`], [true, "Ночь", `data-ctl='{"night":true}'`]], !!state.night)}
    <span class="lbl">Сезон</span>${seg([["summer", "Лето", `data-ctl='{"heroSeason":"summer"}'`], ["winter", "Зима", `data-ctl='{"heroSeason":"winter"}'`]], state.heroSeason)}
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
const mobilePult = matchMedia("(max-width: 560px)");

function fitDevice() {
  const stage = getComputedStyle(document.querySelector(".stage"));
  const availableWidth = innerWidth - parseFloat(stage.paddingLeft) - parseFloat(stage.paddingRight);
  const kw = availableWidth / 438;
  const k = Math.max(0.5, Math.min(1, (innerHeight - 48) / 906, kw));
  document.documentElement.style.setProperty("--k", k.toFixed(3));
  // На телефоне экран в макетной ширине 375 масштабируется под ширину устройства целиком
  document.documentElement.style.setProperty("--m", (innerWidth / 375).toFixed(4));
}

// Размытие берёт кадры того же видео, не захватывая слои прокрутки и рамку телефона.
function mountHeroGlass(root, video) {
  const tabs = root.querySelector(".hero .segments[role=tablist]");
  if (!tabs) return () => {};
  const glass = document.createElement("span");
  glass.className = "hero-tab-glass";
  glass.setAttribute("aria-hidden", "true");
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return () => {};
  glass.append(canvas);
  tabs.prepend(glass);

  const poster = new Image();
  poster.src = video.poster;
  let lastFrame = 0;
  function paint() {
    if (!root.isConnected) return;
    const pane = glass.getBoundingClientRect(), viewport = root.getBoundingClientRect();
    if (pane.bottom <= viewport.top || pane.top >= viewport.bottom) return;

    const live = video.readyState >= 2 && video.videoWidth;
    const frame = live ? video : poster;
    const width = live ? video.videoWidth : poster.naturalWidth;
    const height = live ? video.videoHeight : poster.naturalHeight;
    if (!width || !height) return;

    const videoBox = video.getBoundingClientRect(), area = canvas.getBoundingClientRect();
    if (!area.width || !area.height) return;
    const cover = Math.max(videoBox.width / width, videoBox.height / height);
    const x = videoBox.left - area.left, y = videoBox.top - area.top;
    const rasterWidth = Math.max(1, Math.round(canvas.clientWidth / 3));
    const rasterHeight = Math.max(1, Math.round(canvas.clientHeight / 3));
    if (canvas.width !== rasterWidth) canvas.width = rasterWidth;
    if (canvas.height !== rasterHeight) canvas.height = rasterHeight;

    ctx.setTransform(canvas.width / area.width, 0, 0, canvas.height / area.height, 0, 0);
    ctx.fillStyle = "#695e54";
    ctx.fillRect(0, 0, area.width, area.height);
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, videoBox.width, videoBox.height);
    ctx.clip();
    ctx.drawImage(frame, x + (videoBox.width - width * cover) / 2, y, width * cover, height * cover);
    ctx.restore();
    ctx.fillStyle = "rgba(37,33,28,.3)";
    ctx.fillRect(0, 0, area.width, area.height);
    tabs.classList.add("sampled-glass");
  }

  poster.addEventListener("load", paint, { once:true });
  const nextFrame = callback => typeof video.requestVideoFrameCallback === "function"
    ? video.requestVideoFrameCallback(callback) : requestAnimationFrame(callback);
  const onFrame = now => {
    if (!root.isConnected) return;
    if (now - lastFrame >= 66) {
      paint();
      lastFrame = now;
    }
    nextFrame(onFrame);
  };
  nextFrame(onFrame);
  return paint;
}

// Фон шапки живой: при прокрутке вниз плавно приближается и уезжает медленнее контента,
// при оттягивании вниз (iOS) — растягивается, не открывая пустоты сверху.
function heroZoom(root) {
  const img = root.querySelector(".hero .hero-img");
  if (!img) return;
  const paintGlass = img.dataset.heroVideo ? mountHeroGlass(root, img) : () => {};
  if (img.dataset.heroVideo) {
    if (!img.hasAttribute("src")) {
      img.muted = true;
      img.autoplay = true;
      img.src = img.dataset.heroVideo;
    }
    if (img.paused) img.play().catch(() => {});
  }
  const upd = () => {
    const y = root.scrollTop;
    img.style.transform = y < 0
      ? `translateY(${y}px) scale(${1 - y / 300})`
      : `translateY(${y * 0.35}px) scale(${1 + Math.min(y, 400) / 1600})`;
    paintGlass();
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
  const ng = e.target.closest("[data-next-goal]");
  if (ng && ng.closest(".phone")) { set({ tab: ng.dataset.nextGoal, goal: ng.dataset.nextGoal, sheet: "" }); return; }
  const nx = e.target.closest("[data-next-step]");
  if (nx && nx.closest(".phone")) {
    const scr = document.querySelector(".phone .screen"), ps = scr && scr.querySelector(".plan-steps");
    if (scr) scr.scrollTo({ top: 0, behavior: "smooth" });
    if (ps) {
      const current = ps.querySelector("[aria-current=step]");
      const card = current?.nextElementSibling;
      if (card) ps.scrollTo({ left: card.offsetLeft - ps.firstElementChild.offsetLeft, behavior: quizScrollBehavior() });
    }
    return;
  }
  const jump = e.target.closest(".phone [data-scroll-home]");
  if (jump) { scrollToHomeBlock(jump.dataset.scrollHome); return; }
  const check = e.target.closest(".phone [data-check-listing]");
  if (check && !e.target.closest("[data-listing-fav]")) { startListingCheck(check.dataset.checkListing); return; }
  const plan = e.target.closest(".phone [data-plan]");
  if (plan) {
    const [goal, index] = plan.dataset.plan.split(":");
    const planRail = plan.closest(".plan-steps");
    if (planRail) planRailMemory = { goal, index: [...planRail.children].findIndex(card => card.hasAttribute("aria-current")), left: planRail.scrollLeft, t: Date.now() };
    set({ planCursor: { ...state.planCursor, [goal]: Number(index) } }, false);
    if (plan.matches("a")) {
      if (!plan.hasAttribute("aria-current")) requestAnimationFrame(() => render(true));
      return;
    }
    followPlan(goal, Number(index));
    return;
  }
  const el = e.target.closest("[data-go],[data-toast],[data-set]");
  if (!el || !el.closest(".phone") || e.target.closest("[data-listing-fav]")) return;
  if (el.dataset.go === "bk-period" && currentId !== "bk-confirm" && currentId !== "bk-period") {
    const listing = el.dataset.bookListing || (currentId.startsWith("chk-") ? state.checkListing : "");
    set({ bookingListing:listing || "", bookingDays:null }, false);
  }
  if (el.dataset.go === "bk-booked" && currentId === "bk-pay") {
    if (flowOrigins.booking) flowOrigins.booking.completed = true;
    completePlanStep("buy", 7);
    set({ tab:"buy", onboarded:true, buyStatus:"book", bookedListing:state.bookingListing, buyFunding:"", buyBookingPreview:false }, false);
  }
  if (el.dataset.go === "ks-form") {
    if (!el.dataset.set?.includes('"ksFor"')) set({ ksFor: state.tab === "buy" ? "buy" : "sell", ksOnboarding: false }, false);
  }
  if (el.dataset.go?.startsWith("ob-") && currentId === "ob-filters" && !el.dataset.set?.includes("geoFromFilters")) set({ geoFromFilters: false }, false);
  if (el.dataset.go === "ob-filters" && currentId !== "ob-district-picker" && currentId !== "ob-region-picker") set({ geoFromFilters: false }, false);
  if (el.dataset.set) {
    const patch = JSON.parse(el.dataset.set);
    // data-soft: меняется только содержимое экрана ниже, без перерисовки всего экрана (цель в онбординге)
    if (el.hasAttribute("data-soft")) { set(patch, false); softRender(); }
    else if (currentId === "home" && patch.tab && patch.tab !== state.tab) {
      if (state.tab === "sell" && !state.sold && state.hasAddress !== false) patch.showSell = true;
      set(patch, false);
      render();
    }
    else set(patch, !el.dataset.go || el.dataset.go === currentId);
  }
  if (el.dataset.toast) toast(el.dataset.toast);
  if (el.dataset.go === "home" && currentId === "sell-deal" && state.sold) completePlanStep("sell", 7);
  if (el.dataset.go === "home" && currentId === "mort-offers" && state.tab === "buy") {
    finishBuyerMortgage();
    return;
  }
  if (el.dataset.go === "ins-pay") {
    const insurer = el.closest("[data-ins-card]")?.dataset.insCard;
    if (insurer) set({ insurer, pendingPolicy:activatePolicy({...state, insurer}).paidPolicy, insPaymentMethod:"wallet" }, false);
  }
  if (el.dataset.go) {
    if (state.sheet) { state.sheet = ""; save(); }
    go(el.dataset.go, { back:el.hasAttribute("data-back") });
  }
});

// Шапку «Мой дом» можно свайпать: между адресами, а после последнего — «Добавить новый адрес»
(function initHeroSwipe() {
  let drag, swiped = false;
  const hero = target => target.closest?.(".phone [data-address-page]");
  const moveTrack = (track, page) => {
    track.style.transition = "";
    track.style.transform = `translateX(${-page * 100}%)`;
  };
  let slideSelection = 0;
  const selectPage = (header, page) => {
    const current = Number(header.dataset.addressPage), last = Number(header.dataset.addressLast);
    const track = header.querySelector(".geo-track");
    moveTrack(track, page);
    const selection = ++slideSelection;
    if (page === current) return;

    // Все слайды заканчивают переход на той же дорожке. Хиро и видео остаются на месте.
    const transition = track.getAnimations().find(animation => animation.transitionProperty === "transform");
    const applySlide = () => {
      if (!header.isConnected || selection !== slideSelection) return;
      if (page < last && !(state.tab === "buy" && state.onboarded)) {
        const address = heroAddressSlides(state)[page];
        if (address && address !== selectedPropertyAddress(state)) set(switchProperty(state, address), false);
      }
      if (page < last && current < last) {
        render(true);
        return;
      }
      addressSlideTransition = true;
      go(page === last ? "new-address" : addressSlideOrigin(), { back:page < last });
    };
    if (transition) transition.finished.then(applySlide, () => {});
    else applySlide();
  };
  document.addEventListener("dragstart", (e) => { if (hero(e.target)) e.preventDefault(); });
  document.addEventListener("pointerdown", (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    const header = hero(e.target);
    swiped = false;
    drag = header ? { header, track:header.querySelector(".geo-track"), x:e.clientX, y:e.clientY, id:e.pointerId } : null;
  });
  document.addEventListener("pointermove", (e) => {
    if (drag?.id !== e.pointerId) return;
    const { header, track, x, y } = drag;
    const dx = e.clientX - x;
    if (!drag.moved && (Math.abs(dx) <= 8 || Math.abs(dx) <= Math.abs(e.clientY - y) * 1.2)) return;
    drag.moved = true;
    const current = Number(header.dataset.addressPage), last = Number(header.dataset.addressLast);
    const atEdge = current === 0 && dx > 0 || current === last && dx < 0;
    const shift = dx / (track.parentElement.getBoundingClientRect().width || 1) * 100;
    track.style.transition = "none";
    track.style.transform = `translateX(${-current * 100 + shift * (atEdge ? .3 : 1)}%)`;
  });
  const end = (e) => {
    if (drag?.id !== e.pointerId) return;
    const { header, track, x, y, moved } = drag;
    drag = null;
    if (!header.isConnected || !moved) return;
    swiped = true;
    const current = Number(header.dataset.addressPage), last = Number(header.dataset.addressLast);
    const dx = e.clientX - x;
    if (e.type === "pointercancel" || Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(e.clientY - y) * 1.2) {
      moveTrack(track, current);
      return;
    }
    selectPage(header, Math.max(0, Math.min(last, current - Math.sign(dx))));
  };
  document.addEventListener("pointerup", end);
  document.addEventListener("pointercancel", end);
  document.addEventListener("click", (e) => {
    const header = hero(e.target);
    if (swiped && e.detail > 0 && header) {
      swiped = false; e.stopPropagation(); e.preventDefault(); return;
    }
    const dot = e.target.closest?.("[data-hero-page]");
    if (dot && header) selectPage(header, Number(dot.dataset.heroPage));
  }, true);
})();

// Крестик в поле виден, только когда в поле что-то введено
document.addEventListener("input", (e) => {
  const lab = e.target.closest(".phone .input");
  if (lab) lab.classList.toggle("empty", !e.target.value);
  if (e.target.matches("[data-suggest]")) suggest(e.target);
  if (e.target.matches("[data-currency]")) formatCurrencyInput(e.target);
  const key = e.target.dataset.quizValue;
  if (key && e.target.closest(".phone")) {
    set({ [key]: e.target.value }, false);
    if (key === "salePrice" || key === "buySalePrice") {
      const next = document.querySelector(".phone > .floating [data-pass]");
      if (next) next.disabled = !parseQuizNumber(e.target.value);
    }
  }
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
  const position = readScrollPosition();
  if (renderedVisit && position) {
    visitPositions.set(renderedVisit, position);
    recentPositions.set(position.view, position);
  }
  returnPosition ??= visitPositions.get(visitId());
  if (state.sheet && !sheetNav) { state.sheet = ""; save(); }
  // При переходе по сценарию оценка и ленты всегда с данными; другие состояния — только из пульта
  if (!keepData && (state.imvData !== "ok" || state.blocks !== "ok")) { state = { ...state, ...NO_DATA_RESET }; save(); thumbsBuilt = false; }
  sheetNav = false; keepData = false;
  render();
});
// «Начать с начала»: сбрасываем весь прогресс и открываем случайную точку входа
function restart() {
  state = { ...DEFAULT_STATE }; save(); thumbsBuilt = false;
  visitPositions.clear();
  recentPositions.clear();
  renderedVisit = null;
  returnPosition = null;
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
  const reveal = document.querySelector(".pult-reveal");
  const hide = document.querySelector(".pult-hide");
  function toggle(open) {
    if (mobilePult.matches) setPultOpen(open);
    else {
      document.body.classList.toggle("pult-hidden", !open);
      fitDevice();
      if (open) scaleThumbs();
    }
    (open ? hide : reveal).focus({ preventScroll:true });
  }
  reveal.addEventListener("click", () => toggle(true));
  hide.addEventListener("click", () => toggle(false));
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
      const toHome = "goal" in patch || "sold" in patch || "ksCabinetDeal" in patch || (["imvGoal", "imvData", "acc", "blocks"].some((k) => k in patch) && !onImvScreen);
      keepData = toHome && location.hash !== "#/home";
      state = { ...state, ...patch, ...(toHome ? { onboarded: true } : {}) }; save(); thumbsBuilt = false;
      if (!toHome || location.hash === "#/home") render(); else go("home");
    }
    else if (b.dataset.color) { try { localStorage.setItem("moydom-device", b.dataset.color); } catch {} applyDevice(); renderCtl(); }
    else restart();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && state.sheet) { set({ sheet: "" }); return; }
    if (e.key === "Escape" && currentId === "rr-editor" && state.rrCost) { set({ rrCost: false }); return; }
    if (e.target.closest("input,textarea") || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === "ArrowRight") { e.preventDefault(); step(1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); }
  });
  window.addEventListener("resize", () => { fitDevice(); scaleThumbs(); });
  applyDevice(); fitDevice();
  // Экран по умолчанию (адрес без #/экран) работает как «Начать с начала»
  if (location.hash.replace(/^#\/?/, "")) render(); else { restart(); render(); }
});
