// Главная «Мой дом» после онбординга: вкладки Продать / Купить / Владеть.

// Шапка показывает доступные адреса и отдельный слайд для добавления.
const HERO_ADDRESSES = ["Проспект Славы, 51", "ул. Новочеремушкинская, 17 к 3"];
let homeNavbarObserver;

// Навбар закреплён в телефоне, отдельно от прокручиваемого экрана.
// На главной ждём ухода всего плана; на слайдах без плана — ухода хиро.
function mountHomeNavbar(root) {
  homeNavbarObserver?.disconnect();
  homeNavbarObserver = null;
  const header = root.querySelector(".hero");
  if (!header) return;
  const nav = document.createElement("nav");
  nav.className = "home-scroll-nav";
  nav.setAttribute("aria-label", "Навигация Мой дом");
  nav.setAttribute("aria-hidden", "true");
  nav.inert = true;
  root.parentElement.append(nav);
  const boundary = root.querySelector(".plan") || header;
  const update = () => {
    if (!root.isConnected) return;
    const buying = root.querySelector(".plan[data-plan-goal=buy]");
    const address = heroAddressSlides(state)[Number(header.dataset.addressPage)] || (buying ? heroAddressSlides(state)[0] : "");
    const patch = address
      ? { addrEdit:false, addingNewAddress:false, addressFromHome:false, heroAddressToEdit:address }
      : { addrEdit:false, addingNewAddress:true, addressFromHome:false, heroAddressToEdit:"" };
    const right = `<button class="nb-right" data-go="add-address" data-set='${JSON.stringify(patch).replaceAll("'", "&#39;")}' aria-label="${address ? "Изменить адрес" : "Добавить адрес"}"><img class="icon home-nav-action" src="${A(address ? "photo-edit-outline.svg" : "home-nav-add.svg")}" alt=""></button>`;
    nav.innerHTML = `${UI.statusBar()}${UI.navBar({ title:"Мой дом", subtitle:quizFieldValue(address || (buying ? "Ваш план на жильё" : "")), backTo:header.querySelector(".nb-left")?.dataset.go || "back", right:buying ? "" : right })}`;
    const visible = boundary.getBoundingClientRect().bottom <= root.getBoundingClientRect().top;
    nav.classList.toggle("visible", visible);
    nav.inert = !visible;
    nav.setAttribute("aria-hidden", String(!visible));
  };
  homeNavbarObserver = new IntersectionObserver(update, { root, threshold:0 });
  homeNavbarObserver.observe(boundary);
  update();
}

function propertyAddresses(s) {
  if (s.hasAddress === false && !s.sold) return [];
  if (s.ownedAddresses) return s.ownedAddresses;
  if (s.sold) return [];
  return [...new Set([...(s.ownedAddress ? [s.ownedAddress] : HERO_ADDRESSES), ...(s.addedAddresses || [])])];
}

function selectedPropertyAddress(s) {
  return propertyAddresses(s)[s.addrPage] || propertyAddresses(s)[0] || "";
}

function heroAddressSlides(s) {
  if (s.tab === "buy" && s.onboarded) return [s.buyStatus === "book" || s.buyDealDone ? bookedHome(s).address : ""];
  const addresses = propertyAddresses(s);
  if (s.sold) return ["", ...addresses.filter(address => address !== selectedPropertyAddress(s))];
  return addresses.length ? addresses : [""];
}

// Состояния услуг и продажи путешествуют вместе с адресом, а план покупки остаётся общим.
const PROPERTY_FIELDS = [
  "insured", "paidPolicy", "pendingPolicy", "insurer", "insTariffs", "insTerm",
  "mortgage", "mortTerm", "mortFill", "mortBanks", "utilityData", "utilityScan",
  "utilityMethod", "utilityReceipt", "ownExpenseMonth", "brigades", "services",
  "sellMode", "sellStatus", "sellQuizDone", "sellContentMode", "salePrice", "sold",
];
function switchProperty(s, address, addresses = propertyAddresses(s), editedFrom = "") {
  const current = selectedPropertyAddress(s);
  const fields = {...s.propertyStates};
  if (current) fields[current] = {
    values:Object.fromEntries(PROPERTY_FIELDS.map(key => [key, s[key]])),
    done:s.planDone.filter(key => key.startsWith("sell:")),
    cursor:s.planCursor?.sell,
    from:s.planFrom?.sell,
    resume:s.quizResume?.sell,
  };
  if (editedFrom && editedFrom !== address && fields[editedFrom]) {
    fields[address] = fields[editedFrom];
    delete fields[editedFrom];
  }
  const next = Object.hasOwn(fields, address) ? fields[address] : {};
  const values = Object.fromEntries(PROPERTY_FIELDS.map(key => [key, next.values?.[key] ?? DEFAULT_STATE[key]]));
  return {
    ...values, propertyStates:fields, ownedAddresses:addresses, ownedAddress:address, hasAddress:!!address && !values.sold,
    sellQuizDone:next.values ? values.sellQuizDone : false,
    ...(s.sellingToo && s.buySalePrice === undefined ? {buySalePrice:s.salePrice ?? "22 800 000"} : {}),
    addrPage:Math.max(0, addresses.indexOf(address)),
    planDone:[...s.planDone.filter(key => !key.startsWith("sell:")), ...(next.done || [])],
    planCursor:{...s.planCursor, sell:next.cursor},
    planFrom:{...s.planFrom, sell:next.from},
    quizResume:{...s.quizResume, sell:next.resume},
  };
}

function hero({ tab = "sell", geo = "Укажите адрес", segments = true, cta = "", img = "hero-window.jpg", editGeo = true, dot = 0, addresses = HERO_ADDRESSES, addSlide = false, backTo = "entry", includeSell = true, includeOwn = true, afterSale = false, night = state.night, season = state.heroSeason } = {}) {
  const last = addresses.length;
  const page = addSlide ? last : Math.max(0, Math.min(last - 1, dot));
  const subtitle = (address, index) => {
    const text = quizFieldValue(address || geo);
    const hidden = index === page ? "" : ' aria-hidden="true"';
    if (!editGeo || addSlide) return `<div class="geo"${hidden}>${text}</div>`;
    const patch = JSON.stringify({ addrEdit:false, addressFromHome:!address, heroAddressToEdit:address });
    return `<button class="geo" data-set='${patch.replaceAll("'", "&#39;")}' data-go="add-address" aria-label="${address ? "Изменить адрес" : "Указать адрес"}" tabindex="${index === page ? 0 : -1}"${hidden}>${text}<img src="${A("edit.svg")}" alt="" draggable="false"></button>`;
  };
  const tabs = afterSale ? [["sell", "Сберегать"], ["buy", "Купить"]]
    : [...(includeSell ? [["sell", "Продать"]] : []), ["buy", "Купить"], ...(includeOwn ? [["own", "Владеть"]] : [])];
  const seg = segments ? UI.glassSegments(tabs.map(([key,title]) => [key, title, `data-set='{"tab":"${key}"}'`]), tab) : "";
  const poster = A(night ? img.replace(".jpg", "-night.jpg") : img);
  const video = img === "hero-window.jpg" ? A(`hero-${season === "winter" ? "winter" : "summer"}-${night ? "night" : "day"}.mp4`) : "";
  return `<header class="hero ${addSlide ? "addnew" : "swipeable"}" data-address-page="${page}" data-address-last="${last}">
    ${video ? `<video class="hero-img hero-window" data-hero-video="${video}" poster="${poster}" muted loop playsinline preload="none" aria-hidden="true"></video>` : `<img class="hero-img ${img.replace(/\..*/, "")}" src="${poster}" alt="">`}
    <div class="hero-shade"></div>
    ${UI.statusBar(true)}
    ${UI.navBar({ inverse: true, backTo })}
    <div class="hero-body">
      <img class="hero-title" src="${A("title-moy-dom.svg")}" alt="Мой дом">
      <div class="geo-viewport"><div class="geo-track" style="transform:translateX(${-page * 100}%)">${addresses.map(subtitle).join("")}<div class="geo"${addSlide ? "" : ' aria-hidden="true"'}>Добавьте новый адрес</div></div></div>
      <div class="dots" role="group" aria-label="Слайды шапки">
        ${addresses.map((address, index) => `<button class="dot-page" type="button" data-hero-page="${index}" aria-label="${quizFieldValue(address || "Мой дом")}"${index === page ? ' aria-current="true"' : ""}></button>`).join("")}
        <button class="dot-add" type="button" data-hero-page="${last}" aria-label="Слайд добавления адреса"${addSlide ? ' aria-current="true"' : ""}><img src="${A(addSlide ? "page-plus-on.svg" : "page-plus.svg")}" alt=""></button>
      </div>
      ${seg}${cta}
    </div>
  </header>`;
}

// Оценка (IMV) по компоненту «Состояния компонентов → IMV» (7998:76541):
// цель Продать / Сдать надолго / Сдать посуточно × режим Быстрее / По рынку / Дороже,
// плюс состояния данных: загрузка, примерная цена, нет площади, нет похожих, ошибка.
const IMV_GOALS = {
  sell: { prices: ["19 600 000 ₽", "22 900 000 ₽", "25 500 000 ₽"], verb: "Продадите", days: ["2—3 месяца", "6—9 месяцев", "12+ месяцев"], card: "Хочу<br>продать", ico: "compare.svg", approx: "~20 000 000 ₽" },
  ltr: { prices: ["39 000 ₽ в*месяц", "42 000 ₽ в*месяц", "45 000 ₽ в*месяц"], verb: "Сдадите", days: ["15—30 дней", "15—30 дней", "30—60 дней"], card: "Сдать<br>надолго", ico: "imv/goal-ltr.png", approx: "~40 000 ₽ в*месяц" },
  str: { prices: ["2 200 ₽ за*сутки", "2 600 ₽ за*сутки", "3 200 ₽ за*сутки"], verb: "Сдадите", days: ["2—5 дней", "5—7 дней", "12—14 дней"], card: "Сдать<br>посуточно", ico: "imv/goal-str.png", approx: "~3 500 ₽ в*сутки" },
};
const IMV_NEXT = { sell: "ltr", ltr: "str", str: "sell" };
// Карточка точности (компонент «Точность», 7569:100666)
const ACC_CARD = {
  high: { t: "Высокая<br>точность", l: "Что учитываем" },
  limited: { t: "Точность<br>снижена", l: "Повысить", p: 70 },
  photo: { t: "Точность<br>снижена", l: "Добавить фото", p: 35 },
  few: { t: "Точность<br>снижена", l: "Мало похожих", p: 100 },
};
function accRing(p) {
  return `<span class="ico acc-ring-s" style="--p:${p}%"><b>!</b></span>`;
}
function imvCards(s, accKey) {
  const g = IMV_GOALS[s.imvGoal] || IMV_GOALS.sell;
  const a = ACC_CARD[accKey] || ACC_CARD.high;
  return `<div class="imv-status">
      <button class="card" data-set='{"sheet":"accuracy"}'>
        <span class="h40">${a.t}</span>
        <span class="lnk m20">${a.l} <img src="${A("chevron-right-s.svg")}" alt=""></span>
        ${a.p ? accRing(a.p) : `<img class="ico" src="${A("circular-check.svg")}" alt="">`}
      </button>
      <button class="card" data-set='{"imvGoal":"${IMV_NEXT[s.imvGoal] || "ltr"}","imvData":"ok"}' data-toast="Цель оценки изменена">
        <span class="h40">${g.card}</span>
        <span class="lnk m20">Изменить цель <img src="${A("chevron-right-s.svg")}" alt=""></span>
        <span class="ico round"><img src="${A(g.ico)}" alt=""></span>
      </button>
    </div>`;
}
function imvEmpty(img, title, text, btn) {
  return `<section class="imv imv-empty">
    <img class="imv-person ${img === "person-hand.png" ? "hand" : ""}" src="${A("imv/" + img)}" alt="">
    <div class="h30">${nb(title)}</div>
    <p class="m20">${nb(text)}</p>${btn || ""}
  </section>`;
}
function imv(s) {
  const g = IMV_GOALS[s.imvGoal] || IMV_GOALS.sell;
  const data = s.imvData || "ok";
  if (data === "loading") return `<section class="imv imv-loading" aria-label="Загружаем оценку">
      <i class="sk" style="width:180px;height:28px;margin:0 auto"></i><i class="sk" style="width:120px;height:16px;margin:8px auto 0"></i>
      <i class="sk" style="height:40px;margin-top:40px;border-radius:20px"></i>
      <div class="imv-status"><i class="sk card"></i><i class="sk card"></i></div>
    </section>`;
  if (data === "nosimilar-ks") return imvEmpty("person-hand.png", "Пока не*можем оценить эту недвижимость", "Не*хватает похожих объявлений. Опытный агент подскажет, на*что ориентироваться.",
    `<button class="btn primary" data-toast="Чат с агентом — в разработке">${nb("Обсудить цену с*агентом")}</button>`);
  if (data === "nosimilar") return imvEmpty("person-shrug.png", "Пока не*можем оценить эту недвижимость", "Не*хватает похожих объявлений. Заходите в*«Мой дом» почаще, чтобы*не*пропустить, когда*цена появится.");
  if (data === "error") return imvEmpty("person-shrug.png", "Не*удалось загрузить оценку жилья", "Попробуйте ещё раз*— должно сработать.",
    `<button class="btn m imv-retry" data-set='{"imvData":"ok"}'>Перезагрузить</button>`);
  if (data === "approx") return `<section class="imv">
      <div class="imv-price"><div class="h20">${nb(g.approx)}</div><div class="m20" style="margin-top:2px">${nb("Средняя цена похожих в*этом районе")}</div></div>
      <div style="margin-top:20px">${imvCards(s, s.acc === "high" ? "limited" : s.acc)}</div>
    </section>`;
  if (data === "noarea") return `<section class="imv">
      <div class="imv-price"><div class="h20">Укажите площадь</div><div class="m20" style="margin-top:2px">${nb("Без неё не*сможем рассчитать оценку")}</div></div>
      <div style="margin-top:20px">${imvCards(s, s.acc === "high" ? "limited" : s.acc)}</div>
    </section>`;
  const modes = IMV_MODES;
  const knob = IMV_STOPS[s.priceMode] + "%";
  const knobIco = IMV_ICONS[s.priceMode];
  return `<section class="imv">
    <div class="imv-price"><div class="h20" data-imv-amount>${nb(g.prices[s.priceMode])}</div>
      <div class="imv-dur m20">${g.verb} за <span data-imv-duration class="${s.priceMode === 2 ? "warn" : "ok"}">${g.days[s.priceMode]}</span><img src="${A("question-outline.svg")}" alt=""></div></div>
    <div class="imv-modes m20">${modes.map((m, i) => `<button class="${i === s.priceMode ? "on" : ""}" aria-pressed="${i === s.priceMode}" data-price-mode="${i}">${m}</button>`).join("")}</div>
    <div class="imv-scale mode-${s.priceMode}" role="slider" tabindex="0" aria-label="Режим оценки" aria-valuemin="0" aria-valuemax="2" aria-valuenow="${s.priceMode}" aria-valuetext="${modes[s.priceMode]}">
      <img class="bar" src="${A("imv-bar.svg")}" alt="">
      ${IMV_STOPS.map(position => `<i class="div" style="left:${position}%"></i>`).join("")}
      <span class="knob" style="left:${knob}"><img class="${s.priceMode === 1 ? "" : "flat"}" src="${A(knobIco)}" alt=""></span>
    </div>
    ${imvCards(s, s.acc)}
  </section>`;
}

// Шторка «Высокая точность»: что учитываем в оценке (макет 7232:167997)
// Данные жилья: одни и те же в чипсах шторки «Высокая точность» и на экране адреса
const PROPERTY = {
  address: "Москва, ул. Новочеремушкинская, 17 к 3",
  addressShort: "ул. Новоче... 17 к 3",
  kind: "Квартира", repair: "Косметический ремонт", rooms: "3 комнаты", area: "Площадь 87,4 м²", areaValue: "87,4 м²", floors: "16 этажей", floor: "7 этаж",
};
// Чипсы шторки; не заполненный в этом состоянии точности параметр чипса не имеет
const ACC_FILTERS = (missing = []) => ["Продать", PROPERTY.rooms, PROPERTY.area, ...(missing.includes("Ремонт") ? [] : [PROPERTY.repair]), PROPERTY.floor, PROPERTY.floors, PROPERTY.addressShort];
const ACC_SNIPPETS = [
  ["snip-1.jpg", "14 530 000 ₽", "4-к. квартира, 406,3 м², 4 / 6 эт."],
  ["snip-2.jpg", "14 530 000 ₽", "4-к. квартира, 406,3 м², 4 / 6 эт."],
  ["snip-3.jpg", "16 200 000 ₽", "4-к. квартира, 112 м², 7 / 16 эт."],
  ["snip-4.jpg", "13 900 000 ₽", "3-к. квартира, 87 м², 5 / 12 эт."],
];
const ACC_FACTORS = [
  ["pin", "Расположение и*район", "Сравниваем с квартирами в том же районе и рядом с теми же станциями метро."],
  ["apartment", "Площадь", "Учитываем общую площадь — 87,4 м² — и цену квадратного метра у похожих квартир."],
  ["brush", "Ремонт", "Косметический ремонт: сравниваем с квартирами в похожем состоянии.", "+4,0%"],
  ["bed", "Количество комнат", "3 комнаты — берём в расчёт квартиры с тем же числом комнат."],
  ["camera", "Фотографии", "По фотографиям уточняем состояние квартиры и ремонта.", "+6,0%"],
  ["height", "На*каком этаже квартира", "7 этаж: первые и последние этажи обычно стоят дешевле."],
  ["building", "Количество этажей в*доме", "16 этажей: учитываем тип и высоту дома."],
  ["items", "Похожие объявления", "Похожие объявления за последние 3 месяца — учитываем всегда."],
];
// Какие параметры не заполнены в каждом состоянии точности
const ACC_MISSING = { high: [], limited: ["Ремонт", "Фотографии"], photo: ["Фотографии"], few: [] };
SHEETS.accuracy = (s) => {
  const key = ACC_MISSING[s.acc] ? s.acc : "high";
  const missing = ACC_MISSING[key];
  const few = key === "few";
  const snips = few ? ACC_SNIPPETS.slice(0, 2) : ACC_SNIPPETS;
  // Незаполненные параметры поднимаются наверх (правило из макета)
  const rows = [...ACC_FACTORS.filter((f) => missing.includes(f[1])), ...ACC_FACTORS.filter((f) => !missing.includes(f[1]))];
  const head = key === "high"
    ? `<img class="acc-ring" src="${A("circular-check.svg")}" alt=""><div><div class="h30">Высокая точность</div><p class="m20">Оцениваем по 7 параметрам</p></div>`
    : `<span class="acc-ring-s big" style="--p:${ACC_CARD[key].p}%"><b>!</b></span><div><div class="h30">Точность снижена</div><p class="m20">${few ? nb("Мало похожих объявлений рядом") : `Оцениваем по ${7 - missing.length} из*7 параметров`.replace("*", "\u00a0")}</p></div>`;
  return `<div class="bs-dim" data-set='{"sheet":""}'></div>
  <section class="bs acc" role="dialog" aria-label="Точность оценки">
    <i class="grabber"></i>
    <button class="bs-close" data-set='{"sheet":""}' aria-label="Закрыть"><img src="${A("close.svg")}" alt=""></button>
    <div class="bs-scroll">
      <header class="acc-head">${head}</header>
      <div class="chips scroll acc-filters">${ACC_FILTERS(missing).map((t) => `<button class="chip" data-set='{"addrEdit":true}' data-go="add-address">${t}<img class="dd" src="${A("acc/expand.svg")}" alt=""></button>`).join("")}</div>
      <div class="h40 acc-h">Сравнить цену с районом</div>
      <div class="legend">${legendRow("#02d15c", "Мой дом", "+12 % за год")}${legendRow("#965eeb", "Фрунзенский р-н", "+10 % за год")}</div>
      <div class="chart-wrap acc-chart"><img class="chart-img" src="${A("chart-acc.png")}" width="375" height="264" alt="График цены"><span class="acc-chip m20"><img src="${A("sparkle.svg")}" alt="">Ваша цена по рынку</span></div>
      <div class="h40 acc-h">Сравнили с ${few ? 2 : 579} похожими</div>
      <div class="acc-snips">${snips.map(([img, price, title]) => `<button class="acc-snip" data-toast="Объявление — в разработке">
          <img src="${A("acc/" + img)}" alt="">
          <span class="lst-info"><b>${price}</b><span class="m20">${title}</span><span class="metro m20"><i></i>Домодедовская</span></span>
        </button>`).join("")}</div>
      <div class="h40 acc-h">${nb("Что влияет на*оценку")}</div>
      <div class="acc-list">${rows.map(([ic, t, d, plus]) => {
        const miss = missing.includes(t);
        return `<div class="acc-row ${miss ? "miss" : ""}">
          <div class="acc-line"><span class="acc-tap" data-acc role="button" tabindex="0" aria-expanded="false"><img class="acc-ico" src="${A("acc/" + ic + ".svg")}" alt=""><span class="m20">${nb(t)}</span><img class="acc-chev" src="${A("acc/expand.svg")}" alt=""></span>
            ${miss ? `<button class="acc-ok add" data-set='{"addrEdit":true}' data-go="add-address" aria-label="Заполнить параметр"><img src="${A("add.svg")}" alt=""></button>` : `<span class="acc-ok"><img src="${A("acc/check.svg")}" alt="Учтено"></span>`}</div>
          <div class="acc-more">${miss ? `<p class="s20 ok">${plus} к*точности</p>`.replace("*", "\u00a0") : ""}<p class="m20 sec">${nb(d)}</p></div>
        </div>`;
      }).join("")}</div>
    </div>
    <div class="bs-foot"><button class="btn primary" data-set='{"ksFor":"sell","ksOnboarding":false}' data-go="ks-form">Получить оценку эксперта</button></div>
  </section>`;
};

// «Продать выгоднее» — два состояния: Комфортная сделка / Самостоятельно
function sellBetter(s) {
  const status = s.sellStatus;
  const ks = !status && (s.sellContentMode || "ks") === "ks";
  const tiles = ks ? `
      <div class="card pv-big">
        <p class="m20">Быстро и по рыночной цене</p>
        <p class="s20 sec">Еженедельно следим за актуальными ценами</p>
        <img src="${A("pv-house.png")}" style="position:absolute;right:-41px;bottom:-37px;width:167px;height:167px;z-index:1" alt="">
        <span class="badge dark" style="position:absolute;left:66px;top:157px;transform:rotate(2.72deg);z-index:2">Быстро</span>
        <span class="badge" style="position:absolute;left:66px;top:179px;transform:rotate(-8.85deg);z-index:2;color:#fff;background:linear-gradient(104deg,#eca364 10%,#d96640 131%)">В рынке</span>
      </div>
      <div class="pv-colr">
        <div class="card pv-small"><p class="m20">Безопасно</p><p class="s20 sec">Весь путь — с${" "}проверенным агентом</p>
          <img src="${A("pv-shield.png")}" style="position:absolute;right:-24px;bottom:-28px;width:102px;height:102px" alt=""></div>
        <div class="card pv-small"><p class="m20">Прозрачно</p><p class="s20 sec">Без предоплаты и${" "}скрытых комиссий</p>
          <img src="${A("pv-ruble.png")}" style="position:absolute;right:-24px;bottom:-28px;width:102px;height:102px" alt=""></div>
      </div>` : `
      <div class="card pv-big" data-go="rr-gallery" style="cursor:pointer">
        <p class="m20">Освежите ремонт</p>
        <p class="s20 sec" style="max-width:none">Покажем недорогой пример с${" "}подборкой мебели и${" "}бригад</p>
        <img src="${A("pv-room.png")}" style="position:absolute;right:-35px;bottom:-31px;width:154px;height:154px" alt="">
      </div>
      <div class="pv-colr">
        <div class="card pv-small"><p class="m20">${nb("Добавьте планировку")}</p><p class="s20 sec">${nb("Покажет, как*устроено жильё")}</p>
          <img src="${A("pv-plan.png")}" style="position:absolute;right:0;bottom:0;width:76px;height:76px" alt=""></div>
        <div class="card pv-small"><p class="m20">${nb("Покажите, что вы*собственник")}</p><p class="s20 sec">${nb("До*+55% к*контактам")}</p>
          <img src="${A("pv-owner.png")}" style="position:absolute;right:0;bottom:0;width:76px;height:76px" alt=""></div>
      </div>`;
  return `<section class="pv${status ? " pv-published" : ""}">
    <div class="pv-head"><span class="h25">${status ? "Быстрее найти покупателя" : "Найти покупателя"}</span>${status ? "" : `<img src="${A("k-logo.png")}" alt="">`}</div>
    ${status ? "" : `<div class="chips">
      <button class="chip ${ks ? "on" : ""}" data-sell-content="ks">Быстро и легко</button>
      <button class="chip ${ks ? "" : "on"}" data-sell-content="sam">Самостоятельно</button>
    </div>
    <div class="pv-sub h40">${ks ? "За 2—3 месяца" : "За 6—12 месяцев"}</div>
    `}<div class="pv-grid">${tiles}</div>
    ${status ? "" : `<button class="btn primary pv-cta" ${ks ? `data-go="ks-form"` : `data-go="sell-publish"`}>${ks ? "Провести сделку с комфортом" : "Опубликовать объявление"}</button>
    ${ks ? "" : `<button class="btn pv-ai" data-go="ai-seller"><img src="${A("avi-gpt.svg")}" alt="">Опубликовать с ИИ</button>`}`}
  </section>`;
}

function repairForSale() {
  return `<section class="rr">
    <div class="h25">Ремонт под продажу</div>
    <div class="rr-banner compensate" data-go="rr-gallery">
      <img class="before" src="${A("remont-before.jpg")}" alt="">
      <div class="after-wrap"><img class="after" src="${A("remont-after.jpg")}" alt=""></div>
      <div class="shade"></div><i class="split"></i>
      <span class="btn"><img src="${A("add.svg")}" style="width:16px;height:16px" alt="">Добавить фото</span>
    </div>
    ${repairPayment()}
    <div style="margin-top:12px">
      ${UI.listItem({ title: "Добавить больше растений", sub: "788 объявлений", imgs: ["st-a.jpg", "st-b.jpg", "st-c.jpg"], go: "" })}
      ${UI.listItem({ title: "Уютное освещение", sub: "788 объявлений", imgs: ["st-a.jpg", "st-b.jpg", "st-e.jpg"] })}
      ${UI.listItem({ title: "Акцентный текстиль", sub: "788 объявлений", imgs: ["st-a.jpg", "st-b.jpg", "st-f.jpg"] })}
    </div>
  </section>`;
}

function sellTip(s, goal = "sell") {
  const hasQuiz = goal === "buy" && s.quizDone;
  return `<section class="card tip">
      <h2 class="h40">${hasQuiz ? "За 2–3 месяца без проблем" : "Помощь от плана до сделки"}</h2>
      <p class="m20">${hasQuiz ? "С Комфортной сделкой всё проще и быстрее" : "С Комфортной сделкой<br>всё проще и быстрее"}</p>
      <button class="btn white m" data-set='${JSON.stringify({ ksFor: goal, ksOnboarding: false })}' data-go="ks-form">Упростить сделку</button>
      <img class="pic" src="${A("k-logo.png")}" alt="">
    </section>`;
}
function saleObject(go = "card-sec", home = {img:"buy-viewing.png", price:"24 500 000 ₽", params:"4-к. квартира, 406,3 м², 4/6 эт."}) {
  return `<button class="sales-object" data-go="${go}"><img src="${A(home.img)}" alt=""><span><b class="h40">${nb(home.price)} <span class="arrow-dot"><img src="${A("sale-arrow.svg")}" alt=""></span></b><span class="m20">${nb(home.params)}</span></span></button>`;
}

function comfortStatus(goal = "sell") {
  const tiles = [
    ["Константин", "ks-agent-composite.png", "", "Ваш агент", "sell-messages"],
    ["Статистика продвижения", "ks-stat.png", "ks-stat-overlay.png", "", "sell-analytics"],
    ["Аналитика рынка", "ks-market.png", "", "", "sell-analytics"],
    ["Чат сделки", "ks-chat.png", "ks-chat-overlay.png", "", "sell-messages"],
  ];
  return `<section class="col block comfort-status"><h2 class="h25">Под присмотром Комфортной сделки</h2>
    ${saleObject(goal === "buy" ? "bk-card" : "card-sec")}
    <div class="comfort-services">${tiles.map(([title,img,overlay,sub,go])=>`<button data-go="${go}"><span class="comfort-icon${sub ? " comfort-agent" : ""}"><img src="${A(img)}" alt="">${overlay ? `<img src="${A(overlay)}" alt="">` : ""}</span><span>${title}</span>${sub ? `<span class="sec">${sub}</span>` : ""}</button>`).join("")}</div></section>`;
}
const AD_DAYS = ["ПН", "ВТ", "СР", "ЧТ", "ПТ", "СБ", "ВС"];
const AD_STATS = [
  ["Просмотры", ["просмотр", "просмотра", "просмотров"], [12, 8, 9, 4, 5, 4, 2]],
  ["Контакты", ["контакт", "контакта", "контактов"], [5, 1, 2, 1, 4, 2, 1]],
  ["В избранном", ["добавление", "добавления", "добавлений"], [8, 5, 6, 3, 7, 3, 3]],
];
const adPlural = new Intl.PluralRules("ru");

function adStatus(s, compact = false) {
  const index = s.adMetric || 0;
  const [name, forms, base] = AD_STATS[index];
  // После покупки услуги продвижения («Поднять просмотры») просмотры, контакты и избранное растут в 3 раза;
  // высота столбиков остаётся прежней (график масштабируется по максимуму), растут подписи
  const values = base.map((count) => count * (s.promotionActive?.length ? 3 : 1));
  const selected = s.adDay ?? AD_DAYS.length - 1;
  const dayLabel = (i) => {
    const count = values[i];
    return `${count} ${forms[["one", "few", "many"].indexOf(adPlural.select(count))]}, ${7 + i} декабря`;
  };
  return `<section class="col block ad-status"><h2 class="h25">Моё объявление</h2>${saleObject()}
    ${compact ? "" : `<div class="chips">${AD_STATS.map(([label], i) => `<button class="chip ${index === i ? "on" : ""}" data-set='{"adMetric":${i}}' aria-pressed="${index === i}">${label}</button>`).join("")}</div>
    <div class="ad-chart-heading"><div class="h40">${dayLabel(selected)}</div>
      ${index === 0 && values[selected] <= 2 ? '<p class="m20 ad-warning">Ваше объявление не видят</p>' : ''}</div>
    <div class="ad-chart" role="group" aria-label="${name}">${AD_DAYS.map((day, i) => `<button data-set='{"adDay":${i}}' aria-label="${dayLabel(i)}" aria-pressed="${selected === i}"><i style="height:${base[i] * 8}px"></i><span>${day}</span></button>`).join("")}</div>
    ${promotionAvailable(s) ? '<button class="btn primary" data-set=\'{"promotionDraft":[]}\' data-go="sell-visible">Поднять просмотры</button>' : ""}
    <button class="btn" data-go="ks-form">Доверить сделку профессионалу</button>`}
  </section>`;
}

function sellBeforeSale(s) {
  return `${planBlock("sell", s)}<div class="plan-content">${sellPlanContent(s)}</div>`;
}

function sellPlanContent(s) {
  const active = activePlanStep("sell", s);
  const ks = s.sellStatus === "ks";
  const deal = active === 7;
  const listing = active === 1 || !s.sellStatus ? homeBlock("sell-valuation", imv(s))
    : ks ? homeBlock("sell-ks", comfortStatus()) : homeBlock("sell-ad", adStatus(s, deal));
  return `${listing}
    ${deal ? homeBlock("sell-checklist", dealChecklist(ks)) : ""}
    ${deal ? "" : `${homeBlock("find-buyer", sellBetter(s))}${repairForSale()}${UI.journal("Как удачно продать")}`}
    ${ks && deal ? "" : sellTip(s)}
    ${deal ? `${transactionDocuments(s)}${tempHousing()}` : brigadeStatus(s, "sell")}
    ${homeActions("sell", s)}`;
}

screen("home", {
  title: "Мой дом — главная",
  group: "Мой дом",
  html: (s) => {
    const tab = s.sold && s.tab === "own" ? "sell" : s.tab;
    const afterSale = !!s.sold;
    const saving = afterSale && tab === "sell";
    const effective = {...s, tab};
    let body = tab === "sell" ? (saving ? sellAfterSale(effective) : sellBeforeSale(effective))
      : tab === "buy" ? buyHome(effective) : ownHome(effective);
    const hasAddress = s.hasAddress !== false;
    const geo = saving ? "Сберегаете или покупаете новое жильё?" : tab === "buy" ? "Ваш план на жильё" : "Укажите адрес";
    if (!hasAddress && !afterSale && tab === "sell") body = `<div class="address-required"><div class="address-preview" inert aria-hidden="true">${body}</div><div class="address-required-prompt"><h2 class="h25">Добавьте адрес жилья</h2><p class="m20">Покажем оценку и план продажи</p><button class="btn primary" data-go="add-address" data-set='{"addressFromHome":true}'>Добавить адрес</button></div></div>`;
    const noAddressOwner = !hasAddress && (s.goal === "own" || tab === "own");
    const includeSell = !noAddressOwner && (!hasAddress || tab === "sell" || s.showSell || s.sellingToo || s.goal === "sell" || s.goal === "own");
    const addressPage = afterSale || tab === "buy" ? 0 : s.addrPage;
    return `${hero({ tab, geo, editGeo: !afterSale && tab !== "buy", dot: addressPage, addresses:heroAddressSlides(effective), includeSell, includeOwn:hasAddress || noAddressOwner, afterSale, night: s.night, season: s.heroSeason })}<main class="sheet-body${saving ? " after-sale" : ""}">${body}</main>${aviAction(tab)}${UI.homeIndicator()}`;
  },
});

document.addEventListener("click", (event) => {
  const mode = event.target.closest(".phone [data-sell-content]")?.dataset.sellContent;
  if (!mode) return;
  if (mode === "ks" && finishedStep("sell", 2)) completePlanStep("sell", 3);
  set({ sellContentMode: mode });
});

// Заглушки — переопределяются в следующих файлах
function sellAfterSale() { return `<div class="col block">Контент после продажи</div>`; }


const IMV_MODES = ["Быстрее", "По рынку", "Дороже"];
const IMV_STOPS = [15.15, 50, 84.85];
const IMV_ICONS = ["imv/knob-fast.png", "drag-dots.svg", "imv/knob-high.png"];

function mountPriceScale(track) {
  const section = track.closest(".imv");
  const amount = section.querySelector("[data-imv-amount]");
  const duration = section.querySelector("[data-imv-duration]");
  const knob = track.querySelector(".knob");
  const icon = knob.querySelector("img");
  const choices = [...section.querySelectorAll("[data-price-mode]")];
  const appraisal = IMV_GOALS[state.imvGoal] || IMV_GOALS.sell;
  let mode = state.priceMode;
  let pointer = null;
  function show(next, position = IMV_STOPS[next]) {
    mode = next;
    knob.style.left = position + "%";
    icon.src = A(IMV_ICONS[next]);
    icon.classList.toggle("flat", next !== 1);
    amount.textContent = nb(appraisal.prices[next]);
    duration.textContent = appraisal.days[next];
    duration.className = next === 2 ? "warn" : "ok";
    track.classList.remove("mode-0", "mode-1", "mode-2");
    track.classList.add("mode-" + next);
    track.setAttribute("aria-valuenow", next);
    track.setAttribute("aria-valuetext", IMV_MODES[next]);
    choices.forEach((choice,i) => { choice.classList.toggle("on", i===next); choice.setAttribute("aria-pressed", i===next); });
  }
  function move(event) {
    const { left, width } = track.getBoundingClientRect();
    const position = (event.clientX - left) * 100 / width;
    show(position < 33.33 ? 0 : position > 66.67 ? 2 : 1, Math.max(IMV_STOPS[0],Math.min(IMV_STOPS[2], position)));
  }
  function commit(value) { show(value); set({ priceMode: value }, false); }
  track.addEventListener("pointerdown", event => {
    if (!event.isPrimary || event.button !== 0) return;
    pointer = event.pointerId;
    track.setPointerCapture(pointer);
    track.classList.add("is-dragging"); move(event);
  });
  track.addEventListener("pointermove", event => { if (pointer === event.pointerId) move(event); });
  track.addEventListener("lostpointercapture", event => {
    if (pointer !== event.pointerId) return;
    pointer = null; track.classList.remove("is-dragging"); commit(mode);
  });
  track.addEventListener("keydown", event => {
    const delta = { ArrowLeft:-1, ArrowDown:-1, ArrowRight:1, ArrowUp:1 }[event.key];
    if (!delta && !["Home","End"].includes(event.key)) return;
    event.preventDefault(); event.stopPropagation();
    commit(event.key === "Home" ? 0 : event.key === "End" ? 2 : Math.max(0,Math.min(2,mode+delta)));
  });
  choices.forEach((choice,i) => choice.addEventListener("click", () => commit(i)));
}
