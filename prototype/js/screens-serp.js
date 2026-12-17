const SR = "Выдача и карточка";
const listingPhotos = ["listing-2.jpg","listing-1.jpg","listing-3.jpg"];
function listingDetail(s, primary, booking = "") {
  const title = primary ? "3-к. квартира, 95,8 м², 18/18 эт." : "1-к. квартира, 37,5 м², 5/9 эт.";
  const price = primary ? "22 500 000 ₽" : "12 500 000 ₽";
  const key = primary ? "new" : "sec";
  const selected = !!s.detailFavorites?.[key];
  const address = primary ? "Санкт-Петербург, Полюстровский пр-т, 75" : "Москва, шоссе Энтузиастов, 18";
  const photos = primary ? ["book-gallery-1.jpg","book-gallery-2.jpg","book-gallery-3.jpg"] : listingPhotos;
  const statuses = {
    sent:["Заявка отправлена","Ждёт подтверждения, иначе отменится через 9:24 ч. После подтверждения сможете внести оплату — вам придёт уведомление."],
    confirmed:["Заявка подтверждена","Ждёт вашей оплаты, иначе отменится через 9:24 ч. Оплачивая, вы соглашаетесь с условиями сервиса."],
    booked:["Забронировано",`Объявление скрыто для всех до ${bookingEnd(s)}, но будет видно только вам`],
  };
  const status = statuses[booking];
  const right = `<button class="nb-right detail-fav" data-detail-favorite="${key}" aria-label="${selected?"Убрать из избранного":"В избранное"}" aria-pressed="${selected}"><img src="${A(selected?"favorite-filled.svg":"favorite-outline.svg")}" alt=""></button>`;
  return livePage("", `
    <div class="listing-gallery">
      <div class="hscroll live-photos listing-photos">${photos.map((file,i)=>`<img src="${A(file)}" alt="Фото квартиры ${i+1}" draggable="false">`).join("")}</div>
      ${booking==="sent"?'<span class="badge dark photo-count">1 из 18</span>':""}
    </div>
    <section class="listing-summary"><div class="listing-price"><b class="h10">${price}</b><p class="m20">${primary?"219 341 ₽ за м²":"333 333 ₽ за м²"}</p></div><p class="h30 listing-title">${title.replace(" эт.", " эт.")}</p>
    ${status ? `<div class="card book-status"><b class="h40">${status[0]}</b><span class="m20">${status[1]}</span>
       ${booking === "confirmed" ? `<button class="btn primary" data-go="bk-pay">Оплатить ${BOOK_PAYMENT}</button>` : ""}</div>`
       : '<button class="btn violet" data-go="bk-period">Забронировать</button>'}
    ${booking === "booked" ? '<button class="btn" data-go="bk-card" data-book-cancel>Отменить</button>' : '<div class="live-split listing-contacts"><button class="btn" data-toast="Номер будет доступен в опубликованном объявлении">Позвонить</button><button class="btn" data-go="ai-buyer-chat">Написать</button></div>'}
    </section>
    <section class="listing-location">
      ${primary?[`Лесная <span class="sec">16–20 мин.</span>`,`Выборгская <span class="sec">21–30 мин.</span>`,`Площадь Мужества <span class="sec">От 31 мин.</span>`].map(text=>`<div class="listing-metro"><i></i>${text}</div>`).join(""):""}
      <p>${address}</p><details class="listing-map"><summary>Показать на карте</summary><img class="live-map" src="${A(primary?"map-spb.jpg":"map-msk.jpg")}" alt="Карта района"></details></section>
    <button class="btn" data-check-listing="${booking === "booked" ? "booking" : "1"}">Проверить жильё</button>
    <button class="btn" data-go="mort-preapproval">Рассчитать ипотеку</button>`, "", { right, back:"return-booking", className:"listing-detail" });
}
function listingResults(s, primary) {
  const target = primary ? "card-new" : "card-sec";
  const prices = primary ? ["20 850 000 ₽","23 500 000 ₽","25 500 000 ₽"] : ["12 500 000 ₽","14 530 000 ₽","16 200 000 ₽"];
  const order = s.serpSort ? [2,1,0] : [0,1,2];
  return livePage("", `<label class="input"><input aria-label="Район, метро или адрес" placeholder="Москва, район, метро, адрес"></label>
    <div class="chips scroll live-rail">${[["Фильтры","ob-filters"],[primary ? "Новостройка" : "Вторичка",primary ? "serp-sec" : "serp-new"],["Количество комнат","ob-filters"],["Цена","ob-filters"],["Общая площадь","ob-filters"]].map(([label,go])=>`<button class="chip" data-go="${go}">${label}</button>`).join("")}</div>
    <div class="chips scroll live-rail"><button class="chip" data-set='{"serpSort":${!s.serpSort}}'>${s.serpSort?"Сначала дороже":"Сортировка"}</button>
    <button class="chip${s.serpAlerts?" on":""}" data-set='{"serpAlerts":${!s.serpAlerts}}'>Уведомлять о новых</button></div>
    ${primary?'<h2 class="h25">Каталог новостроек</h2><h3 class="h40">Квартиры</h3>':""}
    ${order.map(i=>`<article class="col live-listing"><button data-go="${target}"><img src="${A(listingPhotos[i])}" alt="Фото квартиры" draggable="false"></button><b class="h40">${prices[i]}</b><p>${primary ? ["ЖК «Малина Парк»","ЖК «Метрополия»","ЖК «Хамовники 12»"][i] : ["2-к. квартира, 52 м², 5/9 эт.","4-к. квартира, 406,3 м², 4/6 эт.","4-к. квартира, 146 м², 4/24 эт."][i]}</p>
      <div class="live-split"><button class="btn m" data-go="${target}">Подробнее</button><button class="btn m" data-go="ai-buyer-chat">Написать</button></div></article>`).join("")}`, "", { nav:"Поиск на Авито" });
}
for (const [kind,label,primary] of [["new","новостройки",true],["sec","вторичка",false]]) {
  screen(`serp-${kind}`,{ title:`Выдача: ${label}`, group:SR, html:s=>listingResults(s,primary) });
  screen(`card-${kind}`,{ title:`Карточка: ${label}`, group:SR, html:s=>listingDetail(s,primary) });
}
document.addEventListener("click", event => {
  const fav = event.target.closest(".phone [data-detail-favorite]");
  if (fav) {
    const key = fav.dataset.detailFavorite;
    set({ detailFavorites: { ...state.detailFavorites, [key]: !state.detailFavorites?.[key] } });
  }
  if (event.target.closest(".phone [data-book-cancel]")) {
    set({ buyStatus:"", bookingDays:null, planDone:state.planDone.filter(k=>k!==planDoneKey("buy",7)), planCursor:{...state.planCursor,buy:7} }, false);
  }
});
