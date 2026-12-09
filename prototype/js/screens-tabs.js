// Вкладки «Купить» и «Владеть», контент «Продать» после продажи.
// Функции переопределяют заглушки из screens-home.js.

function listingCard({ img, price, params = "4-к. квартира, 406,3*м², 4/6*эт.", metro = "Домодедовская", badge = "" }) {
  return `<div class="lst">
    <div class="lst-img"><img src="${A(img)}" alt="">${badge ? `<span class="badge green">${badge}</span>` : ""}</div>
    <div class="lst-info">
      <div class="lst-price h25">${nb(price)}<button class="fav" data-toast="Добавлено в избранное"><img src="${A("heart.svg")}" alt=""></button></div>
      <div class="m20">${nb(params)}</div>
      <div class="m20 sec lst-metro"><i></i>${metro}</div>
    </div>
  </div>`;
}

function movingHelp(s) {
  const mode = s.moveMode || "taxi";
  return `<section class="col block">
    <div class="h25">Помогут переехать</div>
    <div class="chips" style="margin-top:12px">
      <button class="chip ${mode === "taxi" ? "on" : ""}" data-set='{"moveMode":"taxi"}'>Грузовое такси</button>
      <button class="chip ${mode === "key" ? "on" : ""}" data-set='{"moveMode":"key"}'>Переезд под ключ</button>
    </div>
    <div class="hscroll" style="margin-top:12px">
      <button class="card mv-card" data-toast="Яндекс Доставка — внешний сервис">
        <img class="logo" src="${A("yandex-delivery.png")}" alt="">${UI.arrowDot()}
        <span class="h50">Яндекс Доставка</span>
        <span class="m20 sec">${mode === "taxi" ? nb("Тариф «Грузовой» с*возможностью добавить одного или*двух грузчиков") : nb("Упакуем, перевезём и*соберём мебель")}</span>
      </button>
      <button class="card mv-card" data-toast="Партнёр — экран в разработке"><span class="h50">Ещё партнёры</span><span class="m20 sec">Скоро</span></button>
    </div>
  </section>`;
}

function nextStep(toast) {
  return `<div class="col" style="padding-bottom:40px"><button class="btn" data-toast="${toast}">К следующему шагу</button></div>`;
}

// ---------- Купить ----------
const BUY_STEPS = [
  { badge: "1 из 7", title: "Посмотреть рекомендации", text: "Изучите характеристики, состояние и*цену на*похожее жильё.", toast: "Рекомендации — экран в разработке" },
  { badge: "2 из 7", title: "Проверить жильё", text: "Узнайте историю квартиры и*юридическую чистоту.", toast: "Шаг плана — экран в разработке" },
];

function buyTab(s) {
  return `${UI.plan({ done: 1, steps: BUY_STEPS })}
    <section class="col block">
      <div class="h25">Ваши возможности</div>
      <div class="chips scroll" style="margin-top:12px">
        <button class="chip ico-chip" data-go="ob-buy-terms" aria-label="Изменить условия"><img src="${A("sparkle.svg")}" alt=""></button>
        <button class="chip" data-go="ob-stage">Вторичка <img class="dd" src="${A("chevron-down-ios.svg")}" alt=""></button>
        <button class="chip" data-go="ob-buy-terms">25,4—26,8 млн ₽ <img class="dd" src="${A("chevron-down-ios.svg")}" alt=""></button>
        <button class="chip" data-go="ob-district">Фрунзенский <img class="dd" src="${A("chevron-down-ios.svg")}" alt=""></button>
      </div>
      ${UI.feed(`<div class="hscroll compensate lst-scroll" style="margin-top:16px">
        ${listingCard({ img: "listing-1.jpg", price: "25 890 000 ₽", badge: "В вашем бюджете" })}
        ${listingCard({ img: "listing-2.jpg", price: "26 400 000 ₽", params: "3-к. квартира, 98*м², 7/12*эт.", metro: "Купчино", badge: "В вашем бюджете" })}
      </div>`, { wide: true, empty: ["В*этой категории нет ничего лучше", "Ещё ищем варианты, которые не*уступают вашему жилью по*комфорту"], error: "Не*удалось загрузить варианты" })}
      <button class="btn" style="margin-top:16px" data-toast="Проверка жилья — экран в разработке">Проверить это жильё</button>
      <div class="card ks-banner" data-toast="Комфортная сделка — экран в разработке">
        <p class="m20">${nb("Доверить поиск «Комфортной*сделке»")}</p>
        <p class="s20 sec">Найдём подходящее вам жильё <span style="white-space:nowrap">за 1—3 месяца</span></p>
        <img src="${A("k-badge.png")}" alt="">
      </div>
    </section>
    <section class="col block mort">
      <div class="h25">${nb("Доступная вам ипотека от*30*256*₽ в*месяц")}</div>
      <div class="mort-sub m20">12 предложений от банков<img src="${A("banks.png")}" alt=""></div>
      <div class="hscroll" style="margin-top:12px">
        ${[["Семейная программа", "6,0%", "42 434 ₽"], ["Военная", "6,0%", "42 434 ₽"], ["Стандартная", "14,2%", "98 120 ₽"]].map(([t, r, inc]) => `
        <button class="card mort-card" data-toast="Ипотечная программа — экран в разработке">
          <span class="h50 mc-t">${t}<span class="arrow-dot sm"><img src="${A("arrow-right-white.svg")}" alt=""></span></span>
          <span class="s20 sec">Подходит жильё до</span><span class="h40">7 300 000 ₽</span>
          <span class="mc-row"><span><span class="s20 sec">Ставка от</span><span class="m20">${r}</span></span><span><span class="s20 sec">Доход от</span><span class="m20">${inc}</span></span></span>
        </button>`).join("")}
      </div>
      <button class="btn primary" style="margin-top:20px" data-toast="Заявка на ипотеку — экран в разработке">Одобрить через Авито за 15 минут</button>
    </section>
    <section class="col block photo-search">
      <div class="h25">Поиск по фото</div>
      <p class="m20" style="margin-top:8px">${nb("Загрузи свой фото-пример, а*мы*найдем похожие объявления")}</p>
      <button class="card ps-upload" data-toast="Загрузка фото — в разработке"><img src="${A("add.svg")}" alt=""><span class="m20">Загрузить пример</span></button>
      <button class="ps-ready" data-toast="Подборки — экран в разработке">
        <img class="th" src="${A("ready-examples.jpg")}" alt="">
        <span class="t"><span class="h50">Готовые примеры</span><span class="s20">Смотреть 6 подборок</span></span>
        <span class="arrow-dot lg"><img src="${A("arrow-right-white.svg")}" alt=""></span>
      </button>
    </section>
    ${movingHelp(s)}
    ${UI.journal("Понять, что*подходит")}
    ${nextStep("Следующий шаг плана — в разработке")}`;
}

// ---------- Владеть ----------
const OWN_STEPS = [
  { badge: "1 из 7", title: "Оцените ЖКУ за 3*месяца", text: "Изучите характеристики, состояние и*цену на*похожее жильё.", toast: "Шаг плана — экран в разработке" },
  { badge: "2 из 7", title: "Застраховать квартиру", text: "Сравните предложения страховых компаний.", toast: "Шаг плана — экран в разработке" },
];

function stars(n) {
  return `<span class="stars">${[1, 2, 3, 4, 5].map((i) => `<i class="${i <= n ? "on" : i - 0.5 <= n ? "half" : ""}"></i>`).join("")}</span>`;
}

function ownTab(s) {
  const about = s.aboutTab || "reviews";
  const rating = [[5, 42], [4, 1], [3, 0], [2, 1], [1, 0]];
  const aboutBody = about === "reviews" ? `
      <div class="rate"><span class="big">4,6</span><span>${stars(4.5)}<span class="s20 sec">на основе 582 отзывов</span></span></div>
      <div class="rate-rows">${rating.map(([k, v]) => `<div class="rr-row">${stars(k)}<i class="bar"><b style="width:${(v / 42) * 100}%"></b></i><span class="s20">${v}</span></div>`).join("")}</div>
      <div class="review">
        <div class="rv-head"><img src="${A("avatar.png")}" alt=""><span><span class="h50">Олег Мышьяков</span><span class="s20 sec">7 мая</span></span></div>
        <div class="rv-meta">${stars(4)}<span class="m20 sec">Покупка квартиры</span></div>
        <p class="m20">${nb("Выбирали не жк, а*квартиру. ЖК средненький, но удобно расположен, если ходить пешком. Хороших квартир с*видом не в*окна и не на проспект не осталось. Если выбираете между концом комендантского и*приморским…")}</p>
        <button class="m20 sec more" data-toast="Полный отзыв — в разработке">Читать целиком <img src="${A("chevron-down-ios.svg")}" alt=""></button>
      </div>
      <button class="btn" data-toast="Все отзывы — экран в разработке">Все отзывы</button>` : `
      <div class="card about-ph m20">${about === "params" ? "Год постройки, материал стен, лифты и*парковка" : "Управляющая компания, контакты и*тарифы"}</div>`;
  return `${UI.plan({ done: 1, steps: OWN_STEPS })}
    <section class="col block zhku">
      <div class="h20" style="text-align:center">15 000 ₽</div>
      <div class="m20" style="text-align:center;margin-top:2px">Оплачено за декабрь</div>
      <img class="donut" src="${A("donut-zhku.png")}" alt="Структура платежей ЖКУ">
      <div class="legend">
        ${legendRow("#02d15c", "ЖКУ общедомовое", "8 230 ₽")}${legendRow("#965eeb", "ЖКУ по счётчикам", "~ 5 500 ₽")}${legendRow("#00aaff", "Налог на имущество", "270 ₽")}
      </div>
    </section>
    <section class="block">
      <div class="h25 col">Разобраться с делами</div>
      <div class="sc-grid">
        <button class="card sc-tall" data-toast="Страховка — экран в разработке"><span class="m20">${nb("Страховка с*покрытием БПЛА, дешевле банков")}</span><img src="${A("sc-umbrella.png")}" alt=""></button>
        <div class="sc-col">
          <button class="card sc-small" data-toast="Оплата ЖКХ — экран в разработке"><span class="m20">Оплатить ЖКХ</span><img src="${A("sc-gauge.png")}" alt=""></button>
          <button class="card sc-small" data-toast="Уборка — экран в разработке"><span class="m20">Сделать уборку</span><img src="${A("sc-spray.png")}" alt=""></button>
        </div>
      </div>
    </section>
    <section class="col block">
      <div class="h25">Примерить ремонт</div>
      <div class="rr-banner compensate" data-go="rr-gallery" style="margin-top:18px">
        <img class="before" src="${A("remont-before.jpg")}" alt="">
        <div class="after-wrap"><img class="after" src="${A("remont-after.jpg")}" alt=""></div>
        <div class="shade"></div><i class="split"></i>
        <span class="btn"><img src="${A("add.svg")}" style="width:13px;height:20px" alt="">Добавить фото</span>
      </div>
      <button class="promo compensate" data-toast="Скидка на страховку — экран в разработке">
        <span class="th"><img src="${A("remont-after.jpg")}" alt=""><b>−15%</b></span>
        <span class="t"><span class="h50">Скидка на страховку</span><span class="s20">${nb("За лучший дизайн до*31.10")}</span></span>
        <span class="arrow-dot lg"><img src="${A("arrow-right-white.svg")}" alt=""></span>
      </button>
      <div style="margin-top:12px">
        ${UI.listItem({ title: "Добавить больше растений", sub: "788 объявлений", imgs: ["st-a.jpg", "st-b.jpg", "st-c.jpg"] })}
        ${UI.listItem({ title: "Уютное освещение", sub: "788 объявлений", imgs: ["st-a.jpg", "st-b.jpg", "st-e.jpg"] })}
        ${UI.listItem({ title: "Акцентный текстиль", sub: "788 объявлений", imgs: ["st-a.jpg", "st-b.jpg", "st-f.jpg"] })}
      </div>
    </section>
    <section class="col block about">
      <div class="h25">${nb("Узнать больше о*доме")}</div>
      <div class="chips" style="margin-top:12px">
        ${[["reviews", "Отзывы"], ["params", "Параметры"], ["mgmt", "Управление"]].map(([k, t]) => `<button class="chip ${about === k ? "on" : ""}" data-set='{"aboutTab":"${k}"}'>${t}</button>`).join("")}
      </div>
      ${aboutBody}
    </section>
    <section class="col block">
      <div class="h25">Интересное рядом</div>
      <div class="chips scroll" style="margin-top:12px">
        ${["Всё", "Вкусно поесть", "Погулять", "Товары рядом"].map((t, i) => `<button class="chip ${(s.nearby || 0) === i ? "on" : ""}" data-set='{"nearby":${i}}'>${t}</button>`).join("")}
      </div>
      <img class="nearby compensate" src="${A("nearby-map.jpg")}" alt="Карта: места рядом с домом" data-toast="Карта — экран в разработке">
    </section>
    ${UI.journal("Понять, что*подходит")}
    <section class="col block">
      <div class="h25">${nb("Найти всё нужное для*дома")}</div>
      <p class="m20" style="margin-top:4px">${nb("На каждый день и*на*случай перемен")}</p>
      <div class="chips scroll" style="margin-top:12px">
        ${["Все", "Обустроиться", "Добавить уюта", "Навести порядок"].map((t, i) => `<button class="chip ${(s.goods || 0) === i ? "on" : ""}" data-set='{"goods":${i}}'>${t}</button>`).join("")}
      </div>
      ${UI.feed(`<div class="hscroll compensate" style="margin-top:12px">
        ${[["prod-vase.jpg", "800 ₽", "Ваза с*озона"], ["prod-bowl.jpg", "500 ₽", "Декоративная чаша"]].map(([img, p, t]) => `
        <div class="prod"><img src="${A(img)}" alt=""><div class="pr-price h40">${p}<button class="fav" data-toast="Добавлено в избранное"><img src="${A("heart.svg")}" alt=""></button></div>
          <div class="m20">${nb(t)}</div><div class="s20 sec">${nb("Доставка от 2*дней, от*3*449*₽")}</div></div>`).join("")}
      </div>`)}
    </section>
    <section class="col block">
      <div class="card neighbors compensate">
        <p class="h50">${nb("Полезное от*соседей")}</p>
        <p class="m20">${nb("Находки, помощь с*небольшими делами и*проверенные мастера поблизости.")}</p>
        <button class="btn m white" data-toast="Раздел соседей — в разработке">Покажите-ка</button>
        <img src="${A("neighbors.png")}" alt="">
      </div>
    </section>
    ${nextStep("Следующий шаг плана — в разработке")}`;
}

// ---------- Продать: после продажи ----------
const AFTER_STEPS = [
  { badge: "6 из 7", title: "Ждём ответ бригады", text: "А пока присмотрите временное жильё и*лучший процент под вклад", waiting: true, toast: "Бригада ещё не ответила" },
  { badge: "7 из 7", title: "Переехать", text: "Закажите грузовое такси и*упакуйте вещи.", toast: "Шаг плана — экран в разработке" },
];

const BANKS = [["tbank", "Т-банк", "14,2%"], ["vtb", "ВТБ", "13,8%"], ["alfa", "Альфа-банк", "13,7%"], ["sber", "Сбер", "12,6%"]];

function sellAfterSale(s) {
  return `${UI.plan({ done: 6, steps: AFTER_STEPS })}
    <section class="col block savings">
      <div class="h25">Сохранить сбережения после&nbsp;продажи</div>
      <div class="sv-cards">
        <div class="card"><span class="s20 sec"><i style="background:var(--violet)"></i>Сумма вклада</span><span class="h40">22,9 млн ₽</span><span class="m20">От продажи</span></div>
        <div class="card"><span class="s20 sec"><i style="background:var(--border-success)"></i>Доход за год</span><span class="h40">536,3 тыс. ₽</span><span class="m20">14,2% до налога</span></div>
      </div>
      <div class="sv-bar"><b></b><i></i></div>
      <div class="h50" style="margin-top:24px">Наиболее выгодные условия</div>
      <div class="sv-banks">${BANKS.map(([k, n, r]) => `<button class="sv-bank m20" data-toast="Вклад в банке — экран в разработке"><img src="${A(`bank-${k}.png`)}" alt=""><span>${n}</span><i class="lead"></i><span>${r}</span><img class="chev" src="${A("chevron-ios.svg")}" alt=""></button>`).join("")}</div>
    </section>
    <section class="col block">
      <div class="h25">Временное жильё</div>
      ${UI.feed(`<div class="hscroll compensate lst-scroll" style="margin-top:16px">
        ${listingCard({ img: "listing-3.jpg", price: "888 000 ₽ в*месяц", params: "4-к. квартира, 406,3*м², 4 / 6*эт." })}
        ${listingCard({ img: "listing-1.jpg", price: "120 000 ₽ в*месяц", params: "2-к. квартира, 64*м², 9 / 16*эт.", metro: "Звёздная" })}
      </div>`, { wide: true, empty: ["Пока ничего не*нашлось", "Ещё ищем подходящее временное жильё рядом"], error: "Не*удалось загрузить варианты" })}
    </section>
    ${movingHelp(s)}
    <div class="col" style="padding-bottom:40px"><button class="btn" data-set='{"sold":false}' data-toast="Показан контент до продажи">Вернуться к продаже</button></div>`;
}
