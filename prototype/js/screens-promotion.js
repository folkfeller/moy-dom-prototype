const PROMOTIONS = [
  ["map","Большое объявление на карте","У вашего объявления будет большая карточка в результатах поиска.",139],
  ["xl","XL-объявление","У вашего объявления будет большая карточка в результатах поиска.",139],
  ["price","Выделение цены цветом","Подключайте, если цена — ваше конкурентное преимущество.",139],
];

function promotionAvailable(s) {
  return PROMOTIONS.some(([key]) => !s.promotionActive?.includes(key));
}

function promotionPreview(key) {
  const title = "Квартира-студия, 26 м²…";
  const price = "15 999 044 ₽";
  const photo = `<img src="${A("listing-1.jpg")}" alt="">`;
  if (key === "map") return `<div class="promotion-preview promotion-map">
    <i></i><i></i><i></i><i></i><div class="promotion-mini">${photo}<span><b>${price}</b><span>${title}</span></span></div></div>`;
  return `<div class="promotion-preview promotion-sample ${key}">${photo}<div><b>${price}</b><p>${title}</p></div></div>`;
}

function promotionCard(item, active, selected) {
  const [key,title,description,price] = item;
  const connected = active.includes(key);
  const on = connected || selected.includes(key);
  const icon = key === "map"
    ? '<span class="promotion-map-icon"><svg viewBox="0 0 24 24" width="25" height="25" fill="none" aria-hidden="true"><path fill="white" d="M2 5l6-3 8 3 6-3v17l-6 3-8-3-6 3V5Zm7-1v13l6 2V7L9 4Z"/></svg></span>'
    : `<img class="promotion-icon" src="${A("promotion-"+key+".svg")}" alt="">`;
  return `<article class="card promotion-card">
    <header>${icon}<div><span class="s20">Цена</span><strong class="h40">${price} ₽</strong></div><div><span class="s20">Срок</span><strong class="h40">7 дней</strong></div>
      <button class="promotion-switch" role="switch" aria-label="${title}" aria-checked="${on}" data-promotion-option="${key}"${connected?" disabled":""}><span></span></button></header>
    <h2 class="h30">${title}</h2><p class="m20">${connected?"Подключено на 7 дней":description}</p>${promotionPreview(key)}</article>`;
}

screen("sell-visible", {
  title:"Заметный вид объявления", group:SN,
  html(s) {
    const active = s.promotionActive || [], selected = s.promotionDraft || [];
    const total = PROMOTIONS.reduce((sum,[key,,,price]) => sum + (selected.includes(key) && !active.includes(key) ? price : 0), 0);
    const help = `<button class="btn s nb-right promotion-help" data-set='{"sheet":"promotionHelp"}'>Помощь</button>`;
    return livePage("", `<h1 class="promotion-title">Заметный вид объявления</h1>
      <div class="promotion-cards">${PROMOTIONS.map(item=>promotionCard(item,active,selected)).join("")}</div>`,
      `<div class="promotion-footer"><div class="promotion-limit"><span>44</span><p class="m20">Лимит увеличится на 36 контактов, пока действует продвижение</p></div>
        <button class="btn primary" data-promotion-confirm${!total?" disabled":""}>Продолжить</button></div>`,
      { right:help, className:"promotion-page" });
  },
});

SHEETS.promotionHelp = () => `<div class="bs-dim" data-set='{"sheet":""}'></div><section class="bs fit" role="dialog" aria-label="Помощь">
  <i class="grabber"></i><button class="bs-close" data-set='{"sheet":""}' aria-label="Закрыть"><img src="${A("close.svg")}" alt=""></button>
  <div class="bs-scroll"><h2 class="h25">Услуги продвижения</h2><p class="m20">Можно выбрать сразу несколько услуг. Они будут действовать 7 дней.</p></div>
  <div class="bs-foot"><button class="btn primary" data-set='{"sheet":""}'>Понятно</button></div></section>`;

screen("sell-promotion-ok", {
  title:"Продвижение: оплата прошла", group:SN,
  html:()=>livePage("", `<div class="live-result promotion-success"><img src="${A("promotion-success.png")}" alt=""><h1 class="h25">Оплата прошла</h1><p class="m20">Эту страницу можно закрыть</p></div>`,
  '<button class="btn primary" data-promotion-return>Вернуться в Мой дом</button>',{left:'<button class="nb-left" data-promotion-return aria-label="Закрыть"><img class="icon" src="assets/close.svg" alt=""></button>'}),
});

document.addEventListener("click", event => {
  const button = event.target.closest(".phone :is([data-promotion-option], [data-promotion-confirm], [data-promotion-return])");
  if (!button || button.disabled) return;
  const active = state.promotionActive || [];
  const draft = state.promotionDraft || [];
  const key = button.dataset.promotionOption;
  if (key) {
    if (!active.includes(key)) set({ promotionDraft: draft.includes(key) ? draft.filter(item=>item!==key) : [...draft,key] });
    return;
  }
  if (button.hasAttribute("data-promotion-confirm")) {
    if (!draft.length) return;
    completePlanStep("sell", 5);
    set({ promotionActive:[...new Set([...active,...draft])], promotionDraft:[], planCursor:{...state.planCursor,sell:6} },false);
    go("~sell-promotion-ok");
    return;
  }
  set({tab:"sell",onboarded:true,sellStatus:state.sellStatus||"ad"},false);
  go("~home");
});
