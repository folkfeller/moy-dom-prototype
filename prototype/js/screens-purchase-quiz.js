// Карусели и карта из прежнего квиза. Данные и переходы используют роутер прототипа.
const quizGalleries = { life: lifestyles, remont: repairs };
const quizDefaultFeatures = {
  life: { couple: ["Работаем дома", "Есть собака"] },
  remont: { designer: ["Раздельные комнаты", "Прямые углы", "Балкон"] },
};

function galleryIndex(s, key) {
  const count = quizGalleries[key].length;
  return Math.min(count - 1, Math.max(0, Number(s[key + "Idx"]) || 0));
}

function galleryFeatures(s, key, index) {
  const item = quizGalleries[key][index];
  const saved = s[key + "Chips"]?.[index] ?? quizDefaultFeatures[key][item.id] ?? [];
  const allowed = item.rows.flat();
  return saved.map(name => allowed.find(option => option.replaceAll(" ", " ") === name.replaceAll(" ", " ")))
    .filter(Boolean);
}

function quizIsCountry(s) {
  return lifestyles[galleryIndex(s, "life")].id === "country";
}

function quizSkipsRepair(s) {
  return quizIsCountry(s) && galleryFeatures(s, "life", galleryIndex(s, "life")).includes(buildOwn);
}

function galleryStep(id, title, sub, key) {
  return (s) => {
    const index = galleryIndex(s, key);
    const items = quizGalleries[key];
    return `<div class="ob purchase-step">${obTop(s, id)}
      ${obHead(title, sub)}
      <div class="ob-body">
        <div class="photo-cards" data-gallery="${key}" aria-label="${title.replace("<br>", " ")}">
          ${items.map((item, i) => `<button class="photo-card photo-${item.id}" type="button" aria-pressed="${i === index}">
            <img class="bg" src="${A(item.image)}" alt="" draggable="false">
            ${item.id === "any" ? `<span class="repair-mask"><img src="${A("remont-cosmetic.jpg")}" alt="" draggable="false"></span>` : ""}
            <span class="grad"></span>
            ${item.premium ? `<span class="badge">${item.premium}</span>` : ""}
            <span class="ttl">${item.title}</span>
            <img class="ck" src="${A("check-white.svg")}" alt="" style="--check:${Number(index === i)}">
          </button>`).join("")}
        </div>
        <div class="pager purchase-pager">${items.map((item, i) => `<button type="button" aria-label="Показать «${item.title}»"${i === index ? ' aria-current="true"' : ""}><i></i></button>`).join("")}</div>
        <div class="life-chips purchase-panels">
          ${items.map((item, i) => {
            const chosen = galleryFeatures(s, key, i);
            return `<div class="purchase-panel" data-panel="${i}" style="--offset:${(i - index) * 100}%;--visibility:${Number(i === index)}"${i === index ? "" : ' inert aria-hidden="true"'}>
              ${item.rows.map(row => `<div class="purchase-chip-row">${row.map(name => `<button type="button" class="chip ml${chosen.includes(name) ? " on" : ""}" data-feature="${name}" aria-pressed="${chosen.includes(name)}">${name}</button>`).join("")}</div>`).join("")}
            </div>`;
          }).join("")}
        </div>
      </div>
      ${obFooter(s, id)}
    </div>`;
  };
}

function quizScrollBehavior() {
  return matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";
}

function bindQuizDrag(rail, onRelease, touch = false) {
  rail.addEventListener("dragstart", event => event.preventDefault());
  let drag;
  let suppressClick = false;
  rail.addEventListener("pointerdown", (event) => {
    if (!event.isPrimary || event.button !== 0 || (!touch && event.pointerType !== "mouse")) return;
    rail.scrollTo({ left: rail.scrollLeft, behavior: "instant" });
    suppressClick = false;
    drag = {
      id: event.pointerId, x: event.clientX, y: event.clientY,
      left: rail.scrollLeft, scale: rail.getBoundingClientRect().width / rail.offsetWidth,
      samples: [[event.timeStamp, rail.scrollLeft]],
    };
  });
  rail.addEventListener("pointermove", (event) => {
    if (drag?.id !== event.pointerId) return;
    const dx = event.clientX - drag.x;
    if (!drag.moved) {
      if (Math.abs(dx) < 7 || Math.abs(dx) < Math.abs(event.clientY - drag.y)) return;
      drag.moved = true;
      suppressClick = true;
      rail.setPointerCapture(event.pointerId);
      rail.classList.add("dragging");
    }
    rail.scrollLeft = drag.left - dx / drag.scale;
    drag.samples.push([event.timeStamp, rail.scrollLeft]);
    while (drag.samples.length > 2 && event.timeStamp - drag.samples[1][0] > 110) drag.samples.shift();
  });
  const end = (event) => {
    if (drag?.id !== event.pointerId) return;
    const start = drag;
    drag = null;
    const endLeft = rail.scrollLeft;
    rail.classList.remove("dragging");
    const [time, pos] = start.samples[0];
    const elapsed = event.timeStamp - time;
    const velocity = event.type === "pointerup" && elapsed > 0 && elapsed < 180
      ? (endLeft - pos) / elapsed : 0;
    if (start.moved) onRelease?.(start.left, endLeft, velocity);
  };
  for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) rail.addEventListener(type, end);
  rail.addEventListener("pointerleave", (event) => { if (!drag?.moved) end(event); });
  rail.addEventListener("click", (event) => {
    if (suppressClick && event.detail > 0) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
    suppressClick = false;
  }, true);
}

function mountGallery(root, s) {
  const rail = root.querySelector("[data-gallery]");
  const key = rail.dataset.gallery;
  const cards = [...rail.children];
  const dots = [...root.querySelector(".purchase-pager").children];
  const panels = [...root.querySelectorAll("[data-panel]")];
  const offset = (index) => cards[index].offsetLeft - cards[0].offsetLeft;
  const bound = (index) => Math.min(cards.length - 1, Math.max(0, index));
  const moveTo = (index) => rail.scrollTo({ left: offset(bound(index)), behavior: quizScrollBehavior() });
  const step = key === "life" ? "ob-life" : "ob-remont";
  let active = galleryIndex(s, key);
  rail.scrollLeft = offset(active);

  function syncFooter() {
    const next = root.parentElement.querySelector(`.floating [data-pass="${step}"]`);
    if (next) next.dataset.go = obNext(state, step);
  }

  rail.addEventListener("scroll", () => {
    const distance = offset(1);
    if (!distance) return;
    const position = bound(rail.scrollLeft / distance);
    const nearest = Math.round(position);
    if (nearest !== active) {
      active = nearest;
      set({ [key + "Idx"]: active }, false);
      syncFooter();
    }
    cards.forEach((card, index) => {
      const current = index === active;
      const delta = index - position;
      const visibility = Math.max(0, 1 - Math.abs(delta));
      card.setAttribute("aria-pressed", current);
      card.querySelector(".ck").style.setProperty("--check", visibility);
      dots[index].toggleAttribute("aria-current", current);
      if (current) dots[index].setAttribute("aria-current", "true");
      panels[index].inert = !current;
      panels[index].setAttribute("aria-hidden", !current);
      panels[index].style.setProperty("--offset", `${delta * 100}%`);
      panels[index].style.setProperty("--visibility", visibility);
    });
  }, { passive: true });

  bindQuizDrag(rail, (start, end) => {
    const stride = offset(1);
    const origin = Math.round(start / stride);
    const distance = end - start;
    moveTo(Math.abs(distance) >= Math.min(72, stride * 0.22) ? origin + Math.sign(distance) : origin);
  });

  rail.addEventListener("keydown", (event) => {
    const direction = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!direction) return;
    event.preventDefault();
    event.stopPropagation();
    const next = bound(active + direction);
    cards[next].focus({ preventScroll: true });
    moveTo(next);
  });
  cards.forEach((card, i) => card.addEventListener("click", () => moveTo(i)));
  dots.forEach((dot, i) => dot.addEventListener("click", () => moveTo(i)));

  root.querySelectorAll("[data-feature]").forEach((button) => button.addEventListener("click", () => {
    const index = Number(button.closest("[data-panel]").dataset.panel);
    const choice = button.dataset.feature;
    const current = galleryFeatures(state, key, index);
    const on = !current.includes(choice);
    const selected = on ? [...current, choice] : current.filter(value => value !== choice);
    set({ [key + "Chips"]: { ...state[key + "Chips"], [index]: selected } }, false);
    button.classList.toggle("on", on);
    button.setAttribute("aria-pressed", on);
    syncFooter();
  }));
}

screen("ob-life", {
  title: "Образ жизни",
  group: "Квиз покупки",
  html: galleryStep("ob-life", "Какой образ<br>жизни вам ближе?", "Листайте вбок и*отмечайте, что лучше описывает ваши будни", "life"),
  mount: mountGallery,
});
screen("ob-remont", {
  title: "Какой ремонт",
  group: "Квиз покупки",
  html: galleryStep("ob-remont", "Какой ремонт<br>учитывать?", "Листайте вбок и*отмечайте, что лучше описывает то, что вы*ищете", "remont"),
  mount: mountGallery,
});

const budgetWarning = "Жильё в этом районе не в вашем бюджете";
const unpricedDistrict = "Адмиралтейский";
const districtCounts = { Фрунзенский: 605, Московский: 655, Красногвардейский: 612, Василеостровский: 497 };
const countFormat = new Intl.NumberFormat("ru-RU");
const quizPlurals = new Intl.PluralRules("ru");

function quizLocations(s, country = quizIsCountry(s)) {
  if (country) return s.countryLocations || defaultLocalities;
  return s.quizDistricts || (s.districtsOff
    ? Object.keys(districtCounts).filter(name => !s.districtsOff.includes(name))
    : recommendedDistricts);
}

function quizListingsCount(s) {
  const names = quizLocations(s);
  if (quizIsCountry(s) && names.includes(allRegions)) return 4276;
  return names.reduce((total, name) => total + (name === unpricedDistrict ? 0 : (districtCounts[name] ?? 214)), 0);
}

function parseQuizNumber(value) { return Number(String(value || "").replace(/[^0-9]/g, "")); }

function quizCountLabel(count, forms) {
  return `${countFormat.format(count)} ${forms[quizPlurals.select(count)]}`;
}

function mapStatus(kind) {
  return `<span class="lk" aria-hidden="true"><img src="${A(kind + "-highlight.svg")}" alt=""><img src="${A(kind + ".svg")}" alt=""></span>`;
}

function districtMapView(names, country, picker, label) {
  const region = country && names.includes(allRegions);
  const rec = country ? recommendedLocalities : recommendedDistricts;
  const mode = region ? "region" : country ? "suburb" : "city";
  const image = region ? "all-regions.svg" : "petersburg-atlas.svg";
  return `<div class="map-box district-map" data-map="${mode}"${names.length > 6 ? " data-compact" : ""}>
    <button class="map-pick" data-go="${picker}" aria-label="${label}"></button>
    <div class="map-scene" style="visibility:hidden">
      <img class="district-basemap" src="${A("quiz/" + image)}" alt="" draggable="false">
      <svg class="map-leaders" aria-hidden="true"></svg>
      ${region ? "" : names.map(name => {
        const warning = !country && name === unpricedDistrict;
        return `<button class="map-pin" data-map-label="${name}" ${warning ? `data-toast="${budgetWarning}"` : `data-go="${picker}"`}>
          ${rec.includes(name) ? mapStatus("like") : warning ? mapStatus("attention") : ""}<span>${name}</span></button>`;
      }).join("")}
    </div>
    <small class="map-credit"><a href="https://openfreemap.org/" target="_blank" rel="noreferrer">OpenFreeMap</a> · <a href="https://openmaptiles.org/" target="_blank" rel="noreferrer">© OpenMapTiles</a> · <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">© OpenStreetMap</a></small>
  </div>`;
}

screen("ob-district", {
  title: "Лучший район",
  group: "Квиз покупки",
  html: (s) => {
    const country = quizIsCountry(s);
    const names = quizLocations(s, country);
    const picker = country ? "ob-region-picker" : "ob-district-picker";
    const label = country ? "Выбрать город или регион" : "Выбрать районы";
    const count = quizCountLabel(quizListingsCount(s), { one: "объявление", few: "объявления", many: "объявлений" });
    return `<div class="ob purchase-step">${obTop(s, "ob-district")}
      ${obHead("Лучший район<br>под ваши условия", "Если мы что-то упустили, можете поменять")}
      <div class="ob-body">
        <div class="district-chips">
          <button class="btn" data-go="${picker}" aria-label="${label}"><img src="${A("add.svg")}" alt=""></button>
          ${names.map(name => names.length > 1
            ? `<button class="btn" data-remove-location="${name}" aria-label="Убрать «${name}»">${name}<img src="${A("quiz/close-small.svg")}" alt=""></button>`
            : `<button class="btn" data-go="${picker}">${name}</button>`).join("")}
        </div>
        ${districtMapView(names, country, picker, label)}
      </div>
      ${obFooter(s, "ob-district", { label: `Показать ${count}` })}
    </div>`;
  },
  mount: (root, s) => {
    const rail = root.querySelector(".district-chips");
    bindQuizDrag(rail, undefined, true);
    mountPurchaseMap(root.querySelector("[data-map]"));
    const country = quizIsCountry(s);
    root.querySelectorAll("[data-remove-location]").forEach(button => button.addEventListener("click", () => {
      const names = quizLocations(state, country);
      if (names.length <= 1) return;
      const selection = names.filter(name => name !== button.dataset.removeLocation);
      const left = rail.scrollLeft;
      set({ [country ? "countryLocations" : "quizDistricts"]: selection });
      document.querySelector(".phone .district-chips").scrollLeft = left;
      if (selection.length === 1) toast(country ? "Выберите хотя бы один населённый пункт" : "Выберите хотя бы один район");
    }));
  },
});

function geoPickerReturn(s) {
  if (s.geoFromHome) return "~home";
  return s.geoFromFilters ? "ob-filters" : "ob-district";
}

function geoPicker(country) {
  const title = country ? "Город или регион" : "Район";
  const prompt = country ? "Город, посёлок или регион" : "Название района";
  return {
    title,
    group: "Квиз покупки",
    html: (s) => `<div class="ob geo-picker">
      <div class="ob-top">${UI.statusBar()}${UI.navBar({ title, backTo: geoPickerReturn(s), right: '<button class="nb-right picker-reset" type="button">Сбросить</button>' })}</div>
      <div class="col picker-content">
        <label class="input picker-search"><input type="search" aria-label="${prompt}" placeholder="${prompt}" autocomplete="off"></label>
        <div class="picker-selection"></div>
        <div class="picker-results"></div>
      </div>
      <div class="floating"><button class="btn primary picker-apply" type="button"></button></div>
    </div>`,
    mount(root, s) {
      const search = root.querySelector("input");
      const selection = root.querySelector(".picker-selection");
      const results = root.querySelector(".picker-results");
      const reset = root.querySelector(".picker-reset");
      const apply = root.parentElement.querySelector(".phone > .floating.pinned .picker-apply");
      const recommended = country ? recommendedLocalities : recommendedDistricts;
      let draft = [...quizLocations(s, country)];

      const normalize = value => value.toLocaleLowerCase("ru").replaceAll("ё", "е").trim();
      function toggle(name) {
        if (draft.includes(name)) draft = draft.filter(value => value !== name);
        else if (name === allRegions) draft = [allRegions];
        else draft = [...draft.filter(value => value !== allRegions), name];
      }
      function choice(name, checked = draft.includes(name), mixed = false) {
        return `<label class="picker-item m20"><input type="checkbox" data-choice="${name}" ${checked ? "checked" : ""}${mixed ? ' data-mixed' : ""}>
          <span>${name}</span>${recommended.includes(name) ? mapStatus("like") : ""}</label>`;
      }
      function refresh() {
        const query = normalize(search.value);
        const matches = text => normalize(text).includes(query);
        const primary = (country ? [allRegions, petersburg] : districts).filter(matches);
        const matchesGroup = matches(localityGroup + " Ленинградская область");
        const nearby = country ? localities.filter(name => matchesGroup || matches(name)) : [];
        const selectedLocalities = localities.filter(name => draft.includes(name)).length;
        selection.innerHTML = draft.map(name => `<button type="button" class="chip" data-drop="${name}" aria-label="Убрать «${name}»">${name}<img src="${A("quiz/close-small.svg")}" alt=""></button>`).join("");
        results.innerHTML = primary.map(name => choice(name)).join("") + (nearby.length
          ? choice(localityGroup, selectedLocalities === localities.length, selectedLocalities > 0 && selectedLocalities < localities.length)
            + `<div class="picker-localities" role="group" aria-label="${localityGroup}">${nearby.map(name => choice(name)).join("")}</div>`
          : "");
        if (!primary.length && !nearby.length) results.innerHTML = '<p class="m20">Ничего не найдено</p>';
        const mixed = results.querySelector("[data-mixed]");
        if (mixed) mixed.indeterminate = true;
        reset.disabled = !draft.length;
        apply.disabled = !draft.length;
        apply.textContent = country ? "Сохранить" : `Выбрать ${quizCountLabel(draft.length, { one: "район", few: "района", many: "районов" })}`;
      }

      search.addEventListener("input", refresh);
      selection.addEventListener("click", (event) => {
        const name = event.target.closest("[data-drop]")?.dataset.drop;
        if (name) { toggle(name); refresh(); }
      });
      results.addEventListener("change", (event) => {
        const name = event.target.dataset.choice;
        if (!name) return;
        if (name === localityGroup) {
          const all = localities.every(place => draft.includes(place));
          draft = draft.filter(place => !localities.includes(place) && place !== allRegions);
          if (!all) draft.push(...localities);
        } else toggle(name);
        refresh();
        [...results.querySelectorAll("[data-choice]")].find(input => input.dataset.choice === name)?.focus({ preventScroll: true });
      });
      reset.addEventListener("click", () => { draft = []; refresh(); });
      apply.addEventListener("click", () => {
        if (!draft.length) return;
        set({ [country ? "countryLocations" : "quizDistricts"]: draft, geoFromFilters: false }, false);
        go(geoPickerReturn(s), { back:true });
        if (!country && draft.includes(unpricedDistrict)) requestAnimationFrame(() => toast(budgetWarning));
      });
      refresh();
    },
  };
}

screen("ob-district-picker", geoPicker(false));
screen("ob-region-picker", geoPicker(true));

const manualDefaults = { market: "all", property: "Квартиры", rooms: "Любое" };

function manualLocation(s) {
  return quizLocations(s).join(", ");
}

screen("ob-filters", {
  title: "Ручные фильтры",
  group: "Квиз покупки",
  html(s) {
    const value = {
      ...manualDefaults,
      market: buyCategory(s) === "country" ? "all" : buyCategory(s),
      property: quizIsCountry(s) ? quizSkipsRepair(s) ? "Участки" : "Дома" : "Квартиры",
      priceMax: buyPriceFilters(s).max || "",
      ...s.manualFilters,
    };
    const field = (name, placeholder, label) => `<label class="input"><input inputmode="numeric" name="${name}" placeholder="${placeholder}" aria-label="${label}" value="${quizFieldValue(value[name] || "")}"></label>`;
    const select = (name, label, options) => `<label class="input"><select aria-label="${label}" name="${name}">
      ${options.map(text => `<option${text === value[name] ? " selected" : ""}>${text}</option>`).join("")}</select></label>`;
    return `<div class="ob" data-manual>
      <div class="ob-top">${UI.statusBar()}${UI.navBar({ title: "Фильтры", left: s.filtersFromHome ? UI.closeBtn(false, "~home") : UI.closeBtn(), right: '<button class="nb-right picker-reset" data-filter-reset>Сбросить</button>' })}</div>
      <div class="ob-body manual-filters">
        <h1 class="h25">Настройте один раз,<br>а мы запомним</h1>
        <div><p class="h50">Где искать</p><button class="btn manual-geo" data-set='{"geoFromFilters":true}' data-go="${quizIsCountry(s) ? "ob-region-picker" : "ob-district-picker"}"><span>${manualLocation(s)}</span><img src="${A("chevron-down-ios.svg")}" alt=""></button></div>
        <div class="manual-pair">${select("property", "Тип недвижимости", ["Квартиры", "Дома", "Участки"])}<div class="input">Купить</div></div>
        <div class="manual-market">${[["all", "Все"], ["sec", "Вторичка"], ["new", "Новостройка"]].map(([key, text]) => `<button class="${key === value.market ? "on" : ""}" type="button" aria-pressed="${key === value.market}" data-market="${key}">${text}</button>`).join("")}</div>
        <div><p class="h50">Количество комнат</p>${select("rooms", "Количество комнат", ["Любое", "Студия", "1", "2", "3", "4 и больше"])}</div>
        <div><p class="h50">Цена</p><div class="manual-pair">${field("priceMin", "От", "Цена от")}${field("priceMax", "До", "Цена до")}</div></div>
        <label class="manual-checkbox"><input type="checkbox" name="mortgage"${value.mortgage ? " checked" : ""}>Можно в ипотеку</label>
        <label class="manual-checkbox"><input type="checkbox" name="deal"${value.deal ? " checked" : ""}>Выгодно</label>
        <div><p class="h50">Цена за м²</p><div class="manual-pair">${field("meterMin", "От", "Цена за м² от")}${field("meterMax", "До", "Цена за м² до")}</div></div>
      </div>
      <div class="floating"><button class="btn primary" data-go="${s.filtersFromHome ? "~home" : "ob-finish"}">${s.filtersFromHome ? "Применить" : `Показать ${quizCountLabel(quizListingsCount(s), { one: "объявление", few: "объявления", many: "объявлений" })}`}</button></div>
    </div>`;
  },
  mount(root, s) {
    const editor = root.querySelector("[data-manual]");
    const selector = {
      market: ".manual-market .on",
      property: '[name="property"]',
      price: buyPriceFilters(s).min ? '[name="priceMin"]' : '[name="priceMax"]',
    }[s.filterFocus];
    if (selector) {
      set({ filterFocus:"" }, false);
      requestAnimationFrame(() => {
        const target = editor.querySelector(selector);
        target?.focus({ preventScroll:true });
        target?.scrollIntoView({ block:"center", behavior:"instant" });
      });
    }
    editor.addEventListener("input", (event) => {
      const field = event.target;
      if (field.name) set({ manualFilters: { ...state.manualFilters, [field.name]: field.type === "checkbox" ? field.checked : field.value } }, false);
    });
    editor.addEventListener("click", (event) => {
      const option = event.target.closest("[data-market]");
      if (option) set({ manualFilters: { ...state.manualFilters, market: option.dataset.market } });
      if (event.target.closest("[data-filter-reset]")) set({ manualFilters: {} });
    });
  },
});
