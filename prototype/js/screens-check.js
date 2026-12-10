// «Проверка жилья»: 7 состояний экрана (юридическая и техническая проверка), макеты секции «Проверка жилья».
// Экраны — растровые экспорты макета в 2x с кликабельными зонами: назад, вкладки, «Отправить запрос на проверку».

// [id, название, картинка, высота экрана, вкладка «Юридическая»→, вкладка «Техническая»→, кнопка внизу→]
const CHECK = [
  ["chk-ur-nomer", "Юридическая: номер квартиры указан", "ur-nomer", 1838, null, "chk-teh-vybor", "chk-ur-na-proverke"],
  ["chk-ur-bez-nomera", "Юридическая: номер квартиры не указан", "ur-bez-nomera", 1461, null, "chk-teh-vybor", "chk-ur-na-proverke"],
  ["chk-ur-na-proverke", "Юридическая: часть услуг на проверке", "ur-na-proverke", 1363, null, "chk-teh-na-proverke", "chk-ur-proverena"],
  ["chk-ur-proverena", "Юридическая: часть услуг проверена", "ur-proverena", 1363, null, "chk-teh-proverena", null],
  ["chk-teh-vybor", "Техническая: выбрать услугу", "teh-vybor", 1357, "chk-ur-nomer", null, "chk-teh-na-proverke"],
  ["chk-teh-na-proverke", "Техническая: часть услуг на проверке", "teh-na-proverke", 1457, "chk-ur-na-proverke", null, "chk-teh-proverena"],
  ["chk-teh-proverena", "Техническая: часть услуг проверена", "teh-proverena", 1457, "chk-ur-proverena", null, null],
];

CHECK.forEach(([id, title, img, h, toUr, toTeh, cta]) => {
  const zone = (x, y, w, hh, go, label) => `<button class="entry-hot" style="left:${x}px;top:${y}px;width:${w}px;height:${hh}px" data-go="${go}" aria-label="${label}"></button>`;
  screen(id, {
    title,
    group: "Проверка жилья",
    noInd: true,
    html: () => `<div class="entry" style="height:${h}px">
      <img class="entry-img" src="${A("chk-" + img + ".jpg")}" alt="${title}">
      ${zone(8, 48, 44, 44, "back", "Назад")}
      ${toUr ? zone(20, 377, 170, 56, toUr, "Юридическая") : ""}
      ${toTeh ? zone(193, 377, 160, 56, toTeh, "Техническая") : ""}
      ${cta ? zone(10, h - 100, 355, 56, cta, "Отправить запрос на проверку") : ""}
    </div>`,
  });
});
