// Главная «Мой дом» после онбординга: вкладки Продать / Купить / Владеть.

function hero({ tab = "sell", geo = "Проспект Славы, 51", segments = true, cta = "", img = "hero-bedroom.jpg", editGeo = true, dot = 0 } = {}) {
  const seg = segments ? `<div class="segments" role="tablist">
      ${[["sell", "Продать"], ["buy", "Купить"], ["own", "Владеть"]].map(([k, t]) =>
        `<button class="${tab === k ? "on" : ""}" data-set='{"tab":"${k}"}'>${t}</button>`).join("")}
    </div>` : "";
  return `<header class="hero">
    <img class="hero-img ${img.replace(/\..*/, "")}" src="${A(img)}" alt="">
    <div class="hero-shade"></div>
    ${UI.statusBar(true)}
    ${UI.navBar({ inverse: true, backTo: "start" })}
    <div class="hero-body">
      <img class="hero-title" src="${A("title-moy-dom.svg")}" alt="Мой дом">
      ${editGeo ? `<button class="geo" data-go="add-address" aria-label="Изменить адрес">${nb(geo)} <img src="${A("edit.svg")}" alt=""></button>` : `<div class="geo">${nb(geo)}</div>`}
      <div class="dots"><i class="${dot === 0 ? "on" : ""}"></i><i class="${dot === 1 ? "on" : ""}"></i><button data-go="new-address" aria-label="Добавить адрес"><img src="${A("page-plus.svg")}" alt=""></button></div>
      ${seg}${cta}
    </div>
  </header>`;
}

function imv(s) {
  const modes = ["Быстрее", "По рынку", "Дороже"];
  const prices = ["21 300 000 ₽", "22 900 000 ₽", "24 100 000 ₽"];
  const days = ["30—45 дней", "60—90 дней", "120—180 дней"];
  const knob = ["calc(50% - 120px)", "50%", "calc(50% + 120px)"][s.priceMode];
  return `<section class="imv">
    <div class="imv-price"><div class="h20">${prices[s.priceMode]}</div>
      <div class="imv-dur m20">Продадите за <span class="ok">${days[s.priceMode]}</span><img src="${A("question-outline.svg")}" alt=""></div></div>
    <div class="imv-modes m20">${modes.map((m, i) => `<button class="${i === s.priceMode ? "on" : ""}" data-set='{"priceMode":${i}}'>${m}</button>`).join("")}</div>
    <div class="imv-scale">
      <img class="bar" src="${A("imv-bar.svg")}" alt="">
      <i class="div" style="left:calc(50% - 121px)"></i><i class="div" style="left:calc(50% + 0.5px)"></i><i class="div" style="left:calc(50% + 118px)"></i>
      <span class="knob" style="left:${knob}"><img src="${A("drag-dots.svg")}" alt=""></span>
    </div>
    <div class="imv-status">
      <button class="card" data-toast="Что учитываем в оценке — экран в разработке">
        <span class="h40">Высокая<br>точность</span>
        <span class="lnk m20">Что учитываем <img src="${A("chevron-right-s.svg")}" alt=""></span>
        <img class="ico" src="${A("circular-check.svg")}" alt="">
      </button>
      <button class="card" data-toast="Другой вид оценки — экран в разработке">
        <span class="h40">Оценка<br>продажи</span>
        <span class="lnk m20">Изменить вид <img src="${A("chevron-right-s.svg")}" alt=""></span>
        <span class="ico round"><img src="${A("compare.svg")}" alt=""></span>
      </button>
    </div>
  </section>`;
}

// «Продать выгоднее» — два состояния: Комфортная сделка / Самостоятельно
function sellBetter(s) {
  const ks = s.sellMode === "ks";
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
      <button class="chip ${ks ? "on" : ""}" data-set='{"sellMode":"ks"}'>Быстро и легко</button>
      <button class="chip ${ks ? "" : "on"}" data-set='{"sellMode":"sam"}'>Самостоятельно</button>
    </div>
    <div class="pv-sub h40">${ks ? "За 2—3 месяца" : "За 6—12 месяцев"}</div>
    <div class="pv-grid">${tiles}</div>
    <button class="btn primary pv-cta" data-toast="${ks ? "Комфортная сделка — экран в разработке" : "Подача объявления — экран в разработке"}">${ks ? "Провести сделку с комфортом" : "Опубликовать объявление"}</button>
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
    <div style="margin-top:12px">
      ${UI.listItem({ title: "Добавить больше растений", sub: "788 объявлений", imgs: ["st-a.jpg", "st-b.jpg", "st-c.jpg"], go: "" })}
      ${UI.listItem({ title: "Уютное освещение", sub: "788 объявлений", imgs: ["st-a.jpg", "st-b.jpg", "st-e.jpg"] })}
      ${UI.listItem({ title: "Акцентный текстиль", sub: "788 объявлений", imgs: ["st-a.jpg", "st-b.jpg", "st-f.jpg"] })}
    </div>
  </section>`;
}

const SELL_STEPS = [
  { badge: "1 из 7", title: "Посмотреть похожие", text: "Изучите характеристики, состояние и*цену на*похожее жильё.", toast: "Похожие объявления — экран в разработке" },
  { badge: "2 из 7", title: "Оценить жильё", text: "Уточните параметры, чтобы оценка была точнее.", toast: "Шаг плана — экран в разработке" },
  { badge: "3 из 7", title: "Подготовить к*продаже", text: "Примерьте ремонт и*посмотрите, что*можно освежить.", go: "rr-gallery" },
];

function sellBeforeSale(s) {
  return `${UI.plan({ done: 1, steps: SELL_STEPS })}
    ${imv(s)}
    ${sellBetter(s)}
    ${repairForSale()}
    ${UI.journal("Как удачно продать")}
    <div class="card tip">
      <p class="m20">С Комфортной сделкой всё проще и быстрее за 2-3 месяца</p>
      <button class="btn s primary" data-set='{"sellMode":"ks"}' data-toast="Выбрана Комфортная сделка">Упростить продажу</button>
      <img class="pic" src="${A("k-logo.png")}" alt="">
    </div>
    <div class="col" style="padding-bottom:40px"><button class="btn" data-set='{"sold":true}' data-toast="Показан контент после продажи">К следующему шагу</button></div>`;
}

screen("home", {
  title: "Мой дом — главная",
  group: "Мой дом",
  html: (s) => {
    let body = "";
    if (s.tab === "sell") body = s.sold ? sellAfterSale(s) : sellBeforeSale(s);
    if (s.tab === "buy") body = buyTab(s);
    if (s.tab === "own") body = ownTab(s);
    const before = s.tab === "sell" && !s.sold;
    const geo = s.tab === "buy" ? "Ваш план на жильё" : "Проспект Славы, 51";
    return `${hero({ tab: s.tab, img: before ? "hero-bedroom.jpg" : "hero-window.jpg", geo, editGeo: s.tab !== "buy" })}<main class="sheet-body">${body}</main>${UI.homeIndicator()}`;
  },
});

// Заглушки — переопределяются в следующих файлах
function sellAfterSale() { return `<div class="col block">Контент после продажи</div>`; }
function buyTab() { return `<div class="col block">Покупаю</div>`; }
function ownTab() { return `<div class="col block">Владею</div>`; }
