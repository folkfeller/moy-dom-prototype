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
// «Страховка жилья» (секция «Застраховать квартиру») — вёрстка кодом. Логотипы страховщиков и иконки покрытий
// вырезаны из растровых кадров макета (отдельного экспорта нет).
const nbs = (t) => String(t).replace(/ /g, "\u00a0");
const INSURERS = [
  { k: "alfa", n: "АльфаСтрахование", price: "5 516 ₽", old: "6 489 ₽", from: "от 4 515 ₽ в год", cov: ["Не входит", "600 000 ₽", "200 000 ₽", "300 000 ₽"], go: "ins-pick" },
  { k: "sogaz", n: "СОГАЗ", price: "6 035 ₽", old: "7 100 ₽", from: "от 5 100 ₽ в год", cov: ["5 млн ₽", "700 000 ₽", "700 000 ₽", "700 000 ₽"], go: "ins-pick2" },
  { k: "reso", n: "РЕСО-Гарантия", from: "от 6 800 ₽ в год" },
];
const COVER = ["Стены, пол и перекрытия", "Отделка", "Мебель и техника", "Ущерб соседям"];
const insCard = (it, sel) => {
  const head = `<img class="ins-lg" src="${A("ins/" + it.k + ".svg")}" alt=""><span class="ins-nm"><b class="h40">${it.n}</b><span class="m20">${sel ? `${nbs(it.price)} в год <s>${nbs(it.old)}</s>` : nbs(it.from)}</span></span><i class="ins-rd ${sel ? "on" : ""}"></i>`;
  if (!sel) return `<button class="ins-c" ${it.go ? `data-go="${it.go}"` : `data-toast="Тарифы РЕСО-Гарантии — в следующих версиях"`}>${head}</button>`;
  return `<div class="ins-c sel"><div class="ins-h">${head}</div>
    <div class="ins-tr"><span class="on">Оптимальная</span><span>Базовая</span><span>Расширенная</span></div>
    ${COVER.map((c, i) => `<div class="ins-cv"><span class="ins-ci"><img src="${A("ins/cov" + i + ".svg")}" alt="" width="20" height="20"></span><span><span class="m20">${c}</span><span class="s20 sec">${nbs(it.cov[i])}</span></span></div>`).join("")}
    <button class="btn primary dark" data-go="ins-pay">Оформить полис</button></div>`;
};
const insPick = (id, title, selK) => screen(id, {
  title, group: INS, noInd: true,
  html: () => `<div class="ins"><div class="ins-top">${UI.statusBar()}${UI.navBar({})}</div>
    <div class="ins-body"><h1 class="h25">Страховка жилья</h1><p class="m20 ins-ad">Санкт-Петербург, Проспект Славы, 51, кв. 84</p>
      <div class="ins-per"><span class="on">На год с Авито <b class="ins-b">−15%</b></span><span>На месяц</span></div>
      <div class="ins-first ${selK === "alfa" ? "dk" : ""}"><div class="ins-fl">Чаще выбирают</div>${insCard(INSURERS[0], selK === "alfa")}</div>
      ${INSURERS.slice(1).map((it) => insCard(it, it.k === selK)).join("")}
    </div></div>`,
});
insPick("ins-pick", "Страховка жилья: чаще выбирают", "alfa");
insPick("ins-pick2", "Страховка жилья: другая страховая", "sogaz");
screen("ins-pay", {
  title: "Оплата страховки", group: INS, noInd: true,
  html: () => `<div class="ins"><div class="ins-top">${UI.statusBar()}${UI.navBar({ title: "Оплата страховки" })}</div>
    <div class="ins-body ins-pb">
      <div class="m20 sec">Откуда</div>
      <button class="ins-row"><img src="${A("ins/wallet.png")}" alt="" width="48" height="48"><span><span class="m20">Кошелёк</span><span class="s20 sec">На балансе 100&nbsp;000&nbsp;₽</span></span><img class="ins-ch" src="${A("bk3/chev.svg")}" alt="" width="12" height="20"></button>
      <div class="m20 sec">Куда</div>
      <div class="ins-row"><span class="ins-hs"><img src="${A("ins/house.png")}" alt="" width="56" height="56"><img class="ins-hb" src="${A("ins/house-ok.png")}" alt="" width="20" height="20"></span><span><span class="m20">Санкт-Петербург, Проспект Славы, 51, кв.&nbsp;84</span><span class="s20 sec">Страхование ипотеки · до 20.01.2027</span></span></div>
      <div class="ins-who"><img src="${A("ins/alfa.svg")}" alt="" width="48" height="48"><b class="h25">АльфаСтрахование</b></div>
      <div class="ins-ln"><span>Стоимость страховки</span><i></i><span>5&nbsp;516&nbsp;₽ в год</span></div>
      <div class="ins-ln"><span>Стоимость жилья</span><i></i><span>29&nbsp;900&nbsp;000&nbsp;₽</span></div>
      <div class="ins-ln"><span>Срок</span><i></i><span>1 год</span></div>
      <div class="s20 sec">Страховые риски</div>
      <p class="m20">Пожар • Удар молнии • Взрыв бытового газа/бытовых котлов • Залив • Стихийное бедствие (в т.ч. затопление грунтовыми водами / выход подпочвенных вод • Оползень (обвал) / просадка и оседание грунта • Противоправные действия третьих лиц</p>
    </div>
    <div class="bkp-bar"><button class="btn primary dark" data-go="ins-wait">Оплатить 5&nbsp;516&nbsp;₽</button></div></div>`,
});
// «Один момент»: в макете сам переходит в «Оплата прошла», в прототипе — нажатием
const insWait = (id, to, title, grp) => screen(id, {
  title, group: grp, noInd: true,
  html: () => `<div class="ins"><div class="ins-top">${UI.statusBar()}${UI.navBar({ title: "Оплата страховки", left: UI.closeBtn(false, "back") })}</div>
    <button class="ins-mid" data-go="${to}" aria-label="Ждать ответ банка"><i class="ins-spin"></i><b class="h25">Один момент</b><span class="m20">Загружается страница</span></button></div>`,
});
const insDone = (id, title, grp, label, go, set) => screen(id, {
  title, group: grp, noInd: true,
  html: () => `<div class="ins"><div class="ins-top">${UI.statusBar()}${UI.navBar({ left: UI.closeBtn(false, "home") })}</div>
    <div class="ins-mid"><img src="${A("ins/ok.png")}" alt="" width="225" height="160"><b class="h25">Оплата прошла</b><span class="m20">Эту страницу можно закрыть</span></div>
    <div class="bkp-bar"><button class="btn primary dark" data-go="${go}" ${set ? `data-set='${JSON.stringify(set)}'` : ""}>${label}</button></div></div>`,
});
insWait("ins-wait", "ins-ok", "Оплата страховки: загрузка", INS);
insDone("ins-ok", "Оплата страховки: прошла", INS, "Вернуться в Мой дом", "home", { insured: true, tab: "own", goal: "own" });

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
// Самостоятельная продажа, этап «Оформите сделку» (15288:111147): «Да» завершает продажу
nsScreen("sell-deal", "Продать самостоятельно: оформите сделку", SN, "s4", 2358, [[8, 50, 44, 40, "back", "Назад"], [203, 587, 64, 34, "home", "Да", { tab: "sell", sold: true, goal: "sell", onboarded: true }], [274, 587, 64, 34, "back", "Нет"]]);
// «Владеть (без адреса)» (15288:112521)
nsScreen("own-noaddr", "Владеть: без адреса", "Продать: новые состояния", "o1", 2893, [[8, 50, 44, 40, "back", "Назад"]]);
