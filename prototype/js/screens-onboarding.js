// Онбординг: выбор цели и условий. Порядок шагов зависит от цели.
//  Продать: цель → условия продажи → этап → главная (3 шага)
//  Купить:  цель → условия покупки → этап → образ жизни → ремонт → район → главная (6 шагов)
//  Владеть: цель → главная

function obFlow(s) {
  if (s.goal === "sell") return ["ob-goal", "ob-sell-terms", "ob-stage"];
  if (s.goal === "own") return ["ob-goal"];
  return ["ob-goal", "ob-buy-terms", "ob-stage", "ob-life", "ob-remont", "ob-district"];
}
function obNext(s, id) {
  const f = obFlow(s);
  const i = f.indexOf(id);
  return i >= 0 && i < f.length - 1 ? f[i + 1] : "ob-finish";
}

function obTop(s, id) {
  const f = obFlow(s);
  const i = Math.max(0, f.indexOf(id));
  const pct = Math.round(((i + 1) / f.length) * 100);
  return `<div class="ob-top">${UI.statusBar()}
    <div class="navbar">
      ${UI.closeBtn(false, s.onboarded ? "home" : "start")}
      <div class="nb-title">${i + 1} из ${f.length}</div>
      ${id === "ob-life" || id === "ob-remont" ? `<button class="nb-right" data-toast="Фильтры — экран в разработке"><img class="icon" src="${A("filter.svg")}" alt=""></button>` : ""}
    </div>
    <div class="progress"><i style="width:${pct}%"></i></div>
  </div>`;
}

function obFooter(s, id, { label, back = true } = {}) {
  const next = obNext(s, id);
  const last = next === "ob-finish";
  return `<div class="floating">
    ${back ? `<button class="btn icon-only" data-go="back" aria-label="Назад"><img src="${A("arrow-back-black.svg")}" alt=""></button>` : ""}
    <button class="btn primary" data-pass="${id}" data-go="${next}">${label || (last && s.goal !== "buy" ? "Сохранить" : "Дальше")}</button>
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
  own: { name: "Владеть", value: "~15 000 ₽", note: "Содержание в мес.", wide: true },
};

function goalCard(key, on) {
  const g = GOALS[key];
  const sub = g.trend
    ? `<span class="trend m20">${g.trend} <img src="${A("arrow-up.svg")}" alt=""></span>`
    : `<span class="m20">${g.note}</span>`;
  const act = `data-set='{"goal":"${key}"}' data-soft`;
  return `<button class="goal-card ${g.wide ? "wide" : ""} ${on ? "on" : ""}" ${act}>
    <span class="m20" style="font-weight:500">${g.name}</span>
    <span class="v"><span class="h40">${g.value}</span>${sub}</span>
    <img class="ck" src="${A(on ? "check-on.svg" : "check-off.svg")}" alt="">
  </button>`;
}

function legendRow(color, label, value, q = false) {
  return `<div class="row m20"><i class="dot" style="background:${color}"></i><span>${label}${q ? ` <img src="${A("question-outline.svg")}" style="display:inline;width:14px;height:20px;vertical-align:top" alt="">` : ""}</span><i class="lead"></i><span>${value}</span></div>`;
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
    if (goal === "own") detail = `<div class="h40 legend-head">Содержание за декабрь</div><div class="legend">
        ${legendRow("#02d15c", "ЖКУ общедомовое", "8 230 ₽")}${legendRow("#965eeb", "ЖКУ по счётчикам", "~ 5 500 ₽")}${legendRow("#00aaff", "Налог на имущество", "270 ₽", true)}</div>
      <img class="chart-img" src="${A("chart-own.svg")}" width="375" height="164" alt="Структура расходов" style="margin-top:20px">`;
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
function choiceCards(s) {
  const ks = s.sellMode === "ks";
  return `<div class="choice-cards">
    <button class="goal-card ${ks ? "" : "on"}" data-set='{"sellMode":"sam"}'>
      <span class="m20" style="font-weight:500">Своими<br>силами</span>
      <span class="v"><span class="h40">6-12 месяцев</span><span class="m20 sec">Сложнее</span></span>
      <img class="ck" src="${A(ks ? "check-off.svg" : "check-on.svg")}" alt="">
    </button>
    <button class="goal-card ${ks ? "on" : ""}" data-set='{"sellMode":"ks"}'>
      <span class="m20" style="font-weight:500">Комфортная<br>Сделка</span>
      <span class="v"><span class="h40">2-3 месяца</span><span class="m20 ok">Быстрее и проще</span></span>
      <img class="ck" src="${A(ks ? "check-on.svg" : "check-off.svg")}" alt="">
    </button>
  </div>`;
}

const inputClear = `<button class="ico" data-clear type="button" aria-label="Очистить"><img src="${A("input-close.svg")}" alt=""></button>`;

function addressField() {
  return `<div class="addr-field"><div class="field-label">Проверьте адрес</div>
    <label class="input" style="width:100%"><input data-suggest value="Санкт-Петербург, Проспект Славы, 51" style="flex:1;min-width:0" autocomplete="off" aria-label="Адрес">${inputClear}</label>
    <div class="suggest" hidden></div></div>`;
}

screen("ob-sell-terms", {
  title: "2. Условия продажи",
  group: "Онбординг",
  html: (s) => `<div class="ob">${obTop(s, "ob-sell-terms")}
    ${obHead("Условия продажи", "Чтобы оценить ваши возможности и*предложить подходящие рекомендации")}
    <div class="ob-body group" style="margin-top:34px">
      ${addressField()}
      <div>
        <div class="field-label" style="margin-bottom:0">Уточните цену</div>
        <div class="m20" style="margin-bottom:12px">По рынку <span class="ok">22,8—24,5 млн ₽</span></div>
        <label class="input"><input value="22 800 000" inputmode="numeric"><span>₽</span>${inputClear}</label>
        <div class="hint">Продадите за 60–90 дней</div>
      </div>
      <div style="margin-top:22px">${choiceCards(s)}</div>
    </div>
    ${obFooter(s, "ob-sell-terms")}
  </div>`,
});

screen("ob-buy-terms", {
  title: "2. Условия покупки",
  group: "Онбординг",
  html: (s) => `<div class="ob">${obTop(s, "ob-buy-terms")}
    ${obHead("Условия покупки", "Чтобы оценить ваши возможности и*отбросить не*реалистичное по*цене")}
    <div class="ob-body group" style="margin-top:34px">
      <div><div class="field-label">Накопления</div>
        <label class="input"><input value="0" inputmode="numeric"><span>₽</span>${inputClear}</label></div>
      <div>
        <button class="sw-row" data-set='{"sellingToo":${!s.sellingToo}}'>
          <span class="t"><span class="h50">Продаю своё жильё</span><span class="m20">Цена по рынку <span class="ok">22,8—24,5 млн ₽</span></span></span>
          <img src="${A(s.sellingToo ? "switch-on.svg" : "switch-off.svg")}" alt="">
        </button>
        ${s.sellingToo ? `<label class="input"><input value="22 800 000" inputmode="numeric"><span>₽</span>${inputClear}</label>
          <div class="hint">Продадите за 60–90 дней</div>
          <div style="margin-top:16px">${addressField()}</div>` : ""}
      </div>
      <button class="sw-row" data-set='{"mortgage":${!s.mortgage}}'>
        <span class="t"><span class="h50">С привлечением ипотеки</span><span class="m20">${nb("Покажем ставку и*больше объявлений")}</span></span>
        <img src="${A(s.mortgage ? "switch-on.svg" : "switch-off.svg")}" alt="">
      </button>
      <div style="margin-top:6px">${choiceCards(s)}</div>
    </div>
    ${obFooter(s, "ob-buy-terms")}
  </div>`,
});

// ---------- Шаг 3. Этап ----------
// Этапы шага — те же, что этапы плана (js/plan.js). Если и продаёт, и покупает — сначала этапы продажи, потом покупки.
function stageList(s) {
  const names = (g) => PLAN[g].map((st) => st.name);
  return s.goal === "sell" ? names("sell") : s.sellingToo ? [...names("sell"), ...names("buy")] : names("buy");
}
// Выбранный этап становится текущим этапом плана
function stagePatch(s, list, name) {
  const i = list.indexOf(name), n = PLAN.sell.length;
  const ps = { ...(s.planStage || { sell: 0, buy: 0, own: 0 }) };
  if (s.goal === "sell") ps.sell = i;
  else if (s.sellingToo) { if (i < n) { ps.sell = i; ps.buy = 0; } else { ps.sell = n - 1; ps.buy = i - n; } }
  else ps.buy = i;
  return { stage: name, planStage: ps };
}

screen("ob-stage", {
  title: "3. На каком вы этапе",
  group: "Онбординг",
  html: (s) => {
    const list = stageList(s);
    const cur = list.includes(s.stage) ? s.stage : list[0];
    return `<div class="ob">${obTop(s, "ob-stage")}
      ${obHead("На каком вы<br>сейчас этапе?", "Сразу приземлим на*подходящий шаг")}
      <div class="ob-body"><div class="sel-list">
        ${list.map((t) => `<button class="sel-card m20 ${t === cur ? "on" : ""}" data-set='${JSON.stringify(stagePatch(s, list, t))}'>${t}<img src="${A(t === cur ? "check-on.svg" : "check-off.svg")}" alt=""></button>`).join("")}
      </div></div>
      ${obFooter(s, "ob-stage")}
    </div>`;
  },
});

// ---------- Шаги 4–5. Карусели с фото ----------
const LIFE = [
  { t: "Молодая пара", img: "life-couple.jpg", chips: ["Работаем дома", "Есть машина", "Планируем ребёнка", "Есть собака", "Часто гуляем", "Любим рестораны"] },
  { t: "Семья с ребёнком", img: "life-family.jpg", chips: ["Работаем дома", "Расширяемся", "Есть машина", "Ребёнок в детсаду", "Ребёнок в школе", "Есть собака"] },
  { t: "Загородная жизнь", img: "life-country.jpg", chips: ["Построим сами", "Ищем готовое", "Ближе к воде", "Рядом с лесом", "На выходные", "Жить"] },
  { t: "Для себя", img: "life-self.jpg", chips: ["Работаю дома", "Есть машина", "Планирую семью", "Есть собака", "Часто гуляю", "Ценю спорт"] },
];
const REMONT = [
  { t: "Дизайнерский", img: "remont-design.jpg", badge: "+50% к цене", chips: ["Раздельные комнаты", "Прямые углы", "Кондиционер", "Площадь побольше", "Балкон", "Лоджия", "Тёплый пол"] },
  { t: "Косметический", img: "remont-cosmetic.jpg", badge: "+30% к цене", chips: ["Раздельные комнаты", "Прямые углы", "Кондиционер", "Площадь побольше", "Балкон", "Лоджия", "Тёплый пол"] },
  { t: "Без отделки", img: "remont-none.jpg", chips: ["Новое от застройщика", "Вторичка", "Балкон", "Свободная планировка", "Раздельные комнаты", "Лоджия"] },
  { t: "Любой", img: "remont-none.jpg", any: true, chips: ["Раздельные комнаты", "Прямые углы", "Кондиционер", "Площадь побольше", "Балкон", "Лоджия", "Тёплый пол"] },
];

function photoStep(id, title, sub, items, key) {
  return (s) => {
    const idx = s[key + "Idx"] || 0;
    const picked = s[key + "Chips"] || {};
    const it = items[idx];
    const on = picked[idx] || [it.chips[0], it.chips[3]];
    const cards = items.map((c, i) => `<div class="photo-card" data-i="${i}">
        <img class="bg" src="${A(c.img)}" alt="">
        ${c.any ? `<img class="bg" src="${A("remont-cosmetic.jpg")}" style="clip-path:polygon(0 0,58% 0,38% 100%,0 100%)" alt="">` : ""}
        <div class="grad"></div>
        ${c.badge ? `<span class="badge">${c.badge}</span>` : ""}
        <div class="ttl">${c.t}</div>
        <img class="ck" src="${A("check-white.svg")}" alt="">
      </div>`).join("");
    return `<div class="ob">${obTop(s, id)}
      ${obHead(title, sub)}
      <div class="ob-body">
        <div class="photo-cards" data-carousel="${key}">${cards}</div>
        <div class="pager">${items.map((_, i) => `<i class="${i === idx ? "on" : ""}"></i>`).join("")}</div>
        <div class="life-chips">${it.chips.map((c) => `<button class="chip ml ${on.includes(c) ? "on" : ""}" data-chip="${key}|${idx}|${c}">${c}</button>`).join("")}</div>
      </div>
      ${obFooter(s, id)}
    </div>`;
  };
}

function photoMount(key, items) {
  return (root, s) => {
    const car = root.querySelector(".photo-cards");
    const idx = s[key + "Idx"] || 0;
    car.scrollLeft = idx * 349;
    let t;
    car.addEventListener("scroll", () => {
      clearTimeout(t);
      t = setTimeout(() => {
        const i = Math.round(car.scrollLeft / 349);
        if (i !== (state[key + "Idx"] || 0)) set({ [key + "Idx"]: i }, true);
      }, 120);
    });
    root.querySelectorAll("[data-chip]").forEach((b) => b.addEventListener("click", () => {
      const [, i, c] = b.dataset.chip.split("|");
      const all = { ...(state[key + "Chips"] || {}) };
      const cur = all[i] || [items[i].chips[0], items[i].chips[3]];
      all[i] = cur.includes(c) ? cur.filter((x) => x !== c) : [...cur, c];
      set({ [key + "Chips"]: all });
    }));
  };
}

screen("ob-life", {
  title: "4. Образ жизни",
  group: "Квиз покупки",
  html: photoStep("ob-life", "Какой образ<br>жизни вам ближе?", "Листайте вбок и*отмечайте, что лучше описывает ваши будни", LIFE, "life"),
  mount: photoMount("life", LIFE),
});

screen("ob-remont", {
  title: "5. Какой ремонт",
  group: "Квиз покупки",
  html: photoStep("ob-remont", "Какой ремонт учитывать?", "Листайте вбок и*отмечайте, что лучше описывает то, что вы ищете", REMONT, "remont"),
  mount: photoMount("remont", REMONT),
});

// ---------- Шаг 6. Район ----------
// kind: like — подходит и выбран, plain — подходит, не выбран, warn — не в бюджете
const DISTRICTS = [
  { n: "Красногвардейский", cnt: 612, x: 70, y: 39, kind: "like" },
  { n: "Василеостровский", cnt: 497, x: 13.5, y: 77, kind: "plain" },
  { n: "Адмиралтейский", x: 59.5, y: 127, kind: "warn" },
  { n: "Московский", cnt: 655, x: 42, y: 195, kind: "like" },
  { n: "Фрунзенский", cnt: 605, x: 111, y: 249, kind: "like" },
];
const fmtCount = (n) => n.toLocaleString("ru-RU").replace(/\s/g, "\u00a0");
const PICKABLE = DISTRICTS.filter((d) => d.kind !== "warn");

screen("ob-district", {
  title: "6. Лучший район",
  group: "Квиз покупки",
  html: (s) => {
    const off = s.districtsOff || ["Василеостровский"];
    const pins = DISTRICTS.map((d) => {
      const pos = `style="left:${d.x}px;top:${d.y}px"`;
      if (d.kind === "warn") return `<button class="map-pin m20" ${pos} data-toast="Жильё в этом районе не в вашем бюджете">
        <span class="lk"><img src="${A("attention-highlight.svg")}" alt=""><img src="${A("attention.svg")}" alt=""></span>${d.n}</button>`;
      const on = !off.includes(d.n);
      return `<button class="map-pin m20 ${on ? "" : "plain"}" ${pos} data-district="${d.n}">
        ${on ? `<span class="lk"><img src="${A("like-highlight.svg")}" alt=""><img src="${A("like.svg")}" alt=""></span>` : ""}${d.n}</button>`;
    }).join("");
    const chips = PICKABLE.filter((d) => !off.includes(d.n)).reverse()
      .map((d) => `<button class="btn" data-district="${d.n}">${d.n}<img src="${A("close.svg")}" alt=""></button>`).join("");
    return `<div class="ob">${obTop(s, "ob-district")}
      ${obHead("Лучший район<br>под ваши условия", "Если мы что-то упустили, можете поменять")}
      <div class="ob-body">
        <div class="district-chips"><button class="btn" data-toast="Выбор района — экран в разработке" aria-label="Добавить район"><img src="${A("add.svg")}" alt=""></button>${chips}</div>
        <div class="map-box compensate">
          <img class="map-img" src="${A("map-spb.jpg")}" alt="Карта">
          <img class="poly" src="${A("map-poly-1.png")}" style="left:107px;top:-15px;width:116px;height:124px" alt="">
          <img class="poly" src="${A("map-poly-2.svg")}" style="left:152px;top:212px;width:74px;height:91px" alt="">
          <img class="poly" src="${A("map-poly-4.svg")}" style="left:80.5px;top:121px;width:58px;height:59px" alt="">
          <img class="poly" src="${A("map-poly-3.svg")}" style="left:99px;top:169px;width:73px;height:140px" alt="">
          ${pins}
        </div>
      </div>
      ${obFooter(s, "ob-district", { label: `Показать ${fmtCount(PICKABLE.filter((d) => !off.includes(d.n)).reduce((a, d) => a + d.cnt, 0))} объявлений` })}
    </div>`;
  },
  mount: (root) => {
    root.querySelectorAll("[data-district]").forEach((b) => b.addEventListener("click", () => {
      const n = b.dataset.district;
      const off = state.districtsOff || ["Василеостровский"];
      set({ districtsOff: off.includes(n) ? off.filter((x) => x !== n) : [...off, n] });
    }));
  },
});

// Завершение онбординга: переходим на главную нужной вкладки
screen("ob-finish", {
  title: "Готово",
  hidden: true,
  html: () => "",
  mount: () => {
    const tab = state.goal === "buy" ? "buy" : state.goal === "own" ? "own" : "sell";
    set({ onboarded: true, tab, sold: false, ...(state.goal === "buy" ? { quizDone: true } : {}) }, false);
    location.replace("#/home");
  },
});
