// Главная «Мой дом» после онбординга: вкладки Продать / Купить / Владеть.

// Адреса в шапке: две страницы с адресами и третья — добавление нового (свайп по шапке или точки)
const HERO_ADDRESSES = ["Проспект Славы, 51", "ул. Новочеремушкинская, 17 к 3"];

function hero({ tab = "sell", geo = HERO_ADDRESSES[0], segments = true, cta = "", img = "hero-window.jpg", editGeo = true, dot = 0, swipe = false, includeSell = true, hasAddress = true } = {}) {
  // Точки переключают адрес; с экрана добавления адреса возвращают на главную.
  const dotAct = (n) => swipe === true ? `data-set='{"addrPage":${n}}'` : swipe === "addnew" ? `data-set='{"addrPage":${n}}' data-go="home"` : "";
  const tabs = [...(includeSell ? [["sell", "Продать"]] : []), ["buy", "Купить"], ["own", "Владеть"]];
  const selected = Math.max(0, tabs.findIndex(([key]) => key === tab));
  const seg = segments ? `<div class="segments" role="tablist" data-i="${selected}" style="--tabs:${tabs.length};--segment-gaps:${7 + tabs.length}px">
      <i class="seg-ind" style="--i:${selected}"></i>
      ${tabs.map(([k, t]) => `<button role="tab" aria-selected="${tab === k}" class="${tab === k ? "on" : ""}" data-set='{"tab":"${k}"}'>${t}</button>`).join("")}
    </div>` : "";
  const addressAction = hasAddress ? `data-set='{"addrEdit":false}'` : `data-set='{"addrEdit":false,"addressFromHome":true}'`;
  return `<header class="hero${swipe === true ? " swipeable" : swipe === "addnew" ? " addnew" : ""}">
    <img class="hero-img ${img.replace(/\..*/, "")}" src="${A(state.night ? img.replace(".jpg", "-night.jpg") : img)}" alt="">
    <div class="hero-shade"></div>
    ${UI.statusBar(true)}
    ${UI.navBar({ inverse: true, backTo: "entry" })}
    <div class="hero-body">
      <img class="hero-title" src="${A("title-moy-dom.svg")}" alt="Мой дом">
      ${(editGeo && hasAddress && swipe === true) || swipe === "addnew" ? `<div class="geo-viewport"><div class="geo-track" style="transform:translateX(${-dot * 100}%)">${HERO_ADDRESSES.map((a) => `<button class="geo" data-set='{"addrEdit":false}' data-go="add-address" aria-label="Изменить адрес">${nb(a)} <img src="${A("edit.svg")}" alt="" draggable="false"></button>`).join("")}<div class="geo">Добавить новый</div></div></div>`
        : editGeo ? `<button class="geo" ${addressAction} data-go="add-address" aria-label="${hasAddress ? "Изменить адрес" : "Указать адрес"}">${nb(geo)} <img src="${A("edit.svg")}" alt=""></button>` : `<div class="geo">${nb(geo)}</div>`}
      <div class="dots"><i class="${dot === 0 ? "on" : ""}" ${dotAct(0)}></i><i class="${dot === 1 ? "on" : ""}" ${dotAct(1)}></i><button class="${dot === 2 ? "on" : ""}" data-go="new-address" aria-label="Добавить адрес"><img src="${A(dot === 2 ? "page-plus-on.svg" : "page-plus.svg")}" alt=""></button></div>
      ${seg}${cta}
    </div>
  </header>`;
}

// Оценка (IMV) по компоненту «Состояния компонентов → IMV» (7998:76541):
// цель Продать / Сдать надолго / Сдать посуточно × режим Быстрее / По рынку / Дороже,
// плюс состояния данных: загрузка, примерная цена, нет площади, нет похожих, ошибка.
const IMV_GOALS = {
  sell: { prices: ["19 600 000 ₽", "22 900 000 ₽", "25 500 000 ₽"], verb: "Продадите", days: ["30—60 дней", "60—90 дней", "90—120 дней"], card: "Хочу<br>продать", ico: "compare.svg", approx: "~20 000 000 ₽" },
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
  const modes = ["Быстрее", "По рынку", "Дороже"];
  const knob = ["calc(50% - 120px)", "50%", "calc(50% + 120px)"][s.priceMode];
  const knobIco = ["imv/knob-fast.png", "drag-dots.svg", "imv/knob-high.png"][s.priceMode];
  return `<section class="imv">
    <div class="imv-price"><div class="h20">${nb(g.prices[s.priceMode])}</div>
      <div class="imv-dur m20">${g.verb} за <span class="${s.priceMode === 2 ? "warn" : "ok"}">${g.days[s.priceMode]}</span><img src="${A("question-outline.svg")}" alt=""></div></div>
    <div class="imv-modes m20">${modes.map((m, i) => `<button class="${i === s.priceMode ? "on" : ""}" data-set='{"priceMode":${i}}'>${m}</button>`).join("")}</div>
    <div class="imv-scale mode-${s.priceMode}">
      <img class="bar" src="${A("imv-bar.svg")}" alt="">
      <i class="div" style="left:calc(50% - 121px)"></i><i class="div" style="left:calc(50% + 0.5px)"></i><i class="div" style="left:calc(50% + 118px)"></i>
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
      <div class="h40 acc-h">Сравнили с ${few ? 2 : 579} похожими</div>
      <div class="acc-snips">${snips.map(([img, price, title]) => `<button class="acc-snip" data-toast="Объявление — в разработке">
          <img src="${A("acc/" + img)}" alt="">
          <b>${price}</b><span class="m20">${title}</span><span class="metro m20"><i></i>Домодедовская</span>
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
    <div class="bs-foot"><button class="btn primary" data-toast="Оценка эксперта — в разработке">Получить оценку эксперта</button></div>
  </section>`;
};

// «Продать выгоднее» — два состояния: Комфортная сделка / Самостоятельно
function sellBetter(s) {
  const ks = (s.sellContentMode || "ks") === "ks";
  const tiles = ks ? `
      <div class="card pv-big">
        <img class="pv-glow" src="${A("pv-glow1.svg")}" style="left:-88px;top:81px;width:353px;height:400px;transform:rotate(180deg) scaleY(-1)" alt="">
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
          <img src="${A("pv-ruble.png")}" style="position:absolute;right:-2px;bottom:-28px;width:102px;height:102px" alt=""></div>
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
  return `<section class="pv">
    <div class="pv-head"><span class="h25">Найти покупателя</span><img src="${A("k-logo.png")}" alt=""></div>
    <div class="chips">
      <button class="chip ${ks ? "on" : ""}" data-sell-content="ks">Быстро и легко</button>
      <button class="chip ${ks ? "" : "on"}" data-sell-content="sam">Самостоятельно</button>
    </div>
    <div class="pv-sub h40">${ks ? "За 2—3 месяца" : "За 6—12 месяцев"}</div>
    <div class="pv-grid">${tiles}</div>
    <button class="btn primary pv-cta" ${ks ? `data-go="ks-form"` : `data-go="sell-publish"`}>${ks ? "Провести сделку с комфортом" : "Опубликовать объявление"}</button>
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

function sellTip(goal = "sell") {
  return `<section class="card tip">
      <b class="h50">${goal === "buy" && state.quizDone ? "За 2–3 месяца без проблем" : "Помощь от плана до сделки"}</b>
      <p class="m20">${nb("С*Комфортной сделкой всё проще и*быстрее")}</p>
      <button class="btn white s" data-set='${JSON.stringify({ ksFor: goal, ksOnboarding: false })}' data-go="ks-form">Упростить сделку</button>
      <img class="pic" src="${A("k-logo.png")}" alt="">
    </section>`;
}

// Статус продажи из макета «Продать»: активное объявление / под присмотром Комфортной сделки
function sellStatusBlock(s) {
  if (s.sellStatus === "ad") return `<section class="block" style="position:relative;padding:0"><img src="${A("ns/st-ad.jpg")}" style="display:block;width:375px;height:510px" alt="Моё объявление">
      <button class="entry-hot" style="left:16px;top:405px;width:343px;height:52px;border-radius:18px;animation:none" data-toast="Поднять просмотры — в разработке" aria-label="Поднять просмотры"></button>
      <button class="entry-hot" style="left:16px;top:463px;width:343px;height:52px;border-radius:18px;animation:none" data-go="ks-form" aria-label="Доверить сделку профессионалу"></button></section>`.replace("510px","510px");
  if (s.sellStatus === "ks") return `<section class="block" style="position:relative;padding:0"><img src="${A("ns/st-ks.jpg")}" style="display:block;width:375px;height:340px" alt="Под присмотром Комфортной сделки">
      <button class="entry-hot" style="left:16px;top:278px;width:343px;height:52px;border-radius:18px;animation:none" data-toast="Кабинет Комфортной сделки — в разработке" aria-label="В кабинет"></button></section>`;
  return "";
}

function sellBeforeSale(s) {
  const status = sellStatusBlock(s);
  return `${planBlock("sell", s)}
    ${s.sellStatus ? status : imv(s)}
    ${s.sellStatus === "ks" ? "" : homeBlock("find-buyer", sellBetter(s))}
    ${repairForSale()}
    ${UI.journal("Как удачно продать")}
    ${s.sellStatus === "ks" ? "" : sellTip()}
    ${homeActions("sell")}`;
}

screen("home", {
  title: "Мой дом — главная",
  group: "Мой дом",
  html: (s) => {
    const body = s.tab === "sell" ? (s.sold ? sellAfterSale(s) : sellBeforeSale(s))
      : s.tab === "buy" ? buyHome(s) : ownHome(s);
    const page = s.addrPage === 1 ? 1 : 0;
    const hasAddress = s.hasAddress !== false;
    const geo = s.tab === "buy" ? "Ваш план на жильё" : hasAddress ? HERO_ADDRESSES[page] : "Укажите адрес";
    const includeSell = s.tab === "sell" || s.showSell || s.goal === "sell" || (s.tab === "own" && hasAddress && s.goal === "own");
    return `${hero({ tab: s.tab, img: "hero-window.jpg", geo, editGeo: s.tab !== "buy", dot: page, swipe: true, includeSell, hasAddress })}<main class="sheet-body">${body}</main>${UI.homeIndicator()}`;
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

