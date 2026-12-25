const SR = "Выдача и карточка";
const listingPhotos = ["listing-2.jpg","listing-1.jpg","listing-3.jpg"];
function listingDetail(s, primary, booking = "") {
  const home = booking === "booked" ? bookedHome(s) : booking ? bookingHome(s) : null;
  const title = home ? nb(home.params) : primary ? "3-к. квартира, 95,8 м², 18/18 эт." : "1-к. квартира, 37,5 м², 5/9 эт.";
  const price = home?.price || (primary ? "22 500 000 ₽" : "12 500 000 ₽");
  const key = home?.id || (primary ? "new" : "sec");
  const selected = !!s.detailFavorites?.[key];
  const address = home?.address || (primary ? "Санкт-Петербург, Полюстровский пр-т, 75" : "Москва, шоссе Энтузиастов, 18");
  const photos = home?.id ? [home.img] : primary ? ["book-gallery-1.jpg","book-gallery-2.jpg","book-gallery-3.jpg"] : listingPhotos;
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
    <button class="btn" data-go="mort-preapproval">Рассчитать ипотеку</button>`, booking === "booked" ? '<button class="btn primary" data-go="home">В Мой дом</button>' : "", { right, back:"return-booking", className:"listing-detail" });
}
// Экраны раздела «Выдача и карточка» (секция «Что показываем в айтеме», 15288:177384) — растровые экспорты макета 2x
// с кликабельными зонами, чтобы совпадать с макетом. «Забронировать» ведёт в сценарий бронирования.
const NS_BACK = [8, 50, 44, 40, "back", "Назад"];
const nsHot = ([x, y, w, h, go, label, set]) => `<button class="entry-hot" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px" data-go="${go}"${set ? ` data-set='${JSON.stringify(set)}'` : ""} aria-label="${label}"></button>`;

// Экран высотой 812 или выше: при высоте больше 812 листается
function nsScreen(id, title, group, img, h, zs) {
  screen(id, {
    title, group, noInd: true,
    html: () => `<div class="entry" style="height:812px;overflow-y:${h > 812 ? "auto" : "hidden"};scrollbar-width:none">
      <div style="position:relative;height:${h}px"><img src="${A("ns/" + img + ".jpg")}" style="display:block;width:375px;height:${h}px" alt="${title}">${zs.map(nsHot).join("")}</div></div>`,
  });
}
nsScreen("serp-new", "Выдача: новостройки", SR, "sr-sn", 2365, [NS_BACK, [16, 600, 343, 320, "card-new", "ЖК «Малина Парк»"]]);
nsScreen("card-new", "Карточка: новостройка", SR, "sr-cn", 3181, [NS_BACK, [16, 535, 343, 52, "bk-period", "Забронировать"]]);
nsScreen("serp-sec", "Выдача: вторичка", SR, "sr-sv", 2365, [NS_BACK, [0, 540, 375, 350, "card-sec", "2-к. квартира, 12 500 000 ₽"]]);
nsScreen("card-sec", "Карточка: вторичка", SR, "sr-cv", 2839, [NS_BACK, [16, 570, 343, 52, "bk-period", "Забронировать"], [16, 2749, 343, 52, "chk-ur-nomer", "Заказать расширенную проверку"]]);
document.addEventListener("click", event => {
  const fav = event.target.closest(".phone [data-detail-favorite]");
  if (fav) {
    const key = fav.dataset.detailFavorite;
    set({ detailFavorites: { ...state.detailFavorites, [key]: !state.detailFavorites?.[key] } });
  }
  if (event.target.closest(".phone [data-book-cancel]")) {
    set({ buyStatus:"", bookingDays:null, bookedListing:null, bookingListing:null, planDone:state.planDone.filter(k=>k!==planDoneKey("buy",7)), planCursor:{...state.planCursor,buy:7} }, false);
  }
});
