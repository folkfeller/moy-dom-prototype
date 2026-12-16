const PHOTO_GROUP = "Поиск по фото";
const PHOTO_BOARDS = [
  ["Тихая прогулка","photo-board-cover.jpg","Парам","Тихая\nпрогулка"],
  ["Для семьи с собакой","listing-2.jpg","Для семьи","Для*семьи\nс*собакой"],
  ["Ближе к истории","listing-3.jpg","Пожилым","Ближе\nк*истории"],
  ["Студенту на переезд","remont-cosmetic.jpg","Студентам","Студенту\nна*переезд"],
];
const PHOTO_FILES = ["listing-1.jpg","listing-2.jpg","listing-3.jpg","remont-after.jpg","remont-design.jpg"];
const PHOTO_UPLOAD_EXAMPLE = ["photo-board-cover.jpg", "photo-upload-room.png", "photo-upload-city.png", "photo-upload-kitchen.png"];
const PHOTO_LIMIT = 15;
const photoObjects = new Map();
function newPhotoIds(files, limit) {
  return Array.from(files).filter(file => file.type.startsWith("image/")).slice(0, Math.max(0, limit)).map(file => {
    const key = `local-${Date.now()}-${photoObjects.size}`;
    photoObjects.set(key, URL.createObjectURL(file));
    return key;
  });
}
function boardInfo(s, n) {
  const example = PHOTO_BOARDS[s.photoExample || 0];
  return s.photoBoards?.[n] || (n === 1 ? { name:example[0], photos:[example[1],...PHOTO_FILES.filter(file=>file!==example[1]).slice(0,3)] }
    : { name:PHOTO_BOARDS[1][0], photos:["listing-2.jpg","remont-after.jpg","listing-1.jpg","remont-design.jpg"] });
}
function photoSource(file) { return photoObjects.get(file) || (file.startsWith("local-") ? A(PHOTO_FILES[0]) : A(file)); }
function photoCoverTitle(name) {
  const example = PHOTO_BOARDS.find(([title]) => title === name);
  if (example) return nb(example[3]);
  if (name === "Моя подборка") return "Моя\nподборка";
  return escapeMarkup(name.replace(/(^|\s)([а-яё]{1,3}) (?=\S)/giu, "$1$2 "));
}
function boardGallery(s) {
  const filter = s.photoFilter || "Все";
  const filters = ["Все","Только мои","Для семьи","Парам","Пожилым","Студентам"];
  const buttons = (s.photoBoards?.[1] && (filter === "Все" || filter === "Только мои"))
    ? `<button class="photo-cover" data-go="ph-board1"><img src="${photoSource(boardInfo(s,1).photos[0])}" alt=""><b>${photoCoverTitle(boardInfo(s,1).name)}</b></button>` : "";
  const examples = filter === "Только мои" ? [] : PHOTO_BOARDS.filter(example => filter === "Все" || example[2] === filter);
  return livePage("", `<div class="chips scroll live-rail">${filters.map(name => `<button class="chip${filter===name?" on":""}" data-set='${JSON.stringify({photoFilter:name})}'>${name}</button>`).join("")}</div>
    <div class="photo-grid">${buttons}${examples.map(([name,file])=>`<button class="photo-cover" data-photo-example="${PHOTO_BOARDS.findIndex(item=>item[0]===name)}"><img src="${A(file)}" alt=""><b>${photoCoverTitle(name)}</b></button>`).join("")}</div>
    ${!buttons&&!examples.length?'<p class="m20 sec">У вас пока нет своих подборок</p>':""}`,
    '<button class="btn white" data-photo-new>Создать свой</button>', { nav:"Готовые примеры", dark:true });
}
const PHOTO_LISTING_MATCHES = [
  [3, "sofa", 3], [4, "armchair", 4], [5, "lamp", 6], [3, "room", 7],
  [3, "room", 7], [3, "room", 7], [3, "room", 7], [3, "room", 7],
];

function photoResultStack(crop, image) {
  return `<span class="photo-listing-stack" aria-hidden="true">
    <img class="photo-listing-stack-right" src="${A("photo-result-0.png")}" alt="">
    <img class="photo-listing-stack-left" src="${A("photo-result-1.png")}" alt="">
    <span class="photo-listing-front" data-crop="${crop}">
      <img class="photo-listing-frame" src="${A("photo-result-2.png")}" alt="">
      ${image >= 6 ? `<img class="photo-listing-layer" src="${A("photo-result-5.png")}" alt="">` : ""}
      <img class="photo-listing-crop" src="${A(`photo-result-${image}.png`)}" alt="">
    </span>
  </span>`;
}

function photoListingMatches() {
  return `<ul class="photo-listing-results" aria-label="Объявления похожего жилья">${PHOTO_LISTING_MATCHES.map(([rooms, crop, image]) => `<li>
    <button class="photo-listing-row" data-go="card-sec">
      ${photoResultStack(crop, image)}
      <span class="photo-listing-copy"><b class="h40">${nb("22*900*000*₽")}</b>
        <span class="m20">${nb(`${rooms}-к. квартира, 140*м², 4/24*эт.`)}</span></span>
      <span class="photo-listing-chevron"><img src="${A("photo-result-chevron.svg")}" alt=""></span>
    </button>
  </li>`).join("")}</ul>`;
}

function photoFurnitureMatches() {
  const categories = [
    ["Диван", "sofa", 3, "listing-2.jpg"],
    ["Кресло", "armchair", 4, "listing-1.jpg"],
    ["Освещение", "lamp", 6, "cost-paint.jpg"],
    ["Текстиль", "room", 7, "cost-bed.jpg"],
  ];
  return `<ul class="photo-listing-results photo-furniture-results" aria-label="Категории похожей мебели">${categories.map(([name, crop, image, file]) => `<li>
    <details>
      <summary class="photo-listing-row">
        ${photoResultStack(crop, image)}
        <span class="photo-listing-copy"><span class="m20">${name}</span><span class="s20 photo-result-count">788 объявлений</span></span>
        <span class="photo-listing-chevron"><img src="${A("photo-result-chevron.svg")}" alt=""></span>
      </summary>
      <img class="photo-category" src="${A(file)}" alt="">
      <p class="s20 photo-result-count">Похожие предложения на Авито</p>
    </details>
  </li>`).join("")}</ul>`;
}

function photoBoard(s, n, tab) {
  const board = boardInfo(s,n), index = Math.min(s.photoIndex || 0, board.photos.length-1);
  const title = escapeMarkup(board.name);
  const right = `<button class="nb-right" data-go="ph-edit${n}" aria-label="Изменить подборку"><img src="${A("photo-edit-outline.svg")}" alt=""></button>`;
  const expanded = tab !== "board";
  const furnitureSelected = tab === "furn";
  return `<div class="ob live-page live-dark photo-board-page">
    ${UI.statusBar(true)}
    ${UI.navBar({ title, subtitle:`${index + 1} из ${board.photos.length}`, inverse:true, right })}
    <div class="col live-content photo-board-gallery"${expanded ? " inert" : ""}>
      <div class="hscroll live-photos photo-preview">${board.photos.map((file,i)=>`<img src="${photoSource(file)}" alt="Фото ${i+1}" draggable="false">`).join("")}</div>
      <div class="hscroll photo-thumbs">${board.photos.map((file,i)=>`<button type="button" data-photo-index="${i}" aria-label="Фото ${i+1}" aria-pressed="${index===i}"><img src="${photoSource(file)}" alt=""></button>`).join("")}
      ${board.photos.length < PHOTO_LIMIT ? `<button type="button" class="photo-thumb-add" aria-label="Добавить фото"><img src="${A("photo-add.svg")}" alt=""></button>
      <input type="file" accept="image/*" multiple hidden data-photo-files>` : ""}</div>
    </div>
    <section class="photo-results-sheet" aria-label="Результаты поиска по фото" data-expanded="${expanded}">
      <div class="photo-results-head">
        <button type="button" class="photo-results-handle" aria-expanded="${expanded}" aria-label="${expanded ? "Опустить результаты" : "Развернуть результаты"}"><span></span></button>
        <div class="live-split photo-tabs">
          <button type="button" class="chip l${furnitureSelected ? "" : " on"}" aria-pressed="${!furnitureSelected}" data-photo-results="housing">Похожее жильё</button>
          <button type="button" class="chip l${furnitureSelected ? " on" : ""}" aria-pressed="${furnitureSelected}" data-photo-results="furniture">Похожая мебель</button>
        </div>
      </div>
      <div class="photo-results-scroll">
        <div data-photo-result-group="housing"${furnitureSelected ? " hidden" : ""}>${photoListingMatches()}</div>
        <div data-photo-result-group="furniture"${furnitureSelected ? "" : " hidden"}>${photoFurnitureMatches()}</div>
      </div>
    </section>
  </div>`;
}

function mountPhotoResults(root, saved) {
  const page = root.querySelector(".photo-board-page");
  const gallery = page.querySelector(".photo-board-gallery");
  const sheet = page.querySelector(".photo-results-sheet");
  const head = sheet.querySelector(".photo-results-head");
  const handle = head.querySelector(".photo-results-handle");
  const results = sheet.querySelector(".photo-results-scroll");
  const tabs = head.querySelectorAll("[data-photo-results]");
  const groups = results.querySelectorAll("[data-photo-result-group]");
  let expanded = sheet.dataset.expanded === "true";
  let category = head.querySelector(".chip.on").dataset.photoResults;
  let drag;
  let ignoreClick = false;

  function settle(nextExpanded, nextCategory = category) {
    if (category !== nextCategory) results.scrollTop = 0;
    expanded = nextExpanded;
    category = nextCategory;
    sheet.dataset.expanded = expanded;
    gallery.inert = expanded;
    handle.setAttribute("aria-expanded", expanded);
    handle.setAttribute("aria-label", expanded ? "Опустить результаты" : "Развернуть результаты");
    tabs.forEach(button => {
      const active = button.dataset.photoResults === category;
      button.classList.toggle("on", active);
      button.setAttribute("aria-pressed", active);
    });
    groups.forEach(group => { group.hidden = group.dataset.photoResultGroup !== category; });
  }

  if (saved) settle(saved.expanded, saved.category);

  sheet.addEventListener("pointerdown", event => {
    if (!event.isPrimary || event.button !== 0) return;
    ignoreClick = false;
    if (expanded && !head.contains(event.target)) return;
    const min = gallery.offsetTop;
    const max = min + gallery.offsetHeight;
    const start = parseFloat(getComputedStyle(sheet).top);
    const scale = page.getBoundingClientRect().height / page.offsetHeight;
    drag = { id:event.pointerId, y:event.clientY, min, max, start, scale, moved:false };
    event.target.setPointerCapture(event.pointerId);
  });
  sheet.addEventListener("pointermove", event => {
    if (drag?.id !== event.pointerId) return;
    const delta = (event.clientY - drag.y) / drag.scale;
    if (!drag.moved && Math.abs(delta) < 6) return;
    if (!drag.moved) {
      drag.moved = true;
      sheet.classList.add("dragging");
    }
    sheet.style.top = `${Math.min(drag.max, Math.max(drag.min, drag.start + delta))}px`;
  });
  function endDrag(event) {
    if (drag?.id !== event.pointerId) return;
    const completed = drag;
    drag = null;
    if (!completed.moved) return;
    const delta = (event.clientY - completed.y) / completed.scale;
    ignoreClick = true;
    sheet.classList.remove("dragging");
    if (event.type === "pointerup" && Math.abs(delta) >= 30) settle(delta < 0);
    sheet.style.removeProperty("top");
  }
  sheet.addEventListener("pointerup", endDrag);
  sheet.addEventListener("pointercancel", endDrag);
  sheet.addEventListener("click", event => {
    if (ignoreClick && event.detail > 0) {
      ignoreClick = false;
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    const tab = event.target.closest("[data-photo-results]");
    if (tab) settle(true, tab.dataset.photoResults);
    else if (handle.contains(event.target)) settle(!expanded);
  });
  sheet.addEventListener("wheel", event => {
    if (!expanded && event.deltaY > 0 || expanded && event.deltaY < 0 && head.contains(event.target)) {
      event.preventDefault();
      settle(!expanded);
    }
  }, { passive:false });
}
function photoEditor(s, n, sample = false) {
  const editing = !!n;
  const board = editing ? boardInfo(s,n) : sample ? { name:"Тихая прогулка", photos:PHOTO_UPLOAD_EXAMPLE } : { name:"", photos:[] };
  const draft = s.photoDraft?.slot === n ? s.photoDraft : board;
  const { photos, name:title } = draft;
  return livePage("", `<form id="photo-editor" data-board="${n || 1}">
      <label class="input"><input name="name" aria-label="Название подборки" placeholder="Название подборки" maxlength="60" value="${escapeMarkup(title)}" required><button type="button" class="ico" data-clear aria-label="Очистить название"${title ? "" : " hidden"}><img src="${A("photo-clear.svg")}" alt=""></button></label>
      <label class="photo-upload compensate"${photos.length >= PHOTO_LIMIT ? " hidden" : ""}><img src="${A("photo-add.svg")}" alt=""><span>Добавить фото</span><input type="file" accept="image/*" multiple aria-label="Добавить фото"></label>
      <div class="photo-grid photo-edit-grid compensate">${photos.map((file,i)=>`<div><img class="photo-upload-preview" src="${photoSource(file)}" alt="Фото ${i+1}"><button type="button" data-photo-remove="${i}" aria-label="Удалить фото ${i+1}"><img src="${A("photo-trash.svg")}" alt=""></button></div>`).join("")}</div>
    </form>`, `<button class="btn white" type="submit" form="photo-editor"${photos.length && title.trim() ? "" : " disabled"}>${photos.length ? "Сохранить" : "Нужно хотя бы 1 фото"}</button>`, { nav:editing?"Изменить подборку":"Новая доска", dark:true, className:"photo-editor-page", right:editing?`<button class="nb-right" data-photo-delete="${n}" aria-label="Удалить подборку"><img class="inv-icon" src="${A("trash.svg")}" alt=""></button>`:"" });
}
function mountPhotoEditor(root, s, n, sample = false) {
  const form = root.querySelector("#photo-editor"), name = form.elements.name;
  const starting = n ? boardInfo(s,n).photos : sample ? PHOTO_UPLOAD_EXAMPLE : [];
  const photos = s.photoDraft?.slot === n ? s.photoDraft.photos : starting;
  const submit = document.querySelector(".phone > .floating [form=photo-editor]");
  const update = files => set({ photoDraft:{slot:n,name:name.value,photos:files} });
  const clear = form.querySelector("[data-clear]");
  name.addEventListener("input", () => {
    clear.hidden = !name.value;
    if (submit) submit.disabled = !photos.length || !name.value.trim();
  });
  form.querySelector('input[type="file"]').addEventListener("change", event => {
    const ids = newPhotoIds(event.target.files, PHOTO_LIMIT - photos.length);
    if (ids.length) update([...photos,...ids]);
  });
  form.querySelectorAll("[data-photo-remove]").forEach(button => button.addEventListener("click", () => update(photos.filter((_,i)=>i!==+button.dataset.photoRemove))));
  form.addEventListener("submit", event => {
    event.preventDefault();
    if (!photos.length || !name.value.trim()) return;
    const slot = n || 1;
    set({ photoBoards:{...state.photoBoards,[slot]:{name:name.value.trim(),photos}}, photoDraft:null, photoIndex:0, phState:Math.max(state.phState,slot) },false);
    go(`~ph-board${slot}`);
  });
}
screen("ph-gallery", {title:"Готовые примеры",group:PHOTO_GROUP,dark:true,html:boardGallery});
for (const [id,label,slot,sample] of [["ph-new1","Новая доска: название",0,false],["ph-new2","Новая доска: фото добавлены",0,true],["ph-edit1","Изменить подборку",1,false],["ph-edit2","Изменить подборку (вариант)",2,false]]) {
  screen(id,{title:label,group:PHOTO_GROUP,dark:true,html:s=>photoEditor(s,slot,sample),mount:(root,s)=>mountPhotoEditor(root,s,slot,sample)});
}
for (const n of [1,2]) for (const [tab,label] of [["board","Подборка"],["list","Подборка: похожее жильё"],["furn","Подборка: похожая мебель"]]) {
  screen(`ph-${tab}${n}`,{ title:`${label} ${n}`,group:PHOTO_GROUP,dark:true,html:s=>photoBoard(s,n,tab),
    mount(root,s,position) {
      mountPhotoResults(root, position?.photoResults);
      const rail = root.querySelector(".photo-preview");
      const counter = root.querySelector(".navbar .nb-subtitle");
      const thumbs = [...root.querySelectorAll("[data-photo-index]")];
      const upload = root.querySelector("[data-photo-files]");
      if (upload) {
        root.querySelector(".photo-thumb-add").addEventListener("click", () => upload.click());
        upload.addEventListener("change", () => {
          const board = boardInfo(state,n);
          const ids = newPhotoIds(upload.files, PHOTO_LIMIT - board.photos.length);
          if (!ids.length) return;
          set({
            photoBoards:{ ...state.photoBoards, [n]:{ ...board, photos:[...board.photos, ...ids] } },
            photoIndex:board.photos.length,
            phState:Math.max(state.phState,n),
          });
        });
      }
      function change(index, behavior) {
        const image = rail.children[index];
        if (image) rail.scrollTo({ left:image.offsetLeft-rail.firstElementChild.offsetLeft,behavior });
      }
      const index = Math.min(s.photoIndex || 0, thumbs.length - 1);
      change(index, "instant");
      if (index > 0) thumbs[0].parentElement.scrollLeft = thumbs[index].offsetLeft - thumbs[0].offsetLeft;
      thumbs.forEach((button,i)=>button.addEventListener("click",()=>change(i,quizScrollBehavior())));
      rail.addEventListener("scroll",()=>{
        const slideWidth = rail.children[1]?.offsetLeft - rail.firstElementChild.offsetLeft || rail.clientWidth;
        const i = Math.max(0, Math.min(Math.round(rail.scrollLeft / slideWidth), thumbs.length - 1));
        counter.textContent = `${i+1} из ${thumbs.length}`;
        thumbs.forEach((thumb,index)=>thumb.setAttribute("aria-pressed", index===i));
        set({photoIndex:i},false);
      },{ passive:true });
    },
  });
}
document.addEventListener("click", event => {
  const button = event.target.closest(".phone [data-photo-example], .phone [data-photo-new], .phone [data-photo-delete]");
  if (!button) return;
  if (button.hasAttribute("data-photo-new")) {
    set({ photoDraft:null },false);
    go("ph-new1");
  } else if (button.hasAttribute("data-photo-example")) {
    const example = Number(button.dataset.photoExample);
    const [name,file] = PHOTO_BOARDS[example];
    set({ photoExample:example, photoIndex:0, photoDraft:null, photoBoards:{...state.photoBoards,2:{name,photos:[file,...PHOTO_FILES.filter(f=>f!==file).slice(0,3)]}} },false);
    go("ph-board2");
  } else {
    const boards = {...state.photoBoards};
    delete boards[button.dataset.photoDelete];
    set({ photoBoards:boards, photoDraft:null, phState:boards[1]?1:0 },false);
    go("~ph-gallery");
  }
});
