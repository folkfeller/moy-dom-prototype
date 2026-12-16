// Вкладки «Купить» и «Владеть», контент «Продать» после продажи.
// Функции переопределяют заглушки из screens-home.js.

function listingCard({ img, price, params = "4-к. квартира, 406,3*м², 4/6*эт.", metro = "Домодедовская", badge = "", go = "", badgeCls = "green", fav = false }) {
  return `<div class="lst" ${go ? `data-go="${go}" role="link" style="cursor:pointer"` : ""}>
    <div class="lst-img"><img src="${A(img)}" alt="">${badge ? `<span class="badge ${badgeCls}">${badge}</span>` : ""}</div>
    <div class="lst-info">
      <div class="lst-price h25">${nb(price)}<button class="fav${fav ? " on" : ""}" data-toast="${fav ? "Убрано из избранного" : "Добавлено в избранное"}"><img src="${A(fav ? "heart-on.svg" : "heart.svg")}" alt=""></button></div>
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

// ---------- Купить ----------
const BUY_LISTINGS = [
  { id: "1", img: "listing-1.jpg", price: "25 890 000 ₽", firstPrice: "23 890 000 ₽", params: "4-к. квартира, 406,3*м², 4/6*эт.", metro: "Домодедовская", district: "Фрунзенский", amount: 25_890_000, rooms: "4 и больше" },
  { id: "2", img: "listing-2.jpg", price: "26 400 000 ₽", params: "3-к. квартира, 98*м², 7/12*эт.", metro: "Купчино", district: "Московский", amount: 26_400_000, rooms: "3" },
  { id: "3", img: "listing-3.jpg", price: "24 990 000 ₽", params: "2-к. квартира, 69*м², 3/7*эт.", metro: "Московская", district: "Красногвардейский", amount: 24_990_000, rooms: "2" },
];
const BUY_CATEGORIES = [["new", "Новостройки"], ["sec", "Вторичка"], ["country", "Загородка"]];

function buyCategory(s) {
  const manual = s.manualFilters?.market;
  return (s.quizDone && manual && manual !== "all" ? manual : s.buyCategory) || (s.quizDone ? quizIsCountry(s) ? "country" : "sec" : "new");
}

function buyListing(s, listing) {
  const fav = (s.buyFavorites || []).includes(listing.id);
  const card = buyCategory(s) === "new" ? "card-new" : "card-sec";
  return `<article class="buy-listing">
    <button class="buy-listing-image" data-go="${card}" aria-label="Открыть объявление">
      <img src="${A(listing.img)}" alt="">
      ${s.quizDone ? '<span class="badge green">В вашем бюджете</span>' : ""}
    </button>
    <div class="buy-listing-summary">
      <div class="h25">${nb((!s.quizDone && listing.firstPrice) || listing.price)}</div>
      <div class="m20">${nb(listing.params)}</div>
      <div class="m20 sec lst-metro"><i></i>${listing.metro}</div>
      <button class="fav ${fav ? "on" : ""}" data-favorite="${listing.id}" aria-pressed="${fav}" aria-label="${fav ? "Убрать из избранного" : "Добавить в избранное"}"><img src="${A(fav ? "heart-on.svg" : "heart.svg")}" alt=""></button>
    </div>
    <div class="col buy-listing-actions">
      <button class="btn primary" data-go="bk-card">Забронировать</button>
      <button class="btn" data-go="chk-ur-nomer">Проверить это жильё</button>
      ${s.buyOppFilter === "favorites" ? '<button class="btn" data-arrange-viewing>Договориться о просмотре</button>' : ""}
    </div>
  </article>`;
}

function buyOpps(s) {
  const category = buyCategory(s);
  const favorites = s.buyOppFilter === "favorites";
  const current = BUY_CATEGORIES.find(([id]) => id === category)?.[1];
  const district = quizLocations(s)[0] || "Район";
  const ordered = category === "sec" ? BUY_LISTINGS : category === "country" ? [BUY_LISTINGS[2], ...BUY_LISTINGS.slice(0, 2)] : BUY_LISTINGS;
  const filters = s.manualFilters || {};
  const min = parseQuizNumber(filters.priceMin);
  const max = parseQuizNumber(filters.priceMax);
  const matches = (item) => (!min || item.amount >= min) && (!max || item.amount <= max)
    && (!filters.rooms || filters.rooms === "Любое" || filters.rooms === item.rooms)
    && (!s.quizDone || quizIsCountry(s) || quizLocations(s).includes(item.district));
  const items = favorites ? ordered.filter(item => s.buyFavorites?.includes(item.id)) : ordered.filter(matches);
  const budget = min || max
    ? [min ? `От ${countFormat.format(min)} ₽` : "", max ? `До ${countFormat.format(max)} ₽` : ""].filter(Boolean).join(" · ")
    : "25,4—26,8 млн ₽";
  const heart = `<button class="chip ico-chip ${favorites ? "on" : ""}" data-buy-favorites aria-label="Избранное" aria-pressed="${favorites}"><img src="${A(favorites ? "heart-on.svg" : "heart.svg")}" alt=""></button>`;
  return `<section class="col block buy-opportunities">
    <div class="h25">${s.quizDone ? "Ваши возможности" : "Присмотреть новое жильё"}</div>
    <div class="chips scroll buy-filters">${heart}
      ${s.quizDone ? `
        <button class="chip" data-buy-quiz="ob-life">${current} <img class="dd" src="${A("chevron-down-ios.svg")}" alt=""></button>
        <button class="chip" data-buy-quiz="ob-buy-terms">${budget} <img class="dd" src="${A("chevron-down-ios.svg")}" alt=""></button>
        <button class="chip" data-buy-quiz="ob-district">${district} <img class="dd" src="${A("chevron-down-ios.svg")}" alt=""></button>
      ` : BUY_CATEGORIES.map(([id, label]) => `<button class="chip ${!favorites && category === id ? "on" : ""}" data-buy-category="${id}">${label}</button>`).join("")}
    </div>
    ${items.length ? UI.feed(`<div class="hscroll compensate buy-listings">${items.map(item => buyListing(s, item)).join("")}</div>`, { wide: true }) : `
      <div class="feed-msg"><p class="h40">${favorites ? "В избранном пока пусто" : "Нет подходящих объявлений"}</p><p class="m20">${favorites ? "Отметьте жильё, которое хотите посмотреть." : "Попробуйте изменить район или цену."}</p>
        ${favorites ? '<button class="btn m" data-buy-favorites>Вернуться к рекомендациям</button>' : '<button class="btn m" data-buy-quiz="ob-filters">Изменить фильтры</button>'}</div>`}
  </section>`;
}

document.addEventListener("click", (event) => {
  const el = event.target.closest(".phone [data-buy-favorites], .phone [data-buy-category], .phone [data-favorite], .phone [data-arrange-viewing], .phone [data-buy-quiz]");
  if (!el) return;
  if (el.hasAttribute("data-buy-favorites")) {
    set({ buyOppFilter: state.buyOppFilter === "favorites" ? "recommendations" : "favorites" });
  } else if (el.dataset.buyCategory) {
    set({ buyCategory: el.dataset.buyCategory, buyOppFilter: "recommendations" });
  } else if (el.dataset.favorite) {
    const listing = el.dataset.favorite;
    const favorites = state.buyFavorites || [];
    const selected = !favorites.includes(listing);
    if (selected) completePlanStep("buy", 4);
    const left = el.closest(".buy-listings").scrollLeft;
    set({ buyFavorites: selected ? [...favorites, listing] : favorites.filter(key => key !== listing) });
    const listings = document.querySelector(".phone .buy-listings");
    if (listings) listings.scrollLeft = left;
  } else if (el.hasAttribute("data-arrange-viewing")) {
    completePlanStep("buy", 4);
    set({ buyViewing: true, buyViewingReview: "" });
    toast("Просмотр запланирован");
  } else {
    set({ goal: "buy" }, false);
    go(el.dataset.buyQuiz);
  }
});

function buyMortgage() {
  return `<section class="col block mort">
      <div class="h25">${nb("Доступная вам ипотека от*30*256*₽ в*месяц")}</div>
      <div class="mort-sub m20">12 предложений от банков<img src="${A("banks.png")}" alt=""></div>
      <div class="hscroll" style="margin-top:12px">
        ${[["Семейная программа", "6,0%", "42 434 ₽"], ["Военная", "6,0%", "42 434 ₽"], ["Стандартная", "14,2%", "98 120 ₽"]].map(([t, r, inc]) => `
        <button class="card mort-card" data-go="buy-mortgage-approval">
          <span class="h50 mc-t">${t}<span class="arrow-dot sm"><img src="${A("arrow-right-white.svg")}" alt=""></span></span>
          <span class="s20 sec">Подходит жильё до</span><span class="h40">7 300 000 ₽</span>
          <span class="mc-row"><span><span class="s20 sec">Ставка от</span><span class="m20">${r}</span></span><span><span class="s20 sec">Доход от</span><span class="m20">${inc}</span></span></span>
        </button>`).join("")}
      </div>
      <button class="btn" style="margin-top:20px" data-go="mort-preapproval">Проверить, дадут ли ипотеку</button>
    </section>`;
}

// Блок «Поиск по фото» (компонент «Жильё мечты»): пусто / своя подборка / две подборки
function buyPhoto(s = {}) {
  const k = [0, 1, 2].includes(s.phState) ? s.phState : 0;
  const zones = [
    [[0, 92, 343, 200, "ph-new1", "Загрузить пример"], [0, 302, 343, 72, "ph-gallery", "Готовые примеры"]],
    [[0, 92, 172, 200, "ph-board1", "Моя подборка"], [175, 92, 168, 200, "ph-new1", "Новая подборка"], [0, 302, 343, 72, "ph-gallery", "Готовые примеры"]],
    [[0, 92, 162, 200, "ph-board1", "Тихая прогулка"], [166, 92, 162, 200, "ph-board2", "Для семьи с собакой"], [0, 302, 343, 72, "ph-gallery", "Готовые примеры"]],
  ][k];
  return `<section class="col block photo-search" style="position:relative;height:424px;padding-top:0;padding-bottom:0">
      <img src="${A(`ps/block${k}.jpg`)}" style="display:block;width:343px;height:424px" alt="Поиск по фото">
      ${zones.map(([x, y, w, h, go, label]) => `<button class="entry-hot" style="left:${16 + x}px;top:${y}px;width:${w}px;height:${h}px;border-radius:24px;animation:none" data-go="${go}" aria-label="${label}"></button>`).join("")}
    </section>`;
}

// «Мои проверки» (15288:131056): избранное и проверенные среди них, фильтр чипсами
const CHK_ITEMS = [
  { img: "listing-1.jpg", badge: "Проверено", cls: "green", st: "ok", price: "14 530 000 ₽" },
  { img: "listing-2.jpg", badge: "Проверяется", cls: "blue", st: "wait", price: "14 530 000 ₽" },
  { img: "listing-3.jpg", badge: "", cls: "", st: "none", price: "16 200 000 ₽" },
];
function buyChecks(s = {}) {
  const f = s.chkFilter || "all";
  const chips = [["all", "Все"], ["ok", "Проверенные"], ["wait", "Проверяются"], ["none", "Не проверены"]];
  const items = CHK_ITEMS.filter((i) => f === "all" || i.st === f);
  return `<section class="col block">
      <div class="h25">Мои проверки</div>
      <div class="chips scroll" style="margin-top:12px">${chips.map(([k, n]) => `<button class="chip ${f === k ? "on" : ""}" data-set='{"chkFilter":"${k}"}'>${n}</button>`).join("")}</div>
      <div class="hscroll compensate lst-scroll chk-lst" style="margin-top:12px">
        ${items.map((i) => listingCard({ img: i.img, price: i.price, params: "4-к. квартира, 406,3*м², 4/6*эт.", badge: i.badge, badgeCls: i.cls, fav: true, go: i.st === "none" ? "chk-ur-nomer" : "" })).join("") || `<p class="m20 sec">Здесь пока ничего нет</p>`}
      </div>
    </section>`;
}

// «Вы покупаете»: бронь, проверка и нехватка суммы (макет 15288:126276)
function buyBooked() {
  return `<section class="block" style="position:relative;padding:0"><img src="${A("ns/by-yp.jpg")}" style="display:block;width:375px;height:454px" alt="Вы покупаете">
      <button class="entry-hot" style="left:16px;top:16px;width:343px;height:70px;border-radius:12px;animation:none" data-go="bk-card" aria-label="Объект"></button>
      <button class="entry-hot" style="left:16px;top:364px;width:343px;height:52px;border-radius:18px;animation:none" data-go="mort-offers" aria-label="Добавить ипотеку"></button></section>`;
}

// Покупка с Комфортной сделкой: статус, этапы, документы (макет 15288:117834)
function buyKs() {
  return `<section class="block" style="position:relative;padding:0"><img src="${A("ns/by-ks.jpg")}" style="display:block;width:375px;height:1630px" alt="Под присмотром Комфортной сделки"></section>`;
}

// ---------- Владеть ----------
function stars(n) {
  return `<span class="stars">${[1, 2, 3, 4, 5].map((i) => `<i class="${i <= n ? "on" : i - 0.5 <= n ? "half" : ""}"></i>`).join("")}</span>`;
}

function ownZhku(s = {}) {
  const m = !!s.mortgage;
  return `<section class="col block zhku">
      <img class="donut" src="${A(m ? "donut-zhku-mort.png" : "donut-zhku-nomort.png")}" alt="Не оплачено за декабрь: структура платежей">
      <div class="legend">
        ${legendRow("#02d15c", "ЖКУ общедомовое", "8 230 ₽")}${legendRow("#965eeb", "ЖКУ по счётчикам", "~ 6 500 ₽")}${m ? legendRow("#ff4053", "Платёж по ипотеке под 16%", "15 000 ₽") : ""}${legendRow("#00aaff", "Налог на имущество", "270 ₽")}
      </div>
      <button class="btn primary" style="margin-top:28px" data-go="zhkh-pay">Оплатить ЖКХ</button>
      ${m ? `<button class="btn" style="margin-top:8px" data-go="mort-refi">Снизить процент по ипотеке</button>`
          : `<button class="btn" style="margin-top:8px" data-go="mort-add"><img src="${A("add.svg")}" style="width:13px;height:20px" alt="">Добавить платёж по ипотеке</button>`}
    </section>`;
}

function ownCases(s = {}) {
  return `<section class="block">
      <div class="h25 col">Разобраться с делами</div>
      <div class="sc-grid">
        ${s.insured
          ? `<button class="card sc-tall" data-toast="Полис активен" style="padding:0;overflow:hidden"><img src="${A("ns/oa.jpg")}" style="position:static;width:174px;height:240px;display:block" alt="Страховка активна"></button>`
          : `<button class="card sc-tall" data-go="ins-pick"><span class="m20">${nb("Страховка с*покрытием БПЛА, дешевле банков")}</span><span class="badge" style="background:#ff4053;color:#fff;margin-top:8px">−15%</span><img src="${A("sc-umbrella.png")}" alt=""></button>`}
        <div class="sc-col">
          <button class="card sc-small" data-toast="Нанять мастера — экран в разработке"><span class="m20">Нанять мастера</span><img src="${A("sc-roller.png")}" alt=""></button>
          <button class="card sc-small" data-toast="Уборка — экран в разработке"><span class="m20">Сделать уборку</span><img src="${A("sc-spray.png")}" alt=""></button>
        </div>
      </div>
    </section>`;
}

function repairPayment() {
  return `<button class="promo compensate" data-toast="Рассрочка — экран в разработке">
    <span class="th"><img src="${A("remont-after.jpg")}" alt=""></span>
    <span class="t"><span class="h50">В рассрочку <span style="color:#ff4053">0%</span></span><span class="s20">${nb("По смете или на*вашу сумму")}</span></span>
    <span class="arrow-dot lg"><img src="${A("arrow-right-white.svg")}" alt=""></span>
  </button>`;
}

function ownAddressPrompt(about = false) {
  const button = `<button class="btn${about ? "" : " primary"}" data-set='{"addressFromHome":true,"addrEdit":false}' data-go="add-address">Указать адрес</button>`;
  return about ? `<section class="col block own-address-about">
    <h2 class="h25">${nb("Узнать больше о*доме и*всё, что рядом")}</h2>
    <p class="m20">${nb("Сможете увидеть отзывы, параметры дома и*данные управляющей компании.")}</p>${button}</section>`
    : `<section class="col block own-address-cost"><h2 class="h25">Укажите адрес</h2><p class="m20">Откроется стоимость содержания</p>
      <img src="${A("donut-zhku-nomort.png")}" alt="">${button}</section>`;
}

function ownRepair() {
  return `<section class="col block">
      <div class="h25">Примерить ремонт</div>
      <div class="rr-banner compensate" data-go="rr-gallery" style="margin-top:18px">
        <img class="before" src="${A("remont-before.jpg")}" alt="">
        <div class="after-wrap"><img class="after" src="${A("remont-after.jpg")}" alt=""></div>
        <div class="shade"></div><i class="split"></i>
        <span class="btn"><img src="${A("add.svg")}" style="width:13px;height:20px" alt="">Добавить фото</span>
      </div>
      ${repairPayment()}
      <div style="margin-top:12px">
        ${UI.listItem({ title: "Добавить больше растений", sub: "788 объявлений", imgs: ["st-a.jpg", "st-b.jpg", "st-c.jpg"] })}
        ${UI.listItem({ title: "Уютное освещение", sub: "788 объявлений", imgs: ["st-a.jpg", "st-b.jpg", "st-e.jpg"] })}
        ${UI.listItem({ title: "Акцентный текстиль", sub: "788 объявлений", imgs: ["st-a.jpg", "st-b.jpg", "st-f.jpg"] })}
      </div>
    </section>`;
}

function ownAbout(s) {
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
  return `<section class="col block about">
      <div class="h25">${nb("Узнать больше о*доме")}</div>
      <div class="chips" style="margin-top:12px">
        ${[["reviews", "Отзывы"], ["params", "Параметры"], ["mgmt", "Управление"]].map(([k, t]) => `<button class="chip ${about === k ? "on" : ""}" data-set='{"aboutTab":"${k}"}'>${t}</button>`).join("")}
      </div>
      ${aboutBody}
    </section>`;
}

function ownNearby(s) {
  return `<section class="col block">
      <div class="h25">Интересное рядом</div>
      <div class="chips scroll" style="margin-top:12px">
        ${["Всё", "Вкусно поесть", "Погулять", "Товары рядом"].map((t, i) => `<button class="chip ${(s.nearby || 0) === i ? "on" : ""}" data-set='{"nearby":${i}}'>${t}</button>`).join("")}
      </div>
      <img class="nearby compensate" src="${A("nearby-map.jpg")}" alt="Карта: места рядом с домом" data-toast="Карта — экран в разработке">
    </section>`;
}

function ownGoods(s) {
  return `<section class="col block">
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
    </section>`;
}

function ownNeighbors() {
  return `<section class="col block">
      <div class="card neighbors compensate">
        <p class="h50">${nb("Полезное от*соседей")}</p>
        <p class="m20">${nb("Находки, помощь с*небольшими делами и*проверенные мастера поблизости.")}</p>
        <button class="btn m white" data-toast="Раздел соседей — в разработке">Покажите-ка</button>
        <img src="${A("neighbors.png")}" alt="">
      </div>
    </section>`;
}

// ---------- Продать: после продажи ----------
const AFTER_STEPS = [
  { badge: "6 из 7", title: "Ждём ответ бригады", text: "А пока присмотрите временное жильё и*лучший процент под вклад", waiting: true, toast: "Бригада ещё не ответила" },
  { badge: "7 из 7", title: "Переехать", text: "Закажите грузовое такси и*упакуйте вещи.", toast: "Шаг плана — экран в разработке" },
];

const BANKS = [["tbank", "Т-банк", "14,2%"], ["vtb", "ВТБ", "13,8%"], ["alfa", "Альфа-банк", "13,7%"], ["sber", "Сбер", "12,6%"]];

function tempHousing() {
  return `<section class="col block">
      <div class="h25">Временное жильё</div>
      ${UI.feed(`<div class="hscroll compensate lst-scroll" style="margin-top:16px">
        ${listingCard({ img: "listing-3.jpg", price: "888 000 ₽ в*месяц", params: "4-к. квартира, 406,3*м², 4 / 6*эт." })}
        ${listingCard({ img: "listing-1.jpg", price: "120 000 ₽ в*месяц", params: "2-к. квартира, 64*м², 9 / 16*эт.", metro: "Звёздная" })}
      </div>`, { wide: true, empty: ["Пока ничего не*нашлось", "Ещё ищем подходящее временное жильё рядом"], error: "Не*удалось загрузить варианты" })}
    </section>`;
}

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
    ${tempHousing()}
    ${movingHelp(s)}
    <div class="col" style="padding-bottom:40px"><button class="btn" data-set='{"sold":false}' data-toast="Показан контент до продажи">Вернуться к продаже</button></div>`;
}
