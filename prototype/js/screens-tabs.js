// Вкладки «Купить» и «Владеть», контент «Продать» после продажи.
// Функции переопределяют заглушки из screens-home.js.

function listingCard({ img, price, params = "4-к. квартира, 406,3*м², 4/6*эт.", metro = "Домодедовская", badge = "", go = "", checkId = "", badgeCls = "green", fav = false, single = false }) {
  fav = state.listingFavorites?.[img] ?? fav;
  return `<div class="lst${single ? " lst-single" : ""}" ${checkId && !single ? `data-check-listing="${checkId}" role="link" tabindex="0" style="cursor:pointer"` : go ? `data-go="${go}" role="link" style="cursor:pointer"` : ""}>
    <${single ? "button" : "div"} class="lst-img"${single ? ` data-check-listing="${checkId}" aria-label="Открыть проверку жилья"` : ""}><img src="${A(img)}" alt="">${badge ? `<span class="badge medium ${badgeCls}">${badge}</span>` : ""}</${single ? "button" : "div"}>
    <div class="lst-info">
      <div class="lst-price ${single ? "h40" : "h25"}">${nb(price)}<button class="fav${fav ? " on" : ""}" data-listing-fav="${img}" aria-label="${fav ? "Убрать из избранного" : "В избранное"}" aria-pressed="${fav}"><img src="${A(fav ? "favorite-filled.svg" : "favorite-outline.svg")}" alt=""></button></div>
      <div class="m20 lst-params">${nb(params)}</div>
      <div class="m20 sec lst-metro"><i></i>${metro}</div>
      ${single ? (checkId === "booking" ? '<button class="btn s" data-go="bk-booked">Открыть бронь</button>' : `<button class="btn s" data-go="bk-period" data-book-listing="${checkId}">Забронировать</button>`) : ""}
    </div>
  </div>`;
}

function movingHelp(s) {
  const mode = s.moveMode || "taxi";
  return `<section class="col block">
    <div class="h25">Помогут переехать</div>
    <div class="chips scroll move-chips">
      ${[["taxi","Грузовое такси"],["key","Переезд под ключ"]].map(([key,title]) => `<button class="chip ${mode === key ? "on" : ""}" data-set='{"moveMode":"${key}"}' aria-pressed="${mode === key}">${title}</button>`).join("")}
    </div>
    <div class="hscroll" style="margin-top:12px">
      <button class="card mv-card" ${s.tab==="buy" && activePlanStep("buy", s)===9 ? 'data-plan-complete="buy:9"' : 'data-toast="Яндекс Доставка — внешний сервис"'}>
        <img class="logo" src="${A("yandex-delivery.png")}" alt="">${UI.arrowDot()}
        <span class="h40">Яндекс Доставка</span>
        <span class="m20 sec">${nb({taxi:"Тариф «Грузовой» с*возможностью добавить одного или*двух грузчиков",key:"Упакуем, перевезём и*соберём мебель",furniture:"Поможем разобрать и*собрать мебель при*переезде"}[mode])}</span>
      </button>
      ${[["move-gruzovichkof.svg", "ГрузовичкоФ", "Крупный собственный автопарк, круглосуточная работа"], ["move-gazelkin.svg", "Газелькин", "Гибкие тарифы под разный объем груза и быстрая подача транспорта"]].map(([logo,name,description]) => `<button class="card mv-card" data-toast="${name} — внешний сервис"><img class="logo" src="${A(logo)}" alt="">${UI.arrowDot()}<span class="h40">${name}</span><span class="m20 sec">${nb(description)}</span></button>`).join("")}
    </div>
  </section>`;
}

// ---------- Купить ----------
const BUY_LISTINGS = [
  { id: "1", address: "ул. Белы Куна, 8", img: "listing-1.jpg", price: "25 890 000 ₽", firstPrice: "23 890 000 ₽", params: "4-к. квартира, 406,3*м², 4/6*эт.", metro: "Домодедовская", district: "Фрунзенский", amount: 25_890_000, rooms: "4 и больше" },
  { id: "2", address: "ул. Типанова, 21", img: "listing-2.jpg", price: "26 400 000 ₽", params: "3-к. квартира, 98*м², 7/12*эт.", metro: "Купчино", district: "Московский", amount: 26_400_000, rooms: "3" },
  { id: "3", address: "Заневский пр-т, 42", img: "listing-3.jpg", price: "24 990 000 ₽", params: "2-к. квартира, 69*м², 3/7*эт.", metro: "Московская", district: "Красногвардейский", amount: 24_990_000, rooms: "2" },
];
const BUY_CATEGORIES = [["new", "Новостройки"], ["sec", "Вторичка"], ["country", "Загородка"]];

function buyCategory(s, personalized = !!(buyCashBudget(s) || buyPriceFilters(s).min || buyPriceFilters(s).max)) {
  const manual = s.manualFilters?.market;
  if (!personalized) return s.buyCategory || "new";
  const property = s.manualFilters?.property;
  if (property ? property !== "Квартиры" : quizIsCountry(s)) return "country";
  return manual || "sec";
}

function buyListing(s, listing) {
  const fav = (s.buyFavorites || []).includes(listing.id);
  const card = buyCategory(s) === "new" ? "card-new" : "card-sec";
  return `<article class="buy-listing">
    <button class="buy-listing-image" data-go="${card}" aria-label="Открыть объявление">
      <img src="${A(listing.img)}" alt="">
      ${(quizKnowledge(s).finance && !s.quizMortgage && listing.amount <= buyCashBudget(s)) ? '<span class="badge medium green">В вашем бюджете</span>' : ""}
    </button>
    <div class="buy-listing-summary">
      <div class="h25">${nb(listing.price)}</div>
      <div class="m20">${nb(listing.params)}</div>
      <div class="m20 sec lst-metro"><i></i>${listing.metro}</div>
      <button class="fav ${fav ? "on" : ""}" data-favorite="${listing.id}" aria-pressed="${fav}" aria-label="${fav ? "Убрать из избранного" : "Добавить в избранное"}"><img src="${A(fav ? "favorite-filled.svg" : "favorite-outline.svg")}" alt=""></button>
    </div>
    <div class="col buy-listing-actions">
      <button class="btn primary" data-go="bk-period" data-book-listing="${listing.id}">Забронировать</button>
      <button class="btn" data-check-listing="${listing.id}">Проверить это жильё</button>
    </div>
  </article>`;
}

// «Смотреть все» в конце ленты (макет 9865:98255): ведёт в выдачу — новостройки или вторичка по выбранному чипсу
function viewAllCard(category) {
  return `<button class="buy-view-all" data-go="${category === "new" ? "serp-new" : "serp-sec"}"><span class="buy-view-all-arrow"><img src="${A("arrow-right-white.svg")}" alt=""></span><span class="m20">Смотреть все</span></button>`;
}

// Атрибуты демонстрационных объявлений для сортировки по ответам квиза.
const BUY_LISTING_PREFERENCES = {
  "1": { life:["family","couple"], repair:"designer", features:["Работаем дома","Расширяемся","Ребёнок в школе","Раздельные комнаты","Прямые углы","Кондиционер","Площадь побольше","Балкон"] },
  "2": { life:["family"], repair:"unfinished", features:["Есть машина","Ребёнок в детсаду","Планируем ребёнка","Вторичка","Новое от застройщика","Свободная планировка","Лоджия"] },
  "3": { life:["single","couple"], repair:"cosmetic", features:["Есть собака","Часто гуляем","Работаю дома","Любим рестораны","Ценю спорт","Тёплый пол","Балкон"] },
};

function rankBuyListings(s, items) {
  const known = quizKnowledge(s);
  const life = lifestyles[galleryIndex(s, "life")].id;
  const repair = repairs[galleryIndex(s, "remont")].id;
  const prefs = [
    ...(known.life ? galleryFeatures(s, "life", galleryIndex(s, "life")) : []),
    ...(known.repair && !quizSkipsRepair(s) ? galleryFeatures(s, "remont", galleryIndex(s, "remont")) : []),
  ].map(text => text.replaceAll(" ", " "));
  const score = item => {
    const data = BUY_LISTING_PREFERENCES[item.id];
    return Number(known.life && data.life.includes(life))
      + Number(known.repair && !quizSkipsRepair(s) && data.repair === repair)
      + prefs.filter(feature => data.features.includes(feature)).length;
  };
  return [...items].sort((a, b) => score(b) - score(a));
}

function buyCashBudget(s) {
  return parseQuizNumber(s.savings) + (s.sellingToo && !s.sold ? parseQuizNumber(s.buySalePrice ?? s.salePrice ?? "22 800 000") : 0);
}

function buyPriceFilters(s) {
  const cash = buyCashBudget(s);
  return {
    min: parseQuizNumber(s.manualFilters?.priceMin),
    max: parseQuizNumber(s.manualFilters?.priceMax ?? (!s.quizMortgage && cash ? cash : "")),
  };
}

function buyLocationLabel(s) {
  const places = quizLocations(s);
  if (!places.length) return "Где искать";
  if (places.length === 1) return places[0];
  const forms = quizIsCountry(s) ? {one:"регион", few:"региона", many:"регионов"} : {one:"район", few:"района", many:"районов"};
  return quizCountLabel(places.length, forms);
}

function buyOpps(s) {
  const {min, max} = buyPriceFilters(s);
  const personalized = !!(buyCashBudget(s) || min || max);
  const category = buyCategory(s, personalized);
  const favorites = s.buyOppFilter === "favorites";
  const current = BUY_CATEGORIES.find(([id]) => id === category)?.[1] || "Любой рынок";
  const filters = s.manualFilters || {};
  const places = quizLocations(s);
  const matches = item => (!min || item.amount >= min) && (!max || item.amount <= max)
    && (!filters.rooms || filters.rooms === "Любое" || filters.rooms === item.rooms)
    && (!quizKnowledge(s).location || quizIsCountry(s) || places.includes(item.district));
  const candidates = category === "country" ? [] : BUY_LISTINGS;
  const items = favorites ? BUY_LISTINGS.filter(item => s.buyFavorites?.includes(item.id))
    : personalized ? rankBuyListings(s, candidates.filter(matches)) : candidates;
  const budget = [min ? `От ${countFormat.format(min)} ₽` : "", max ? `До ${countFormat.format(max)} ₽` : ""].filter(Boolean).join(" · ") || "Любая цена";
  const heart = `<button class="chip ico-chip ${favorites ? "on" : ""}" data-buy-favorites aria-label="Избранное" aria-pressed="${favorites}"><img src="${A(favorites ? "favorite-filled.svg" : "favorite-outline.svg")}" alt=""></button>`;
  return `<section class="col block buy-opportunities">
    <div class="h25">${personalized ? "Ваши возможности" : "Присмотреть новое жильё"}</div>
    <div class="chips scroll buy-filters">${heart}
      ${personalized ? `
        <button class="chip" data-buy-filter="${category === "country" ? "property" : "market"}">${current} <img class="dd" src="${A("chevron-down-ios.svg")}" alt=""></button>
        <button class="chip" data-buy-filter="price">${budget} <img class="dd" src="${A("chevron-down-ios.svg")}" alt=""></button>
        <button class="chip" data-buy-filter="location">${quizFieldValue(buyLocationLabel(s))} <img class="dd" src="${A("chevron-down-ios.svg")}" alt=""></button>
      ` : BUY_CATEGORIES.map(([id, label]) => `<button class="chip ${!favorites && category === id ? "on" : ""}" data-buy-category="${id}">${label}</button>`).join("")}
    </div>
    ${items.length ? UI.feed(`<div class="hscroll compensate buy-listings">${items.map(item => buyListing(s, item)).join("")}${viewAllCard(category)}</div>`, { wide: true }) : `
      <div class="feed-msg"><p class="h40">${favorites ? "В избранном пока пусто" : "Нет подходящих объявлений"}</p><p class="m20">${favorites ? "Отметьте жильё, которое хотите посмотреть." : "Попробуйте изменить фильтры."}</p>
        ${favorites ? '<button class="btn m" data-buy-favorites>Вернуться к рекомендациям</button>' : '<button class="btn m" data-buy-filter="all">Изменить фильтры</button>'}</div>`}
  </section>`;
}

document.addEventListener("click", (event) => {
  const quickFavorite = event.target.closest(".phone [data-listing-fav]");
  if (quickFavorite) {
    const next = quickFavorite.getAttribute("aria-pressed") !== "true";
    const file = quickFavorite.dataset.listingFav;
    set({ listingFavorites: {...state.listingFavorites,[file]:next} }, false);
    quickFavorite.classList.toggle("on", next);
    quickFavorite.setAttribute("aria-pressed", next);
    quickFavorite.setAttribute("aria-label", next ? "Убрать из избранного" : "В избранное");
    quickFavorite.querySelector("img").src = A(next ? "favorite-filled.svg" : "favorite-outline.svg");
    return;
  }
  const el = event.target.closest(".phone [data-buy-favorites], .phone [data-buy-category], .phone [data-favorite], .phone [data-buy-filter], .phone [data-budget-edit]");
  if (!el) return;
  if (el.hasAttribute("data-buy-favorites")) {
    set({ buyOppFilter: state.buyOppFilter === "favorites" ? "recommendations" : "favorites" });
  } else if (el.dataset.buyCategory) {
    set({ buyCategory: el.dataset.buyCategory, buyOppFilter: "recommendations" });
  } else if (el.dataset.favorite) {
    const listing = el.dataset.favorite;
    const favorites = state.buyFavorites || [];
    const selected = !favorites.includes(listing);
    const left = el.closest(".buy-listings").scrollLeft;
    set({ buyFavorites: selected ? [...favorites, listing] : favorites.filter(key => key !== listing) });
    const listings = document.querySelector(".phone .buy-listings");
    if (listings) listings.scrollLeft = left;
  } else {
    if (el.hasAttribute("data-budget-edit")) {
      set({ goal:"buy", budgetEdit:true }, false);
      go("ob-buy-terms");
    } else if (el.dataset.buyFilter === "location") {
      set({ geoFromHome:true, geoFromFilters:false }, false);
      go(quizIsCountry(state) ? "ob-region-picker" : "ob-district-picker");
    } else {
      set({ goal:"buy", filterFocus:el.dataset.buyFilter, filtersFromHome:true }, false);
      go("ob-filters");
    }
  }
});

document.addEventListener("keydown", event => {
  if (event.key !== "Enter") return;
  const listing = event.target.closest('.phone [role="link"][data-check-listing]');
  if (listing !== event.target) return;
  event.preventDefault();
  startListingCheck(listing.dataset.checkListing);
});

function buyMortgage(approved = false) {
  const head = `<div class="h25">${nb(approved ? "Ипотека под 16% одобрена от*30*256*₽ в*месяц" : "Доступная вам ипотека от*30*256*₽ в*месяц")}</div>
      <div class="mort-sub m20">12 предложений от банков<img src="${A("banks.png")}" alt=""></div>`;
  if (approved) return `<section class="col block mort">${head}
      <div class="hscroll mort-program-rail" style="margin-top:12px">
        <button class="card mort-card mort-approved" data-go="buy-mortgage-approval">
          <span class="h50 mc-t">Базовая программа<span class="arrow-dot sm"><img src="${A("arrow-right-white.svg")}" alt=""></span></span>
          <span class="s20 sec">Вам доступна сумма</span><span class="h40">5 000 000 ₽</span>
          <span class="mc-chips"><span class="badge small green">−0,4% на Авито</span><span class="badge small">Еще 4 скидки</span></span>
          <span class="mc-row"><span><span class="s20 sec">Ставка от</span><span class="m20">16,9%</span></span><span><span class="s20 sec">Доход от</span><span class="m20">105 578 ₽</span></span></span>
        </button>
      </div>
    </section>`;
  return `<section class="col block mort">${head}
      <div class="hscroll mort-program-rail" style="margin-top:12px">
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

// «Поиск по фото» на вкладке покупки.
function buyPhoto(s = {}) {
  const count = s.phState || 0;
  const upload = `<button class="card buy-photo-upload" data-photo-new aria-label="Загрузить пример"><img src="${A("ai-add.svg")}" alt="">${count ? "" : "<span>Загрузить пример</span>"}</button>`;
  const cards = [1,2].slice(0,count).map(n => {
    const board = boardInfo(s,n);
    const sample = n === 1 ? "photo-board-cover.jpg" : "listing-1.jpg";
    const cover = s.photoBoards?.[n] ? photoSource(board.photos[0]) : A(sample);
    const label = photoCoverTitle(count === 1 && !s.photoBoards?.[n] ? "Моя подборка" : board.name);
    return `<button class="photo-cover" data-go="ph-board${n}"><img src="${cover}" alt=""><b>${label}</b></button>`;
  }).join("");
  return `<section class="col block photo-search"><div class="photo-search-head"><h2 class="h25">Поиск по фото</h2>
    <p class="m20">Загрузи свой фото-пример, а мы найдем похожие объявления</p></div>
    <div class="buy-photo-grid${count ? " has-boards" : ""}">${cards}${count < 2 ? upload : ""}</div>
    <button class="photo-examples" data-go="ph-gallery"><span class="photo-examples-art"><img src="${A("photo-examples.png")}" alt=""></span>
      <span class="photo-examples-label"><b class="h40">Готовые примеры</b><span class="s20">Смотреть 6 подборок</span></span>
      <span class="photo-examples-arrow"><img src="${A("arrow-right-white.svg")}" alt=""></span></button></section>`;
}

// «Мои проверки»: объявления с запущенной или завершённой проверкой.
const BUY_CHECK_PREVIEW = { "1":{legal:{property:{phase:2,expert:0}}}, "2":{legal:{property:{phase:1,expert:0}}} };
function listingCheckStatus(record) {
  const requests = Object.values(record || {}).flatMap(kind => Object.values(kind));
  return requests.some(item => item.phase === 1) ? "wait" : requests.some(item => item.phase === 2) ? "ok" : "none";
}
function buyCheckRecords(s) {
  const preview = s.buyCheckPreview ? BUY_CHECK_PREVIEW : s.buyBookingPreview ? { booking:{ legal:{ property:{ phase:2, expert:0 } } } } : {};
  return { ...preview, ...s.buyCheckRecords };
}
function checkedBuyListings(s) {
  return Object.entries(buyCheckRecords(s)).flatMap(([id, record]) => {
    const st = listingCheckStatus(record);
    if (st === "none") return [];
    const listing = id === "booking" ? {...bookedHome(s), id} : BUY_LISTINGS.find(item => item.id === id);
    return listing ? [{ ...listing, st }] : [];
  });
}

function hasBuyChecks(s) {
  return checkedBuyListings(s).length > 0;
}

function buyChecks(s) {
  const listings = checkedBuyListings(s);
  if (!listings.length) return "";
  const statuses = new Set(listings.map(item => item.st));
  const showFilters = statuses.size > 1;
  const filter = showFilters && statuses.has(s.chkFilter) ? s.chkFilter : "all";
  const chips = [["all", "Все"], ["ok", "Проверенные"], ["wait", "Проверяются"]];
  const items = filter === "all" ? listings : listings.filter(item => item.st === filter);
  return `<section class="col block">
      <div class="h25">Мои проверки</div>
      ${showFilters ? `<div class="chips scroll" style="margin-top:12px">${chips.map(([k, n]) => `<button class="chip ${filter === k ? "on" : ""}" aria-pressed="${filter === k}" data-set='{"chkFilter":"${k}"}'>${n}</button>`).join("")}</div>` : ""}
      <div class="${items.length === 1 ? "chk-lst chk-lst-single" : "hscroll compensate lst-scroll chk-lst"}" style="margin-top:16px">
        ${items.map(item => listingCard({ ...item, params:item.params.replace("квартира, ", "квартира,\n"),
          badge: item.st === "ok" ? "Проверено" : "Проверяется", badgeCls: item.st === "ok" ? "green" : "blue",
          fav:s.buyFavorites?.includes(item.id), checkId:item.id, single:items.length === 1 })).join("")}
      </div>
    </section>`;
}

function purchaseFunding(enough) {
  const rows = enough
    ? [["#00aaff","Сумма от продажи жилья","22,9 млн ₽"],["#faa600","Госпошлина за регистрацию","−6 000 ₽"],["#00c95c","Накопления","500 тыс. ₽"],["#965eeb","Ипотека под 16%","1,2 млн ₽"]]
    : [["#00c95c","Сумма от продажи жилья","22,9 млн ₽"],["#965eeb","Накопления","500 тыс. ₽"],["#faa600","Госпошлина за регистрацию","−6 000 ₽"]];
  return `<div class="buy-funding">
    <h3 class="h40">${enough ? "Вашей суммы хватает" : `Вам не хватает 1,2 млн ₽ <img src="${A("buy-funding-warning.svg")}" alt="">`}</h3>
    <div class="funding-bar ${enough ? "funding-enough" : ""}" aria-hidden="true"><i></i><i></i>${enough ? "<i></i>" : ""}<i class="funding-green"></i></div>
    <div class="legend">${rows.map(([color,label,value]) => legendRow(color, label, value)).join("")}</div>
    ${enough ? "" : `<button class="btn primary" data-scroll-home="buy-mortgage"><img src="${A("photo-add.svg")}" alt="">Добавить ипотеку</button>`}</div>`;
}

// «Вы покупаете» в обоих состояниях суммы (15288:126276 и 15288:121181).
function buyBooked(s, enough) {
  const status = listingCheckStatus(buyCheckRecords(s).booking);
  const date = s.bookingDays || !s.buyBookingPreview ? bookingEnd(s) : "31.12";
  return `<section class="col block buy-booked"><h2 class="h25">Вы покупаете</h2>${saleObject("bk-booked", bookedHome(s))}
    <div class="chips scroll">
      <button class="chip" data-go="bk-booked">Забронировано до ${date}<img src="${A("buy-book-calendar.svg")}" alt=""></button>
      <button class="chip" data-check-listing="booking">${status === "ok" ? `Проверено<img src="${A("acc/check.svg")}" alt="">` : status === "wait" ? `Проверяется<img class="book-chip-time" src="${A("check-time.svg")}" alt="">` : `Проверить жильё<img src="${A("ins-shield.svg")}" alt="">`}</button>
    </div>${purchaseFunding(enough)}</section>`;
}

// ---------- Владеть ----------
function stars(n) {
  return `<span class="stars">${[1, 2, 3, 4, 5].map((i) => `<i class="${i <= n ? "on" : i - 0.5 <= n ? "half" : ""}"></i>`).join("")}</span>`;
}

function ownZhku(s = {}) {
  const m = !!s.mortgage;
  return `<section class="col block zhku">
      ${maintenanceChart(m)}
      <button class="btn primary" style="margin-top:28px" data-go="zhkh-pay">Оплатить ЖКХ</button>
      ${m ? `<button class="btn" style="margin-top:8px" data-go="mort-refi">Снизить процент по ипотеке</button>`
          : `<button class="btn" style="margin-top:8px" data-go="mort-add"><img src="${A("add.svg")}" style="width:13px;height:20px" alt="">Добавить платёж по ипотеке</button>`}
    </section>`;
}

function ownCases(s = {}) {
  const {company, tariff, term} = activePolicy(s);
  const review = JSON.stringify({ insurer:company.key, insTerm:term, insTariffs:{ ...s.insTariffs, [company.key]:tariff } });
  return `<section class="block">
      <div class="h25 col">Разобраться с делами</div>
      <div class="sc-grid">
        ${s.insured
          ? `<button class="card sc-tall sc-insured" data-go="ins-pick" data-set='${review}'><span class="m20">Страховка от ${company.name}<br>«${tariffNames[tariff]}»</span><span class="badge compact dark" style="margin-top:8px">Активна</span><img src="${A("sc-umbrella.png")}" alt=""></button>`
          : `<button class="card sc-tall" data-go="ins-pick"><span class="m20">${nb("Страховка с*покрытием БПЛА, дешевле банков")}</span><span class="badge compact discount" style="margin-top:8px">−15%</span><img src="${A("sc-umbrella.png")}" alt=""></button>`}
        <div class="sc-col">
          <button class="card sc-small" data-toast="Нанять мастера — экран в разработке"><span class="m20">Нанять мастера</span><img src="${A("sc-roller.png")}" alt=""></button>
          <button class="card sc-small" data-toast="Уборка — экран в разработке"><span class="m20">Сделать уборку</span><img src="${A("sc-spray.png")}" alt=""></button>
        </div>
      </div>
    </section>`;
}

function repairPayment() {
  return `<button class="promo compensate" data-toast="Рассрочка — экран в разработке">
    <span class="th"><img src="${A("repair-installment.png")}" alt=""></span>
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
      <div class="own-address-preview" inert aria-hidden="true">${maintenanceChart(false)}</div>${button}</section>`;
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

const HOUSE_PARAMS = [
  ["Тип дома", "Монолитный"], ["Год постройки", "2024"], ["Этажей в доме", "23"],
  ["Пассажирский лифт", "1"], ["Грузовой лифт", "1"], ["В доме", "Консьерж"],
  ["Двор", "Закрытая территория, Детская площадка, Спортивная площадка"], ["Парковка", "Подземная"],
];
const HOUSE_MANAGEMENT = [
  ["Организация", "«ООО Соль и боль»", "link"], ["Тип управления", "УК", "hint"],
  ["Адрес офиса", "Южное шоссе, 55 к 4"], ["Долги организации", "отсутствуют"],
  ["Платежи летом", "~10 500 ₽"], ["Платежи зимой", "~15 000 ₽"],
  ["Электронная почта", "salt&pain@domen.ru", "link"], ["Телефон", "8 800 000 000", "link"],
  ["Домовой чат", "Соль и боль во Фрунзенском", "link"],
];

function houseDetails(rows) {
  return `<dl class="house-details m20">${rows.map(([label, value, action], index) => {
    const data = `data-set='{"sheet":"houseManagement","houseInfo":${index}}'`;
    return `<div><dt>${label}:</dt> <dd>${action === "link" ? `<button class="house-info-link" ${data}>${value}</button>` : value}
      ${action === "hint" ? `<button class="house-info-hint" ${data} aria-label="Что такое УК"><img src="${A("own-tax-hint.svg")}" alt=""></button>` : ""}</dd></div>`;
  }).join("")}</dl>`;
}

SHEETS.houseManagement = s => {
  const [label, value, action] = HOUSE_MANAGEMENT[s.houseInfo] || HOUSE_MANAGEMENT[0];
  return `<div class="bs-dim" data-set='{"sheet":""}'></div><section class="bs fit doc-detail" role="dialog" aria-label="${label}">
    <i class="grabber"></i><button class="bs-close" data-set='{"sheet":""}' aria-label="Закрыть"><img src="${A("close.svg")}" alt=""></button>
    <div class="bs-scroll"><h2 class="h25">${label}</h2><p class="m20">${action === "hint" ? "УК — управляющая компания дома." : value}</p></div>
  </section>`;
};

SHEETS.houseReview = () => `<div class="bs-dim" data-set='{"sheet":""}'></div><section class="bs fit doc-detail" role="dialog" aria-label="Отзыв о доме">
  <i class="grabber"></i><button class="bs-close" data-set='{"sheet":""}' aria-label="Закрыть"><img src="${A("close.svg")}" alt=""></button>
  <form class="bs-scroll house-review-form"><h2 class="h25">Отзыв о доме</h2>
    <textarea class="input m20" name="review" placeholder="Расскажите о доме" aria-label="Текст отзыва" required maxlength="600"></textarea>
    <button class="btn primary" type="submit">Сохранить отзыв</button></form></section>`;

document.addEventListener("submit", event => {
  if (!event.target.matches(".phone .house-review-form")) return;
  event.preventDefault();
  const text = event.target.elements.review.value.trim();
  if (text) set({ houseReview:text, aboutTab:"reviews", sheet:"" });
});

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
      ${s.houseReview ? `<div class="review house-own-review"><b class="h50">Ваш отзыв</b><p class="m20">${escapeMarkup(s.houseReview)}</p></div>` : ""}
      <button class="btn" data-toast="Все отзывы — экран в разработке">Все отзывы</button>`
    : about === "params" ? houseDetails(HOUSE_PARAMS)
    : `${houseDetails(HOUSE_MANAGEMENT)}<button class="btn house-review-action" data-set='{"sheet":"houseReview"}'>Оставить свой отзыв</button>`;
  return `<section class="col block about">
      <div class="h25">${nb("Узнать больше о*доме")}</div>
      <div class="chips" style="margin-top:12px">
        ${[["reviews", "Отзывы"], ["params", "Параметры"], ["mgmt", "Управление"]].map(([k, t]) => `<button class="chip ${about === k ? "on" : ""}" data-set='{"aboutTab":"${k}"}' aria-pressed="${about === k}"><img src="${A("about-" + (k === "mgmt" ? "management" : k) + ".svg")}" alt="">${t}</button>`).join("")}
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
        ${[["prod-vase.jpg", "800 ₽", "Ваза с*озона"], ["prod-bowl.jpg", "500 ₽", "Декоративная чаша"], ["prod-glasses.png", "350 ₽", "Солнечные очки унисекс"], ["prod-fourth.png", "Бесплатно", "Игрушка Винни-Пух"]].map(([img, p, t]) => `
        <div class="prod"><img src="${A(img)}" alt="">
          <div class="prod-info">
            <div class="pr-price h40">${p}<button class="fav" aria-label="Добавить в избранное" data-toast="Добавлено в избранное"><img src="${A("heart.svg")}" alt=""></button></div>
            <div class="m20">${nb(t)}</div><div class="s20 sec">${nb("Доставка от 2*дней, от*3*449*₽")}</div>
          </div>
        </div>`).join("")}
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
const BANKS = [["tbank", "Т-банк", "14,2%"], ["vtb", "ВТБ", "13,8%"], ["alfa", "Альфа-банк", "13,7%"], ["sber", "Сбер", "12,6%"]];

function tempHousing(afterSale = false) {
  return `<section class="col block${afterSale ? " after-sale-rent" : ""}">
      <div class="h25">Временное жильё</div>
      ${UI.feed(`<div class="hscroll compensate lst-scroll" style="margin-top:16px">
        ${listingCard({ img: "listing-3.jpg", price: "888 000 ₽ в*месяц", params: "4-к. квартира, 406,3*м², 4 / 6*эт." })}
        ${listingCard({ img: "listing-1.jpg", price: "120 000 ₽ в*месяц", params: "2-к. квартира, 64*м², 9 / 16*эт.", metro: "Звёздная" })}
      </div>`, { wide: true, empty: ["Пока ничего не*нашлось", "Ещё ищем подходящее временное жильё рядом"], error: "Не*удалось загрузить варианты" })}
    </section>`;
}

function sellAfterSale(s) {
  return `<section class="col block after-sale-question">${dealQuestion("Готовы перейти<br>к покупке?", `data-set='{"tab":"buy"}'`, 'data-scroll-home="sale-savings"')}</section>
    <section class="col block savings" data-home-block="sale-savings">
      <div class="h25">Сохранить сбережения после&nbsp;продажи</div>
      <div class="sv-cards">
        <div class="card"><span class="s20 sec"><i style="background:var(--violet)"></i>Сумма вклада</span><span class="h40">22,9 млн ₽</span><span class="m20">От продажи</span></div>
        <div class="card"><span class="s20 sec"><i style="background:var(--border-success)"></i>Доход за год</span><span class="h40">536,3 тыс. ₽</span><span class="m20">14,2% до налога</span></div>
      </div>
      <div class="sv-bar"><b></b><i></i></div>
      <div class="h50" style="margin-top:24px">Наиболее выгодные условия</div>
      <div class="sv-banks">${BANKS.map(([k, n, r]) => `<button class="sv-bank m20" data-toast="Вклад в банке — экран в разработке"><img src="${A(`bank-${k}.png`)}" alt=""><span>${n}</span><i class="lead"></i><span>${r}</span><img class="chev" src="${A("chevron-ios.svg")}" alt=""></button>`).join("")}</div>
    </section>
    ${tempHousing(true)}
    ${movingHelp(s)}
    ${transactionDocuments(s)}`;
}

function buyMortgageExample() {
  const payment = 30_256;
  const rate = 6;
  const years = 30;
  const monthlyRate = rate / 1_200;
  const principal = payment * (1 - (1 + monthlyRate) ** (-years * 12)) / monthlyRate;
  return { payment, rate, years, amount:Math.round(principal / 100_000) * 100_000 };
}

// «Ваш бюджет на покупку» под планом на «Купить» (Figma 15373:122012): сумма, шкала, предодобренная ипотека
function buyFinance(s) {
  const savings = parseQuizNumber(s.savings);
  // Те же начальные значения, что в квизе. Выключенная продажа не добавляет старую цену к бюджету.
  const total = buyCashBudget(s);
  const sale = total - savings;
  const mortgage = buyMortgageExample();
  return `<section class="col block buy-finance">
    ${total ? `<div class="fin-head"><b class="h20">${expenseMoney(total)}</b><button class="m20 fin-edit" data-budget-edit aria-label="Редактировать бюджет">Ваш бюджет на покупку<img src="${A("budget-edit.svg")}" alt=""></button></div>
    <div class="fin-bar" aria-hidden="true">${savings ? `<i class="fin-savings" style="flex-grow:${savings}"></i>` : ""}${sale ? `<i class="fin-sale" style="flex-grow:${sale}"></i>` : ""}</div>
    <div class="legend">${sale ? legendRow("#00c95c", "Сумма от продажи жилья", expenseMoney(sale)) : ""}${savings ? legendRow("#965eeb", "Накопления", expenseMoney(savings)) : ""}</div>` : ""}
    ${s.quizMortgage ? `<div class="fin-mortgage"><img class="fin-banks" src="${A("fin-banks.png")}" alt="Альфа-Банк, ВТБ, МКБ">
      <button class="card fin-mortgage-card" data-go="buy-mortgage-approval">
        <b class="h20">≈${expenseMoney(mortgage.amount)}</b><span class="m20">Предварительная оценка ипотеки</span><span class="m20 sec">${expenseMoney(mortgage.payment)} в месяц</span></button>
      <button class="btn" data-set='{ "sheet":"buyMortgageDetails" }'>Подробнее, как посчитали</button></div>` : ""}
  </section>`;
}


SHEETS.buyMortgageDetails = s => {
  const close = `data-set='{"sheet":""}'`;
  const { payment, rate, years, amount } = buyMortgageExample();
  const downPayment = buyCashBudget(s);
  return `<div class="bs-dim" ${close}></div>
    <section class="bs fit mortgage-estimate" role="dialog" aria-modal="true" aria-labelledby="mortgage-estimate-title">
      <i class="grabber"></i>
      <button class="bs-close" ${close} aria-label="Закрыть"><img src="${A("close.svg")}" alt=""></button>
      <div class="bs-scroll">
        <h2 class="h25" id="mortgage-estimate-title">Как рассчитали ипотеку</h2>
        <div>
          <div class="h20">≈${expenseMoney(amount)}</div>
          <p class="s20 sec">Сумма кредита в примере</p>
        </div>
        <p class="m20">Взяли пример ежемесячного платежа и рассчитали сумму кредита по ставке и сроку.</p>
        <dl class="mortgage-estimate-terms m20">
          <div><dt>Платёж в месяц</dt><dd>${expenseMoney(payment)}</dd></div>
          <div><dt>Ставка в примере</dt><dd>${rate}% годовых</dd></div>
          <div><dt>Срок кредита</dt><dd>${years} лет</dd></div>
        </dl>
        ${downPayment ? `<p class="m20">По вашим ответам на первоначальный взнос можно направить ${expenseMoney(downPayment)}.</p>` : ""}
        <p class="s20 sec">После заявки банк проверит доход и платежи по действующим кредитам и определит доступную сумму.</p>
      </div>
      <div class="bs-foot"><button class="btn primary" data-go="buy-mortgage-approval">Посмотреть предложения</button></div>
    </section>`;
};
