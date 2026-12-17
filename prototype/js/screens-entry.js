// Точки входа в «Мой дом» из других разделов Авито.
// Экраны — растровые экспорты макетов Figma (секции «Точки входа на "Оценить"» и «Точки входа на "Жить"»),
// поверх них кликабельная зона на элементе, который ведёт в «Мой дом».

const ENTRY = [
  // [id, название, картинка, высота экрана в pt, зона [x, y, ширина, высота], подсказка]
  ["ep-my-ads", "Оценить: мои объявления", "moi-obyavleniya", 812, [12, 328, 351, 112]],
  ["ep-ad", "Оценить: объявление", "obyavlenie", 812, [10, 505, 355, 100]],
  ["ep-price-history", "Оценить: история цены", "istoriya-ceny", 812, [16, 313, 344, 152]],
  ["ep-realty-old", "Оценить: раздел «Недвижимость»", "nedvizhimost-old", 812, [140, 202, 94, 48]],
  ["ep-realty-widget", "Оценить: сервисы в поиске", "podborka", 812, [192, 462, 76, 90]],
  ["ep-addresses", "Жить: мои адреса", "adresa", 813, [10, 524, 355, 184]],
  ["ep-profile", "Жить: профиль", "profil", 812, [276, 376, 74, 88]],
  ["ep-complex", "Жить: ЖК", "zhk", 1064, [10, 730, 355, 72]],
  ["ep-house", "Жить: дом", "dom", 1064, [10, 574, 355, 72]],
];

// Постоянные точки входа остаются в продукте всегда, остальные — промо (временные).
const ENTRY_PERMANENT = new Set(["ep-realty-widget", "ep-profile", "ep-addresses", "ep-ad"]);

ENTRY.forEach(([id, title, img, h, [x, y, w, hh]]) => {
  screen(id, {
    title,
    group: ENTRY_PERMANENT.has(id) ? "Точки входа: постоянные" : "Точки входа: промо",
    noInd: true,
    html: () => `<div class="entry" style="height:${h}px">
      <img class="entry-img" src="${A("entry/" + img + ".jpg")}" alt="${title}">
      <button class="entry-hot" style="left:${x}px;top:${y}px;width:${w}px;height:${hh}px" data-go="my-dom" aria-label="Открыть «Мой дом»"></button>
    </div>`,
  });
});
