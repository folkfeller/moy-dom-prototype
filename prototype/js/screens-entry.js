// Точки входа в «Мой дом» из других разделов Авито.
const ENTRY = [
  ["ep-my-ads", "Оценить: мои объявления", "Мои объявления"],
  ["ep-ad", "Оценить: объявление", "Активно"],
  ["ep-price-history", "Оценить: история цены", "История цены"],
  ["ep-realty-old", "Оценить: раздел «Недвижимость»", "Недвижимость"],
  ["ep-realty-widget", "Оценить: сервисы в поиске", "Поиск на Авито"],
  ["ep-addresses", "Жить: мои адреса", "Мои адреса"],
  ["ep-profile", "Жить: профиль", "Профиль"],
  ["ep-complex", "Жить: ЖК", "Жилой комплекс"],
  ["ep-house", "Жить: дом", "О доме"],
];

function entryPromo(title, sub, img, label) {
  return `<article class="card live-panel entry-promo"><div><b class="h40">${title}</b><p class="s20">${sub}</p><button class="btn m" data-go="my-dom">${label}</button></div><img src="${A(img)}" alt=""></article>`;
}
function entryListings(to="ep-ad") {
  return `<div class="hscroll live-rail">${["listing-1.jpg","listing-2.jpg","listing-3.jpg"].map((file,i)=>listingCard({img:file,price:["17 500 000 ₽","9 699 999 ₽","23 500 000 ₽"][i],params:"2-к. квартира, 52 м², 11/16 эт.",metro:"Санкт-Петербург",go:to})).join("")}</div>`;
}
function entryPage(s,id,heading) {
  const estimate = entryPromo("Сколько стоит ваше жильё","Покажем рыночную цену в новом разделе «Мой дом».","pv-house.png","Узнать цену");
  const home = entryPromo("Мой дом","Стоимость содержания, услуги и всё о вашем жилье.","building.png","Открыть Мой дом");
  let body, foot = "";
  switch (id) {
    case "ep-my-ads":
      body = `<div class="live-split"><article class="card live-panel"><b>4 818 900 ₽</b><span>Принесли продажи</span></article><article class="card live-panel"><b>Статистика</b><span>По всем объявлениям</span></article></div>
        <div class="chips scroll live-rail">${["Активные","Архив","Черновики"].map((label,i)=>`<button class="chip${(s.entryAds||0)===i?" on":""}" data-set='{"entryAds":${i}}'>${label}</button>`).join("")}</div>
        <label class="input"><input aria-label="Поиск по объявлениям" placeholder="Поиск по объявлениям"></label>${estimate}${s.entryAds?'<p class="sec">В этом разделе пока нет объявлений</p>':entryListings()}`;
      foot = '<button class="btn primary" data-go="sell-publish">Разместить объявление</button>';
      break;
    case "ep-ad":
      body = `<div class="hscroll live-photos">${["listing-2.jpg","listing-1.jpg"].map((file,i)=>`<img src="${A(file)}" alt="Фото объявления ${i+1}" draggable="false">`).join("")}</div><button class="btn" data-go="sell-visible">Поднять показы</button>
        ${estimate}<h2 class="h25">2-к. квартира, 41 м², 3/20 эт.</h2><b class="h40">9 699 999 ₽</b><p>Москва, Лесная ул., 7</p><button class="btn" data-go="ep-price-history">История цены</button>`;
      break;
    case "ep-price-history":
      body = `${entryPromo("Сколько стоит жильё по рынку","Покажем независимую оценку и что на неё влияет.","pv-house.png","Оценить это")}
        ${[["23 января","90 100 000 ₽"],["9 января","90 110 000 ₽"],["3 января","90 110 000 ₽"],["1 января","90 100 000 ₽"]].map(([label,price])=>`<div class="row"><span>${label}</span><b>${price}</b></div>`).join("")}`;
      foot = `<button class="btn primary" data-set='{"entryWatch":${!s.entryWatch}}'>${s.entryWatch?"Вы следите за ценой":"Следить за ценой"}</button>`;
      break;
    case "ep-addresses":
      body = `<h2 class="h25">Ваши адреса</h2><button class="btn" data-go="add-address">Добавить адрес</button><button class="card live-panel" data-go="ep-house"><b>Проспект Славы, 51</b><span>Санкт-Петербург</span></button>${home}`;
      break;
    case "ep-profile":
      body = `<h2 class="h25">Мой профиль</h2><button class="btn" data-go="ep-my-ads">Мои объявления</button><button class="btn" data-go="ep-addresses">Мои адреса</button>${home}`;
      break;
    case "ep-complex":
    case "ep-house":
      body = `<img class="live-building" src="${A(id==="ep-complex"?"building.png":"hero-window.jpg")}" alt=""><h2 class="h25">${id==="ep-complex"?"ЖК «София»":"Проспект Славы, 51"}</h2><p>Санкт-Петербург</p>
        <details class="card live-panel"><summary>Параметры дома</summary><p>Монолитный дом, 16 этажей</p></details>${home}${entryListings("card-sec")}`;
      break;
    default:
      body = `<label class="input"><input placeholder="Город, адрес, район" aria-label="Место поиска"></label><div class="chips scroll live-rail"><button class="chip on" data-go="serp-sec">Купить</button><button class="chip" data-go="serp-new">Новостройки</button><button class="chip" data-go="ob-filters">Фильтры</button></div><button class="btn primary" data-go="serp-sec">Показать объявления</button>${estimate}${entryListings("card-new")}`;
  }
  return livePage("",body,foot,{nav:heading,back:id==="ep-realty-old" ? "start" : "ep-realty-old"});
}
for (const [id,title,heading] of ENTRY) screen(id,{title,group:"Точки входа",html:s=>entryPage(s,id,heading)});
