// «Ваш план на жильё»: этапы и шаги по каждой цели (таблица из Holst, строки с красной заливкой не берём).
// Этап — жирный текст в таблице, шаг — обычный текст или с подчёркиванием (шаг из CJM).
// Наполнение экрана меняется при переходе к следующему этапу и состоит из блоков шагов этапа.
// Перед следующим этапом стоит шаг «Перейти к следующему этапу» — иначе экран менялся бы
// сразу после выполнения последнего шага. Шаг считается выполненным при нажатии на его блок.
// Порядок блоков на экране = порядок шагов: чтобы поменять порядок блоков, переставьте шаги.
// Звёздочка в текстах = неразрывный пробел.

// Баннер-заглушка для блока шага, которого пока нет среди готовых экранов
function stub(title, text, extra = "") {
  return `<section class="col block"><button class="card stub" ${extra || `data-toast="${nb(title)} — экран в разработке"`}>
    <span class="badge">Заглушка</span>
    <span class="h50">${nb(title)}</span>
    <span class="m20 sec">${nb(text)}</span>
  </button></section>`;
}

// Не пройденные шаги онбординга (1—3 из потока выбранной цели)
function obPending(s) {
  return obFlow(s).slice(0, 3).filter((id) => !(s.obPassed || []).includes(id));
}

const PLAN = {
  // Макет 14939:304737 («Ваш план на жильё»): один сквозной список шагов, без этапов
  sell: [
    { name: "Продать", steps: [
      { t: "Укажите условия продажи", d: "Способ продажи, адрес и*справедливую цену.", ob: true, b: () => "" },
      { t: "Оцените жильё и рынок", d: "Сравните цены на*похожее жильё и*оцените свою квартиру.", b: (s) => imv(s) },
      { t: "Подготовьте квартиру", d: "Уберите лишнее и*подготовьте квартиру к*съёмке и*показам.", go: "rr-gallery", b: () => repairForSale() },
      { t: "Рассмотрите помощь", d: "От плана до сделки — с*Комфортной сделкой всё проще и*быстрее.", b: (s) => s.sellStatus === "ks" ? "" : `${sellBetter(s)}${s.sellStatus ? "" : sellTip()}` },
      { t: "Разместите объявление", d: "Добавьте фото, укажите цену и*расскажите о*квартире.", b: (s) => sellStatusBlock(s) || stub("Объявление", "Фото, цена и*описание квартиры в*одном месте") },
      { t: "У вас +3 сообщения", d: "Вовремя реагируйте на*вопросы и*назначайте просмотры.", b: () => stub("Сообщения покупателей", "Вопросы по*объявлению и*запись на*просмотры") },
      { t: "Снимитесь с регистрации", d: "Чтобы новые владельцы быстрее могли перейти к*сделке и*заехать.", b: () => stub("Выписка из квартиры", "Что нужно сделать и*в*какие сроки") },
      { t: "Оформите сделку", d: "Согласуйте условия продажи, документы и*подпишите договор.", go: "sell-deal", b: (s) => s.sellStatus === "ks" ? "" : `${stub("Документы для сделки", "Чек-лист перед сделкой", `data-go="sell-deal"`)}${UI.journal("Как удачно продать")}` },
    ] },
  ],
  buy: [
    { name: "Купить", steps: [
      { t: "О каком жилье мечтаете?", d: "Ответьте на*несколько вопросов — подберём самое подходящее вам.", go: "ob-buy-terms", b: (s) => buyPhoto(s) },
      { t: "Посмотрите рекомендации", d: "Сравните варианты и*выберите, какие посмотреть вживую.", b: (s) => `${buyChecks(s)}${buyOpps(s)}` },
      { t: "Оцените свой ипотечный лимит", d: "Через Авито за*15*минут узнаете, сколько денег банк может дать.", b: (s) => s.buyStatus === "book" ? buyBooked() : buyBudget() },
      { t: "Рассмотрите помощь", d: "От плана до сделки — с*Комфортной сделкой всё проще и*быстрее.", go: "ks-form", b: () => stub("Комфортная сделка", "Доверьте поиск и*сделку проверенному агенту", `data-go="ks-form"`) },
      { t: "Сходите на просмотр", d: "Вживую впечатление о*доме и*районе значимо влияет на*решение.", b: (s) => ownNearby(s) },
      { t: "Проверьте жильё", d: "Оцените юридические риски и*техническое состояние.", go: "chk-ur-nomer", b: () => stub("Проверка жилья", "Юридические риски и*техническое состояние", `data-go="chk-ur-nomer"`) },
      { t: "Получите одобрение ипотеки", d: "Отправьте заявку нескольким банкам и*получите подтверждение.", b: () => buyMortgage() },
      { t: "Забронируйте жильё", d: "Понравилось жильё — зафиксируйте до*нужного срока, чтобы не*потерять.", go: "bk-card", b: () => stub("Бронирование", "Зафиксируйте цену и*срок", `data-go="bk-card"`) },
      { t: "Оформите сделку", d: "Согласуйте условия продажи, документы и*подпишите договор.", b: (s) => s.buyStatus === "ks" ? buyKs() : stub("Сделка с экспертом", "Эксперт сопроводит подписание договора") },
      { t: "Подготовьте переезд", d: "Собрали для*вас лучшие сервисы под*ваше новоселье.", b: (s) => movingHelp(s) },
      { t: "Верните себе до 520 000 ₽", d: "Скачайте нужные документы и*подайте их на*вычет в*следующем году.", go: "buy-deduct", b: () => stub("Налоговый вычет", "Документы для*вычета за*покупку", `data-go="buy-deduct"`) },
    ] },
  ],
  own: [
    { name: "Владеть", steps: [
      { t: "Обустроиться", d: "Товары под*разные стили интерьера.", b: (s) => ownGoods(s) },
      { t: "Улучшить жильё", d: "Примерьте ремонт и*добавьте уюта.", go: "rr-gallery", b: () => ownRepair() },
      { t: "Организовать уборку", d: "Регулярная уборка и*домашние дела.", b: (s) => ownCases(s) },
      { t: "Следить за районом", d: "Что*меняется рядом с*домом.", b: (s) => ownNearby(s) },
      { t: "Новости дома и соседи", d: "Общайтесь с*соседями и*узнавайте новости.", b: () => ownNeighbors() },
      { t: "Обратиться в УК", d: "Отслеживайте решение вопроса.", b: (s) => ownAbout(s) },
      { t: "Коммунальные платежи", d: "Подключите и*ведите платежи в*одном месте.", b: (s) => ownZhku(s) },
      { t: "Рефинансировать ипотеку", d: "Найдите ставку ниже текущей.", b: () => buyMortgage() },
      { t: "Разобраться с поломкой", d: "Найдите мастера и*узнайте цену.", b: () => stub("Первая поломка", "Подберём мастера и*проверим цену работ") },
      { t: "Кредитование", d: "Деньги под*залог жилья и*другие варианты.", b: () => stub("Кредитование", "Предложения банков под*ваше жильё") },
    ] },
  ],
};

function planStageIndex(goal, s) {
  const i = (s.planStage || {})[goal] || 0;
  return Math.max(0, Math.min(i, PLAN[goal].length - 1));
}

// Шкала и карточки шагов текущего этапа
function planBlock(goal, s) {
  const si = planStageIndex(goal, s), stages = PLAN[goal], stage = stages[si];
  const last = si === stages.length - 1;
  const steps = [...stage.steps, ...(last ? [] : [{ t: "Перейти к следующему этапу", d: `Дальше — «${stages[si + 1].name}».`, next: true }])];
  const doneKeys = new Set(s.planDone || []);
  // Шаг онбординга закрывается сам, когда пройдены все его шаги
  const isDone = (i) => doneKeys.has(`${goal}:${si}:${i}`) || (!!steps[i].ob && obPending(s).length === 0);
  const firstOpen = steps.findIndex((_, i) => !isDone(i));
  const bar = steps.map((_, i) => `<i class="${isDone(i) ? "done" : ""}"></i>`).join("");
  const cards = steps.map((st, i) => {
    const saleFinal = goal === "sell" && s.sellStatus === "ks" && st.go === "sell-deal";
    const pend = st.ob ? obPending(s) : [];
    const act = saleFinal ? "data-sale-final" : st.next ? "" : st.ob ? (pend.length ? `data-go="${pend[0]}" data-pending` : "") : `${st.go ? `data-go="${st.go}"` : ""} ${st.set ? `data-set='${JSON.stringify(st.set)}'` : ""} ${st.go || st.set ? "" : `data-scroll="${goal}:${si}:${i}"`}`;
    const key = `${goal}:${si}:${i}`;
    return `<button class="plan-card ${isDone(i) ? "done" : ""} ${st.next ? "next" : ""}" data-plan="${key}" ${st.next ? "data-next" : ""} ${act}>
      <img class="glow" src="${A("plan-glow.svg")}" alt="">
      <div class="pc-body">
        <span><span class="badge ${i === firstOpen ? "dark" : ""}">${i + 1} из ${steps.length}</span></span>
        <div class="pc-title">${saleFinal ? "Агент проводит сделку" : nb(st.t)}</div>
        <div class="pc-text m20">${saleFinal ? "Следите за этапами сделки и общайтесь с агентом." : nb(st.d)}</div>
      </div>
      ${isDone(i) ? `<span class="status-ico ok" aria-label="Выполнено"><svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M2.5 7.4l3 3 6-6.4" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></span>` : UI.arrowDot()}
    </button>`;
  }).join("");
  return `<section class="plan"><div class="plan-bar">${bar}</div><div class="plan-steps">${cards}</div></section>`;
}

// Экран цели: план и блоки шагов текущего этапа в порядке шагов
function planScreen(goal, s) {
  const si = planStageIndex(goal, s);
  // Каждый блок обёрнут: нажатие на шаг плана подскролливает экран к его блоку
  const blocks = PLAN[goal][si].steps.map((st, i) => { const h = st.b(s); return h ? `<div class="plan-block" data-block="${goal}:${si}:${i}">${h}</div>` : ""; }).join("");
  return `${planBlock(goal, s)}${blocks}<div class="col" style="padding-bottom:40px"><button class="btn" data-next-step>К следующему шагу</button><button class="btn ai-btn" data-go="${goal === "buy" ? "ai-buyer" : "ai-seller"}">Обсудить с Ави GPT</button></div>`;
}


// В демо КС завершаем продажу после пяти секунд на последней карточке.
let saleTimer;
function watchSaleStep(root) {
  clearTimeout(saleTimer);
  const rail = root.querySelector(".plan-steps");
  if (currentId !== "home" || !rail?.querySelector("[data-sale-final]")) return;
  const ready = () => rail.isConnected && currentId === "home" && state.tab === "sell" &&
    state.sellStatus === "ks" && !state.sold && !state.sheet &&
    rail.scrollWidth > rail.clientWidth && rail.scrollWidth - rail.clientWidth - rail.scrollLeft <= 2;
  function check() {
    clearTimeout(saleTimer);
    if (!ready()) return;
    saleTimer = setTimeout(() => {
      if (ready()) set({ sold: true, sheet: "saleSuccess" });
    }, 5000);
  }
  rail.addEventListener("scroll", check, { passive: true });
  check();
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

SHEETS.saleSuccess = () => {
  const close = `data-set='{"sheet":""}'`;
  return `<div class="bs-dim" ${close}></div>
    <section class="bs fit deal-success deal-success-sell" role="dialog" aria-modal="true" aria-label="Поздравляем с продажей!">
      ${dealConfetti("sell")}
      <i class="grabber"></i>
      <button class="bs-close" ${close} aria-label="Закрыть"><img src="${A("close.svg")}" alt=""></button>
      <div class="bs-scroll deal-success-content">
        <div class="deal-success-art"><img src="${A("deal-sell-illustration.png")}" alt=""></div>
        <h2 class="h25">Поздравляем с продажей!</h2>
        <p class="m20">Теперь вам доступна бонусная ставка<br><span>–0,6% по ипотеке</span> от Авито. Что дальше?</p>
      </div>
      <div class="bs-foot deal-success-actions">
        <button class="btn primary" data-set='{"sheet":"","tab":"buy","goal":"buy"}'>Присмотреть новое жильё</button>
        <button class="btn" ${close}>Пока буду сберегать</button>
      </div>
      ${UI.homeIndicator()}
    </section>`;
};
