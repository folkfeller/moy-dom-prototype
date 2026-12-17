// «Комфортная сделка»: форма заявки на продажу, успех и ошибка (макеты «Форма заявки КС»).
// Номер телефона — тестовый, заявка никуда не отправляется.

const KS_DEMO_PHONE = "+7 900 000 00 00";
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
    return `<div class="ks tall">
    <div class="ks-top">${UI.statusBar()}${UI.navBar({ backTo: "back" })}</div>
    <div class="ks-body">
      <img class="ks-logo" src="${A("ks/logo.png")}" alt="">
      <h1 class="ks-h">${nb(`Доверьте ${buy ? "покупку" : "продажу"} «Комфортной сделке»`)}</h1>
      <p class="ks-t m20">${nb(buy ? "Найдём лучшее в*вашем бюджете и*возьмём всё сложное на*себя." : "Найдём покупателя недвижимости и*возьмём всё сложное на*себя.")}</p>
      <form class="ks-form">
        <label class="input">
          <input type="tel" aria-label="Ваш телефон" autocomplete="tel" value="${KS_DEMO_PHONE}" placeholder="Ваш телефон" inputmode="tel" required>
          <button class="ico" type="button" data-clear aria-label="Очистить"><img src="${A("input-close.svg")}" alt=""></button>
        </label>
        <button class="btn primary" type="submit">Отправить заявку</button>
      </form>
      <div class="ks-usp">${KS_USP.map(([img, t, d]) => `<div class="ks-key"><div class="ks-img"><img src="${A("ks/" + img)}" alt=""></div><div><b>${nb(t)}</b><p>${nb(d)}</p></div></div>`).join("")}</div>
    </div>
  </div>`;
  },
  mount(root) {
    const form = root.querySelector(".ks-form");
    const input = form.querySelector("input");
    const submit = form.querySelector("[type=submit]");
    input.addEventListener("input", () => {
      input.value = input.value.replace(/[^\d+ ()-]/g, "").slice(0,20);
      input.closest(".input").classList.toggle("empty", !input.value);
      submit.disabled = input.value.replace(/\D/g,"").length !== 11;
    });
    form.addEventListener("submit", event => {
      event.preventDefault();
      if (!submit.disabled) go("ks-success");
    });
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
    quizResume: { ...state.quizResume, [goal]: "" },
    planCursor: { ...state.planCursor, [goal]: goal === "sell" ? 5 : 8 },
    ...(goal === "buy" ? { buyStatus: "ks" } : { sellStatus: "ks", showSell: true }),
  }, false);
  go("~home");
});
