// Покупаю: сделать вычет за покупку (15101:190741).
function deductionJournal() {
  return UI.journal("Удобно устроиться", {
    firstTitle: "Как подать документы на налоговый вычет за жильё?",
    cover: "deduction-journal.png",
  });
}

screen("buy-deduct", {
  title: "Покупаю: сделать вычет за покупку",
  group: "Купить: после сделки",
  html: s => livePage("Сделать вычет за покупку", `
    <article class="card live-panel"><h2 class="h25">Верните себе до 520 000 ₽</h2>
      <p class="m20">Скачайте нужные документы и подайте на вычет в следующем году.</p></article>
    ${deductionJournal()}
    ${transactionDocuments(s)}
    `, '<button class="btn primary" data-go="home" data-back>Вернуться в Мой дом</button>', { nav:"Документы" }),
});
