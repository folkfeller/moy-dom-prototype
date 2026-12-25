// Онбординг: выбор цели и условий. Порядок шагов зависит от цели.
//  Продать: цель → условия продажи → этап → главная (3 шага)
//  Купить: цель → условия → этап; до сделки также образ жизни → ремонт → район (до 6 шагов)
//  Владеть: цель → главная

function obFlow(s) {
  if (s.goal === "sell") return ["ob-goal", "ob-sell-terms", "ob-stage"];
  if (s.goal === "own") return ["ob-goal"];
  if (s.goal === "buy" && quizStagePlan(s).buy >= 8) return ["ob-goal", "ob-buy-terms", "ob-stage"];
  return ["ob-goal", "ob-buy-terms", "ob-stage", "ob-life",
    ...(quizSkipsRepair(s) ? [] : ["ob-remont"]), "ob-district"];
}
function obNext(s, id) {
  if (id === "ob-sell-terms" && s.sellMode === "ks") return "ks-form";
  if (id === "ob-buy-terms" && (s.buyChoice || "sam") === "ks") return "ks-form";
  const flow = obFlow(s), index = flow.indexOf(id);
  return index < 0 ? (id === "ob-remont" ? "ob-district" : "ob-finish") : flow[index + 1] || "ob-finish";
}

// Полученные ответы и завершение квиза — разные признаки.
function quizKnowledge(s) {
  const passed = s.obPassed || [];
  const has = key => Object.prototype.hasOwnProperty.call(s, key);
  return {
    finance: passed.includes("ob-buy-terms") || ["savings", "sellingToo", "quizMortgage"].some(has),
    life: passed.includes("ob-life") || has("lifeIdx") || has("lifeChips"),
    repair: passed.includes("ob-remont") || has("remontIdx") || has("remontChips"),
    location: passed.includes("ob-district") || ["quizDistricts", "countryLocations", "districtsOff"].some(has),
    manual: !!s.manualFilters && Object.keys(s.manualFilters).length > 0,
  };
}
function hasBuyContext(s) { return s.quizDone || Object.values(quizKnowledge(s)).some(Boolean); }
function quizHomeState(s) {
  const tab = s.goal || "sell";
  const stage = s.quizStages?.[tab] || s.stage;
  const progress = stage && tab !== "own" ? quizStagePlan(s) : {};
  const address = s.quizAddress?.trim();
  return { tab, onboarded: true,
    showSell: tab === "sell" || !!s.sellQuizDone || (tab === "buy" && !!s.sellingToo),
    ...(Object.keys(progress).length ? { planCursor: { ...s.planCursor, ...progress }, planFrom: { ...s.planFrom, ...progress } } : {}),
    ...(address && tab !== "own" && (tab === "sell" || s.sellingToo) ? { ownedAddress:address, ownedAddresses:[address, ...propertyAddresses(s).filter(value => value !== address)], hasAddress:true, addrPage:0 } : {}),
  };
}

function obTop(s, id) {
  const flow = obFlow(s);
  const index = Math.max(0, flow.indexOf(id));
  const chooseGoal = id === "ob-goal";
  const total = chooseGoal ? 3 : flow.length;
  const progress = Math.round(((index + 1) / total) * 100);
  const filters = ["ob-life", "ob-remont", "ob-district"].includes(id);
  return `<div class="ob-top">${UI.statusBar()}
    <div class="navbar">
      ${UI.closeBtn(false, s.budgetEdit && id === "ob-buy-terms" ? "~home" : "quiz-home")}
      ${s.goal === "own" ? "" : `<div class="nb-title">${index + 1} из ${total}</div>`}
      ${filters ? `<button class="nb-right" data-go="ob-filters" aria-label="Ручные фильтры"><img class="icon" src="${A("filter.svg")}" alt=""></button>` : ""}
    </div>
    ${s.goal === "own" ? "" : `<div class="progress"><i style="width:${progress}%"></i></div>`}
  </div>`;
}

function obFooter(s, id, { label, back = true } = {}) {
  if (s.budgetEdit && id === "ob-buy-terms") return '<div class="floating"><button class="btn primary" data-go="~home">Сохранить</button></div>';
  const next = obNext(s, id);
  const flow = obFlow(s);
  const previous = flow[flow.indexOf(id) - 1] || (id === "ob-remont" ? "ob-life" : "ob-goal");
  const data = id === "ob-goal" ? quizHomeState(s)
    : next === "ks-form" ? { ksFor: s.goal === "buy" ? "buy" : "sell", ksOnboarding: true } : null;
  const patch = data ? `data-set='${JSON.stringify(data)}'` : "";
  return `<div class="floating">
    ${back ? `<button class="btn icon-only" data-go="${previous}" data-back aria-label="Назад"><img src="${A("arrow-back-black.svg")}" alt=""></button>` : ""}
    <button class="btn primary" data-pass="${id}" data-go="${next}" ${patch}${(id === "ob-sell-terms" || id === "ob-buy-terms" && s.sellingToo) && !parseQuizNumber((id === "ob-buy-terms" ? s.buySalePrice ?? s.salePrice : s.salePrice) ?? "22 800 000") ? " disabled" : ""}>${label || (next === "ob-finish" ? "Сохранить" : "Дальше")}</button>
  </div>`;
}

function obHead(title, sub) {
  return `<div class="ob-head"><h1>${title}</h1>${sub ? `<p>${nb(sub)}</p>` : ""}</div>`;
}

// ---------- Шаг 1. Выберите цель ----------
// Тень подсказки на графике рисуем CSS, а не фильтром внутри SVG: в Safari SVG с фильтром в <img> растрируется и текст размывается
function chartImg(file, h, tipW) {
  return `<div class="chart-wrap"><img class="chart-img" src="${A(file)}" width="375" height="${h}" alt="График цены">${tipW ? `<span class="chart-tip" style="width:${tipW}px"></span>` : ""}</div>`;
}
const GOALS = {
  sell: { name: "Продать", value: "~22,9 млн ₽", trend: "+8% за год" },
  buy: { name: "Купить", value: "от 18,5 млн ₽", trend: "+15% за год" },
  own: { name: "Владеть", get value() { return "~" + quizOwnTotal(); }, note: "Содержание в мес.", wide: true }, // сумма из пунктов содержания ниже
};

function goalCard(key, on) {
  const g = GOALS[key];
  const sub = g.trend
    ? `<span class="trend m20">${g.trend} <img src="${A("arrow-up.svg")}" alt=""></span>`
    : `<span class="goal-note m20 sec">${g.note}</span>`;
  const act = `data-set='${JSON.stringify({ goal: key })}' data-soft`;
  return `<button class="goal-card ${g.wide ? "wide" : ""} ${on ? "on" : ""}" ${act}>
    <span class="m20" style="font-weight:500">${g.name}</span>
    <span class="v"><span class="h40">${g.value}</span>${sub}</span>
    <img class="ck" src="${A(on ? "check-on.svg" : "check-off.svg")}" alt="">
  </button>`;
}

function legendRow(color, label, value, q = false) {
  return `<div class="row m20"><i class="dot" style="background:${color}"></i><span>${label}${q ? ` <img class="legend-hint" src="${A("own-tax-hint.svg")}" alt="">` : ""}</span><i class="lead"></i><span>${value}</span></div>`;
}

screen("ob-goal", {
  title: "1. Выберите цель",
  group: "Онбординг",
  html: (s) => {
    const goal = s.goal || "sell";
    const order = ["sell", "buy", "own"]; // порядок карточек не меняется при выборе
    let detail = "";
    if (goal === "sell") detail = `<div class="legend">${legendRow("#02d15c", "Мой дом", "+12 % за год")}${legendRow("#965eeb", "Фрунзенский р-н", "+10 % за год")}</div>
      ${chartImg("chart-sell.svg", 256, 216)}`;
    if (goal === "buy") detail = `<div class="legend">${legendRow("#02d15c", "Новостройки", "+15 % за год")}${legendRow("#965eeb", "Вторичка", "+12 % за год")}</div>
      ${chartImg("chart-buy.svg", 256, 188)}`;
    if (goal === "own") detail = maintenanceChart(false, true);
    return `<div class="ob">${obTop({ ...s, goal }, "ob-goal")}
      ${obHead("Выберите цель", "Сравните, что выгоднее сейчас, чтобы увидеть подходящие решения.")}
      <div class="ob-body">
        <div class="goal-cards">${order.map((k) => goalCard(k, k === goal)).join("")}</div>
        ${detail}
      </div>
      ${obFooter({ ...s, goal }, "ob-goal", { back: false })}
    </div>`;
  },
  mount: (root, s) => { if (!s.goal) set({ goal: "sell" }, false); },
});

// ---------- Шаг 2. Условия продажи / покупки ----------
function quizFieldValue(value) {
  return String(value).replace(/[&"<>]/g, char => ({ "&": "&amp;", '"': "&quot;", "<": "&lt;", ">": "&gt;" })[char]);
}
function quizMoney(s, key, initial, name) {
  const value = s[key] ?? initial;
  return `<label class="input${value === "" ? " empty" : ""}"><input data-quiz-value="${key}" aria-label="${name}" value="${quizFieldValue(value)}" inputmode="numeric" placeholder="0" data-currency><span>₽</span>${inputClear}</label>`;
}

function choiceCards(s, modeKey = "sellMode") {
  const ks = s[modeKey] === "ks";
  return `<div class="choice-cards">
    <button class="goal-card ${ks ? "" : "on"}" aria-pressed="${!ks}" data-set='{"${modeKey}":"sam"}'>
      <span class="m20" style="font-weight:500">Своими<br>силами</span>
      <span class="v"><span class="h40">6-12 месяцев</span><span class="m20 sec">Сложнее</span></span>
      <img class="ck" src="${A(ks ? "check-off.svg" : "check-on.svg")}" alt="">
    </button>
    <button class="goal-card ${ks ? "on" : ""}" aria-pressed="${ks}" data-set='{"${modeKey}":"ks"}'>
      <span class="m20" style="font-weight:500">Комфортная<br>Сделка</span>
      <span class="v"><span class="h40">2-3 месяца</span><span class="m20 ok">Быстрее и проще</span></span>
      <img class="ck" src="${A(ks ? "check-on.svg" : "check-off.svg")}" alt="">
    </button>
  </div>`;
}

const inputClear = `<button class="ico" data-clear type="button" aria-label="Очистить"><img src="${A("input-close.svg")}" alt=""></button>`;

function addressField(s) {
  return `<div class="addr-field"><div class="field-label">Проверьте адрес</div>
    <label class="input" style="width:100%"><input data-suggest data-quiz-value="quizAddress" value="${quizFieldValue(s.quizAddress ?? "Санкт-Петербург, Проспект Славы, 51")}" style="flex:1;min-width:0" autocomplete="off" aria-label="Адрес">${inputClear}</label>
    <div class="suggest" hidden></div></div>`;
}

screen("ob-sell-terms", {
  title: "2. Условия продажи",
  group: "Онбординг",
  html: (s) => `<div class="ob">${obTop(s, "ob-sell-terms")}
    ${obHead("Условия продажи", "Чтобы оценить ваши возможности и*предложить подходящие рекомендации")}
    <div class="ob-body group ob-terms">
      ${choiceCards(s)}
      ${addressField(s)}
      <div>
        <div class="field-label" style="margin-bottom:0">Уточните цену</div>
        <div class="m20" style="margin-bottom:12px">По рынку <span class="ok">22,8—24,5 млн ₽</span></div>
        ${quizMoney(s, "salePrice", "22 800 000", "Цена продажи")}
        <div class="hint">Продадите за 6–9 месяцев</div>
      </div>
    </div>
    ${obFooter(s, "ob-sell-terms")}
  </div>`,
});

screen("ob-buy-terms", {
  title: "2. Условия покупки",
  group: "Онбординг",
  html: (s) => `<div class="ob">${obTop(s, "ob-buy-terms")}
    ${obHead("Условия покупки", "Чтобы оценить ваши возможности и*отбросить не*реалистичное по*цене")}
    <div class="ob-body group ob-terms">
      ${choiceCards(s, "buyChoice")}
      <div><div class="field-label">Накопления</div>
        ${quizMoney(s, "savings", "0", "Накопления")}
        <p class="hint" id="savings-hint"${s.savingsBlurred && !s.sellingToo && !s.quizMortgage && parseQuizNumber(s.savings) < 1500000 ? "" : " hidden"}>Недостаточно даже для самой дешёвой студии за 1,5 млн ₽. Попробуйте с привлечением ипотеки.</p></div>
      ${s.sold ? "" : `<div>
        <button class="sw-row" data-set='${JSON.stringify({ sellingToo: !s.sellingToo, ...(!s.sellingToo && (s.buySalePrice ?? s.salePrice) === "" ? { buySalePrice: "22 800 000" } : {}) })}'>
          <span class="t"><span class="h50">Продаю своё жильё</span><span class="m20">Цена по рынку <span class="ok">22,8—24,5 млн ₽</span></span></span>
          <img src="${A(s.sellingToo ? "switch-on.svg" : "switch-off.svg")}" alt="">
        </button>
        ${s.sellingToo ? `${quizMoney(s, "buySalePrice", s.salePrice ?? "22 800 000", "Цена продажи")}
          <div class="hint">Продадите за 6–9 месяцев</div>
          <div style="margin-top:16px">${addressField(s)}</div>` : ""}
      </div>`}
      <button class="sw-row" data-set='{"quizMortgage":${!s.quizMortgage}}'>
        <span class="t"><span class="h50">С привлечением ипотеки</span><span class="m20">${nb("Покажем ставку и*больше объявлений")}</span></span>
        <img src="${A(s.quizMortgage ? "switch-on.svg" : "switch-off.svg")}" alt="">
      </button>
    </div>
    ${obFooter(s, "ob-buy-terms")}
  </div>`,
});

// ---------- Шаг 3. Этап ----------
const SELL_STAGES = [
  ["Подготовка к продаже", 1], ["Ищу агента", 3], ["Жду покупателя", 5], ["Ищу временное жильё", 7],
];
const BUY_STAGES = [
  ["Выбираю между новым и вторичкой", 1], ["Присматриваю варианты", 1],
  ["Нужна проверка жилья", 5], ["Подготовка к сделке", 8], ["Переезжаю и обустраиваюсь", 9],
];
const COMBINED_STAGES = [
  ["Подготовка к продаже", 1, 0], ["Жду покупателя", 5, 0], ["Ищу временное жильё", 7, 0],
  ["Ищу жильё на покупку", 1], ...BUY_STAGES.slice(2),
];

function onboardingStages(s) {
  return s.goal === "sell" ? SELL_STAGES : s.sellingToo ? COMBINED_STAGES : BUY_STAGES;
}
function selectedQuizStage(s, list = onboardingStages(s)) {
  const name = s.quizStages?.[s.goal] || s.stage;
  return list.find(([label]) => label === name) || list[0];
}

function quizStagePlan(s) {
  const [, index, combinedBuy] = selectedQuizStage(s);
  if (s.goal === "sell") return { sell: index };
  return combinedBuy === undefined ? { buy: index } : { sell: index, buy: combinedBuy };
}

screen("ob-stage", {
  title: "3. На каком вы этапе",
  group: "Онбординг",
  html: (s) => {
    const list = onboardingStages(s);
    const current = selectedQuizStage(s, list);
    return `<div class="ob">${obTop(s, "ob-stage")}
      ${obHead("На каком вы<br>сейчас этапе?", "Сразу приземлим на*подходящий шаг")}
      <div class="ob-body stage-options"><div class="sel-list">
        ${list.map(item => `<button class="sel-card m20 ${item === current ? "on" : ""}" aria-pressed="${item === current}" data-set='${JSON.stringify({ quizStages: { ...s.quizStages, [s.goal]: item[0] } })}'>${item[0]}<img src="${A(item === current ? "check-on.svg" : "check-off.svg")}" alt=""></button>`).join("")}
      </div></div>
      ${obFooter(s, "ob-stage")}
    </div>`;
  },
});

// Завершение онбординга: переходим на главную нужной вкладки
screen("ob-finish", {
  title: "Готово",
  hidden: true,
  html: () => "",
  mount: () => {
    const home = quizHomeState(state);
    const { tab } = home;
    const buy = tab === "buy";
    const stage = tab === "own" ? {} : quizStagePlan(state);
    const progress = tab === "own" ? {} : { ...stage, [tab]: Math.max(1, stage[tab]) };
    set({ ...home,
      planCursor: { ...state.planCursor, ...progress }, planFrom: { ...state.planFrom, ...progress },
      quizResume: { ...state.quizResume, [tab]: "" },
      ...(buy ? { quizDone: true, buyQuizResume: "ob-buy-terms", buyOppFilter: "recommendations" } : {}),
      ...(tab === "sell" ? { sellQuizDone: true } : {}),
    }, false);
    location.replace("#/home");
  },
});

function formatCurrencyInput(input) {
  const clean = value => value.replace(/\D/g, "");
  const cursor = input.selectionStart ?? input.value.length;
  const before = clean(input.value.slice(0, cursor)).length;
  const digits = clean(input.value).replace(/^0+(?=\d)/, "").slice(0,12);
  const number = digits.replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  if (input.value === number) return;
  input.value = number;
  let position = 0, digitCount = 0;
  while (position < number.length && digitCount < before) {
    if (/\d/.test(number[position])) digitCount++;
    position++;
  }
  input.setSelectionRange(position, position);
}

function savingsHint(input, blurred) {
  if (!input.matches(".phone input[data-quiz-value=savings]")) return;
  set({ savingsBlurred: blurred }, false);
  const hint = input.closest(".ob-body").querySelector("#savings-hint");
  if (!hint) return;
  hint.hidden = !blurred || !!state.sellingToo || !!state.quizMortgage || parseQuizNumber(input.value) >= 1500000;
  if (hint.hidden) input.removeAttribute("aria-describedby");
  else input.setAttribute("aria-describedby", hint.id);
}

document.addEventListener("focusin", event => savingsHint(event.target, false));
document.addEventListener("focusout", event => savingsHint(event.target, true));
