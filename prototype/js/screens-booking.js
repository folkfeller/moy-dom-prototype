// «Бронирование» (секция «Бронирование, целевой») и «Ассистент» (секция «AI ассистент») из макета.
// Экраны — растровые экспорты в 2x с кликабельными зонами. Длинные экраны прокручиваются между
// закреплённой шапкой и закреплённой нижней панелью (отдельными кусками макета).

const BK_BACK = [8, 50, 44, 40];
const hot = (x, y, w, h, go, label) => `<button class="entry-hot" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px" data-go="${go}" aria-label="${label}"></button>`;
const zones = (zs) => zs.map(([x, y, w, h, go, label]) => hot(x, y, w, h, go, label)).join("");

// Статичный экран 375×812
function bkStatic(id, title, group, img, zs) {
  screen(id, {
    title, group, noInd: true,
    html: () => `<div class="entry" style="height:812px"><img class="entry-img" src="${A(img)}" alt="${title}">${zones(zs)}</div>`,
  });
}

// Экран с прокруткой: шапка (topH) и нижняя панель (botH) закреплены, середина листается.
// Зоны шапки/середины/панели задаются в координатах своего куска.
function bkScroll(id, title, group, name, topH, botH, { top = [], mid = [], bot = [] }) {
  const piece = (k) => A(`${name}-${k}.jpg`);
  screen(id, {
    title, group, noInd: true,
    html: () => `<div class="entry bk-scr" style="height:812px">
      ${topH ? `<div class="bk-top" style="height:${topH}px"><img src="${piece("t")}" alt="">${zones(top)}</div>` : ""}
      <div class="bk-mid" style="top:${topH}px;bottom:${botH}px"><div class="bk-inner"><img src="${piece("m")}" alt="${title}">${zones(mid)}</div></div>
      ${botH ? `<div class="bk-bot" style="height:${botH}px"><img src="${piece("b")}" alt="">${zones(bot)}</div>` : ""}
    </div>`,
  });
}

const BK = "Бронирование";
// Карточка новостройки и её состояния брони (15101:*): одна вёрстка, меняется блок под названием.
// Фото и иконки — экспорт из Figma (ND Item 15101:152398).
const bkItem = (id, title, mid) => screen(id, {
  title, group: BK, noInd: true,
  html: (s) => `<div class="bki">
    <div class="bki-top">${UI.statusBar()}${UI.navBar({ right: `<span class="bki-act"><img class="bki-dots" src="${A("bk3/item-more.svg")}" alt="" width="4" height="18"><img src="${A("bk3/item-share.svg")}" alt="" width="24" height="24"><img src="${A("bk3/item-heart.svg")}" alt="" width="24" height="24"></span>` })}</div>
    <div class="bki-body">
      <img class="bki-ph" src="${A("bk3/item-photo.jpg")}" alt="Фото ЖК">
      <div class="bki-pr"><b>22&nbsp;500&nbsp;000&nbsp;₽</b><span class="bki-ch"><img src="${A("bk3/item-chart.svg")}" alt="" width="20" height="20"></span></div>
      <div class="bki-sub">219&nbsp;341&nbsp;₽ за м²</div>
      <h1 class="bki-t">3-к. квартира, 95,8 м², 18/18 эт.</h1>
      ${mid(s)}
      <div class="bki-info">
        ${[["Лесная", "16–20 мин."], ["Выборгская", "21–30 мин."], ["Площадь Мужества", "от 31 мин."]].map(([n, t]) => `<div class="bki-m"><i></i>${n} <span><img src="${A("bk3/item-walk.svg")}" alt="" width="12" height="16">${t}</span></div>`).join("")}
        <div>Санкт-Петербург, Полюстровский пр-т, 75</div>
        <a class="bki-map">Показать на карте</a>
      </div>
    </div>
  </div>`,
});
const bkCall = `<div class="bki-two"><button class="btn gray" data-toast="Звонок застройщику">Позвонить</button><button class="btn gray" data-toast="Чат с застройщиком">Написать</button></div>`;
const bkBan = (h, t, extra = "", go = "") => `<div class="bki-ban" ${go ? `data-go="${go}"` : ""}><b class="h50">${h}</b><p>${t}</p>${extra}</div>`;
bkItem("bk-card", "Карточка новостройки", () => `<button class="btn violet bki-main" data-go="bk-period">Забронировать</button>${bkCall}`);
bkItem("bk-sent", "Заявка отправлена", () => `${bkBan("Заявка отправлена", "Ждёт подтверждения, иначе отменится через 9:24&nbsp;ч. После подтверждения сможете внести оплату — вам придёт уведомление.", "", "bk-ok")}${bkCall}`);
bkItem("bk-ok", "Заявка подтверждена", () => `${bkBan("Заявка подтверждена", "Ждёт вашей оплаты, иначе отменится через 9:24&nbsp;ч. Оплачивая, вы соглашаетесь с <u>условиями сервиса</u>.", `<button class="btn primary dark" data-go="bk-pay">Оплатить 100&nbsp;000&nbsp;₽</button>`)}${bkCall}`);
bkItem("bk-booked", "Забронировано", () => `${bkBan("Забронировано", "Объявление скрыто для всех до 30.05, но будет видно только вам")}<button class="btn gray bki-main" data-go="bk-card">Отменить</button>`);
// Период брони: дни считаем от 1 июня 2026 (1–30 — июнь, 31–61 — июль); по умолчанию 10–30 июня, как в макете
const BK_MON = [["Июнь", 30, 0], ["Июль", 31, 2]]; // название, дней, сдвиг первой даты от понедельника
const BK_PRICE = 5025;
const bkRange = (s) => {
  const r = s.bkRange || { a: 10, b: 30 };
  const d = (n) => (n <= 30 ? [n, "июня"] : [n - 30, "июля"]);
  const [da, ma] = d(r.a);
  const days = r.b ? r.b - r.a : 0;
  const label = !r.b ? `С ${da} ${ma}, выберите дату выезда` : ma === d(r.b)[1] ? `${da} — ${d(r.b)[0]} ${ma}, ${days} ${bkDays(days)}` : `${da} ${ma} — ${d(r.b)[0]} ${d(r.b)[1]}, ${days} ${bkDays(days)}`;
  const price = r.b ? (days * BK_PRICE).toLocaleString("ru-RU").replace(/\s/g, "\u00a0") + "\u00a0₽" : "—";
  return { ...r, label, price, ok: !!r.b };
};
const bkDays = (n) => (n % 10 === 1 && n % 100 !== 11 ? "день" : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? "дня" : "дней");
// «Выбрать период» (15101:152972) — вёрстка кодом: два нажатия — начало и конец периода
screen("bk-period", {
  title: "Выбрать период", group: BK, noInd: true,
  html: (s) => {
    const r = bkRange(s);
    let off = 0;
    const months = BK_MON.map(([name, n, shift], mi) => {
      const start = mi === 0 ? 0 : 30;
      const cells = Array(shift).fill('<i class="bkd-e"></i>');
      for (let d = 1; d <= n; d++) {
        const g = start + d, wk = (shift + d - 1) % 7 >= 5;
        const inR = r.b ? g >= r.a && g <= r.b : g === r.a;
        const edge = g === r.a || g === r.b;
        const patch = r.b || g <= r.a ? { bkRange: { a: g, b: 0 } } : { bkRange: { a: r.a, b: g } };
        cells.push(`<button class="bkd ${wk ? "we" : ""} ${inR ? "in" : ""} ${edge ? "edge" : ""} ${(shift + d - 1) % 7 === 0 || g === r.a || d === 1 ? "l" : ""} ${(shift + d - 1) % 7 === 6 || g === r.b || d === n || !r.b ? "r" : ""}" data-set='${JSON.stringify(patch)}'>${d}</button>`);
      }
      return `<section class="bk-mon"><h2 class="h25">${name} <span class="m20">2026</span></h2><div class="bk-grid">${cells.join("")}</div></section>`;
    }).join("");
    return `<div class="bkc bkpd">
      <div class="bkc-top">${UI.statusBar()}${UI.navBar({ title: "Выбрать период" })}</div>
      <div class="bkc-body">
        <div class="bkc-info"><b class="h50">Как это работает?</b><img src="${A("bk3/info.svg")}" alt="" width="20" height="20"></div>
        <div class="bk-wd">${["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"].map((w, i) => `<span class="${i > 4 ? "we" : ""}">${w}</span>`).join("")}</div>
        ${months}
      </div>
      <div class="bkc-bar"><div><b class="h40">${r.price}</b><span class="m20">${r.label}</span></div><button class="btn violet" ${r.ok ? 'data-go="bk-confirm"' : "disabled"}>К подтверждению</button></div>
    </div>`;
  },
});
// «Подтверждение брони» (15101:152701) — вёрстка кодом; поля редактируемые, даты — из выбора периода
screen("bk-confirm", {
  title: "Подтверждение брони", group: BK, noInd: true,
  html: (s) => {
    const f = s.bkForm || { name: "Александр", phone: "+7 999 999–99–99", mail: "mail@mail.com" };
    const fld = (k, ph, type) => `<label class="input bkc-in"><input type="${type}" value="${f[k]}" placeholder="${ph}"><span></span><img class="ico" src="${A("input-close.svg")}" alt="Очистить" data-bk-clear="${k}"></label>`;
    const gar = [["bk3/g1.png", "Защита оплаты", false], ["bk3/g2.png", "Возврат денег", false], ["bk3/g3.png", "Выделенная поддержка", true]];
    return `<div class="bkc">
      <div class="bkc-top">${UI.statusBar()}${UI.navBar({ title: "Подтверждение брони" })}</div>
      <div class="bkc-body">
        <div class="bkc-info"><b class="h50">Оплата после подтверждения</b><img src="${A("bk3/info.svg")}" alt="" width="20" height="20"></div>
        <div class="bkc-obj">
          <span class="bkc-th"><img src="${A("bk3/thumb-a.png")}" alt=""><img src="${A("bk3/thumb-b.png")}" alt=""></span>
          <span><b class="h50">3-к. квартира, 95,8 м², 18/18 эт.</b><span class="s20">ЖК Метрополия, Setle Group</span><span class="s20">Полюстровский пр-т, 75</span></span>
        </div>
        <h2 class="h25">Даты</h2>
        <button class="select" data-go="bk-period"><span>${bkRange(s).label}</span><img src="${A("bk3/chev.svg")}" alt="" width="12" height="20"></button>
        <h2 class="h25" style="margin-top:28px">Ваши контакты</h2>
        <p class="m20" style="margin-top:-8px">Застройщик позвонит для подтверждения</p>
        ${fld("name", "Имя", "text")}${fld("phone", "Телефон", "tel")}${fld("mail", "Почта", "email")}
        <h2 class="h25" style="margin-top:28px">Гарантии для вас</h2>
        <div class="bkc-gar">${gar.map(([img, tt, wide]) => `<div class="bkc-g ${wide ? "wide" : ""}"><img class="gi" src="${A(img)}" alt=""><img class="gh" src="${A("bk3/help.svg")}" alt=""><span class="m20">${tt}</span></div>`).join("")}</div>
        <a class="bkc-pp s20">Политика конфиденциальности</a>
      </div>
      <div class="bkc-bar"><div><b class="h40">${bkRange(s).price}</b><span class="m20">${bkRange(s).label}</span></div><button class="btn violet" data-go="bk-sent">Отправить заявку</button></div>
    </div>`;
  },
});
// «Оплата брони» (15101:153100) — вёрстка кодом. В макете кадр — вставленная картинка,
// поэтому логотипы способов оплаты вырезаны из неё (экспорта отдельных иконок нет).
const PAY = [
  ["sbp", "СБП", "Оплата в приложении вашего банка", true],
  ["sber", "Сбербанк", "Если пользуетесь приложением банка"],
  ["tbank", "Т-Банк", "Если пользуетесь приложением банка"],
  ["card", "Новая карта", "Visa, Mastercard, МИР"],
];
screen("bk-pay", {
  title: "Оплата брони", group: BK, noInd: true,
  html: (s) => {
    const sel = Number.isInteger(s.bkPay) ? s.bkPay : 0;
    return `<div class="bkp">
      <div class="bkp-top">${UI.statusBar()}${UI.navBar({ title: "Оплата брони", left: UI.closeBtn(false, "bk-ok") })}</div>
      <div class="bkp-body">
        <h1 class="h25 bkp-h">Оплата брони 100&nbsp;000&nbsp;₽</h1>
        <div class="bkp-list">${PAY.map(([k, t, d, hint], i) => `<button class="bkp-row" data-set='{"bkPay":${i}}'>
          <img class="bkp-ic" src="${A("bk3/pay-" + k + ".png")}" alt="">
          <span class="bkp-tx"><span class="m20">${t}${hint ? ` <b class="bkp-hint">удобно</b>` : ""}</span><span class="s20 sec">${d}</span></span>
          <i class="bkp-radio ${i === sel ? "on" : ""}"></i></button>`).join("")}</div>
        <p class="s20 sec bkp-note">Интернет-платежи на Авито защищены сертификатом SSL и протоколом 3D Secure. <u>Политика конфиденциальности</u></p>
        <p class="s20 sec bkp-note">Бронирование №2780840795735037301</p>
      </div>
      <div class="bkp-bar"><button class="btn primary dark" data-go="bk-booked">Перейти к оплате&nbsp; 100&nbsp;000&nbsp;₽</button></div>
    </div>`;
  },
});
bkScroll("bk-main", "Недвижимость: моя бронь", BK, "bk/b8", 0, 80, {
  mid: [[10, 604, 355, 92, "bk-booked", "Моя бронь"], [8, 50, 44, 40, "back", "Назад"]]});

const AI = "Ассистент";
// «Ассистент» (15134:*) — вёрстка кодом. Логотип, иконки, фото квартир вырезаны из растровых кадров макета.
const aiHead = () => `<div class="ai-top">${UI.statusBar()}<div class="ai-hd"><button class="nb-left" data-go="back" aria-label="Назад"><img class="icon inv-icon" src="${A("arrow-back.svg")}" alt=""></button><img class="ai-ls" src="${A("ai/logo-s.png")}" alt="" width="40" height="40"><span><b class="h50">Ассистент</b><span class="m20">Новый чат</span></span><img class="ai-gear" src="${A("ai/gear.svg")}" alt="" width="20" height="20"></div></div>`;
const aiInput = () => `<div class="ai-bar"><img src="${A("ai/plus.svg")}" alt="" width="18" height="18"><span class="ai-in">Спросите о чём угодно</span><img src="${A("ai/cam.svg")}" alt="" width="24" height="19"><img src="${A("ai/mic.svg")}" alt="" width="18" height="21"></div>`;
const aiWelcome = (id, title, chips) => screen(id, {
  title, group: AI, noInd: true,
  html: () => `<div class="ai">${aiHead()}
    <div class="ai-body ai-hi"><img src="${A("ai/logo-l.svg")}" alt="" width="124" height="107"><h1 class="h25">Привет, Иван.<br>Чем помочь?</h1>
      <div class="ai-chips">${chips.map(([t, go]) => `<button class="ai-chip" ${go ? `data-go="${go}"` : `data-toast="Ответ ассистента — в следующих версиях"`}>${t}</button>`).join("")}</div></div>
    ${aiInput()}</div>`,
});
aiWelcome("ai-seller", "Ассистент: продавец", ["Оценить жильё", "Как продать быстрее", "О Комфортной сделке", "Документы", ["Выложи объявление за меня", "ai-seller-chat"]].map((c) => (Array.isArray(c) ? c : [c, ""])));
aiWelcome("ai-buyer", "Ассистент: покупатель", [["Сравни избранные", "ai-buyer-chat"], "Оцени ремонт", "Найди похожее по фото", "Рассчитай ипотеку"].map((c) => (Array.isArray(c) ? c : [c, ""])));
const aiMine = () => `<div class="ai-me"><span class="ai-t"><i class="ai-ck">✓✓</i> 12:45</span><div class="ai-bub me">Выложи объявление за меня по цене 22&nbsp;млн. По фото и расположению сделай продающее описание. Дай посмотреть результат в черновике перед публикацией.</div></div>`;
const aiBot = (txt) => `<div class="ai-bot"><span class="ai-av"><img src="${A("ai/logo-l.svg")}" alt="" width="24" height="19"></span><div class="ai-bub bot"><b class="h50">Ави GPT</b>${txt}</div><span class="ai-t">12:48</span></div>`;
const aiChat = (id, title, body) => screen(id, {
  title, group: AI, noInd: true,
  html: () => `<div class="ai">${aiHead()}<div class="ai-body ai-chat">${aiMine()}${body}</div>${aiInput()}</div>`,
});
aiChat("ai-seller-chat", "Ассистент: чат продавца", `<div class="ai-th">${[1, 2, 3, 4, 5].map((n) => `<span><img src="${A("ai/th" + n + ".jpg")}" alt=""><i class="ai-x"><img src="${A("close.svg")}" alt="" width="12" height="12"></i></span>`).join("")}</div>
  ${aiBot("<p>Готово. Черновик объявления 3‑к. квартиры, 96,3&nbsp;м², на 4 этаже с продающим описанием и вашими фотографиями подготовлено.</p>")}
  <div class="ai-draft"><img src="${A("ai/room.jpg")}" alt="Фото квартиры"><b class="h25">22&nbsp;000&nbsp;000&nbsp;₽</b><span>3-к. квартира, 96,3&nbsp;м², 4/6 эт.</span><span class="sec"><i class="ai-dot"></i>Домодедовская</span></div>`);
aiChat("ai-buyer-chat", "Ассистент: чат покупателя", `${aiBot("<p>Сравнил ваши избранные объявления.</p><p>С точки зрения:<br>— доступности инфраструктуры,<br>— года постройки,<br>— площади,<br>— качества ремонта и цены</p><p>…лучшим кандидатом считаю вариант 4-к. квартира, 85,3&nbsp;м², 9&nbsp;/&nbsp;16 эт. по адресу Южное шоссе 55, к&nbsp;4</p>")}
  <div class="ai-cards">${[["c1", "14 530 000 ₽", "3-к. квартира, 85,3 м², 9 / 16 эт.", "Проспект Славы", "#8f00a8"], ["c2", "14 530 000 ₽", "4-к. квартира, 82,6 м², 4 / 6 эт.", "Красногвардей…", "#f21c1c"]].map(([im, pr, t, m, col]) => `<div class="ai-card"><span class="ai-ph"><img src="${A("ai/" + im + ".jpg")}" alt="">${im === "c1" ? '<b class="ai-best">Лучший вариант</b>' : ""}</span><b class="h40">${pr.replace(/ /g, "&nbsp;")}</b><span>${t}</span><span class="sec"><i class="ai-dot" style="background:${col}"></i>${m}</span></div>`).join("")}</div>`);

// «Подтверждение брони»: крестик очищает поле
document.addEventListener("click", (e) => {
  const c = e.target.closest("[data-bk-clear]");
  if (!c) return;
  const inp = c.closest(".input")?.querySelector("input");
  if (inp) { inp.value = ""; inp.focus(); }
});

// «Выбрать период»: после выбора дня сохраняем положение прокрутки календаря
document.addEventListener("click", (e) => {
  if (!e.target.closest(".bkd")) return;
  const y = e.target.closest(".bkc-body").scrollTop;
  setTimeout(() => { const b = document.querySelector(".phone .bkpd .bkc-body"); if (b) b.scrollTop = y; });
}, true);
