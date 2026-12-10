// Экраны до онбординга: «Цель не выбрана», «Добавить новый адрес», «Добавить адрес»

function heroCta(label, go, icon = "") {
  return `<button class="btn white hero-cta ring" data-go="${go}" ${go === "add-address" ? `data-set='{"addrEdit":false}'` : ""}>${icon ? `<img src="${A(icon)}" alt="" style="width:13px;height:20px">` : ""}${label}</button>`;
}

function fastBuyer() {
  return `<section class="pv">
    <div class="h25">Быстрее найти покупателя</div>
    <div class="pv-grid" style="margin-top:16px">
      <div class="card pv-big" data-toast="Комфортная сделка — экран в разработке" style="cursor:pointer">
        <p class="m20">${nb("Ускорьтесь с*«Комфортной сделкой»")}</p>
        <p class="s20 sec">Найдём покупателя <span style="white-space:nowrap">за 1—3 месяца</span></p>
        <img src="${A("k-badge.png")}" style="position:absolute;left:52px;bottom:-14px;width:118px;height:118px" alt="">
      </div>
      <div class="pv-colr">
        <div class="card pv-small"><p class="m20">${nb("Добавьте планировку")}</p><p class="s20 sec">${nb("Покажет, как*устроено жильё")}</p>
          <img src="${A("pv-plan.png")}" style="position:absolute;right:0;bottom:0;width:76px;height:76px" alt=""></div>
        <div class="card pv-small"><p class="m20">${nb("Покажите, что вы*собственник")}</p><p class="s20 sec">${nb("До*+55% к*контактам")}</p>
          <img src="${A("pv-owner.png")}" style="position:absolute;right:0;bottom:0;width:76px;height:76px" alt=""></div>
      </div>
    </div>
  </section>`;
}

function documents() {
  const docs = [
    ["Для показов", "Интересны покупателям"],
    ["Для сделки", "Без них сделку не*оформят"],
    ["Шаблоны", "Договоры купли-продажи и*другие"],
  ];
  return `<section class="col block docs">
    <div class="h25">Документы</div>
    <div class="hscroll" style="margin-top:16px">
      ${docs.map(([t, d]) => `<button class="card doc-card" data-toast="Документы — экран в разработке">
        <span class="m20 doc-t">${t}<img src="${A("chevron-ios.svg")}" alt=""></span>
        <span class="s20 sec">${nb(d)}</span></button>`).join("")}
    </div>
  </section>`;
}

screen("start", {
  title: "Цель не выбрана",
  group: "До онбординга",
  html: (s) => `${hero({ img: "hero-window.jpg", segments: false, cta: heroCta("Выбрать цель", "ob-goal") })}
    <main class="sheet-body">
      <div style="padding-top:20px">${imv(s)}</div>
      ${fastBuyer()}
      ${UI.journal("Как удачно продать")}
      ${documents()}
    </main>${UI.homeIndicator()}`,
});

// ---------- Добавить новый адрес ----------
const FAQ = [
  "Сервис платный?",
  "Если я*добавлю свой адрес, все узнают, где*я*живу?",
  "Можно добавить любой адрес?",
  "Откуда вы*знаете, сколько стоит конкретная недвижимость?",
  "Почему для моего адреса указана примерная цена?",
  "Можно добавить несколько адресов?",
  "Моё жильё стоит дороже, почему цена занижена?",
];

screen("new-address", {
  title: "Добавить новый адрес",
  group: "До онбординга",
  html: () => `${hero({ img: "hero-window.jpg", segments: false, geo: "Добавьте новый адрес", editGeo: false, swipe: "addnew", dot: 2,
      cta: heroCta("Добавить адрес", "add-address", "add.svg").replace("btn white", "btn white inv-add") })}
    <main class="sheet-body">
      <section class="col block" style="padding-top:20px">
        <div class="h25">${nb("Что появится с*адресом")}</div>
        <div class="na-grid compensate">
          <div class="card na-wide"><p class="m20">${nb("Полезные товары для*дома")}</p><p class="s20 sec">${nb("Освежить ремонт или*добавить уюта")}</p>
            <img src="${A("people.png")}" style="position:absolute;right:-78px;top:4px;width:200px;height:161px" alt=""></div>
          <div class="na-col">
            <div class="card na-tall"><p class="m20">${nb("Анализ цены и*сравнение")}</p><p class="s20 sec">${nb("За*сколько можно продать или*сдать")}</p>
              <img src="${A("ruble-toggle.png")}" style="position:absolute;left:-26px;bottom:-62px;width:236px;height:236px;transform:scaleX(-1)" alt=""></div>
            <div class="card na-short"><p class="m20">${nb("План продажи и*документы для*сделки")}</p></div>
          </div>
          <div class="na-col">
            <div class="card na-short"><p class="m20">${nb("Варианты жилья под*ваш бюджет")}</p></div>
            <div class="card na-tall"><p class="m20">${nb("Отзывы от*соседей")}</p><p class="s20 sec">${nb("И*главное о*доме")}</p>
              <img src="${A("building.png")}" style="position:absolute;left:24px;bottom:-30px;width:150px;height:140px;object-fit:contain" alt=""></div>
          </div>
        </div>
      </section>
      ${UI.journal("Понять, что*подходит")}
      <section class="col block" style="padding-top:20px">
        <div class="h25">Остались вопросы?</div>
        <div class="faq">${FAQ.map((q) => `<button class="faq-row m20" data-toast="Ответы на вопросы — в разработке"><span>${nb(q)}</span><img src="${A("chevron-down-ios.svg")}" alt=""></button>`).join("")}</div>
      </section>
    </main>${UI.homeIndicator()}`,
});

// ---------- Добавить адрес ----------
screen("add-address", {
  title: "Добавить адрес",
  group: "До онбординга",
  html: (s) => {
    // Открыт из оценки (чипсы или «+» в шторке точности) — данные жилья те же, что в чипсах;
    // не заполненный в этом состоянии точности параметр остаётся пустым
    const edit = !!s.addrEdit;
    const miss = edit ? (ACC_MISSING[s.acc] || []) : [];
    const fields = [["Квартира", PROPERTY.kind], ["Ремонт", PROPERTY.repair, "Ремонт"], ["Кол-во комнат", PROPERTY.rooms], ["Площадь", PROPERTY.areaValue], ["Этажей в*доме", PROPERTY.floors], ["Этаж", PROPERTY.floor]];
    return `<div class="aa">
    <div class="aa-map"><img src="${A("map-msk.jpg")}" alt="Карта"><span class="aa-pin"></span></div>
    <div class="aa-top">${UI.statusBar()}${UI.navBar({ title: edit ? "Параметры жилья" : "Добавить адрес", back: true, right: `<button class="nb-right" data-set='{"addrEdit":false}' data-go="new-address" data-toast="Адрес удалён" aria-label="Удалить адрес"><img src="${A("trash.svg")}" alt=""></button>` })}</div>
    <div class="aa-sheet">
      <i class="grabber"></i>
      <label class="input"><input value="${edit ? PROPERTY.address : "Москва, ул. Лубянка, 13"}" style="flex:1"><button class="ico" data-clear type="button" aria-label="Очистить"><img src="${A("input-close.svg")}" alt=""></button></label>
      <div class="aa-grid">
        ${fields.map(([t, v, key], i) => {
          const filled = edit && !(key && miss.includes(key));
          return `<button class="input ${filled ? "" : "ph"}" data-toast="Выбор параметра — в разработке"><span style="flex:1">${nb(filled ? v : t)}</span>${[0, 1, 2, 4].includes(i) ? `<img class="ico chev" src="${A("chevron-down-ios.svg")}" alt="">` : ""}</button>`;
        }).join("")}
      </div>
      <div class="aa-more m20"><i class="ring"></i>${nb("Больше данных*— точнее оценка жилья")}</div>
      <button class="btn primary" ${edit ? `data-set='{"addrEdit":false}' data-go="home"` : `data-go="ob-goal"`}>${edit ? "Сохранить" : "Подтвердить"}</button>
      <p class="aa-legal">${nb("Нажимая кнопку, я*соглашаюсь")} <a href="#" data-toast="Условия — в разработке">${nb("с*условиями")}</a></p>
    </div>
    ${UI.homeIndicator()}
  </div>`;
  },
});
