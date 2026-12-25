const BK = "Бронирование";
const BOOK_TIME = [["Июнь", 0, 30], ["Июль", 2, 31]];
const BOOK_SELECTED = [10, 30];
const BOOK_TOTAL = "100 500 ₽";
const BOOK_PAYMENT = "100 000 ₽";
const BOOK_INFO = '<img src="assets/book-info.svg" width="20" height="20" alt="">';

const DEMO_BOOKING_HOME = {
  img:"book-gallery-1.jpg", price:"22 500 000 ₽", params:"3-к. квартира, 95,8 м², 18/18 эт.",
  address:"Полюстровский пр-т, 75", metro:"Лесная",
};
function bookedHome(s) {
  return BUY_LISTINGS.find(item => item.id === s.bookedListing) || DEMO_BOOKING_HOME;
}
function bookingHome(s) {
  return BUY_LISTINGS.find(item => item.id === s.bookingListing) || DEMO_BOOKING_HOME;
}

function bookingDate(value) {
  return value <= 30 ? [value, "июня", "06"] : [value - 30, "июля", "07"];
}
function bookingDays(s) {
  const [start, end] = s.bookingDays || BOOK_SELECTED;
  const [first, month] = bookingDate(start);
  if (!end || start === end) return `${first} ${month}`;
  const [last, lastMonth] = bookingDate(end);
  const from = month === lastMonth ? first : `${first} ${month}`;
  return `${from} — ${last} ${lastMonth}, ${quizCountLabel(end - start,{one:"день",few:"дня",many:"дней"})}`;
}
function bookingEnd(s) {
  const [start, end] = s.bookingDays || BOOK_SELECTED;
  const [day, ,month] = bookingDate(end || start);
  return `${String(day).padStart(2,"0")}.${month}`;
}
function bookingCalendar(s) {
  const [start, end] = s.bookingDays || BOOK_SELECTED;
  return `<div class="calendar-grid calendar-week">${["Пн","Вт","Ср","Чт","Пт","Сб","Вс"].map(day=>`<span>${day}</span>`).join("")}</div>` +
    BOOK_TIME.map(([month, offset, days], index) => `<section class="live-calendar">
      <h2 class="h50">${month} 2026</h2><div class="calendar-grid">
      ${"<i></i>".repeat(offset)}
      ${Array.from({ length: days }, (_, i) => {
        const day = i + 1, value = day + (index ? 30 : 0), column = (offset + i) % 7;
        const selected = value === start || value >= start && value <= end;
        const left = value === start || column === 0 || day === 1;
        const right = !end || value === end || column === 6 || day === days;
        const cls = [column >= 5 ? "weekend" : "", selected ? "on" : "", selected&&left ? "first" : "", selected&&right ? "last" : ""].join(" ");
        return `<button data-book-day="${value}" class="${cls}" aria-label="${day} ${bookingDate(value)[1]}" aria-pressed="${selected}">${day}</button>`;
      }).join("")}</div></section>`).join("");
}

function bookingFooter(s, action) {
  return `<div class="book-footer"><div><b class="h40">${BOOK_TOTAL}</b><p class="s20">${bookingDays(s)}</p></div>${action}</div>`;
}
function bookingHint(title) {
  const steps = ["Выбираете дату.","Ждёте подтверждения застройщика.","Оплачиваете залог до нужной даты.","Снимаем объявление в выдаче.",
    "Если принимаете решение о покупке, сумма пойдёт в счёт стоимости квартиры за вычетом комиссии 0,5% от залога.",
    "Если квартира не понравилась, сумма возвращается за вычетом комиссии 0,5% от залога."];
  return `<details class="book-hint"><summary><b class="h50">${title}</b>${BOOK_INFO}</summary><ol class="m20">${steps.map(step=>`<li>${step}</li>`).join("")}</ol></details>`;
}

screen("bk-card", { title:"Карточка новостройки", group:BK, html:s=>listingDetail(s, true, "offer") });
screen("bk-period", { title:"Выбрать период", group:BK, html:s=>livePage("Выбрать период",
  `<div class="book-period">${bookingHint("Как это работает?")}${bookingCalendar(s)}</div>`,
  bookingFooter(s,`<button class="btn violet" data-go="bk-confirm"${(s.bookingDays||BOOK_SELECTED).length===2?"":" disabled"}>К подтверждению</button>`)) });
screen("bk-confirm", { title:"Подтверждение брони", group:BK, html:s=>livePage("Подтверждение брони",
  `<div class="book-confirm">
  ${bookingHint("Оплата после подтверждения")}
  ${bookingObject(bookingHome(s))}
  <section class="col book-section"><h2 class="h25">Даты</h2><button class="btn book-dates" data-go="bk-period">${bookingDays(s)}<img src="${A("chevron-down-ios.svg")}" alt=""></button></section>
  <form id="booking-contacts" class="live-options book-section"><h2 class="h25">Ваши контакты</h2><p class="m20 book-contact-sub">Застройщик позвонит для подтверждения</p>
  ${[["Имя","text","Александр"],["Телефон","tel","+7 999 999–99–99"],["Почта","email","mail@mail.com"]].map(([label,type,demo])=>`<label class="input"><input aria-label="${label}" autocomplete="off" type="${type}" placeholder="${label}" value="${demo}" required><button class="ico" data-clear type="button" aria-label="Очистить"><img src="${A("input-close.svg")}" alt=""></button></label>`).join("")}</form>
  <section class="col book-section"><h2 class="h25">Гарантии для вас</h2><div class="book-guarantees">
  ${[["Защита оплаты","Безопасная демо-оплата брони","book-safe.png"],["Возврат денег","Условия возврата зависят от срока отмены","book-return.png"],["Выделенная поддержка","Поддержка поможет по вопросам бронирования","book-support.png"]].map(([title,desc,icon])=>`<details class="card"><summary><img src="${A(icon)}" alt=""><span>${title}</span></summary><p class="s20">${desc}</p></details>`).join("")}</div></section>
  <details class="book-policy"><summary>Политика конфиденциальности</summary><p>Контакты в этом прототипе используются только для демонстрации формы.</p></details></div>`,
  bookingFooter(s,'<button class="btn violet" form="booking-contacts" type="submit">Отправить заявку</button>')),
  mount(root) { root.querySelector("form").addEventListener("submit", event => { event.preventDefault(); go("bk-sent"); }); } });
screen("bk-sent", { title:"Заявка отправлена", group:BK, html:s=>listingDetail(s, true, "sent"),
  mount(root) { setTimeout(()=>{if(root.isConnected && currentId==="bk-sent") go("~bk-ok");},2400); } });
screen("bk-ok", { title:"Заявка подтверждена", group:BK, html:s=>listingDetail(s, true, "confirmed") });

const BOOK_METHODS = [
  ["sbp","СБП","Оплата в приложении вашего банка","book-sbp.svg"],
  ["sber","Сбербанк","Если пользуетесь приложением банка","bank-sber.png"],
  ["tbank","Т-Банк","Если пользуетесь приложением банка","bank-tbank.png"],
  ["card","Новая карта","Visa, Mastercard, МИР","add.svg"],
];
screen("bk-pay", { title:"Оплата брони", group:BK, html:s=>livePage("", `
  <h1 class="h25">Оплата брони ${BOOK_PAYMENT}</h1>
  <div class="book-methods">${BOOK_METHODS.map(([id,label,sub,icon])=>{
    const checked=(s.bookingMethod||"sbp")===id;
    return `<button class="book-method" data-set='{"bookingMethod":"${id}"}' aria-pressed="${checked}"><span class="book-method-icon"><img src="${A(icon)}" alt=""></span><span>${label} ${id==="sbp"?'<span class="badge compact discount">Удобно</span>':""}<small class="s20 sec">${sub}</small></span><img src="${A(checked?"check-on.svg":"check-off.svg")}" alt=""></button>`;
  }).join("")}</div>
  <div class="s20 sec"><p>Интернет-платежи на Авито защищены сертификатом SSL и протоколом 3D Secure.</p><details class="book-policy"><summary>Политика конфиденциальности</summary><p>Демонстрационная оплата бронирования.</p></details>
  <p>Бронирование №2780840795735037301</p></div>`,
  `<button class="btn primary" data-go="bk-booked">Перейти к оплате ${BOOK_PAYMENT}</button>`,
  {nav:"Оплата брони",left:UI.closeBtn(false,"bk-ok"),noStatus:true}) });
screen("bk-booked", { title:"Забронировано", group:BK, html:s=>listingDetail(s, true, "booked") });
screen("bk-main", { title:"Недвижимость: моя бронь", group:BK, html:s=>livePage("Недвижимость",`
  <label class="input"><input placeholder="Москва, район, метро" aria-label="Где искать"></label><div class="chips">
  ${["Купить","Снять","Посуточно"].map((item,i)=>`<button class="chip ${(s.bookingSearch||0)===i?"on":""}" data-set='{"bookingSearch":${i}}'>${item}</button>`).join("")}</div>
  <button class="btn primary" data-go="serp-new">Показать объявления</button>
  <h2 class="h25">Моя бронь</h2>${bookingObject(bookedHome(s), "bk-booked")}<p class="m20 sec">Бронь до ${bookingDays(s).split(" — ").at(-1).split(",")[0]}</p>`) });

function bookingObject(home, to = "bk-card") {
  return `<button class="live-object" data-go="${to}"><img src="${A(home.img)}" alt=""><span><b>${nb(home.params)}</b><span class="sec">${home.address}</span></span></button>`;
}

document.addEventListener("click", event => {
  const day = event.target.closest(".phone [data-book-day]");
  if (!day) return;
  const value = Number(day.dataset.bookDay), [start, end] = state.bookingDays || BOOK_SELECTED;
  set({ bookingDays: end || !start ? [value] : [Math.min(start, value), Math.max(start,value)] });
});

const AI = "Ассистент";
const AI_PROMPTS = {
  seller: ["Оценить жильё","Как продать быстрее","О Комфортной сделке","Документы","Выложи объявление за меня"],
  buyer: ["Сравни избранные","Оцени ремонт","Найди похожее по фото","Рассчитай ипотеку"],
  owner: ["Разобраться с ЖКХ","Снизить ставку по ипотеке","Подобрать страховку","Примерить ремонт"],
};
const AI_OWNER_REPLIES = [
  ["В «Моём доме» можно посмотреть начисления и оплатить ЖКХ.", "Перейти к оплате ЖКХ", "zhkh-pay"],
  ["Добавьте условия текущей ипотеки, чтобы посмотреть варианты снижения ставки.", "Посмотреть условия ипотеки", "mort-add"],
  ["Можно сравнить страховые и выбрать тариф с подходящим покрытием.", "Посмотреть страховые", "ins-pick"],
  ["Добавьте фото комнаты, чтобы посмотреть, как будет выглядеть ремонт.", "Примерить ремонт", "rr-gallery"],
];
function escapeMarkup(value) {
  return String(value).replace(/[&<>"']/g, char => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" })[char]);
}
function assistantChat(s, kind, opened) {
  const messages = s.aiMessages?.[kind] || [];
  const prompt = AI_PROMPTS[kind];
  const rows = kind === "seller" ? [[0,1],[2,3],[4]] : kind === "owner" ? [[0],[1],[2,3]] : [[0,1],[2],[3]];
  const answer = kind === "buyer"
    ? "Сравнил варианты по цене, площади, ремонту и инфраструктуре. По этим параметрам выделяется квартира на Южном шоссе, 55, корпус 4."
    : "Подготовил черновик объявления с описанием квартиры. Его можно проверить перед публикацией.";
  const link = kind === "buyer" ? "card-sec" : "sell-publish";
  const nav = `<span class="ai-nav"><img src="${A("avi-gpt.svg")}" alt=""><span><b>Ави</b><small>ИИ-ассистент</small></span></span>`;
  const right = `<button class="nb-right" data-set='{"sheet":"aiHelp"}' aria-label="Настройки"><img src="${A("ai-settings.svg")}" alt=""></button>`;
  return livePage("", opened ? `<div class="ai-thread">
    ${(messages.length ? messages : [prompt.at(kind === "seller" ? -1 : 0)]).map(message => {
      const ownerReply = AI_OWNER_REPLIES[prompt.indexOf(message)];
      const [text, action, route] = kind === "owner" ? ownerReply || ["Могу помочь с расходами на жильё, страховкой или ремонтом."] :
        [answer, kind === "buyer" ? "Посмотреть вариант" : "Открыть черновик", link];
      return `<p class="ai-user">${escapeMarkup(message)}</p>
        <div class="ai-reply"><article class="card live-panel"><b>Ави</b><p>${text}</p></article>${route ? `<button class="btn" data-go="${route}">${action}</button>` : ""}</div>`;
    }).join("")}</div>`
    : `<div class="ai-intro"><img class="ai-hero-logo" src="${A("ai-hero.svg")}" alt=""><h1>Привет, Иван.<br>Чем помочь?</h1>
    <div class="ai-prompts">${rows.map(row=>`<div class="chips">${row.map(i=>`<button class="chip" data-ai-prompt="${i}">${prompt[i]}</button>`).join("")}</div>`).join("")}</div></div>`,
    `<form class="ai-input">
      <label class="ai-tool" aria-label="Прикрепить файл"><img src="${A("ai-add.svg")}" alt=""><input type="file" accept="image/*" tabindex="-1"></label>
      <label class="input"><input type="text" aria-label="Сообщение" placeholder="Спросите о чём угодно" required maxlength="600"></label>
      <label class="ai-tool" aria-label="Добавить фото"><img src="${A("ai-camera.svg")}" alt=""><input type="file" accept="image/*" capture="environment" tabindex="-1"></label>
      <button class="ai-tool ai-mic" type="button" aria-label="Голосовой ввод" data-toast="Введите сообщение или добавьте фото"><img src="${A("ai-microphone.svg")}" alt=""></button>
      <button class="ai-tool ai-send" type="submit" aria-label="Отправить" hidden><img src="${A("arrow-right-white.svg")}" alt=""></button>
    </form>`,
    { nav, right, back:"return-assistant", className:"ai-page" });
}
SHEETS.aiHelp = () => `<div class="bs-dim" data-set='{"sheet":""}'></div><section class="bs fit" role="dialog" aria-label="Настройки Ави"><i class="grabber"></i>
  <button class="bs-close" data-set='{"sheet":""}' aria-label="Закрыть"><img src="${A("close.svg")}" alt=""></button>
  <div class="bs-scroll"><h2 class="h25">Ави</h2><p class="m20">ИИ-ассистент помогает разобраться с покупкой, продажей и ремонтом.</p></div>
  <div class="bs-foot"><button class="btn primary" data-set='{"sheet":""}'>Понятно</button></div></section>`;
function sendAssistantPrompt(kind, text) {
  const messages = state.aiMessages?.[kind] || [];
  set({ aiMessages: { ...state.aiMessages, [kind]: [...messages,text] } }, currentId.endsWith("-chat"));
  if (!currentId.endsWith("-chat")) go(`~ai-${kind}-chat`);
  else document.querySelector(".phone .ai-thread article:last-child")?.scrollIntoView({ block:"end" });
}
for (const kind of ["seller","buyer","owner"]) {
  const title = { seller:"Ассистент: продавец", buyer:"Ассистент: покупатель", owner:"Ассистент: владелец" }[kind];
  for (const opened of [false,true]) screen(`ai-${kind}${opened?"-chat":""}`,{
    title: opened ? title + " · чат" : title, group:AI, html:s=>assistantChat(s,kind,opened),
    mount(root) {
      root.querySelectorAll("[data-ai-prompt]").forEach(button => button.addEventListener("click", () => sendAssistantPrompt(kind, AI_PROMPTS[kind][button.dataset.aiPrompt])));
      const form = root.querySelector(".ai-input") || document.querySelector(".phone .ai-input");
      if (!form) return;
      const field = form.querySelector('input[type="text"]');
      const mic = form.querySelector(".ai-mic");
      const send = form.querySelector(".ai-send");
      field.addEventListener("input", () => {
        send.hidden = !field.value.trim();
        mic.hidden = !send.hidden;
      });
      form.querySelectorAll('input[type="file"]').forEach(input=>input.addEventListener("change",()=>{
        if (input.files.length) {
          field.value = "Посмотри фото";
          field.dispatchEvent(new Event("input",{bubbles:true}));
          field.focus();
        }
      }));
      form.addEventListener("submit", event => {
        event.preventDefault();
        const value = field.value.trim();
        if (value) sendAssistantPrompt(kind,value);
      });
    },
  });
}
