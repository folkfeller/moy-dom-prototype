// «Комфортная сделка»: форма заявки на продажу, успех и ошибка (макеты «Форма заявки КС»).
// Номер телефона — тестовый, заявка никуда не отправляется.

const KS_USP = [
  ["usp1.png", "Быстро и по рыночной цене", "За 2—3 месяца вместо полугода"],
  ["usp2.png", "Безопасно", "Поиск покупателя, документы, оформление сделки —*на*проверенном агенте"],
  ["usp3.png", "Прозрачно", "Без предоплаты и скрытых комиссий"],
  ["agents.png", "Проверенные агенты", "Профессионалы, которые берут сделку на себя"],
];

screen("ks-form", {
  title: "Форма заявки",
  group: "Комфортная сделка",
  html: (s) => {
    const buy = s.ksFor === "buy";
    return `<div class="ks ${s.ksKbd ? "" : "tall"}">
    <div class="ks-top">${UI.statusBar()}${UI.navBar({ backTo: "back" })}</div>
    <div class="ks-body">
      <img class="ks-logo" src="${A("ks/logo.png")}" alt="">
      <h1 class="ks-h">${nb(`Доверьте ${buy ? "покупку" : "продажу"} «Комфортной сделке»`)}</h1>
      <p class="ks-t m20">${nb(buy ? "Найдём лучшее в*вашем бюджете и*возьмём всё сложное на*себя." : "Найдём покупателя недвижимости и*возьмём всё сложное на*себя.")}</p>
      <div class="ks-form">
        <label class="input ${s.ksKbd ? "" : "empty"}" ${s.ksKbd ? "" : `data-set='{"ksKbd":true}'`}>
          <input type="tel" value="${s.ksKbd ? "+7 900 000 00 00" : ""}" placeholder="Ваш телефон" inputmode="tel" ${s.ksKbd ? "" : "readonly"}>
          ${s.ksKbd ? `<span></span><img class="ico" src="${A("close.svg")}" alt="" data-set='{"ksKbd":false}'>` : ""}
        </label>
        <button class="btn primary" data-go="ks-success" data-set='{"ksKbd":false}'>Отправить заявку</button>
      </div>
      <div class="ks-usp">${KS_USP.map(([img, t, d]) => `<div class="ks-key"><div class="ks-img"><img src="${A("ks/" + img)}" alt=""></div><div><b>${nb(t)}</b><p>${nb(d)}</p></div></div>`).join("")}</div>
    </div>
    ${s.ksKbd ? `<img class="ks-kbd" src="${A("ks/keyboard.png")}" alt="">` : ""}
  </div>`;
  },
});

screen("ks-success", {
  title: "Заявка отправлена",
  group: "Комфортная сделка",
  html: (s) => `<div class="ks">
    <div class="ks-top">${UI.statusBar()}</div>
    <div class="ks-msg">
      <h1 class="ks-h">Спасибо за заявку</h1>
      <p class="ks-t m20">${nb(s.ksFor === "buy" ? "Скоро позвоним, чтобы рассказать, как можем помочь с*покупкой жилья." : "Скоро позвоним, чтобы рассказать, как можем помочь с*продажей вашей недвижимости.")}</p>
      <div class="ks-ok">
        <div class="ks-bld"><img src="${A("ks/building.png")}" alt=""></div>
        <img class="ks-frame" src="${A("ks/success-frame.svg")}" alt="">
        <img class="ks-check" src="${A("ks/success-check.svg")}" alt="">
      </div>
    </div>
    <div class="ks-bottom"><button class="btn primary" data-open-ks-plan>Открыть план</button></div>
  </div>`,
});

screen("ks-error", {
  title: "Не получилось отправить",
  group: "Комфортная сделка",
  html: () => `<div class="ks">
    <div class="ks-top">${UI.statusBar()}${UI.navBar({ backTo: "ks-form" })}</div>
    <div class="ks-msg" style="top:156px">
      <h1 class="ks-h">Не получилось отправить</h1>
      <p class="ks-t m20">${nb("Попробуйте ещё раз. А если не получится, загляните позже — всё починим.")}</p>
      <div class="ks-err"><img src="${A("ks/err.png")}" alt=""></div>
    </div>
    <div class="ks-bottom"><button class="btn primary" data-go="ks-success">Отправить ещё раз</button></div>
  </div>`,
});


document.addEventListener("click", (event) => {
  if (!event.target.closest(".phone [data-open-ks-plan]")) return;
  const goal = state.ksFor === "buy" ? "buy" : "sell";
  completePlanStep(goal, 3);
  set({
    tab: goal, onboarded: true, ksOnboarding: false,
    ...(goal === "buy" ? { buyStatus: "ks" } : { sellStatus: "ks", showSell: true }),
  }, false);
  go("~home");
});
