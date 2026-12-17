const CHECK_GROUP = "Проверка жилья";
const LEGAL_CHECKS = [
  ["property","Проверка недвижимости","check-building.svg",["Право собственности","История движения собственности","Задолженности ЖКУ и капремонт"]],
  ["seller","Проверка продавца","check-person.svg",["Паспорт и личные данные","Банкротство и долги","Уголовные дела, судебные споры","Нотариальные согласия супругов","Справка из ПНД и НД","Справка из СФР о маткапитале"]],
  ["developer","Проверка застройщика","check-developer.svg",["Проектная декларация","Разрешение на строительство","Финансовая устойчивость"]],
];
const TECH_CHECKS = [
  ["price","Соответствует ли цена рынку","check-building.svg"],
  ["repair","Оценить затраты на ремонт","acc/brush.svg"],
  ["condition","Аварийность и уровень износа","check-building.svg"],
  ["area","Оценить дом, район, контекст проживания и расходы на жильё","acc/pin.svg"],
  ["new-build","Приёмка новостройки","check-developer.svg"],
];
const CHECK_EXPERTS = [
  ["Александр",40,"4,9",64], ["Михаил",50,"4,9",64], ["Анна",45,"4,8",41], ["Елена",55,"4,9",47],
];
const CHECK_ROUTES = {
  legal:["chk-ur-nomer","chk-ur-na-proverke","chk-ur-proverena"],
  technical:["chk-teh-vybor","chk-teh-na-proverke","chk-teh-proverena"],
};

function checkFixture(kind, phase) {
  if (!phase) return {};
  const services = kind === "technical" ? TECH_CHECKS : LEGAL_CHECKS;
  return Object.fromEntries(services.slice(0,2).map(([key], i)=> [key, { phase, expert:i }]));
}
function checkRows(s, kind, phase) {
  return s.checkListing ? s.buyCheckRecords?.[s.checkListing]?.[kind] || {} : s.checkRequests?.[kind] ?? checkFixture(kind,phase);
}

function checkRoute(s, kind) {
  const checks = Object.values(checkRows(s, kind, 0));
  const phase = checks.some(result => result.phase === 1) ? 1 : checks.length ? 2 : 0;
  return CHECK_ROUTES[kind][phase];
}

function startListingCheck(id) {
  const records = buyCheckRecords(state)[id];
  set({
    checkListing:id, checkSelection:{}, checkExpertSelection:{},
    ...(records ? { buyCheckRecords: { ...state.buyCheckRecords, [id]:records } } : {}),
  }, false);
  const kind = records?.legal || !records?.technical ? "legal" : "technical";
  go(checkRoute(state, kind));
}

function saveCheckRows(kind, rows) {
  const id = state.checkListing || (state.tab === "buy" ? (state.buyStatus === "book" ? "booking" : "1") : "");
  const patch = id ? {
    checkListing:id,
    buyCheckRecords: { ...state.buyCheckRecords, [id]:{ ...state.buyCheckRecords?.[id], [kind]:rows } },
  } : { checkRequests: { ...state.checkRequests, [kind]:rows } };
  set(patch, false);
}

function checkBasic() {
  const rows = [
    ["check-building.svg","2 собственника или*больше"],
    ["check-person.svg","Последняя смена собственника 14*июля*2024"],
    ["check-person.svg","Не*найдены ограничения и*обременения"],
    ["check-person.svg","Совпадают площадь, адрес, этаж"],
  ];
  return `<section class="check-section"><h2 class="h40">${nb("Базовая проверка в*Росреестре")}</h2><div class="check-stack">
    ${rows.map(([icon,title])=>`<div class="check-row"><img src="${A(icon)}" alt=""><span class="m20">${nb(title)}</span><img src="${A("check-green.svg")}" alt="Подтверждено"></div>`).join("")}</div></section>`;
}
function checkService(service, chosen) {
  const [key,title,icon,details] = service;
  return `<button class="check-row check-service" data-check-service="${key}" aria-pressed="${chosen}"><img src="${A(icon)}" alt="">
    <span><span class="m20">${title}</span>${details ? `<span class="check-description m20">${details.map(text=>`<span>— ${text}</span>`).join("")}</span>` : ""}</span>
    <img src="${A(chosen?"check-on.svg":"check-off.svg")}" alt=""></button>`;
}
function checkResult(service, state, kind) {
  const [key,title,icon] = service;
  const { phase, expert } = state;
  const waiting = phase === 1;
  const technical = {price:"В рыночном диапазоне",repair:"Не требует ремонта"};
  const result = waiting ? `На проверке у ${["Александра","Михаила","Анны","Елены"][expert]} до 31.12` : kind === "technical" ? technical[key] || "Замечаний нет" : "Рисков не обнаружено";
  const contents = `<img src="${A(icon)}" alt=""><span><span class="m20">${title}</span><span class="m20 check-result-text ${waiting?"pending":"ok"}">${result}</span></span><img class="check-result-icon" src="${A(waiting ? "check-time.svg" : "check-green.svg")}" alt="">`;
  return waiting ? `<details class="check-result"><summary class="check-row check-result-row">${contents}</summary><button class="btn white m" data-check-result="${key}">Посмотреть результат</button></details>`
    : `<div class="check-row check-result-row">${contents}</div>`;
}
const CHECK_EXPERT_PHOTOS = ["check-expert-1.png", "check-expert-2.jpg", "check-expert-3.jpg", "check-expert-4.png"];

function checkExperts(selected, requested) {
  return `<div class="hscroll check-experts">${CHECK_EXPERTS.map(([name,price,rating,count],i)=>{
    const checked = selected.includes(i);
    const busy = requested && i===0;
    return `<article class="check-expert card">
      <div class="check-expert-photo"><img src="${A(CHECK_EXPERT_PHOTOS[i])}" alt=""></div>
      ${i===0?'<span class="badge small green">Рекомендуем</span>':""}
      <div class="check-expert-details"><span class="m20">От ${price} тыс. ₽</span><span class="s20"><i>★</i> ${rating} <span class="sec2">(${count})</span></span>
      <span class="s20 sec2 provider-name">${name}</span><button class="btn s ${checked?"white":"ghost"}" data-check-expert="${i}" aria-pressed="${checked}">${busy?"◷ Проверяет":checked?"✓ Выбран":"Выбрать"}</button></div></article>`;
  }).join("")}</div>`;
}

function checkScreen(id,title,kind,phase,hasNumber = true) {
  const technical = kind === "technical";
  const services = technical ? TECH_CHECKS : LEGAL_CHECKS;
  screen(id, {
    title, group:CHECK_GROUP,
    html(s) {
      const results = checkRows(s,kind,phase);
      const completed = Object.values(results).filter(item=>item.phase===2).length;
      const waiting = Object.values(results).filter(item=>item.phase===1).length;
      const total = technical ? services.length : services.length + Number(hasNumber);
      const phaseName = waiting ? `${waiting} из ${total} на проверке` : completed ? `${completed} из ${total} проверено` : "Не проверено";
      const available = services.filter(([key])=>!results[key]);
      const selected = (s.checkSelection?.[kind] ?? (phase ? [] : available.slice(0,2).map(([key])=>key))).filter(key=>available.some(([id])=>id===key));
      const experts = s.checkExpertSelection?.[kind] ?? [0];
      const favorites = !!s.checkFavorite;
      const right = `<button class="nb-right detail-fav" data-set='{"checkFavorite":${!favorites}}' aria-pressed="${favorites}" aria-label="Избранное"><img src="${A(favorites?"favorite-filled.svg":"favorite-outline.svg")}" alt=""></button>`;
      return livePage("Проверить жильё", `
        <section class="check-hero"><img class="check-cover" src="${A("check-cover.png")}" alt="">
          <span class="badge medium ${waiting?"blue":completed?"green":""}">${phaseName}</span>
          <div class="check-hero-content"><h1>4-к. квартира,<br>406,3 м², 4/6 эт.</h1><p class="m20">Отмечайте, какая проверка требуется</p>
            ${UI.glassSegments([["legal", "Юридическая", 'data-check-tab="legal"'], ["technical", "Техническая", 'data-check-tab="technical"']], kind, { className:"check-tabs", label:"Вид проверки" })}
          </div></section>
        ${!technical && !phase && hasNumber && !Object.keys(results).length ? checkBasic() : ""}
        ${Object.keys(results).length ? `<section class="check-section"><h2 class="h40">Результат проверки</h2><div class="check-stack">
          ${services.filter(([key])=>results[key]).map(service=>checkResult(service,results[service[0]],kind)).join("")}</div></section>` : ""}
        ${available.length ? `<section class="check-section"><h2 class="h40">${!technical&&hasNumber&&!phase?"Заказать расширенную проверку":"Выбрать услугу"}</h2>
          <div class="check-stack">${available.map(service=>checkService(service,selected.includes(service[0]))).join("")}</div></section>
          <section class="check-section"><h2 class="h40">Выбрать ${technical||phase?"оценщика":"юриста"}</h2>
            <p class="m20">Можно выбрать нескольких и дождаться ответа с финальной ценой</p>${checkExperts(experts,waiting>0)}</section>` : ""}`,
        !available.length && !waiting
          ? `<button class="btn primary" data-go="bk-period">Забронировать</button>`
          : `<button class="btn primary" data-check-send ${!selected.length||!experts.length?"disabled":""}>Отправить запрос на проверку</button>`,
        { right, back:"return-check", className:"check-page" });
    },
    mount(root) {
      const draft = () => [...root.querySelectorAll('[data-check-service][aria-pressed=true]')].map(button=>button.dataset.checkService);
      const expertDraft = () => [...root.querySelectorAll('[data-check-expert][aria-pressed=true]')].map(button=>+button.dataset.checkExpert);
      const send = document.querySelector(".phone > .floating [data-check-send]");
      root.addEventListener("click", event => {
        const button = event.target.closest("[data-check-service], [data-check-expert], [data-check-result], [data-check-tab]");
        if (!button) return;
        if (button.dataset.checkTab) {
          const next = button.dataset.checkTab;
          if (next === kind) return;
          const ownChecks = checkRows(state, kind, phase);
          set({
            ...(!state.checkListing ? { checkRequests: { ...state.checkRequests, [kind]: ownChecks } } : {}),
            ...(!technical && !hasNumber ? { legalHasNumber:false } : {}),
          }, false);
          const route = next === "legal" && state.legalHasNumber === false && !Object.keys(checkRows(state, "legal", 0)).length
            ? "chk-ur-bez-nomera" : checkRoute(state, next);
          go("~" + route);
          return;
        }
        if (button.dataset.checkResult) {
          const key = button.dataset.checkResult;
          const previous = checkRows(state,kind,phase);
          const updated = {...previous,[key]:{...previous[key],phase:2}};
          saveCheckRows(kind, updated);
          if (Object.values(updated).some(item=>item.phase===1)) render(true);
          else go("~"+CHECK_ROUTES[kind][2]);
          return;
        }
        const checked = button.getAttribute("aria-pressed") !== "true";
        button.setAttribute("aria-pressed",checked);
        if (button.dataset.checkService) {
          button.lastElementChild.src = A(checked?"check-on.svg":"check-off.svg");
          set({checkSelection:{...state.checkSelection,[kind]:draft()}},false);
        } else {
          button.classList.toggle("white",checked);
          button.classList.toggle("ghost",!checked);
          button.textContent = checked?"✓ Выбран":"Выбрать";
          set({checkExpertSelection:{...state.checkExpertSelection,[kind]:expertDraft()}},false);
        }
        send.disabled = !draft().length || !expertDraft().length;
      });
      send?.addEventListener("click", () => {
        const previous = checkRows(state,kind,phase);
        const experts = expertDraft();
        const submitted = Object.fromEntries(draft().map((key,i)=>[key,{phase:1,expert:experts[i%experts.length]}]));
        if (!Object.keys(submitted).length) return;
        if (state.tab === "buy") completePlanStep("buy", 5, { advance: activePlanStep("buy") === 5 });
        saveCheckRows(kind, { ...previous, ...submitted });
        set({ checkSelection:{...state.checkSelection,[kind]:[]} }, false);
        if (phase === 1) render(true);
        else go("~"+CHECK_ROUTES[kind][1]);
      });
    },
  });
}
checkScreen("chk-ur-nomer","Юридическая: номер квартиры указан","legal",0);
checkScreen("chk-ur-bez-nomera","Юридическая: номер квартиры не указан","legal",0,false);
checkScreen("chk-ur-na-proverke","Юридическая: часть услуг на проверке","legal",1);
checkScreen("chk-ur-proverena","Юридическая: часть услуг проверена","legal",2);
checkScreen("chk-teh-vybor","Техническая: выбрать услугу","technical",0);
checkScreen("chk-teh-na-proverke","Техническая: часть услуг на проверке","technical",1);
checkScreen("chk-teh-proverena","Техническая: часть услуг проверена","technical",2);

// Экран «часть услуг на проверке»: через 10 секунд после показа проверка завершается,
// открывается состояние с пройденной проверкой (как после «Посмотреть результат»)
const CHECK_WAIT_SCREENS = { "chk-ur-na-proverke": "legal", "chk-teh-na-proverke": "technical" };
let checkWaitId = "", checkWaitSince = 0;
setInterval(() => {
  const kind = CHECK_WAIT_SCREENS[currentId];
  if (!kind) { checkWaitId = ""; checkWaitSince = 0; return; }
  if (checkWaitId !== currentId) { checkWaitId = currentId; checkWaitSince = Date.now(); return; }
  if (Date.now() - checkWaitSince < 10000) return;
  checkWaitId = ""; checkWaitSince = 0;
  const rows = checkRows(state, kind, 1);
  saveCheckRows(kind, Object.fromEntries(Object.entries(rows).map(([key, item]) => [key, item.phase === 1 ? { ...item, phase: 2 } : item])));
  go("~" + CHECK_ROUTES[kind][2]);
}, 500);
