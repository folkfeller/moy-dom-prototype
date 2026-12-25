// Карточки двух планов и их действия по макету 14939:304737.
const PLANS = {
  sell: [
    ["Укажите условия продажи", "Способ продажи, адрес\nи*справедливую цену"],
    ["Оцените жильё и рынок", "Сравните цены на*похожее жильё\nи*оцените свою квартиру."],
    ["Подготовьте квартиру", "Уберите лишнее и*подготовьте\nквартиру к*съёмке и*показам."],
    ["Рассмотрите помощь", "От плана до сделки*— с*Комфортной\nсделкой всё проще и*быстрее."],
    ["Разместите объявление", "Добавьте фото, укажите цену\nи*расскажите о*квартире."],
    ["У вас +3 сообщения", "Вовремя реагируйте на*вопросы\nи*назначайте просмотры."],
    ["Снимитесь с регистрации", "Чтобы новые владельцы быстрее\nмогли перейти к*сделке и*заехать."],
    ["Оформите сделку", "Согласуйте условия продажи,\nдокументы и*подпишите договор."],
  ],
  buy: [
    ["О каком жилье мечтаете?", "Ответьте на*несколько вопросов*—\nподберём самое подходящее вам."],
    ["Посмотрите рекомендации", "Сравните варианты и*выберите,\nкакие посмотреть вживую."],
    ["Оцените ипотечный лимит", "Через Авито за*15*минут узнаете,\nсколько денег банк может дать."],
    ["Рассмотрите помощь", "От плана до сделки*— с*Комфортной\nсделкой всё проще и*быстрее."],
    ["Сходите на просмотр", "Вживую впечатление о*доме и*районе\nзначимо влияет на*решение."],
    ["Проверьте жильё", "Оцените юридические риски\nи*техническое состояние."],
    ["Получите одобрение ипотеки", "Отправьте заявку нескольким банкам\nи*получите подтверждение."],
    ["Забронируйте жильё", "Понравилось*— зафиксируйте\nдо*нужного срока, чтобы не*потерять."],
    ["Оформите сделку", "Согласуйте условия продажи,\nдокументы и*подпишите договор."],
    ["Подготовьте переезд", "Собрали для*вас лучшие сервисы\nпод*ваше новоселье."],
    ["Верните себе до 520 000 ₽", "Скачайте нужные документы\nи*подайте на*вычет в*следующем году."],
  ],
};

// Положение ленты шагов перед кликом: после перерисовки плавно переезжаем на новый шаг
let planRailMemory = null;

function planDoneKey(goal, i) { return `${goal}:0:${i}`; }
function finishedStep(goal, i, s = state) {
  if (i === 0) return goal === "sell" ? s.sellQuizDone ?? (s.obPassed.includes("ob-sell-terms") && !s.quizResume?.sell) : s.quizDone;
  return i < (s.planFrom?.[goal] ?? 0) || s.planDone.includes(planDoneKey(goal, i));
}
function completePlanStep(goal, i, { advance = true } = {}) {
  const key = planDoneKey(goal, i);
  if (state.planDone.includes(key)) return;
  const planCursor = advance ? { ...state.planCursor, [goal]: Math.min(i + 1, PLANS[goal].length - 1) } : state.planCursor;
  set({ planDone: [...state.planDone, key], planCursor }, false);
}

function activePlanStep(goal, s = state) {
  if (Number.isInteger(s.planCursor?.[goal])) {
    let step = Math.min(PLANS[goal].length - 1, Math.max(0, s.planCursor[goal]));
    if (goal === "buy" && s.quizMortgage === false && [2, 6].includes(step)) step++;
    return goal === "sell" && s.sellStatus && step === 4 ? 5 : step;
  }
  if (goal === "sell" && s.sellStatus) return 5;
  if (goal === "buy" && s.buyDealDone) return 10;
  if (goal === "buy" && s.buyStatus) return 8;
  const steps = visiblePlan(goal, s);
  return (steps.find(([i]) => !finishedStep(goal, i, s)) || steps.at(-1))[0];
}

function visiblePlan(goal, s) {
  return PLANS[goal].flatMap(([title, description], id) => {
    if (goal === "buy" && s.quizMortgage === false && [2, 6].includes(id)) return [];
    if (goal === "sell" && id === 5 && s.sellStatus === "ks") return [[id, "Поиск покупателя", "Комфортная сделка продвигает\nобъявление, чтобы ускорить сделку."]];
    if (goal === "sell" && id === 5 && s.sellStatus === "ad") return [[id, "Долго не продаётся?", "Профессионал из Комфортной\nсделки знает, почему*— спросите."]];
    if (((goal === "sell" && id === 7 && s.sellStatus === "ks") || (goal === "buy" && id === 8 && s.buyStatus === "ks"))) {
      return [[id, "Агент проводит сделку", "Следите за этапами сделки\nи*общайтесь с*агентом."]];
    }
    return [[id, title, description]];
  });
}

function planBlock(goal, s) {
  const steps = visiblePlan(goal, s);
  const position = Math.max(0, steps.findIndex(([id]) => id === activePlanStep(goal, s)));
  const bar = steps.map((_, i) => `<i class="${i <= position ? "done" : ""}"></i>`).join("");
  const cards = steps.map(([id, title, description], i) => {
    const selected = i === position;
    const visited = finishedStep(goal, id, s) && !selected;
    const external = goal === "sell" && id === 6;
    const tag = external ? "a" : "button";
    const action = external ? 'href="https://www.gosuslugi.ru/600124/" target="_blank" rel="noopener noreferrer"' : 'type="button"';
    return `<${tag} class="plan-card" ${action} data-plan="${goal}:${id}"${selected ? ' aria-current="step"' : ""}>
      <img class="glow" src="${A("plan-glow.svg")}" alt="">
      <span class="pc-body">
        <span><span class="badge ${selected ? "dark" : ""}">${i + 1} из ${steps.length}</span></span>
        <span class="pc-title">${nb(title)}</span>
        <span class="pc-text m20">${nb(description)}</span>
      </span>
      ${visited ? '<span class="status-ico ok" aria-label="Выполнено"><svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M2.5 7.4l3 3 6-6.4" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></span>' : UI.arrowDot()}
    </${tag}>`;
  }).join("");
  const showDeal = goal === "sell" ? !s.sold && s.sellStatus !== "ks" : !s.buyDealDone && s.buyStatus !== "ks";
  const dealIndex = goal === "sell" ? 7 : 8;
  return `<section class="plan" aria-label="Ваш план на жильё" data-plan-goal="${goal}"><div class="plan-bar" role="progressbar" aria-label="Шаг плана" aria-valuemin="1" aria-valuemax="${steps.length}" aria-valuenow="${position + 1}">${bar}</div><div class="plan-steps">${cards}</div>${showDeal ? dealPrompt(goal, steps[position][0] === dealIndex) : ""}</section>`;
}

// Автопереходы плана под присмотром Комфортной сделки. Следим за показом шага независимо от того,
// как пользователь на него попал (клик, свайп, «К следующему шагу»), и считаем 10 секунд с момента показа.
//  — «Поиск покупателя»: уведомление «Покупатель найден» и переход к следующему шагу;
//  — «Агент проводит сделку»: шторка успешной продажи, после её закрытия — экран «Сберегать / Купить».
const AUTO_STEP_DELAY = 10000;
function buyerSearchShown() {
  return currentId === "home" && state.tab === "sell" && state.sellStatus === "ks"
    && activePlanStep("sell") === 5 && !state.planDone.includes(planDoneKey("sell", 5));
}
function dealStepShown() {
  return currentId === "home" && state.tab === "sell" && state.sellStatus === "ks" && !state.sold
    && !state.sheet && activePlanStep("sell") === 7;
}
function foundBuyer() {
  const rail = document.querySelector(".phone .plan-steps");
  if (rail) planRailMemory = { goal: "sell", index: [...rail.children].findIndex(card => card.hasAttribute("aria-current")), left: rail.scrollLeft, t: Date.now() };
  toast("Покупатель найден");
  completePlanStep("sell", 5);
  render(true);
}
function dealSuccess() {
  markDealSuccessful("sell");
  render();
}
const autoSteps = [
  { shown: buyerSearchShown, run: foundBuyer, since: 0 },
  { shown: dealStepShown, run: dealSuccess, since: 0 },
];
setInterval(() => {
  const now = Date.now();
  for (const step of autoSteps) {
    if (!step.shown()) { step.since = 0; continue; }
    if (!step.since) step.since = now;
    else if (now - step.since >= AUTO_STEP_DELAY) { step.since = 0; step.run(); }
  }
}, 500);

function mountPlan(root) {
  const plan = root.querySelector("[data-plan-goal]");
  if (!plan) return;
  const goal = plan.dataset.planGoal;
  const rail = plan.querySelector(".plan-steps");
  const content = root.querySelector(".plan-content");
  const cards = [...rail.children];
  const bar = plan.querySelector(".plan-bar");
  const prompt = plan.querySelector(".deal-prompt");
  const dealIndex = goal === "sell" ? 7 : 8;
  const getId = card => +card.dataset.plan.split(":")[1];
  const offset = (index) => cards[index].offsetLeft - cards[0].offsetLeft;
  let index = Math.max(0, cards.findIndex(card => card.hasAttribute("aria-current")));
  let settled;
  rail.scrollLeft = offset(index);
  const memory = planRailMemory;
  planRailMemory = null;
  const target = index;

  function reflect(next) {
    if (next === index) return;
    index = next;
    cards.forEach((card, j) => {
      if (j === index) card.setAttribute("aria-current", "step"); else card.removeAttribute("aria-current");
      card.querySelector(".badge").classList.toggle("dark", j === index);
    });
    [...bar.children].forEach((part, j) => part.classList.toggle("done", j <= index));
    bar.setAttribute("aria-valuenow", index + 1);
    if (prompt) prompt.hidden = getId(cards[index]) !== dealIndex;
  }
  function applyContent() {
    if (!rail.isConnected || activePlanStep(goal) === getId(cards[index])) return;
    set({ planCursor: { ...state.planCursor, [goal]: getId(cards[index]) } }, false);
    const target = visiblePlan(goal, state).length;
    if (cards.length !== target) {
      render(true);
      return;
    }
    content.innerHTML = goal === "sell" ? sellPlanContent(state) : buyPlanContent(state);
    mountHomeInteractions(content);
  }
  rail.addEventListener("scroll", () => {
    const next = cards.reduce((best, _, i) => Math.abs(offset(i) - rail.scrollLeft) < Math.abs(offset(best) - rail.scrollLeft) ? i : best, 0);
    reflect(next);
    clearTimeout(settled);
    settled = setTimeout(applyContent, 100);
  }, { passive: true });
  // Шаг переключился сам после клика (экран перерисовался): показываем прежний шаг и плавно переезжаем на новый
  if (memory && memory.goal === goal && memory.index !== target && memory.index < cards.length && Date.now() - memory.t < 1500 && quizScrollBehavior() !== "instant") {
    rail.style.scrollSnapType = "none";
    rail.scrollLeft = memory.left;
    index = target; reflect(memory.index);
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (!rail.isConnected) return;
      rail.scrollTo({ left: offset(target), behavior: "smooth" });
      const restore = () => { rail.style.scrollSnapType = ""; };
      if ("onscrollend" in rail) rail.addEventListener("scrollend", restore, { once: true }); else setTimeout(restore, 700);
    }));
  }
  const move = next => rail.scrollTo({ left: offset(Math.max(0,Math.min(cards.length-1,next))), behavior: quizScrollBehavior() });
  bindQuizDrag(rail, (start,end) => {
    const stride = offset(1);
    const origin = Math.round(start / stride);
    const distance = end-start;
    move(Math.abs(distance) > 54 ? origin+Math.sign(distance) : origin);
  });
  rail.addEventListener("keydown", event => {
    if (!["ArrowLeft","ArrowRight"].includes(event.key)) return;
    event.preventDefault(); event.stopPropagation();
    move(index + (event.key === "ArrowLeft" ? -1 : 1));
  });
}

function scrollToHomeBlock(block) {
  const screen = document.querySelector(".phone > .screen");
  const target = screen?.querySelector(`[data-home-block="${block}"]`);
  if (!target) return;
  const viewport = screen.getBoundingClientRect();
  const scale = viewport.width / screen.offsetWidth;
  const rect = target.getBoundingClientRect();
  // Середина блока — посередине экрана (у границ прокрутки браузер сам ограничивает сдвиг)
  const top = screen.scrollTop + (rect.top + rect.height / 2 - viewport.top - viewport.height / 2) / scale;
  screen.scrollTo({ top, behavior: quizScrollBehavior() });
  return true;
}

function updatePlanOnHome(block, patch = {}) {
  set(patch);
  if (block) requestAnimationFrame(() => scrollToHomeBlock(block));
}

function openGoalQuiz(goal) {
  const saved = state.quizResume?.[goal] || (goal === "buy" && !state.quizDone ? state.buyQuizResume : "");
  const flow = obFlow({ ...state, goal });
  const next = saved === "ks-form" || flow.includes(saved)
    ? saved : goal === "buy" || state.obPassed.includes("ob-goal") ? flow[1] : flow[0];
  set({ goal, onboarded:true, ...(goal === "buy" && state.sold ? { sellingToo:false } : {}),
    ...(next === "ks-form" ? { ksFor:goal, ksOnboarding:true } : {}) }, false);
  go(next);
}

function openKsFor(goal) {
  set({ ksFor: goal, ksOnboarding: false }, false);
  go("ks-form");
}

function finishBuyerMortgage() {
  const step = activePlanStep("buy");
  completePlanStep("buy", 6, { advance:step <= 6 });
  set({ buyFunding:"enough" }, false);
  go("return-mortgage", { resetScroll:true });
}

// Шаги, которые только подскролливают к блоку на главной, считаются выполненными после клика.
// Не трогаем шаги, которые закрываются реальным действием: сделка (sell 7, buy 8), ипотека (buy 6), бронь (buy 7).
function followPlan(goal, i) {
  if (goal === "sell") {
    switch (i) {
      case 0:
        openGoalQuiz("sell");
        break;
      case 1:
        completePlanStep(goal, i);
        set({ sheet: "accuracy" }); // шаг «Оцените жильё и рынок» открывает шторку точности, чипс в «Найти покупателя» не меняется
        break;
      case 2:
        completePlanStep(goal, i);
        updatePlanOnHome("find-buyer", { sellContentMode: "sam" });
        break;
      case 3:
        completePlanStep(goal, i);
        updatePlanOnHome("find-buyer", { sellContentMode: "ks" });
        break;
      case 4:
        go("sell-publish");
        break;
      case 5:
        if (state.sellStatus === "ks") { completePlanStep(goal, i); updatePlanOnHome("sell-ks"); break; }
        if (state.sellStatus === "ad") { openKsFor("sell"); break; }
        completePlanStep(goal, i);
        go("sell-messages");
        break;
      case 7:
        updatePlanOnHome("sell-checklist");
        break;
    }
  } else {
    switch (i) {
      case 0:
        openGoalQuiz("buy");
        break;
      case 1:
        completePlanStep(goal, i);
        updatePlanOnHome("buy-opportunities", { buyOppFilter: "recommendations" });
        break;
      case 2:
        completePlanStep(goal, i);
        updatePlanOnHome("buy-mortgage");
        break;
      case 3:
        completePlanStep(goal, i);
        updatePlanOnHome("buy-help");
        break;
      case 4:
      case 7:
        if (i === 4) set({ buyViewing: true }, false);
        updatePlanOnHome(i === 4 ? "buy-viewing-review" : "buy-opportunities", { buyOppFilter: state.buyFavorites?.length ? "favorites" : "recommendations" });
        break;
      case 5:
        completePlanStep(goal, i);
        updatePlanOnHome(hasBuyChecks(state) ? "buy-checks" : "buy-opportunities");
        break;
      case 6:
        updatePlanOnHome("buy-mortgage");
        break;
      case 8:
        updatePlanOnHome("buy-deal");
        break;
      case 9:
        updatePlanOnHome("buy-move");
        break;
      case 10:
        completePlanStep(goal, i);
        updatePlanOnHome("buy-documents");
        break;
    }
  }
}

function homeBlock(name, content) {
  return `<div data-home-block="${name}">${content}</div>`;
}

function homeActions(goal, s = state) {
  if (goal === "own") return "";
  // Шагов дальше нет: кнопка ведёт к следующей цели (продать → купить → владеть)
  if (activePlanStep(goal, s) >= PLANS[goal].length - 1) {
    const next = goal === "sell" ? "buy" : "own";
    return `<div class="col home-actions"><button class="btn" type="button" data-next-goal="${next}">К следующей цели</button></div>`;
  }
  return '<div class="col home-actions"><button class="btn" type="button" data-next-step>К следующему шагу</button></div>';
}
function aviAction(goal) {
  const kind = { sell:"seller", buy:"buyer", own:"owner" }[goal];
  return `<div class="floating home-avi"><button class="btn" data-go="ai-${kind}"><img src="${A("avi-gpt.svg")}" alt="">Обсудить с Ави GPT</button></div>`;
}
function brigadeStatus(s, goal) {
  if (!s.brigadeRequested?.[goal]) return "";
  return `<aside class="card brigade-status"><div><b class="h40">Ждём ответ бригады</b><p class="m20 sec">Сообщим, когда будет готова финальная цена.</p></div><img src="${A("clock.svg")}" alt=""></aside>`;
}

function reviewViewing(s = state) {
  if (!s.buyViewing || s.buyViewingReview) return "";
  return `<div class="viewing-review col">
    <img src="${A("buy-viewing.png")}" alt=""><div><p class="m20">Как прошёл просмотр?</p><p class="s20 sec">Полюстровский пр-т, 75</p></div>
    <button class="btn white s" data-viewing-review="good" aria-label="Хорошо"><img src="${A("viewing-like-outline.svg")}" alt=""></button>
    <button class="btn white s" data-viewing-review="bad" aria-label="Не очень"><img src="${A("viewing-dislike-outline.svg")}" alt=""></button>
  </div>`;
}

function buyHome(s) {
  return `${planBlock("buy", s)}<div class="plan-content">${buyPlanContent(s)}</div>`;
}

function buyPlanContent(s) {
  const active = activePlanStep("buy", s);
  const browsing = active < 8;
  const checks = browsing ? buyChecks(s) : "";
  const deal = active === 8;
  const deduction = active === 10;
  const ks = s.buyStatus === "ks";
  const enough = s.buyFunding === "enough" || !s.buyFunding && s.planDone.includes(planDoneKey("buy", 6));
  const object = ks ? comfortStatus("buy") : s.buyStatus === "book" ? buyBooked(s, enough) : "";
  return `${browsing && (buyCashBudget(s) || s.quizMortgage) ? homeBlock("buy-finance", buyFinance(s)) : ""}
    ${browsing && active === 4 ? homeBlock("buy-viewing-review", reviewViewing(s)) : ""}
    ${checks ? homeBlock("buy-checks", checks) : ""}
    ${browsing ? `${homeBlock("buy-opportunities", buyOpps(s))}${buyPhoto(s)}` : ""}
    ${deal ? `${object}${homeBlock("buy-deal", dealChecklist(ks))}${!ks ? homeBlock("buy-help", sellTip(s, "buy")) : ""}` : ""}
    ${active === 9 ? homeBlock("buy-move", movingHelp(s)) : ""}
    ${deduction ? deductionJournal() : ""}
    ${!browsing ? homeBlock("buy-documents", transactionDocuments(s)) : ""}
    ${deal || browsing && (s.quizMortgage || active === 2 || active === 6) ? homeBlock("buy-mortgage", buyMortgage(enough)) : ""}
    ${browsing ? homeBlock("buy-help", sellTip(s, "buy")) : ""}
    ${browsing ? UI.journal("Понять, что*подходит") : ""}
    ${deal ? homeBlock("buy-move", movingHelp(s)) : ""}
    ${homeActions("buy", s)}`;
}

function ownHome(s) {
  if (s.hasAddress === false) return `${ownAddressPrompt()}${ownCases({...s, insured:false})}
    ${ownRepair()}${ownAddressPrompt(true)}${UI.journal("Удобно устроиться")}${ownGoods(s)}`;
  return `${brigadeStatus(s, "own")}${ownZhku(s)}${ownCases(s)}
    ${ownGoods(s)}${ownNearby(s)}${ownRepair()}
    ${UI.journal("Удобно устроиться")}${ownAbout(s)}`;
}

function dealPrompt(goal, visible) {
  const checklist = goal === "sell" ? "sell-checklist" : "buy-deal";
  return dealQuestion("Сделка состоялась<br>успешно?", `data-deal-ok="${goal}"`, `data-scroll-home="${checklist}"`, visible);
}

function dealQuestion(text, yes, no, visible = true) {
  return `<div class="deal-prompt"${visible ? "" : " hidden"}>
    <p class="m20">${text}</p>
    <div><button class="btn white s" ${yes}>Да</button><button class="btn white s" ${no}>Нет</button></div>
  </div>`;
}

function markDealSuccessful(goal) {
  const sell = goal === "sell";
  const step = sell ? 7 : 8;
  const key = planDoneKey(goal, step);
  const restart = sell && state.buyDealDone ? "buy" : !sell && state.sold ? "sell" : "";
  const planDone = restart ? state.planDone.filter(entry => !entry.startsWith(restart + ":")) : state.planDone;
  const reset = restart ? { [restart]: 0 } : {};
  const nextPurchase = restart === "buy" ? { buyDealDone: false, buyStatus: "", quizDone: false, buyQuizResume: "" } : {};
  const nextSale = restart === "sell" ? { sellStatus: "", sellQuizDone: false } : {};
  const purchased = !sell ? bookedHome(state).address : "";
  const addresses = propertyAddresses(state);
  set({
    tab: goal,
    ...(sell ? { sold:true, hasAddress:false, ownedAddresses:addresses, sellingToo:false }
      : { ...switchProperty(state, purchased, [...new Set([purchased, ...addresses])]), sold:false, buyDealDone:true, showSell:true }),
    ...nextPurchase,
    ...nextSale,
    addrPage: sell ? state.addrPage : 0,
    planDone: planDone.includes(key) ? planDone : [...planDone, key],
    planCursor: { ...state.planCursor, ...reset, [goal]: sell ? step : step + 1 },
    planFrom: { ...state.planFrom, ...reset, [goal]: Math.max(step, state.planFrom?.[goal] ?? 0) },
    ...(restart ? { quizResume: { ...state.quizResume, [restart]: "" }, ksCabinetDeal: { ...state.ksCabinetDeal, [restart]: "" } } : {}),
    sheet: "dealSuccess",
  }, false);
}

function syncKsDeal() {
  const goal = state.tab;
  if (state[goal === "buy" ? "buyDealDone" : "sold"]) return;
  if ((goal === "sell" || goal === "buy") && state[goal + "Status"] === "ks" && state.ksCabinetDeal?.[goal] === "completed") {
    markDealSuccessful(goal);
  }
}

function dealConfetti(goal) {
  const random = (min, max) => min + Math.random() * (max - min);
  const hearts = Array.from({ length:36 }, () => {
    const left = random(2, 97);
    const launchX = (50 - left) * 2.1 + random(-60, 60);
    const launchY = random(183, 246);
    const peak = random(-16, 145);
    const land = random(231, 311);
    const fall = peak + (land - peak) * random(.25, .6);
    const drift = random(-37, 37);
    const turn = random(-100, 100);
    const spin = random(-146, 146);
    const size = random(14, 23);
    const delay = random(0, .45);
    return `<i style="--left:${left}%;--launch-x:${launchX}px;--launch-y:${launchY}px;--peak:${peak}px;--fall:${fall}px;--land:${land}px;--drift:${drift}px;--turn:${turn}deg;--spin:${spin}deg;--size:${size}px;--delay:${delay}s"></i>`;
  }).join("");
  return `<div class="deal-success-confetti" aria-hidden="true">
    <img class="deal-confetti-still" src="${A(`deal-${goal}-confetti.svg`)}" alt="">
    ${hearts}
  </div>`;
}

SHEETS.dealSuccess = s => {
  const goal = s.tab === "sell" ? "sell" : "buy";
  const sell = goal === "sell";
  const title = sell ? "Поздравляем с продажей!" : "Поздравляем с покупкой!";
  const text = sell
    ? 'Теперь вам доступна бонусная ставка<br><span>–0,6% по ипотеке</span> от Авито. Что дальше?'
    : 'Теперь вам доступна <span>скидка 15%</span> на страховку.<br>И также можете посмотреть удобный способ переезда в новый дом.';
  const close = `data-set='{"sheet":""}'`;
  const primary = sell ? `data-deal-next="buy"` : 'data-go="ins-pick"';
  const secondary = sell ? close : 'data-deal-next="move"';
  return `<div class="bs-dim" ${close}></div>
    <section class="bs fit deal-success deal-success-${goal}" role="dialog" aria-modal="true" aria-label="${title}">
      ${dealConfetti(goal)}
      <i class="grabber"></i>
      <button class="bs-close" ${close} aria-label="Закрыть"><img src="${A("close.svg")}" alt=""></button>
      <div class="bs-scroll deal-success-content">
        <div class="deal-success-art"><img src="${A(`deal-${goal}-illustration.png`)}" alt=""></div>
        <h2 class="h25">${title}</h2><p class="m20">${text}</p>
      </div>
      <div class="bs-foot deal-success-actions">
        <button class="btn primary" ${primary}>${sell ? "Присмотреть новое жильё" : "Забрать подарок"}</button>
        <button class="btn" ${secondary}>${sell ? "Пока буду сберегать" : "Помощь с переездом"}</button>
      </div>
      ${UI.homeIndicator()}
    </section>`;
};

const DEAL_CHECKLIST = [
  ["Выберите способ расчётов", "calculation", 14, "дней", 3, 3, "Согласуйте условия с другой стороной."],
  ["Подготовьте документы", "documents", 6, "месяцев", 0, 5, "Соберите документы для сделки."],
  ["Пройдите регистрацию сделки", "registration", 14, "дней", 0, 5, "Подайте документы на регистрацию."],
  ["Рассчитайтесь и подпишите АПП", "transfer", 7, "дней", 0, 5, "Подпишите акт приёма-передачи."],
  ["Передача ключей", "keys", 7, "дней", 0, 5, "Передайте ключи после подписания акта приёма-передачи."],
];

function dealChecklist(ks = false) {
  return `<section class="col block deal-checklist"><h2 class="h25">${ks ? "Этапы Комфортной сделки" : "Чеклист перед сделкой"}</h2>
    <div class="deal-rows">${DEAL_CHECKLIST.map(([title, icon, duration, unit, done, total, desc]) => `<details class="deal-check">
      <summary><img class="deal-check-art" src="${A(`deal-${icon}.png`)}" alt="">
        <span class="deal-check-meta"><span class="deal-check-title m20">${title}</span>
          <span class="deal-check-track${done === total ? " complete" : ""}" aria-hidden="true"><i></i><i></i><i></i></span>
          <span class="deal-check-time s20 sec"><img src="${A("deal-clock.svg")}" alt="">~${duration} ${unit} · ${done} из ${total} шагов</span>
        </span>
        <img class="deal-check-chevron" src="${A("deal-chevron.svg")}" alt="">
      </summary><p class="m20 sec">${desc}</p>
    </details>`).join("")}</div></section>`;
}

const DOCUMENT_GROUPS = [
  ["viewing", "Для показов", "Интересны покупателям"],
  ["deal", "Для сделки", "Без них сделку не*оформят"],
  ["templates", "Шаблоны", "Договор купли-продажи и*другие"],
];
const DEAL_DOCUMENTS = [
  ["fee", "Оплата госпошлины", "buyer"],
  ["basis", "Документ-основание", "seller"],
  ["ownership", "Движение собственности", "seller"],
  ["agreement", "ДКП", "both"],
  ["passports", "Паспорта", "both"],
  ["form9", "Справка по форме № 9", "seller"],
  ["technical", "Технический паспорт", "seller"],
  ["restrictions", "Отсутствие обременений", "seller"],
];
const DOCUMENT_SIDES = { seller: "Сторона продавца", buyer: "Сторона покупателя", both: "Обе стороны сделки" };

function transactionDocuments(s, mode = "deal") {
  const grouped = mode === "overview";
  const docs = grouped ? DOCUMENT_GROUPS : DEAL_DOCUMENTS;
  const filter = s.documentsFilter || "all";
  return `<section class="col block transaction-docs"><h2 class="h25">Документы</h2>
    ${grouped ? "" : `<div class="chips" aria-label="Чьи документы">${[["all","Все"],["seller","Продавца"],["buyer","Покупателя"]].map(([key,title]) =>
      `<button class="chip${key === filter ? " on" : ""}" type="button" data-document-filter="${key}" aria-pressed="${key === filter}">${title}</button>`).join("")}</div>`}
    <div class="hscroll document-rail">${docs.map(([id,title,side]) => {
      const visible = grouped || filter === "all" || side === "both" || side === filter;
      return `<button class="card doc-card" type="button" data-document-side="${grouped ? "" : side}" data-set='${JSON.stringify({sheet:"transactionDocument",documentId:id})}'${visible ? "" : " hidden"}>
        <span class="m20 doc-t"><span>${nb(title)}</span><img src="${A("deal-chevron.svg")}" alt=""></span>
        <span class="s20 sec">${nb(DOCUMENT_SIDES[side] || side)}</span></button>`;
    }).join("")}</div></section>`;
}

SHEETS.transactionDocument = s => {
  const [, title, side] = [...DEAL_DOCUMENTS, ...DOCUMENT_GROUPS].find(([id]) => id === s.documentId) || DEAL_DOCUMENTS[0];
  return `<div class="bs-dim" data-set='{"sheet":""}'></div><section class="bs fit doc-detail" role="dialog" aria-label="${title}">
    <i class="grabber"></i><button class="bs-close" data-set='{"sheet":""}' aria-label="Закрыть"><img src="${A("close.svg")}" alt=""></button>
    <div class="bs-scroll"><h2 class="h25">${title}</h2><p class="m20 sec">${nb(DOCUMENT_SIDES[side] || side)}</p></div></section>`;
};

document.addEventListener("click", event => {
  const chip = event.target.closest(".phone [data-document-filter]");
  if (!chip) return;
  const filter = chip.dataset.documentFilter;
  const docs = chip.closest(".transaction-docs");
  set({ documentsFilter:filter }, false);
  docs.querySelectorAll("[data-document-filter]").forEach(button => {
    const active = button === chip;
    button.classList.toggle("on", active);
    button.setAttribute("aria-pressed", active);
  });
  docs.querySelectorAll("[data-document-side]").forEach(card => {
    card.hidden = filter !== "all" && !["both",filter].includes(card.dataset.documentSide);
  });
  docs.querySelector(".document-rail").scrollLeft = 0;
});

function buyDealActions() {
  return `<section class="col block buy-deal-actions">
    <div class="h25">Оформите сделку</div>
    <p class="m20">Согласуйте условия покупки и подпишите договор</p>
    <div class="h50">Сделка состоялась успешно?</div>
    <div class="chips"><button class="chip" data-deal-ok="buy">Да</button><button class="chip" data-go="back">Нет</button></div>
  </section>`;
}

function prototypePlanScreen(id, title, body, group) {
  screen(id, {
    title, group,
    html: (s) => `<div class="ob">
      <div class="ob-top">${UI.statusBar()}${UI.navBar({ title })}</div>
      <div class="ob-body plan-route">${body(s)}</div>
    </div>`,
  });
}

prototypePlanScreen("sell-publish", "Разместить объявление", () => `
  <h1 class="h25">Продать квартиру</h1>
  <p class="m20">Проверьте адрес и цену перед публикацией.</p>
  <div class="card plan-route-card"><b>${quizFieldValue(selectedPropertyAddress(state) || state.quizAddress || "Укажите адрес")}</b><p>${quizFieldValue(state.salePrice || "22 800 000")} ₽</p></div>
  <button class="btn primary" data-publish>Опубликовать объявление</button>`, "Мой дом");
prototypePlanScreen("sell-messages", "Мессенджер", () => `
  <h1 class="h25">Сообщения покупателей</h1>
  ${["Когда можно посмотреть квартиру?", "Объявление ещё актуально?", "Можно записаться на просмотр?"].map(message => `<p class="card plan-route-card">${message}</p>`).join("")}`, "Мой дом");
prototypePlanScreen("buy-deal", "Оформить сделку", s => `${buyDealActions()}${transactionDocuments(s)}`, "Мой дом");
prototypePlanScreen("mort-preapproval", "Узнать, дадут ли ипотеку", () => `
  <h1 class="h25">Узнайте свой ипотечный лимит</h1><p class="m20">Банк предварительно оценит, какую сумму может одобрить.</p>
  <button class="btn primary" data-preapproved>Оценить лимит</button>`, "Ипотека");
prototypePlanScreen("buy-mortgage-approval", "Ипотека на покупку", () => `
  <h1 class="h25">Получите одобрение ипотеки</h1>
  <p class="m20">Выберите программу и отправьте заявку банкам.</p>
  <div class="card plan-route-card"><b>Семейная программа</b><p>от 6% годовых</p></div>
  <div class="card plan-route-card"><b>Стандартная программа</b><p>от 14,2% годовых</p></div>
  <button class="btn primary" data-mortgage-request>Отправить заявку</button>`, "Ипотека");

document.addEventListener("click", (event) => {
  const action = event.target.closest(".phone :is([data-publish], [data-deal-ok], [data-deal-next], [data-preapproved], [data-mortgage-request], [data-viewing-review], [data-plan-complete])");
  if (!action) return;
  if (action.dataset.planComplete) {
    const [goal, index] = action.dataset.planComplete.split(":");
    completePlanStep(goal, +index);
    if (currentId === "home") render(true); else go("~home");
    return;
  }
  if (action.hasAttribute("data-publish")) {
    completePlanStep("sell", 4);
    set({ sellStatus: "ad" }, false);
    go("~home");
  } else if (action.dataset.dealOk) {
    markDealSuccessful(action.dataset.dealOk);
    if (currentId === "home") render();
    else { sheetNav = true; go("~home"); }
  } else if (action.dataset.dealNext === "buy") {
    set({ tab: "buy", sheet: "" }, false);
    render();
  } else if (action.dataset.dealNext === "move") {
    set({ sheet: "" }, false);
    const wrap = action.closest(".bs-wrap");
    dismissSheet(wrap.querySelector(".bs"), wrap.querySelector(".bs-dim"), () => {
      render(true);
      scrollToHomeBlock("buy-move");
    });
  } else if (action.hasAttribute("data-preapproved")) {
    completePlanStep("buy", 2);
    go("buy-mortgage-approval");
  } else if (action.hasAttribute("data-mortgage-request")) {
    finishBuyerMortgage();
  } else if (action.dataset.viewingReview === "bad") {
    set({ buyViewingReview:"bad" }, false);
    openKsFor("buy");
  } else if (action.dataset.viewingReview === "good") {
    completePlanStep("buy", 4);
    updatePlanOnHome("buy-opportunities", { buyViewingReview:"good" });
  }
});


// Для ссылок карты показываем внутренний предпросмотр. Госуслуги открываются напрямую.
const WEB_PAGES = {
  "www.gosuslugi.ru": ["Снятие с регистрации", "Подайте заявление на снятие с регистрационного учёта по месту жительства. Это нужно сделать перед продажей жилья."],
};
screen("web-view", {
  title: "Внешняя ссылка",
  group: "Прочее",
  html: s => {
    let host = "";
    try { host = new URL(s.webUrl || "https://www.gosuslugi.ru/600124/").hostname; } catch (e) { host = "сайт"; }
    const [title, text] = WEB_PAGES[host] || ["Внешняя страница", "Здесь открылась бы страница сайта. В прототипе она не загружается."];
    return `<div class="ob web-view">
      <div class="ob-top">${UI.statusBar()}${UI.navBar({ title: host.replace(/^www\./, ""), left: UI.closeBtn(false, "back") })}</div>
      <div class="ob-body plan-route"><h1 class="h25">${title}</h1><p class="m20">${text}</p>
        <div class="card plan-route-card"><b>${host}</b><p>Внешний сайт</p></div></div>
    </div>`;
  },
});
document.addEventListener("click", event => {
  const link = event.target.closest(".phone a[href^='http']");
  if (!link || link.dataset.plan === "sell:6") return;
  event.preventDefault();
  event.stopPropagation();
  const plan = link.dataset.plan;
  if (plan) {
    const [goal, index] = plan.split(":");
    set({ planCursor: { ...state.planCursor, [goal]: Number(index) } }, false);
  }
  set({ webUrl: link.href }, false);
  go("web-view");
}, true);
