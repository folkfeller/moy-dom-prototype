const UTILITIES = "Оплата ЖКХ";
const UTILITY_FIELDS = [
  ["account", "Лицевой счёт", "•••• •••• ••••"],
  ["period", "Период оплаты", "11.2026"],
  ["meter", "Показания счётчиков", "2856"],
  ["amount", "Сумма", "2 500"],
];
const UTILITY_SCAN = Object.fromEntries(UTILITY_FIELDS.map(([key, , value]) => [key, value]));
const UTILITY_METHODS = [
  ["wallet", "Кошелёк", "На балансе для покупок 19 ₽"],
  ["alfa", "МИР", "Карта Альфа-Банка"],
  ["sbp", "СБП", "Оплата в приложении вашего банка"],
  ["mir", "МИР", "Сохранённая карта"],
  ["card", "Новая карта", "Visa, Mastercard, МИР"],
  ["sber", "Сбербанк", "Если пользуетесь приложением банка"],
  ["tbank", "Т-Банк", "Если пользуетесь приложением банка"],
];
const UTILITY_DATE = "3 декабря, 21:47";
const utilityAmount = s => parseQuizNumber(s.utilityData?.amount) || 2500;
const utilityMethod = s => UTILITY_METHODS.find(([id]) => id === s.utilityMethod) || UTILITY_METHODS[2];

function utilityLogo() {
  return `<span class="utility-provider-logo"><img src="${A("utilities-provider.png")}" alt=""></span>`;
}

function utilityMethodIcon(id) {
  const marks = {
    wallet: '<i></i><i></i><i></i><i></i>',
    alfa: '<span>А</span>',
    sbp: `<img src="${A("utilities-sbp.svg")}" alt="">`,
    mir: "<span>МИР</span>",
    card: "<span>+</span>",
    sber: `<img src="${A("bank-sber.png")}" alt="">`,
    tbank: `<img src="${A("bank-tbank.png")}" alt="">`,
  };
  return `<span class="utility-method-icon utility-method-${id}" aria-hidden="true">${marks[id]}</span>`;
}

screen("zhkh-pay", {
  title: "Оплатить ЖКХ",
  group: UTILITIES,
  html: s => livePage("", `
    <div class="utility-intro">
      <div class="card utility-provider">${utilityLogo()}<div><h1 class="h25">София СПб</h1><p class="m20">${s.ownedAddress || "Проспект Славы, 51"}</p></div></div>
      <button class="btn" data-set='${JSON.stringify({ utilityScan:true, utilityData:UTILITY_SCAN })}'>
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M2 5V2h3m6 0h3v3m0 6v3h-3m-6 0H2v-3M5 5h6v6H5zm0 3h6"/></svg>
        Сканировать квитанцию
      </button>
    </div>
    <section class="utility-fields"><h2 class="h40">Данные для оплаты</h2>
      ${UTILITY_FIELDS.map(([key,label,example]) => {
        const value = quizFieldValue(s.utilityData?.[key] ?? (s.utilityScan ? example : ""));
        return `<label class="input${value ? "" : " empty"}">
          <input data-utility="${key}" aria-label="${label}" placeholder="${label}${key === "amount" ? " ₽" : ""}" value="${value}" inputmode="${key === "period" ? "decimal" : "numeric"}">
          ${key === "amount" ? '<span class="utility-currency">₽</span>' : ""}
          ${inputClear}
        </label>`;
      }).join("")}
    </section>`,
    '<button class="btn primary" data-go="zhkh-method">Выбрать способ оплаты</button>',
    { nav:"Оплатить ЖКХ", className:"utility-form-page" }),
  mount(root) {
    // Первый вход: поля уже заполнены по адресу пользователя, об этом сообщаем уведомлением
    if (!state.utilityData && !state.utilityScan) {
      set({ utilityScan:true, utilityData:UTILITY_SCAN, utilityPrefilled:true });
      return;
    }
    if (state.utilityPrefilled) {
      set({ utilityPrefilled:false }, false);
      toast("Заполнили данные на основе вашего адреса");
    }
    root.addEventListener("input", event => {
      const { utility } = event.target.dataset;
      if (!utility) return;
      if (utility === "amount") formatCurrencyInput(event.target);
      set({ utilityData:{ ...state.utilityData, [utility]:event.target.value } }, false);
    });
  },
});

function paymentMethodPage({ method, methodField, amount, oldAmount, back, action, walletHint, actionLabel = "Перейти к оплате" }) {
  const [selected] = UTILITY_METHODS.find(([id]) => id === method) || UTILITY_METHODS[2];
  return livePage("", `
    <h1 class="h40">Онлайн-оплата</h1>
    <details class="utility-cashback card"><summary>${utilityMethodIcon("alfa")}<span><b>Кешбэк до 3 000 ₽</b><br>При оплате картой Альфа-Банка</span><img src="${A("utilities-chevron.svg")}" alt=""></summary><p>Выберите карту Альфа-Банка в списке способов оплаты.</p></details>
    <div class="utility-methods" role="group" aria-label="Способы оплаты">
      ${UTILITY_METHODS.map(([id,name,hint]) => `<button class="utility-method-row" data-set='${JSON.stringify({ [methodField]:id })}' aria-pressed="${selected === id}">
        ${utilityMethodIcon(id)}
        <span class="utility-method-copy"><span>${name}${id === "sbp" ? ' <span class="utility-method-badge">Удобно</span>' : ""}</span><small class="s20 sec">${id === "wallet" && walletHint ? walletHint : hint}</small></span>
        <span class="utility-method-check" aria-hidden="true">${selected === id ? `<img src="${A("check-on.svg")}" alt="">` : ""}</span>
      </button>`).join("")}
    </div>`,
    `<div class="utility-checkout"><p>Итого <span>${oldAmount ? `<s class="sec">${expenseMoney(oldAmount)}</s> ` : ""}<b>${expenseMoney(amount)}</b></span></p>
      <div>${utilityMethodIcon(selected)}<button class="btn primary" ${action}>${actionLabel}</button></div></div>`,
    { nav:"Способ оплаты", back, className:"utility-method-page" });
}

screen("zhkh-method", {
  title:"Способ оплаты",
  group:UTILITIES,
  html(s) {
    const amount = utilityAmount(s);
    return paymentMethodPage({
      method:s.utilityMethod, methodField:"utilityMethod", amount,
      oldAmount:amount === 2500 ? 2809 : undefined,
      back:"zhkh-pay", action:"data-utility-pay",
    });
  },
});

screen("zhkh-receipt", {
  title: "ЖКХ: чек об оплате",
  group: UTILITIES,
  html: s => {
    const payment = s.utilityReceipt || { amount:utilityAmount(s), source:utilityMethod(s)[0] };
    const [id,name,hint] = UTILITY_METHODS.find(([key]) => key === payment.source) || UTILITY_METHODS[2];
    const amount = expenseMoney(payment.amount);
    const detail = id === "sbp" ? "Через приложение Т-банка" : hint;
    const receipt = encodeURIComponent(`Демонстрационный чек\nООО «София СПб»\nСумма: ${amount}\nДата: ${UTILITY_DATE}\nСпособ оплаты: ${name}\n`);
    return livePage("", `
      <div class="utility-receipt-summary" aria-label="Оплачено">
        ${utilityLogo()}<p class="m20">ООО «София СПб»</p>
        <h1>${amount}</h1><p class="m20 sec">${UTILITY_DATE}</p>
      </div>
      <a class="btn utility-receipt-download" href="data:text/plain;charset=utf-8,${receipt}" download="Чек ЖКХ.txt"><img src="${A("arrow-back-black.svg")}" alt="">Скачать чек</a>
      <section class="utility-receipt-source">
        <h2 class="h40">Оплачено со счёта</h2>
        <button class="utility-method-row" data-set='{"sheet":"utilityPaymentDetails"}'>${utilityMethodIcon(id)}<span class="utility-method-copy"><span>${name}</span><small class="s20 sec">${detail}</small></span><img src="${A("utilities-chevron.svg")}" alt=""></button>
      </section>`, "", { left:UI.closeBtn(false,"return-utilities"), className:"utility-receipt-page" });
  },
});

SHEETS.utilityPaymentDetails = s => {
  const [id,name,hint] = UTILITY_METHODS.find(([key]) => key === s.utilityReceipt?.source) || utilityMethod(s);
  return `<div class="bs-dim" data-set='{"sheet":""}'></div><section class="bs fit doc-detail" role="dialog" aria-label="Детали оплаты">
    <i class="grabber"></i><button class="bs-close" data-set='{"sheet":""}' aria-label="Закрыть"><img src="${A("close.svg")}" alt=""></button>
    <div class="bs-scroll"><h2 class="h25">${name}</h2><p class="m20 sec">${id === "sbp" ? "Через приложение Т-банка" : hint}</p></div>
  </section>`;
};

document.addEventListener("click", event => {
  if (!event.target.closest(".phone [data-utility-pay]")) return;
  if (flowOrigins.utilities) flowOrigins.utilities.completed = true;
  set({ utilityReceipt:{ amount:utilityAmount(state), source:utilityMethod(state)[0] } }, false);
  go("~zhkh-receipt");
});
