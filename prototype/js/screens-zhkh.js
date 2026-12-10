// «Оплатить ЖКХ»: выбор способа оплаты и чек (макеты «Оплатить ЖКХ»).
// Экраны — растровые экспорты макета в 3x с кликабельными зонами; оплата тестовая.

const ZHKH = [
  ["zhkh-pay", "ЖКХ: способ оплаты", "zhkh-oplata", [[ "ks-none", 8, 50, 44, 44, "back" ], ["pay", 71, 716, 289, 52, "zhkh-receipt"]]],
  ["zhkh-receipt", "ЖКХ: чек об оплате", "zhkh-chek", [["close", 8, 50, 44, 44, "my-dom"]]],
];

ZHKH.forEach(([id, title, img, zones]) => {
  screen(id, {
    title,
    group: "Оплата ЖКХ",
    noInd: true,
    html: () => `<div class="entry" style="height:812px">
      <img class="entry-img" src="${A(img + ".jpg")}" alt="${title}">
      ${zones.map(([, x, y, w, h, go]) => `<button class="entry-hot" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px" data-go="${go}" aria-label="${go === "back" ? "Назад" : go === "my-dom" ? "Закрыть" : "Перейти к оплате"}"></button>`).join("")}
    </div>`,
  });
});
