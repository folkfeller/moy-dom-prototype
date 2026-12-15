// «Бронирование» (секция «Бронирование, целевой») и «Ассистент» (секция «AI ассистент») из макета.
// Экраны — растровые экспорты в 2x с кликабельными зонами. Длинные экраны прокручиваются между
// закреплённой шапкой и закреплённой нижней панелью (отдельными кусками макета).

const BK_BACK = [8, 50, 44, 40];
const hot = (x, y, w, h, go, label) => `<button class="entry-hot" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px" data-go="${go}" aria-label="${label}"></button>`;
const zones = (zs) => zs.map(([x, y, w, h, go, label]) => hot(x, y, w, h, go, label)).join("");

// Статичный экран 375×812
function bkStatic(id, title, group, img, zs) {
  screen(id, {
    title, group, noInd: true,
    html: () => `<div class="entry" style="height:812px"><img class="entry-img" src="${A(img)}" alt="${title}">${zones(zs)}</div>`,
  });
}

// Экран с прокруткой: шапка (topH) и нижняя панель (botH) закреплены, середина листается.
// Зоны шапки/середины/панели задаются в координатах своего куска.
function bkScroll(id, title, group, name, topH, botH, { top = [], mid = [], bot = [] }) {
  const piece = (k) => A(`${name}-${k}.jpg`);
  screen(id, {
    title, group, noInd: true,
    html: () => `<div class="entry bk-scr" style="height:812px">
      ${topH ? `<div class="bk-top" style="height:${topH}px"><img src="${piece("t")}" alt="">${zones(top)}</div>` : ""}
      <div class="bk-mid" style="top:${topH}px;bottom:${botH}px"><div class="bk-inner"><img src="${piece("m")}" alt="${title}">${zones(mid)}</div></div>
      ${botH ? `<div class="bk-bot" style="height:${botH}px"><img src="${piece("b")}" alt="">${zones(bot)}</div>` : ""}
    </div>`,
  });
}

const BK = "Бронирование";
bkStatic("bk-card", "Карточка новостройки", BK, "bk/b1.jpg", [
  [...BK_BACK, "back", "Назад"], [16, 535, 343, 52, "bk-period", "Забронировать"]]);
bkStatic("bk-period", "Выбрать период", BK, "bk/b2.jpg", [
  [...BK_BACK, "back", "Назад"], [193, 720, 170, 52, "bk-confirm", "К подтверждению"]]);
bkScroll("bk-confirm", "Подтверждение брони", BK, "bk/b3", 96, 106, {
  top: [[...BK_BACK, "back", "Назад"]], bot: [[194, 13, 170, 52, "bk-sent", "Отправить заявку"]]});
bkStatic("bk-sent", "Заявка отправлена", BK, "bk/b4.jpg", [
  [...BK_BACK, "back", "Назад"], [16, 535, 343, 146, "bk-ok", "Застройщик подтвердил заявку"]]);
bkStatic("bk-ok", "Заявка подтверждена", BK, "bk/b5.jpg", [
  [...BK_BACK, "back", "Назад"], [40, 657, 295, 52, "bk-pay", "Оплатить 100 000 ₽"]]);
// Оплата брони: кадр макета 405×807, масштабируем до ширины экрана
screen("bk-pay", {
  title: "Оплата брони", group: BK, noInd: true,
  html: () => `<div class="entry" style="height:812px;background:#fff"><div style="position:absolute;left:0;top:0;width:405px;height:807px;transform:scale(${(375 / 405).toFixed(4)});transform-origin:0 0">
    <img src="${A("bk/b6.jpg")}" alt="Оплата брони" style="width:405px;height:807px;display:block">
    ${zones([[8, 8, 44, 40, "bk-ok", "Закрыть"], [10, 739, 385, 52, "bk-booked", "Перейти к оплате 100 000 ₽"]])}</div></div>`,
});
bkStatic("bk-booked", "Забронировано", BK, "bk/b7.jpg", [
  [...BK_BACK, "back", "Назад"], [16, 655, 343, 52, "bk-card", "Отменить бронь"]]);
bkScroll("bk-main", "Недвижимость: моя бронь", BK, "bk/b8", 0, 80, {
  mid: [[10, 604, 355, 92, "bk-booked", "Моя бронь"], [8, 50, 44, 40, "back", "Назад"]]});

const AI = "Ассистент";
bkStatic("ai-seller", "Ассистент: продавец", AI, "bk/a1.jpg", [
  [...BK_BACK, "back", "Назад"], [62, 530, 225, 40, "ai-seller-chat", "Выложи объявление за меня"]]);
bkStatic("ai-buyer", "Ассистент: покупатель", AI, "bk/a2.jpg", [
  [...BK_BACK, "back", "Назад"], [27, 440, 161, 40, "ai-buyer-chat", "Сравни избранные"]]);
bkScroll("ai-seller-chat", "Ассистент: чат продавца", AI, "bk/a3", 108, 89, { top: [[...BK_BACK, "back", "Назад"]] });
bkScroll("ai-buyer-chat", "Ассистент: чат покупателя", AI, "bk/a4", 108, 89, { top: [[...BK_BACK, "back", "Назад"]] });
