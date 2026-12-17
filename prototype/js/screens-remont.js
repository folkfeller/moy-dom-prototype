// «Примерить ремонт»: галерея → загрузка → результат со слайдером → стоимость → выбор бригады

const ICO = {
  download: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M8 2.5v7M4.8 6.6 8 9.8l3.2-3.2M3 12.5h10" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  sparkle: `<svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><path d="M6 1.5 7.2 5.3 11 6.5 7.2 7.7 6 11.5 4.8 7.7 1 6.5 4.8 5.3Z"/><path d="m12 9.5.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7Z"/></svg>`,
  bed: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M2 12.5V4M2 9h12v3.5M14 9V7.5A1.5 1.5 0 0 0 12.5 6H7v3M4.5 7.5h.01" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  brush: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M13.5 2.5 7 9M7 9c-1.5-.5-3 .5-3 2.5 0 .8-.5 1.5-1.5 2 2.5.5 5 0 5.2-2.6L7 9Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  cart: `<svg width="22" height="22" viewBox="0 0 22 22" fill="none"><path d="M2.5 3.5h2.3l2 10h9.4l1.8-7H6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="8.5" cy="17.5" r="1.3" fill="currentColor"/><circle cx="15" cy="17.5" r="1.3" fill="currentColor"/></svg>`,
  swap: `<svg width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M3 10h14M6.5 6.5 3 10l3.5 3.5M13.5 6.5 17 10l-3.5 3.5" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  check: `<svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="m2.5 7.2 3 3 6-6.4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  walk: `<svg width="12" height="14" viewBox="0 0 12 14" fill="none"><circle cx="6.5" cy="2" r="1.3" fill="currentColor"/><path d="M5.5 5 4 13M5.5 5l3 2.5M5.5 5 3 7.5M5 9l3 4" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/></svg>`,
};

// ---------- Галерея ----------
screen("rr-gallery", {
  title: "Выбрать фото из галереи",
  group: "Примерить ремонт",
  html: (s) => {
    const sel = s.galSel ?? 0;
    const tiles = Array.from({ length: 12 }, (_, i) => `<button class="gal-tile ${sel === i ? "on" : ""}" data-set='{"galSel":${sel === i ? -1 : i}}'>
        <img src="${A(`gal-${String(i).padStart(2, "0")}.jpg`)}" alt="">${sel === i ? `<span class="tick">${ICO.check}</span>` : ""}</button>`).join("");
    return `<div class="gal">
      ${UI.statusBar()}
      <div class="navbar">${UI.closeBtn(false, "back")}<div class="nb-title">Все фотографии <img src="${A("chevron-down-ios.svg")}" style="width:10px;height:16px;vertical-align:-2px" alt=""></div></div>
      <div class="gal-grid">
        <button class="gal-cam" data-toast="Камера недоступна в прототипе"><img src="${A("gal-camera.jpg")}" alt=""><span></span></button>
        ${tiles}
      </div>
      ${sel >= 0 ? `<div class="floating gal-bar">
        <img src="${A(`gal-${String(sel).padStart(2, "0")}.jpg`)}" alt=""><span class="m20">1 фото</span>
        <button class="btn s gal-done" data-set='{"rrPhase":"loading","rrCost":false}' data-go="rr-editor">Готово</button>
      </div>` : ""}
      ${UI.homeIndicator()}
    </div>`;
  },
});

// ---------- Результат примерки ----------
function rrToolbar() {
  return `<div class="rr-tools">
    <button class="rr-chip ico" data-toast="Фото сохранено" aria-label="Скачать">${ICO.download}</button>
    <button class="rr-chip" data-set='{"rrPhase":"loading","rrCost":false}'>${ICO.sparkle}Ещё вариант</button>
    <button class="rr-chip" data-toast="Выбор комнаты — в разработке">${ICO.bed}Спальня</button>
    <button class="rr-chip" data-toast="Выбор стиля — в разработке">${ICO.brush}Минимализм</button>
  </div>`;
}

const COST_ITEMS = [
  { img: "cost-bed.jpg", price: "150 000 ₽", t: "Кровать Аскона", where: true },
  { img: "cost-parquet.jpg", price: "800 000 ₽", t: "Паркетная доска, 5 погонных метра", where: true },
  { img: "cost-paint.jpg", price: "1 800 000 ₽", t: "Grey Millenial краска, 5 погонных метра", where: true },
];

function costSheet(bridges = false) {
  const close = bridges ? 'data-set=' + "'{\"sheet\":\"\"}'" : 'data-set=' + "'{\"rrCost\":false}'";
  return `<div class="rr-sheet">
    <i class="grabber"></i>
    <div class="rs-head"><div><div class="h25">Смета ремонта</div><div class="m20">Нашли всё это на Авито</div></div>
      <button class="rs-close" ${close} aria-label="Закрыть"><img class="inv-icon" src="${A("close.svg")}" alt=""></button></div>
    <div class="rs-list">${COST_ITEMS.map((c) => `<div class="rs-item">
        <img src="${A(c.img)}" alt="">
        <div class="t"><span class="h50">${c.price}</span><span class="s20w">${c.t}</span>${c.where ? `<span class="s20w sec2">Новочеркасская, 11-15 мин. ${ICO.walk}</span>` : ""}</div>
        <button class="cart" data-toast="Добавлено в корзину" aria-label="В корзину">${ICO.cart}</button></div>`).join("")}</div>
    <div class="rs-total"><div class="h40">~3 839 000 ₽ за всё</div><button class="s20w" data-toast="Кредит — экран в разработке">В рассрочку <span class="ok">от 19 900 ₽</span> в месяц</button></div>
    <div class="rs-btns"><button class="btn violet" data-toast="Товары добавлены в корзину">В корзину</button>${bridges ? "" : '<button class="btn violet" data-go="rr-brigade">Найти бригаду</button>'}</div>
  </div>`;
}

screen("rr-editor", {
  title: "Примерить ремонт (загрузка → готово → стоимость)",
  group: "Примерить ремонт",
  dark: true,
  html: (s) => {
    const loading = s.rrPhase === "loading";
    const pos = s.rrSplit ?? 50;
    const pill = loading
      ? `<span class="rr-pill dark"><i class="spin"></i>Расставляем мебель</span>`
      : s.rrReadyUntil && s.rrReadyUntil <= Date.now() ? "" : `<span class="rr-pill" data-ready-pill>${ICO.check}Готово</span>`;
    return `<div class="rr-ed ${s.rrCost ? "with-sheet" : ""}">
      ${UI.statusBar(true)}
      ${UI.navBar({ title: "Примерить ремонт", inverse: true, right: `<button class="nb-right" data-go="back" aria-label="Удалить"><img class="inv-icon" src="${A("trash.svg")}" alt=""></button>` })}
      <div class="rr-photo">
        <img class="b" src="${A("rr-room-before.jpg")}" alt="Фото до">
        ${loading ? "" : `<div class="a" style="clip-path:inset(0 0 0 ${pos}%)"><img src="${A("rr-room-after.jpg")}" alt="Пример ремонта"></div>
        <i class="rr-line" style="left:${pos}%"></i><button class="rr-handle" style="left:${pos}%" aria-label="Сравнить">${ICO.swap}</button>`}
        ${s.rrCost ? "" : pill}
      </div>
      ${loading ? "" : rrToolbar()}
      ${s.rrCost ? costSheet() : `<div class="rr-bottom">
        <button class="btn ${loading ? "rr-wait" : "white"}" ${loading ? "disabled" : `data-set='{"rrCost":true}'`}>${loading ? "Считаем стоимость" : "Показать смету"}</button></div>`}
      ${UI.homeIndicator()}
    </div>`;
  },
  mount: (root, s) => {
    if (s.rrPhase === "loading") {
      clearTimeout(window.__rrT);
      window.__rrT = setTimeout(() => { if (location.hash === "#/rr-editor") set({ rrPhase: "ready", rrReadyUntil: Date.now() + 2000 }); }, 1800);
      return;
    }
    const badge = root.querySelector("[data-ready-pill]");
    if (badge) {
      const remaining = Math.max(0, (s.rrReadyUntil ?? Date.now() + 2000) - Date.now());
      setTimeout(() => { if (badge.isConnected) badge.classList.add("fading"); }, remaining);
    }
    const photo = root.querySelector(".rr-photo");
    const handle = root.querySelector(".rr-handle");
    if (!photo || !handle) return;
    const apply = (p) => {
      root.querySelector(".rr-photo .a").style.clipPath = `inset(0 0 0 ${p}%)`;
      root.querySelector(".rr-line").style.left = p + "%";
      handle.style.left = p + "%";
    };
    let drag = false;
    const move = (e) => {
      if (!drag) return;
      const r = photo.getBoundingClientRect();
      const p = Math.max(4, Math.min(96, ((e.clientX - r.left) / r.width) * 100));
      state.rrSplit = Math.round(p); apply(p);
    };
    photo.addEventListener("pointerdown", (e) => { drag = true; photo.setPointerCapture(e.pointerId); move(e); });
    photo.addEventListener("pointermove", move);
    photo.addEventListener("pointerup", () => { drag = false; save(); });
  },
});

// ---------- Выбор бригады ----------
const SERVICES = [
  ["prep", "Подготовка стен"], ["floor", "Заливка и настил полов"], ["plumb", "Сантехника"],
  ["elec", "Электрика"], ["kitchen", "Производство кухни и шкафов"], ["design", "Дизайн интерьера и обустройство"],
];
const BRIGADES = [
  { id: "b1", img: "brig-1.jpg", price: "от 40 тыс. ₽", rate: "4,9", n: 64, name: "Три пороса", rec: true },
  { id: "b2", img: "brig-2.jpg", price: "от 50 тыс. ₽", rate: "4,9", n: 64, name: "Биба и Боба" },
  { id: "b3", img: "brig-3.jpg", price: "от 45 тыс. ₽", rate: "4,8", n: 41, name: "Мастера рядом" },
];

screen("rr-brigade", {
  title: "Выбрать бригаду",
  group: "Примерить ремонт",
  html: (s) => {
    const sv = s.services || [];
    const br = s.brigades ?? ["b1"];
    const toggle = (arr, v) => JSON.stringify(arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);
    return `<div class="brg">
      ${UI.statusBar()}
      ${UI.navBar({ title: "Выбрать бригаду", right: `<button class="nb-right" data-go="home" aria-label="Удалить"><img src="${A("trash.svg")}" alt=""></button>` })}
      <div class="brg-hero">
        <img src="${A("brig-hero.png")}" alt=""><i class="shade"></i>
        <span class="badge medium">~3 839 000 ₽ за всё</span>
        <div class="txt"><div class="h30">Спальня<br>в 4-к квартире</div><div class="m20">Отмечайте, какие услуги требуются</div><button class="btn white m" data-set='{"sheet":"repairEstimate"}'>Показать смету</button></div>
      </div>
      <section class="col" style="padding-top:28px">
        <div class="h40">Выбрать услугу</div>
        <div class="sel-list" style="margin-top:12px">${SERVICES.map(([k, t]) => `<button class="sel-card m20 ${sv.includes(k) ? "on" : ""}" data-set='{"services":${toggle(sv, k)}}'>
          <span>${t}</span><img src="${A(sv.includes(k) ? "check-on.svg" : "check-off.svg")}" alt=""></button>`).join("")}</div>
      </section>
      <section class="col brg-results">
        <div class="h40">Выбрать бригаду</div>
        <p class="m20" style="margin-top:4px">${nb("Можно выбрать нескольких и*дождаться ответа с*финальной ценой")}</p>
        <div class="hscroll" style="margin-top:12px">${BRIGADES.map((b) => {
          const on = br.includes(b.id);
          return `<div class="brg-card"><img src="${A(b.img)}" alt=""><i class="shade"></i>
            ${b.rec ? `<span class="badge small green">Рекомендуем</span>` : ""}
            <div class="bc-body"><span class="h50">${b.price}</span><span class="s20w"><span class="star">★</span> ${b.rate} <span class="o">(${b.n})</span></span><span class="s20w o provider-name">${b.name}</span>
            <button class="btn m ${on ? "white" : "ghost"}" data-set='{"brigades":${toggle(br, b.id)}}'>${on ? `${ICO.check}Выбран` : "Выбрать"}</button></div></div>`;
        }).join("")}</div>
      </section>
      <div class="floating"><button class="btn primary" ${br.length ? "" : "disabled"} data-set='${JSON.stringify({ brigadeRequested: { ...s.brigadeRequested, [s.tab]: true } })}' data-go="home" data-toast="Запрос отправлен бригадам">Отправить запрос</button></div>
      ${UI.homeIndicator()}
    </div>`;
  },
});

SHEETS.repairEstimate = () => `<div class="bs-dim" data-set='{"sheet":""}'></div><section class="bs repair-estimate" aria-label="Смета ремонта" role="dialog">${costSheet(true)}</section>`;
