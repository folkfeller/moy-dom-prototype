// Экраны до онбординга: «Цель не выбрана», «Добавить новый адрес», «Добавить адрес»

screen("start", {
  title: "Цель не выбрана",
  group: "До онбординга",
  html: (s) => `${hero({ segments: false, addresses:heroAddressSlides(s), dot:s.addrPage, night:s.night, season:s.heroSeason,
      cta:UI.glassSegments([["goal", "Выбрать цель", 'data-go="ob-goal"']], "goal", { action:true, className:"hero-cta" }) })}
    <main class="sheet-body">
      <div style="padding-top:20px">${imv(s).replace("Хочу<br>продать", "Оценка<br>продажи").replace("Изменить цель", "Изменить вид")}</div>
      ${sellBetter(s)}
      ${UI.journal("Как удачно продать")}
      ${transactionDocuments(s, "overview")}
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
  html: (s) => `${hero({ segments: false, editGeo: false, addSlide: true, addresses:heroAddressSlides(s), backTo:addressSlideOrigin(s), night:s.night, season:s.heroSeason,
      cta:UI.glassSegments([["add", `<img src="${A("add.svg")}" alt="">Добавить адрес`, `data-go="add-address" data-set='{"addrEdit":false}'`]], "add", { action:true, className:"hero-cta" }) })}
    <main class="sheet-body new-address-content">
      <section class="col block">
        <div class="h25">${nb("Что появится с*адресом")}</div>
        <div class="na-grid compensate">
          <div class="card na-wide"><p class="m20">${nb("Полезные товары для*дома")}</p><p class="s20 sec">${nb("Освежить ремонт или*добавить уюта")}</p>
            <span class="na-art na-people"><img src="${A("new-address-people.png")}" alt=""></span></div>
          <div class="na-col">
            <div class="card na-tall"><p class="m20">${nb("Анализ цены и*сравнение")}</p><p class="s20 sec">${nb("За*сколько можно продать или*сдать")}</p>
              <span class="na-art na-price"><span><img src="${A("new-address-price.png")}" alt=""></span></span></div>
            <div class="card na-short"><p class="m20">${nb("План продажи и*документы для*сделки")}</p></div>
          </div>
          <div class="na-col">
            <div class="card na-short"><p class="m20">${nb("Варианты жилья под*ваш бюджет")}</p></div>
            <div class="card na-tall"><p class="m20">${nb("Отзывы от*соседей")}</p><p class="s20 sec">${nb("И*главное о*доме")}</p>
              <img class="na-art na-neighbors" src="${A("new-address-neighbors-art.png")}" alt=""></div>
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
    const newAddress = s.addingNewAddress || s.hasAddress === false;
    const address = newAddress ? "" : edit ? selectedPropertyAddress(s) || PROPERTY.address
      : s.heroAddressToEdit || selectedPropertyAddress(s);
    const miss = edit ? (ACC_MISSING[s.acc] || []) : [];
    const fields = [["Квартира", PROPERTY.kind], ["Ремонт", PROPERTY.repair, "Ремонт"], ["Кол-во комнат", PROPERTY.rooms], ["Площадь", PROPERTY.areaValue], ["Этажей в*доме", PROPERTY.floors], ["Этаж", PROPERTY.floor]];
    return `<div class="aa">
    <div class="aa-map"><img src="${A("map-msk.jpg")}" alt="Карта"><span class="aa-pin"></span></div>
    <div class="aa-top">${UI.statusBar()}${UI.navBar({ title: edit ? "Параметры жилья" : "Добавить адрес", back: true, right: newAddress ? "" : `<button class="nb-right" data-delete-address aria-label="Удалить адрес"><img src="${A("trash.svg")}" alt=""></button>` })}</div>
    <div class="aa-sheet">
      <i class="grabber"></i>
      <label class="input"><input aria-label="Адрес" placeholder="Укажите адрес" value="${quizFieldValue(address)}" data-new-address style="flex:1"><button class="ico" data-clear type="button" aria-label="Очистить"${address ? "" : " hidden"}><img src="${A("input-close.svg")}" alt=""></button></label>
      <div class="aa-grid">
        ${fields.map(([t, v, key], i) => {
          const filled = i === 0 || (edit && !(key && miss.includes(key)));
          return `<button class="input ${filled ? "" : "ph"}" data-toast="Выбор параметра — в разработке"><span style="flex:1">${nb(filled ? v : t)}</span>${[0, 1, 2, 4].includes(i) ? `<img class="ico chev" src="${A("chevron-down-ios.svg")}" alt="">` : ""}</button>`;
        }).join("")}
      </div>
      <div class="aa-more m20"><i class="ring"></i>${nb("Больше данных*— точнее оценка жилья")}</div>
      <button class="btn primary" ${`data-save-address${newAddress ? " disabled" : ""}`}>${edit ? "Сохранить" : "Подтвердить"}</button>
      <p class="aa-legal">${nb("Нажимая кнопку, я*соглашаюсь")} <a href="#" data-toast="Условия — в разработке">${nb("с*условиями")}</a></p>
    </div>
    ${UI.homeIndicator()}
  </div>`;
  },
  mount(root) {
    const input = root.querySelector("[data-new-address]");
    if (!input) return;
    const clear = input.parentElement.querySelector("[data-clear]");
    const saveAddress = root.querySelector("[data-save-address]");
    input.addEventListener("input", () => {
      saveAddress.disabled = !input.value.trim();
      clear.hidden = !input.value;
    });
    saveAddress.addEventListener("click", () => {
      const address = input.value.trim();
      if (!address) return;
      const addresses = propertyAddresses(state);
      const old = state.addingNewAddress ? "" : state.heroAddressToEdit || selectedPropertyAddress(state);
      const next = [...new Set(old ? addresses.map(value => value === old ? address : value) : [...addresses, address])];
      set({
        ...switchProperty(state, address, next, old),
        addingNewAddress:false, addrEdit:false, addressFromHome:false, heroAddressToEdit:"",
      }, false);
      go(state.onboarded ? "~home" : "ob-goal");
    });
    root.querySelector("[data-delete-address]")?.addEventListener("click", () => {
      const address = state.heroAddressToEdit || selectedPropertyAddress(state);
      const next = propertyAddresses(state).filter(value => value !== address);
      const patch = switchProperty(state, next[0] || "", next);
      delete patch.propertyStates[address];
      set({...patch, heroAddressToEdit:"", addrEdit:false}, false);
      go("~home");
      toast("Адрес удалён");
    });
  },
});
