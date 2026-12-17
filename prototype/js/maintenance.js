// Демоданные для разных месяцев. График, сумма и легенда используют один набор.
const MAINTENANCE = [
  ["сентябрь", 7940, 4880, 270],
  ["октябрь", 8050, 5170, 270],
  ["ноябрь", 8160, 5860, 270],
  ["декабрь", 8230, 6500, 270],
];
const EXPENSE_COLORS = ["#02d15c", "#965eeb", "#ff4053", "#00aaff"];
const expenseMoney = value => new Intl.NumberFormat("ru-RU").format(value) + " ₽";
let maintenanceChartCount = 0;
// Сумма платежей из пунктов содержания за декабрь на шаге «Выберите цель» (та же, что в центре диаграммы)
const QUIZ_METERS = 5500; // «ЖКУ по счётчикам» за декабрь на шаге цели
const quizOwnTotal = () => { const [, base, , tax] = MAINTENANCE[3]; return expenseMoney(base + QUIZ_METERS + tax); };

function expenseRing(values, key, centerText = "₽") {
  const withMortgage = values[2] > 0;
  // Пропорции по образцу диаграммы. Для соседних месяцев поправка зависит от суммы.
  const baseline = [8230, 5500, 15000, 270];
  const shares = withMortgage ? [34, 30, 24, 12] : [36, 47, 0, 17];
  const weights = values.map((value, i) => value / baseline[i] * shares[i]);
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  const light = ["#80dca0", "#b799fb", "#fe798b", "#37c3f6"];
  const activeColors = ["#2bc96c", "#965eeb", "#ff4053", "#00aaf5"];
  const point = (angle, distance) => [
    86 + Math.cos(angle) * distance, 86 + Math.sin(angle) * distance,
  ];
  let angle = -Math.PI * .65;
  const segments = [0, 3, 2, 1].filter(i => weights[i] > 0).map(i => {
    const sweep = weights[i] / total * Math.PI * 2;
    const start = point(angle, 72);
    const inner = point(angle, 60), outer = point(angle, 84);
    angle += sweep;
    return { i, sweep, start, end:point(angle, 72), inner, outer };
  });
  const gradients = segments.map(({i,start,end}) => `<linearGradient id="${key}-${i}" gradientUnits="userSpaceOnUse" x1="${start[0]}" y1="${start[1]}" x2="${end[0]}" y2="${end[1]}">
    <stop stop-color="${light[i]}"/><stop offset="1" stop-color="${activeColors[i]}"/></linearGradient>`).join("");
  const arcs = segments.map(({i,start,end,sweep}) =>
    `<path d="M${start.join(" ")} A72 72 0 ${sweep > Math.PI ? 1 : 0} 1 ${end.join(" ")}" fill="none" stroke="url(#${key}-${i})" stroke-width="24"/>`).join("");
  const caps = segments.map(({i,start,inner,outer}) =>
    `<path d="M${outer.join(" ")} A12 12 0 0 0 ${inner.join(" ")}" fill="none" stroke="var(--bg-page)" stroke-width="6"/><circle cx="${start[0]}" cy="${start[1]}" r="12" fill="${light[i]}"/>`).join("");
  return `<svg width="172" height="172" viewBox="0 0 172 172" aria-hidden="true">
    <defs>${gradients}</defs><circle class="month-ring-muted" cx="86" cy="86" r="72" fill="none" stroke="#f2f1f0" stroke-width="24"/>
    <g class="month-ring-active">${arcs}${caps}<text x="86" y="${centerText === "₽" ? 95 : 93}" text-anchor="middle" font-size="${centerText === "₽" ? 29 : 21}" ${centerText === "₽" ? "" : ' font-weight="700"'} fill="#141414">${centerText}</text></g>
  </svg>`;
}

function maintenanceChart(mortgage, quiz = false) {
  const context = quiz ? "quiz" : "own";
  // Миниатюры в пульте находятся в том же документе и получают свои градиенты.
  const gradientKey = `maintenance-${++maintenanceChartCount}`;
  const labels = ["ЖКУ общедомовое", "ЖКУ по счётчикам", "Платёж по ипотеке под 16%", "Налог на имущество"];
  const amounts = ([month, base, meters, tax]) => [base, quiz && month === "декабрь" ? QUIZ_METERS : meters, mortgage ? 15000 : 0, tax];
  const legend = (values) => values.map((value, i) => value ? legendRow(EXPENSE_COLORS[i], labels[i], (i===1 ? "~ " : "") + expenseMoney(value), quiz && i===3) : "").join("");
  return `<div class="maintenance ${quiz ? "maintenance-quiz" : ""}" data-maintenance="${context}">
    <div class="maintenance-heads">${MAINTENANCE.map((row, i) => `<div data-month-panel="${i}"${i===3 ? "" : " hidden"}>
      ${quiz ? `<div class="h40 legend-head">Содержание за ${row[0]}</div>` : `<div class="h20">${expenseMoney(amounts(row).reduce((a,b)=>a+b,0))}</div><div class="m20">${i===3 ? "Не оплачено за" : "Содержание за"} ${row[0]}</div>`}
    </div>`).join("")}</div>
    ${quiz ? `<div class="maintenance-legends">${MAINTENANCE.map((row,i)=>`<div class="legend" data-month-panel="${i}"${i===3 ? "" : " hidden"}>${legend(amounts(row))}</div>`).join("")}</div>` : ""}
    <div class="maintenance-rail" aria-label="Расходы по месяцам" tabindex="0">
      ${MAINTENANCE.map((row,i)=>`<div class="maintenance-slide${i===3?" on":""}"${i===3?' aria-current="true"':""} aria-label="${row[0]}">${expenseRing(amounts(row), `${gradientKey}-${i}`, quiz ? expenseMoney(amounts(row).reduce((a, b) => a + b, 0)) : "₽")}</div>`).join("")}
    </div>
    ${quiz ? "" : `<div class="maintenance-legends">${MAINTENANCE.map((row,i)=>`<div class="legend" data-month-panel="${i}"${i===3 ? "" : " hidden"}>${legend(amounts(row))}</div>`).join("")}</div>`}
  </div>`;
}

function mountMaintenance(root) {
  for (const chart of root.querySelectorAll("[data-maintenance]")) {
    if (chart.dataset.mounted) continue;
    chart.dataset.mounted = "true";
    const rail = chart.querySelector(".maintenance-rail");
    const key = chart.dataset.maintenance === "quiz" ? "quizExpenseMonth" : "ownExpenseMonth";
    const cards = [...rail.children];
    const clamp = i => Math.max(0, Math.min(cards.length - 1, i));
    let index = clamp(state[key] ?? cards.length - 1);
    let frame, settle;
    const offset = (i) => cards[i].offsetLeft - cards[0].offsetLeft;
    const position = () => rail.scrollLeft / (offset(1) || 1);
    const choose = (i) => {
      chart.querySelectorAll("[data-month-panel]").forEach(panel => panel.hidden = +panel.dataset.monthPanel !== i);
      cards.forEach((card, j) => {
        card.classList.toggle("on", j === i);
        if (j === i) card.setAttribute("aria-current", "true");
        else card.removeAttribute("aria-current");
      });
    };
    const paint = () => {
      frame = undefined;
      const progress = position();
      cards.forEach((card, i) => {
        const weight = Math.max(0, 1 - Math.abs(i - progress));
        const eased = weight * weight * (3 - 2 * weight);
        card.style.setProperty("--month-color", eased.toFixed(3));
      });
    };
    rail.scrollLeft = offset(index);
    choose(index);
    paint();
    rail.addEventListener("scroll", () => {
      if (frame === undefined) frame = requestAnimationFrame(paint);
      clearTimeout(settle);
      settle = setTimeout(() => {
        if (!rail.isConnected || rail.classList.contains("dragging")) return;
        const next = clamp(Math.round(position()));
        if (next === index) return;
        index = next; choose(index); set({ [key]: index }, false);
      }, 110);
    }, { passive: true });
    const move = i => rail.scrollTo({ left: offset(clamp(i)), behavior: quizScrollBehavior() });
    bindQuizDrag(rail, (start, end) => {
      const w = offset(1);
      const n = Math.round(start / w);
      move(Math.abs(end-start) > 40 ? n + Math.sign(end-start) : n);
    });
    rail.addEventListener("keydown", event => {
      if (!["ArrowLeft","ArrowRight"].includes(event.key)) return;
      event.preventDefault(); event.stopPropagation();
      move(Math.round(position()) + (event.key === "ArrowLeft" ? -1 : 1));
    });
  }
}
