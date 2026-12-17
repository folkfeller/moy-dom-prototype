// «Снизить процент по ипотеке» (макеты «Снизить процент по ипотеке · ревью»):
// расчёт по трём срокам, шторка «Расходы на переход», форма платежа, предложения банков.
// Расчёт тестовый: значения взяты из макета.

const MORT_TERMS = {
  8: { sum: "−331 200 ₽", good: true, pay: "~15 050 ₽", d: "+50 ₽", dBad: true, term: "8 лет", cost: "Окупятся после погашения", cc: "ok" },
  10: { sum: "−171 600 ₽", good: true, pay: "~13 370 ₽", d: "−1 630 ₽", term: "10 лет", cost: "Окупятся за 15 месяцев", cc: "ok" },
  15: { sum: "+263 300 ₽", good: false, pay: "~11 330 ₽", d: "−3 670 ₽", term: "15 лет", cost: "За весь срок дороже", cc: "warn" },
};
const MORT_COSTS = [["Оценка жилья", "5 000 ₽"], ["Страховка при переходе", "15 000 ₽"], ["Регистрация", "4 000 ₽"]];
const MORT_BANKS = [
  ["bank-tbank.png", "Т-банк", "13%", "~13 370 ₽", "Лучший %"],
  ["bank-vtb.png", "ВТБ", "14,5%", "~14 174 ₽", ""],
  ["bank-alfa.png", "Альфа-банк", "14,8%", "~4 337 ₽", ""],
];

function mortTop(title) {
  return `${UI.statusBar()}${UI.navBar({ title: "" })}<h1 class="mort-title">${nb(title)}</h1>`;
}

screen("mort-refi", {
  title: "Снизить ставку",
  group: "Ипотека",
  html: (s) => {
    const k = MORT_TERMS[s.mortTerm] ? s.mortTerm : 10;
    const t = MORT_TERMS[k];
    return `<div class="mort-screen">${mortTop("Снизить ставку")}
      <div class="mort-hero ${t.good ? "good" : "bad"}">
        <div class="mh-sum">${t.sum}</div>
        <p class="m20">${nb(`Станет ${t.good ? "дешевле" : "дороже"} по*новой ставке с*учётом срока и*расходов на*снижение`)}</p>
      </div>
      <div class="mort-table">
        <div class="mt-row head m20 sec"><span></span><span>Сейчас</span><span>После</span></div>
        <div class="mt-row m20"><span>Платёж в месяц</span><span>15 000 ₽</span><span class="after">${t.pay}<small class="${t.dBad ? "bad" : "ok"}">${t.d}</small></span></div>
        <div class="mt-row m20"><span>Ставка</span><span>16%</span><span>13%</span></div>
        <div class="mt-row m20"><span>Срок</span><span>10 лет</span><span>${t.term}</span></div>
        <div class="mt-row m20 last"><span>Остаток долга</span><b></b><b>895 452 ₽</b></div>
      </div>
      <div class="h50 mort-h">Изменить срок</div>
      <div class="mort-terms">${[8, 10, 15].map((n) => `<button class="mt-chip ${n === k ? "on" : ""}" data-set='{"mortTerm":${n}}'>${n} лет</button>`).join("")}</div>
      <button class="card mort-cost" data-set='{"sheet":"mortCosts"}'>
        <span class="m20">Расходы на переход</span><span class="m20 mc-sum">~24 000 ₽<img src="${A("chevron-right-s.svg")}" alt=""></span>
        <span class="s20 ${t.cc} mc-note">${t.cost}</span>
      </button>
      <div style="height:150px"></div>
    </div>
    <div class="floating mort-float"><button class="btn primary" data-go="mort-offers">Посмотреть предложения</button><p class="s20 sec">Предварительный расчёт</p></div>`;
  },
});

SHEETS.mortCosts = () => `<div class="bs-dim" data-set='{"sheet":""}'></div>
  <section class="bs fit" role="dialog" aria-label="Расходы на переход">
    <i class="grabber"></i>
    <button class="bs-close" data-set='{"sheet":""}' aria-label="Закрыть"><img src="${A("close.svg")}" alt=""></button>
    <div class="bs-scroll">
      <div class="h30">Расходы на переход</div>
      <div class="h25" style="margin-top:12px">~24 000 ₽</div>
      <div class="mort-costs">${MORT_COSTS.map(([t, v], i) => `<div class="mt-row m20 ${i === MORT_COSTS.length - 1 ? "last" : ""}"><span>${t}</span><span>${v}</span></div>`).join("")}</div>
      <p class="s20 sec" style="margin-top:20px">Разовые расходы. Суммы зависят от банка.</p>
    </div>
    <div class="bs-foot"><button class="btn primary" data-go="mort-offers">Посмотреть предложения</button></div>
  </section>`;

const MORT_FIELDS = [
  ["Платёж в месяц", "15 000", "₽"], ["Ставка", "16", "%"], ["Остаток долга", "895 452", "₽"],
];
screen("mort-add", {
  title: "Добавить платёж по ипотеке",
  group: "Ипотека",
  html: (s) => {
    const f = !!s.mortFill;
    return `<div class="mort-screen">${mortTop("Добавить платёж по ипотеке")}
      <div class="mort-form" data-mortform>
        ${MORT_FIELDS.map(([l, v, u]) => `<div><div class="field-label">${l}</div>
          <label class="input"><input value="${f ? v : ""}" inputmode="${u === "%" ? "decimal" : "numeric"}" data-mort-number="${u === "%" ? "rate" : "integer"}" data-req aria-label="${l}"><span>${f ? "" : u}</span>${f ? `<button type="button" class="ico" data-clear aria-label="Очистить"><img src="${A("input-close.svg")}" alt=""></button>` : ""}</label></div>`).join("")}
        <div><div class="field-label">Оставшийся срок</div>
          <div class="mort-two">
            <label class="input"><input value="${f ? "10" : ""}" placeholder="Годы" aria-label="Годы" inputmode="numeric" data-mort-number="term" data-req>${f ? `<button type="button" class="ico" data-clear aria-label="Очистить"><img src="${A("input-close.svg")}" alt=""></button>` : ""}</label>
            <label class="input"><input value="${f ? "0" : ""}" placeholder="Месяцы" aria-label="Месяцы" inputmode="numeric" data-mort-number="term" data-req>${f ? `<button type="button" class="ico" data-clear aria-label="Очистить"><img src="${A("input-close.svg")}" alt=""></button>` : ""}</label>
          </div></div>
      </div>
      <div style="height:120px"></div>
    </div>
    <div class="floating"><button class="btn primary" data-save ${f ? "" : "disabled"} data-set='{"mortgage":true,"mortFill":false}' data-go="home">Сохранить</button></div>`;
  },
});

// Кнопка «Сохранить» доступна, когда заполнены все поля формы
document.addEventListener("input", (e) => {
  const form = e.target.closest && e.target.closest("[data-mortform]");
  if (!form) return;
  const input = e.target;
  if (input.dataset.mortNumber === "rate") {
    const [whole, ...decimals] = input.value.replace(/[^0-9.,]/g, "").split(/[.,]/);
    input.value = whole.slice(0,2) + (decimals.length ? "," + decimals.join("").slice(0,2) : "");
  } else if (input.dataset.mortNumber === "term") {
    input.value = input.value.replace(/\D/g, "").slice(0,2);
  } else {
    formatCurrencyInput(input);
  }
  input.closest(".input")?.classList.toggle("empty", !input.value);
  const fields = [...form.querySelectorAll("input[data-req]")];
  const ok = fields.every(i => /\d/.test(i.value)) && Number(fields[4].value) < 12
    && (Number(fields[3].value) > 0 || Number(fields[4].value) > 0)
    && fields.slice(0,3).every(i => parseQuizNumber(i.value) > 0);
  const b = form.closest(".phone")?.querySelector("[data-save]");
  if (b) b.disabled = !ok;
});

const bankWord = (n) => (n === 1 ? "банку" : "банкам");
screen("mort-offers", {
  title: "Предложения банков",
  group: "Ипотека",
  html: (s) => {
    const sel = Array.isArray(s.mortBanks) ? s.mortBanks : [1, 1, 0];
    const n = sel.filter(Boolean).length;
    return `<div class="mort-screen">${mortTop("Предложения банков")}
      <p class="m20 mort-sub">Банк подтвердит ставку и*платёж после заявки в течение часа</p>`.replace("и*платёж", "и платёж") + `
      <div class="chips scroll mort-programs" role="group" aria-label="Ипотечная программа">${["Базовая программа", "Семейная", "Военная"].map((label, i) => {
        const selected = (s.mortProgram ?? 0) === i;
        return `<button class="chip l${selected ? " on" : ""}" aria-pressed="${selected}" data-set='{"mortProgram":${i}}'>${label}</button>`;
      }).join("")}</div>
      <div class="mort-banks">${MORT_BANKS.map(([ic, name, rate, pay, tag], i) => `
        <button class="card mb-card" data-set='${JSON.stringify({ mortBanks: sel.map((v, j) => (j === i ? (v ? 0 : 1) : v)) })}'>
          <span class="mb-head m20"><img src="${A(ic)}" alt="" style="width:18px;height:18px"><span>${name}</span>${tag ? `<span class="badge small green">${tag}</span>` : ""}</span>
          <span class="mb-rate">${rate} годовых</span>
          <span class="m20 sec">${pay} в месяц · 10 лет</span>
          <img class="mb-ck" src="${A(sel[i] ? "check-on.svg" : "check-off.svg")}" alt="">
        </button>`).join("")}</div>
      <div style="height:150px"></div>
    </div>
    <div class="floating mort-float"><button class="btn primary" ${n ? "" : "disabled"} data-toast="Запрос отправлен ${n} ${bankWord(n)}" data-go="home">${n ? `Отправить запрос ${n} ${bankWord(n)}` : "Выберите банк"}</button><p class="s20 sec">Можно отправить нескольким за раз</p></div>`;
  },
});
