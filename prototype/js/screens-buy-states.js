// «Покупаю: сделать вычет за покупку» (макет 15101:190741) — состояние главной после сделки.
// Растровый экспорт в 2x; экран листается, «Назад» ведёт на предыдущий экран.
screen("buy-deduct", {
  title: "Покупаю: сделать вычет за покупку",
  group: "Купить: после сделки",
  noInd: true,
  html: () => `<div class="entry" style="height:812px;overflow-y:auto;scrollbar-width:none">
    <div style="position:relative"><img src="${A("bk2/d-m.jpg")}" style="display:block;width:375px" alt="Сделать вычет за покупку">
    <button class="entry-hot" style="left:8px;top:50px;width:44px;height:40px" data-go="back" aria-label="Назад"></button></div></div>`,
});
