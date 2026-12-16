// Карточки двух планов и их действия по макету 14939:304737.
const PLANS = {
  sell: [
    ["Укажите условия продажи", "Способ продажи, адрес и справедливую цену"],
    ["Оцените жильё и рынок", "Сравните цены на*похожее жильё и*оцените свою квартиру."],
    ["Подготовьте квартиру", "Уберите лишнее и*подготовьте квартиру к*съёмке и*показам."],
    ["Рассмотрите помощь", "От плана до сделки*— с*Комфортной сделкой всё проще и*быстрее."],
    ["Разместите объявление", "Добавьте фото, укажите цену и*расскажите о*квартире."],
    ["У вас +3 сообщения", "Вовремя реагируйте на*вопросы и*назначайте просмотры."],
    ["Снимитесь с регистрации", "Чтобы новые владельцы быстрее могли перейти к*сделке и*заехать."],
    ["Оформите сделку", "Согласуйте условия продажи, документы и*подпишите договор."],
  ],
  buy: [
    ["О каком жилье мечтаете?", "Ответьте на*несколько вопросов*— подберём самое подходящее вам."],
    ["Посмотрите рекомендации", "Сравните варианты и*выберите, какие посмотреть вживую."],
    ["Оцените свой ипотечный лимит", "Через Авито за*15*минут узнаете, сколько денег банк может дать."],
    ["Рассмотрите помощь", "От плана до сделки*— с*Комфортной сделкой всё проще и*быстрее."],
    ["Сходите на просмотр", "Вживую впечатление о*доме и*районе значимо влияет на*решение."],
    ["Проверьте жильё", "Оцените юридические риски и*техническое состояние."],
    ["Получите одобрение ипотеки", "Отправьте заявку нескольким банкам и*получите подтверждение."],
    ["Забронируйте жильё", "Понравилось*— зафиксируйте до*нужного срока, чтобы не*потерять."],
    ["Оформите сделку", "Согласуйте условия продажи, документы и*подпишите договор."],
    ["Подготовьте переезд", "Собрали для*вас лучшие сервисы под*ваше новоселье."],
    ["Верните себе до 520 000 ₽", "Скачайте нужные документы и*подайте на*вычет в*следующем году."],
  ],
};

function planDoneKey(goal, i) { return `${goal}:0:${i}`; }
function finishedStep(goal, i, s = state) {
  if (i === 0) return goal === "sell" ? s.obPassed.includes("ob-sell-terms") : s.quizDone;
  return i < (s.planFrom?.[goal] ?? 0) || s.planDone.includes(planDoneKey(goal, i));
}
function completePlanStep(goal, i) {
  const key = planDoneKey(goal, i);
  if (!state.planDone.includes(key)) set({ planDone: [...state.planDone, key] }, false);
}

function planBlock(goal, s) {
  const steps = PLANS[goal];
  const firstOpen = steps.findIndex((_, i) => !finishedStep(goal, i, s));
  const progress = steps.filter((_, i) => finishedStep(goal, i, s)).length;
  const bar = steps.slice(1).map((_, i) => `<i class="${i < Math.max(1, progress) ? "done" : ""}"></i>`).join("");
  const cards = steps.map(([title, description], i) => {
    const done = finishedStep(goal, i, s);
    return `<button class="plan-card ${done ? "done" : ""}" type="button" data-plan="${goal}:${i}">
      <img class="glow" src="${A("plan-glow.svg")}" alt="">
      <span class="pc-body">
        <span><span class="badge ${i === firstOpen ? "dark" : ""}">${i + 1} из ${steps.length}</span></span>
        <span class="pc-title">${nb(title)}</span>
        <span class="pc-text m20">${nb(description)}</span>
      </span>
      ${done ? '<span class="status-ico ok" aria-label="Выполнено"><svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M2.5 7.4l3 3 6-6.4" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></span>' : UI.arrowDot()}
    </button>`;
  }).join("");
  return `<section class="plan" aria-label="Ваш план на жильё"><div class="plan-bar" aria-hidden="true">${bar}</div><div class="plan-steps">${cards}</div></section>`;
}

function scrollToHomeBlock(block) {
  const target = document.querySelector(`.phone > .screen [data-home-block="${block}"]`);
  if (target) target.scrollIntoView({ behavior: quizScrollBehavior(), block: "start" });
}

function updatePlanOnHome(block, patch = {}) {
  const left = document.querySelector(".phone > .screen .plan-steps")?.scrollLeft;
  set(patch);
  const rail = document.querySelector(".phone > .screen .plan-steps");
  if (rail && left !== undefined && !planUser) {
    planProg = Date.now();
    rail.scrollLeft = left;
    rail.scrollTo({ left: planFirstOpen(rail), behavior: quizScrollBehavior() });
  }
  if (block) requestAnimationFrame(() => scrollToHomeBlock(block));
}

function goBuyerQuiz(resume = false) {
  const next = resume && !state.quizDone && obFlow({ ...state, goal: "buy" }).includes(state.buyQuizResume)
    ? state.buyQuizResume : "ob-buy-terms";
  set({ goal: "buy" }, false);
  go(next);
}

function openKsFor(goal) {
  set({ ksFor: goal, ksOnboarding: false }, false);
  go("ks-form");
}

function followPlan(goal, i) {
  if (goal === "sell") {
    switch (i) {
      case 0:
        set({ goal: "sell" }, false);
        go(state.obPassed.includes("ob-goal") ? "ob-sell-terms" : "ob-goal");
        break;
      case 1:
        completePlanStep(goal, i);
        updatePlanOnHome("", { sheet: "accuracy" });
        break;
      case 2:
      case 3:
        completePlanStep(goal, i);
        updatePlanOnHome("find-buyer", { sellContentMode: i === 2 ? "sam" : "ks" });
        break;
      case 4:
        go("sell-publish");
        break;
      case 5:
        completePlanStep(goal, i);
        go("sell-messages");
        break;
      case 6:
        go("sell-registration");
        break;
      case 7:
        go("sell-deal");
        break;
    }
  } else {
    switch (i) {
      case 0:
        goBuyerQuiz(true);
        break;
      case 1:
        completePlanStep(goal, i);
        updatePlanOnHome("buy-opportunities", { buyOppFilter: "recommendations" });
        break;
      case 2:
        go("mort-preapproval");
        break;
      case 3:
        openKsFor("buy");
        break;
      case 4:
      case 5:
      case 7:
        updatePlanOnHome("buy-opportunities", { buyOppFilter: state.buyFavorites?.length ? "favorites" : "recommendations" });
        break;
      case 6:
        if (state.buyDealDone) go("buy-mortgage-approval");
        else scrollToHomeBlock("buy-mortgage");
        break;
      case 8:
        if (state.buyStatus === "book") scrollToHomeBlock("buy-deal");
        else go("buy-deal");
        break;
      case 9:
        updatePlanOnHome("buy-move", { buyDealDone: true });
        break;
      case 10:
        go("buy-deduct");
        break;
    }
  }
}

function homeBlock(name, content) {
  return `<div data-home-block="${name}">${content}</div>`;
}

function homeActions(goal) {
  const next = goal === "own" ? "" : '<button class="btn" type="button" data-next-step>К следующему шагу</button>';
  return `<div class="col home-actions">${next}<button class="btn ai-btn" data-go="${goal === "sell" ? "ai-seller" : "ai-buyer"}">Обсудить с Ави GPT</button></div>`;
}

function reviewViewing() {
  const review = state.buyViewingReview;
  if (!state.buyViewing || review === "good") return "";
  return `<div class="viewing-review col">
    <img src="${A("buy-viewing.png")}" alt=""><div><p class="m20">${review === "bad" ? "Поможем с поиском" : "Как прошёл просмотр?"}</p><p class="s20 sec">Полюстровский пр-т, 75</p></div>
    ${review === "bad" ? '<button class="btn white s" data-buy-ks>Обратиться в КС</button>' : '<button class="btn white s" data-viewing-review="good" aria-label="Хорошо"><img src="assets/like.svg" alt=""></button><button class="btn white s" data-viewing-review="bad" aria-label="Не очень"><img src="assets/like.svg" alt=""></button>'}
  </div>`;
}

function buyHome(s) {
  if (s.buyDealDone) return `${planBlock("buy", s)}${homeBlock("buy-documents", transactionDocuments())}${homeBlock("buy-move", movingHelp(s))}${homeActions("buy")}`;
  if (s.buyStatus === "ks") return `${planBlock("buy", s)}${buyKs()}${homeActions("buy")}`;
  const booked = s.buyStatus === "book" ? homeBlock("buy-deal", `${buyBooked()}${buyDealActions()}`) : "";
  return `${planBlock("buy", s)}${reviewViewing()}
    ${booked}
    ${s.quizDone ? buyChecks(s) : ""}
    ${homeBlock("buy-opportunities", buyOpps(s))}
    ${buyPhoto(s)}
    ${s.quizDone ? homeBlock("buy-mortgage", buyMortgage()) : ""}
    ${sellTip("buy")}${UI.journal("Понять, что*подходит")}${homeActions("buy")}`;
}

function ownHome(s) {
  return `${s.hasAddress === false ? ownAddressPrompt() : ownZhku(s)}
    ${ownCases(s)}${ownRepair()}${s.hasAddress === false ? ownAddressPrompt(true) : ownAbout(s) + ownNearby(s)}
    ${UI.journal("Удобно устроиться")}${ownGoods(s)}${s.hasAddress === false ? "" : ownNeighbors()}${homeActions("own")}`;
}

function transactionDocuments() {
  return `<section class="col block"><div class="h25">Документы</div>
    ${UI.listItem({ title: "Документы для сделки", sub: "Чек-лист" })}
    ${UI.listItem({ title: "Документы для вычета", sub: "После покупки", go: "buy-deduct" })}
  </section>`;
}

function buyDealActions() {
  return `<section class="col block buy-deal-actions">
    <div class="h25">Оформите сделку</div>
    <p class="m20">Согласуйте условия покупки и подпишите договор</p>
    <div class="h50">Сделка состоялась успешно?</div>
    <div class="chips"><button class="chip" data-deal-ok>Да</button><button class="chip" data-go="back">Нет</button></div>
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
  <div class="card plan-route-card"><b>${quizFieldValue(state.quizAddress || "Проспект Славы, 51")}</b><p>${quizFieldValue(state.salePrice || "22 800 000")} ₽</p></div>
  <button class="btn primary" data-publish>Опубликовать объявление</button>`, "Мой дом");
prototypePlanScreen("sell-messages", "Мессенджер", () => `
  <h1 class="h25">Сообщения покупателей</h1>
  ${["Когда можно посмотреть квартиру?", "Объявление ещё актуально?", "Можно записаться на просмотр?"].map(message => `<p class="card plan-route-card">${message}</p>`).join("")}`, "Мой дом");
prototypePlanScreen("sell-registration", "Снимитесь с регистрации", () => `
  <h1 class="h25">Выписка из квартиры</h1><p class="m20">Подать заявление можно на Госуслугах.</p>
  <a class="btn primary" target="_blank" rel="noreferrer" href="https://www.gosuslugi.ru/600124/">Открыть Госуслуги</a>`, "Мой дом");
prototypePlanScreen("buy-deal", "Оформить сделку", () => `${buyDealActions()}${transactionDocuments()}`, "Мой дом");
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
  const action = event.target.closest(".phone [data-publish], .phone [data-deal-ok], .phone [data-preapproved], .phone [data-mortgage-request], .phone [data-buy-ks], .phone [data-viewing-review]");
  if (!action) return;
  if (action.hasAttribute("data-publish")) {
    completePlanStep("sell", 4);
    set({ sellStatus: "ad" }, false);
    go("~home");
  } else if (action.hasAttribute("data-deal-ok")) {
    completePlanStep("buy", 8);
    set({ buyDealDone: true }, currentId === "home");
    if (currentId !== "home") go("~home");
  } else if (action.hasAttribute("data-preapproved")) {
    completePlanStep("buy", 2);
    go("buy-mortgage-approval");
  } else if (action.hasAttribute("data-mortgage-request")) {
    completePlanStep("buy", 6);
    go("~home");
  } else if (action.hasAttribute("data-buy-ks")) {
    openKsFor("buy");
  } else {
    if (action.dataset.viewingReview === "good") completePlanStep("buy", 4);
    updatePlanOnHome(action.dataset.viewingReview === "good" ? "buy-opportunities" : "", { buyViewingReview: action.dataset.viewingReview });
  }
});
