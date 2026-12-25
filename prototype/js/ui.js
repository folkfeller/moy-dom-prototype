// Общие куски интерфейса. Звёздочка в текстах макета = неразрывный пробел.
const A = (f) => `assets/${f}`;
const nb = (s) => String(s).replace(/\*/g, " ");

function livePage(title, content, footer = "", options = {}) {
  const { dark = false, nav = title, navSubtitle = "", right = "", back = "back", left = "", noStatus = false, className = "" } = options;
  return `<div class="ob live-page${dark ? " live-dark" : ""}${className ? " " + className : ""}">${noStatus ? "" : UI.statusBar(dark)}${UI.navBar({ title:nav, subtitle:navSubtitle, inverse:dark, backTo:back, left, right })}
    <div class="col live-content">${title && nav !== title ? `<h1 class="h25">${title}</h1>` : ""}${content}</div>
    ${footer ? `<div class="floating${dark ? " floating-dark" : ""}">${footer}</div>` : ""}</div>`;
}
function resultMessage(title,text) {
  return `<div class="live-result"><img src="${A("circular-check.svg")}" alt=""><h1 class="h25">${title}</h1><p class="m20">${text}</p></div>`;
}
function successStatusPage(title, text, action, close = false) {
  const closeButton = close
    ? `<button class="nb-left" ${action} aria-label="Закрыть"><img class="icon" src="${A("close.svg")}" alt=""></button>`
    : "";
  return `<div class="ob success-status">
    ${UI.statusBar()}${UI.navBar({ back:false, left:closeButton })}
    <div class="success-status-content">
      <img src="${A("ins-status-success.png")}" alt="">
      <h1 class="h20">${title}</h1>
      <p class="m20">${text}</p>
    </div>
    <div class="success-status-footer"><button class="btn primary" ${action}>Вернуться в Мой дом</button></div>
  </div>`;
}
const UI = {
  statusBar(inverse = false) {
    return `<div class="statusbar ${inverse ? "inv" : ""}">
      <span class="time">12:22</span>
      <div class="sb-icons">
        <img src="${A("sb-signal.svg")}" style="right:51px;width:21px" alt="">
        <img src="${A("sb-wifi.svg")}" style="right:34px;width:15px" alt="">
        <img src="${A("sb-battery.svg")}" style="right:0;width:32px;padding:1.5px 2.5px 1px 3px" alt="">
      </div>
    </div>`;
  },

  navBar({ title = "", subtitle = "", back = true, inverse = false, right = "", backTo = "back", left = "" } = {}) {
    const ico = left || (back ? `<button class="nb-left" data-go="${backTo}" data-back aria-label="Назад"><img class="icon ${inverse ? "" : "inv-icon"}" src="${A("arrow-back.svg")}" alt=""></button>` : "");
    const heading = subtitle ? `<div class="nb-heading"><div class="nb-title">${nb(title)}</div><div class="nb-subtitle">${nb(subtitle)}</div></div>`
      : title ? `<div class="nb-title">${nb(title)}</div>` : "";
    return `<div class="navbar">${ico}${heading}${right}</div>`;
  },

  closeBtn(inverse = false, to = "back") {
    return `<button class="nb-left" data-go="${to}" data-back aria-label="Закрыть"><img class="icon ${inverse ? "inv-icon" : ""}" src="${A("close.svg")}" alt=""></button>`;
  },

  arrowDot() {
    return `<span class="arrow-dot"><img src="${A("arrow-right-white.svg")}" alt=""></span>`;
  },

  glassSegments(items, selected, { className = "", label = "", action = false } = {}) {
    const active = Math.max(0, items.findIndex(([id]) => id === selected));
    return `<div class="segments ${className}"${action ? "" : ' role="tablist"'}${label ? ` aria-label="${label}"` : ""} data-i="${active}" style="--tabs:${items.length};--segment-gaps:${7 + items.length}px">
      <i class="seg-ind" style="--i:${active}"></i>
      ${items.map(([id, text, attrs]) => `<button type="button"${action ? "" : ` role="tab" aria-selected="${id === selected}"`} class="${id === selected ? "on" : ""}" ${attrs || ""}>${text}</button>`).join("")}</div>`;
  },

  secTitle(text, arrow = false, to = "") {
    return `<div class="sec-title h25"${to ? ` data-go="${to}" style="cursor:pointer"` : ""}><span>${nb(text)}</span>${arrow ? UI.arrowDot() : ""}</div>`;
  },

  homeIndicator() { return `<div class="home-ind"></div>`; },

  // Шкала и шаги «Ваш план на жильё»
  plan({ done = 1, total = 7, steps }) {
    const bar = Array.from({ length: total }, (_, i) => `<i class="${i < done ? "done" : ""}"></i>`).join("");
    const cards = steps.map((s, i) => `
      <button class="plan-card" data-go="${s.go || ""}" data-toast="${s.toast || ""}">
        <img class="glow" src="${A("plan-glow.svg")}" alt="">
        <div class="pc-body">
          <span><span class="badge ${i === 0 ? "dark" : ""}">${s.badge}</span></span>
          <div class="pc-title">${nb(s.title)}</div>
          <div class="pc-text m20">${nb(s.text)}</div>
        </div>
        ${s.waiting ? `<span class="status-ico"><img src="${A("clock.svg")}" style="width:16px;height:16px" alt=""></span>` : UI.arrowDot()}
      </button>`).join("");
    return `<section class="plan"><div class="plan-bar">${bar}</div><div class="plan-steps">${cards}</div></section>`;
  },

  journal(title = "Как удачно продать", { firstTitle, cover = "journal-cover.jpg" } = {}) {
    const defaultTitle = "Какая средняя стоимость ремонта новостройке в*2025 году?";
    const cards = [firstTitle || defaultTitle, defaultTitle, defaultTitle].map(text =>
      `<div class="j-card"><img class="cover" src="${A(cover)}" alt=""><p class="h50">${nb(text)}</p></div>`).join("");
    return `<section class="journal">${UI.secTitle(title, true)}<div class="hscroll">${cards}</div></section>`;
  },

  // Лента в блоке (объявления, товары) с состояниями из макета «Состояния компонентов»:
  // загрузка — скелетон, пусто — заголовок и подсказка, ошибка — «Попробовать снова».
  // Состояние общее для всех лент, переключается в пульте («Блоки»).
  feed(html, { empty = ["Ничего не*нашлось", "Загляните в*соседние вкладки*— вдруг там есть то, что вы*давно искали."], error = "Не*удалось загрузить объявления", wide = false } = {}) {
    const st = state.blocks || "ok";
    if (st === "loading") return `<div class="hscroll compensate feed-sk" style="margin-top:16px" aria-label="Загружаем">${[0, 1, 2].map(() =>
      `<div class="sk-card ${wide ? "wide" : ""}"><i class="sk img"></i><i class="sk" style="width:60%;height:18px"></i><i class="sk" style="width:85%;height:14px"></i><i class="sk" style="width:50%;height:14px"></i></div>`).join("")}</div>`;
    if (st === "empty") return `<div class="feed-msg"><p class="h40">${nb(empty[0])}</p><p class="m20">${nb(empty[1])}</p></div>`;
    if (st === "error") return `<div class="feed-msg"><p class="h40">${nb(error)}</p><p class="m20">${nb("Попробуйте ещё раз*— должно сработать.")}</p>
      <button class="btn m" data-set='{"blocks":"ok"}'>Попробовать снова</button></div>`;
    return html;
  },

  listItem({ title, sub, imgs = ["st-a.jpg", "st-b.jpg", "st-c.jpg"], go = "" }) {
    return `<button class="list-item" data-go="${go}">
      <span class="stopka"><img class="s1" src="${A(imgs[0])}" alt=""><img class="s2" src="${A(imgs[1])}" alt=""><img class="s3" src="${A(imgs[2])}" alt=""></span>
      <span class="li-body"><span class="m20">${nb(title)}</span><span class="s20 sec">${nb(sub)}</span></span>
      <img class="chev" src="${A("chevron-ios.svg")}" alt="">
    </button>`;
  },
};
