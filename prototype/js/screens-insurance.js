// «Страхование жилья», «Страхование ипотеки» (секции «Застраховать квартиру», «Решение от финтеха») и
// новые состояния «Продать» (секция «Продать»): растровые экспорты 2x с кликабельными зонами.
// «Один момент» (ожидание оплаты) в макете переходит в «Оплата прошла» само, в прототипе — нажатием.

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

const INS = "Страхование жилья";
nsScreen("ins-pick", "Страховка жилья: чаще выбирают", INS, "i1", 935, [NS_BACK, [40, 643, 296, 51, "ins-pay", "Оформить полис"], [16, 729, 343, 80, "ins-pick2", "СОГАЗ"]]);
nsScreen("ins-pick2", "Страховка жилья: другая страховая", INS, "i2", 935, [NS_BACK, [41, 738, 296, 51, "ins-pay", "Оформить полис"], [16, 286, 343, 80, "ins-pick", "АльфаСтрахование"]]);
nsScreen("ins-pay", "Оплата страховки", INS, "i3", 812, [NS_BACK, [10, 718, 355, 52, "ins-wait", "Оплатить 5 516 ₽"]]);
nsScreen("ins-wait", "Оплата страховки: загрузка", INS, "i4", 812, [[0, 250, 375, 250, "ins-ok", "Ждать ответ банка"]]);
nsScreen("ins-ok", "Оплата страховки: прошла", INS, "i5", 812, [[10, 728, 355, 52, "home", "Вернуться в Мой дом", { insured: true, tab: "own", goal: "own" }]]);

const MI = "Страхование ипотеки";
nsScreen("mi-offers", "Страхование ипотеки: предложения", MI, "f1", 927, [NS_BACK, [25, 321, 323, 52, "mi-pay", "Оформить страховку"], [25, 567, 323, 52, "mi-pay", "Оформить страховку"], [25, 813, 323, 52, "mi-pay", "Оформить страховку"]]);
nsScreen("mi-terms", "Условия страховки ипотеки", MI, "f2", 812, [[10, 723, 355, 52, "back", "Понятно"]]);
nsScreen("mi-pay", "Страхование ипотеки: оплата", MI, "f3", 812, [NS_BACK, [10, 723, 355, 44, "mi-wait", "Оплатить 20 000 ₽"]]);
nsScreen("mi-wait", "Страхование ипотеки: загрузка", MI, "f4", 812, [[0, 250, 375, 250, "mi-ok", "Ждать ответ банка"]]);
nsScreen("mi-ok", "Страхование ипотеки: оплата прошла", MI, "f5", 812, [[10, 725, 355, 52, "home", "Хорошо"]]);

const SN = "Продать: новые состояния";
nsScreen("sell-ad", "Продать: активное объявление и рекомендации", SN, "s1", 2778, [[8, 50, 44, 40, "back", "Назад"]]);
nsScreen("sell-ks", "Продать: подключена Комфортная сделка", SN, "s2", 2212, [[8, 50, 44, 40, "back", "Назад"]]);
nsScreen("sell-visible", "Заметный вид объявления", SN, "s3", 812, [NS_BACK, [10, 746, 355, 52, "back", "Продолжить"]]);
