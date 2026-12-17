const INS = "Страхование жилья";
const MI = "Страхование ипотеки";
const insurerData = [
  { key:"alfa", name:"АльфаСтрахование", min:4515, prices:[5516,4515,7890], old:6489, limits:[null,600000,200000,300000] },
  { key:"sogaz", name:"СОГАЗ", min:5100, prices:[6035,5100,8640], old:7190, limits:[5000000,700000,700000,700000] },
  { key:"reso", name:"РЕСО-Гарантия", min:6800, prices:[7560,6800,9670], old:8894, limits:[3500000,650000,450000,450000] },
];
const tariffNames = ["Оптимальная", "Базовая", "Расширенная", "Свой вариант"];
const coverageLabels = [["home","Стены, пол и перекрытия"],["repair","Отделка"],["furniture","Мебель и техника"],["shield","Ущерб соседям"]];

function insAmount(company, tariff, term) {
  const full = company.prices[tariff] ?? Math.round(company.prices[0]*1.17);
  return term === "month" ? Math.round(full/12) : full;
}
function insMarkup(s, initial) {
  const selected = s.insurer ?? initial;
  const term = s.insTerm || "year";
  return `<div class="ob insurance-page">${UI.statusBar()}${UI.navBar({})}
    <div class="col insurance-head"><h1 class="h25">Страховка жилья</h1><p class="m20">Санкт-Петербург, Проспект Славы, 51, кв. 84</p>
    <div class="chips ins-period" role="group" aria-label="Срок страхования"><button class="chip l${term === "year" ? " on" : ""}" aria-pressed="${term === "year"}" data-ins-period="year">На год с Авито <span class="badge compact discount">−15%</span></button><button class="chip l${term === "month" ? " on" : ""}" aria-pressed="${term === "month"}" data-ins-period="month">На месяц</button></div></div>
    <div class="col ins-cards">${insurerData.map(company => {
      const open = selected === company.key;
      const tariff = s.insTariffs?.[company.key] ?? 0;
      return `<article class="ins-card ${open ? "selected" : ""}" data-ins-card="${company.key}">
        ${company.key === "alfa" ? `<div class="ins-popular"><img src="${A("ins-fire.svg")}" alt="">Чаще выбирают</div>` : ""}
        <div class="ins-surface">
          <button class="ins-summary" data-insurer="${company.key}" aria-expanded="${open}"><img class="ins-logo" src="${A("ins-logo-"+company.key+".svg")}" alt=""><span><b class="h50">${company.name}</b><span class="ins-rate s20">${insRate(company,tariff,term,open)}</span></span><i class="ins-check" aria-hidden="true"></i></button>
          <div class="ins-expand" ${open ? "" : "inert"}><div class="ins-detail">
          <div class="ins-tariffs">${tariffNames.map((name,i)=>`<button class="chip ${tariff===i?"on":""}" aria-pressed="${tariff===i}" data-ins-tariff="${i}">${name}</button>`).join("")}</div>
          <div class="ins-cover">${insCoverage(company,tariff)}</div><button class="btn primary" data-go="ins-pay">Оформить полис</button></div></div>
        </div></article>`;
    }).join("")}</div>
  </div>`;
}
function insRate(company, tariff, term, open) {
  const current = insAmount(company, tariff, term);
  const min = term === "month" ? Math.round(company.min/12) : company.min;
  return open ? `${expenseMoney(current)} ${term==="month"?"в месяц":"в год"} ${term==="year" ? `<s>${expenseMoney(tariff===0 ? company.old : Math.round(current/.85))}</s>` : ""}`
    : `от ${expenseMoney(min)} ${term==="month"?"в месяц":"в год"}`;
}
function insCoverage(company, tariff) {
  const scale = [1,.75,1.5,1.25][tariff];
  return coverageLabels.map(([icon,label],i)=>`<div class="ins-line"><span><img src="${A("ins-"+icon+".svg")}" alt=""></span><div class="m20">${label}<p class="s20 sec">${company.limits[i] ? expenseMoney(Math.round(company.limits[i]*scale)) : "Не входит"}</p></div></div>`).join("");
}
function mountInsurance(root, s, initial) {
  let selected = s.insurer ?? initial;
  root.addEventListener("click", event => {
    const button = event.target.closest("[data-insurer], [data-ins-tariff], [data-ins-period]");
    if (!button) return;
    if (button.dataset.insPeriod) set({ insTerm:button.dataset.insPeriod, insurer:selected },false);
    if (button.dataset.insurer) { selected = selected === button.dataset.insurer ? "" : button.dataset.insurer; set({ insurer:selected },false); }
    if (button.dataset.insTariff !== undefined) set({ insTariffs:{ ...state.insTariffs,[selected]:Number(button.dataset.insTariff) },insurer:selected },false);
    root.querySelectorAll("[data-ins-period]").forEach(b => {
      const active = b.dataset.insPeriod === (state.insTerm || "year");
      b.classList.toggle("on", active);
      b.setAttribute("aria-pressed", active);
    });
    root.querySelectorAll("[data-ins-card]").forEach((card,i) => {
      const company=insurerData[i], active=company.key===selected, tariff=state.insTariffs?.[company.key]??0;
      card.classList.toggle("selected",active);
      card.querySelector(".ins-summary").setAttribute("aria-expanded",active);
      card.querySelector(".ins-expand").inert=!active;
      card.querySelector(".ins-rate").innerHTML=insRate(company,tariff,state.insTerm||"year",active);
      card.querySelector(".ins-cover").innerHTML=insCoverage(company,tariff);
      card.querySelectorAll("[data-ins-tariff]").forEach((chip,j)=>{chip.classList.toggle("on",j===tariff);chip.setAttribute("aria-pressed",j===tariff);});
    });
  });
}
for (const [id,label,initial] of [["ins-pick","Страховка жилья: чаще выбирают","alfa"],["ins-pick2","Страховка жилья: другая страховая","sogaz"]]) {
  const initialState = s => id === "ins-pick2" ? { ...s, insurer:"sogaz" } : s;
  screen(id, { title:label, group:INS, html:s=>insMarkup(initialState(s),initial), mount:(root,s)=>mountInsurance(root,initialState(s),initial) });
}

function demoPayment(s, title, amount, next) {
  const sources = [["wallet","Кошелёк"],["sbp","СБП"],["card","Банковская карта"]];
  return livePage(title,`<h2 class="h25">Откуда</h2><div class="live-options">${sources.map(([id,label])=>`<button class="sel-card m20 ${(s.paySource||"sbp")===id?"on":""}" data-set='{"paySource":"${id}"}'>${label}<img src="${A((s.paySource||"sbp")===id?"check-on.svg":"check-off.svg")}" alt=""></button>`).join("")}</div><p class="m20 sec">Демонстрационная оплата</p>`,`<button class="btn primary" data-go="${next}">Оплатить ${amount}</button>`);
}
function pollingScreen(id, title, group, next) {
  screen(id,{title,group,html:()=>`${UI.statusBar()}${UI.navBar({title:"Оплата страховки"})}
    <div class="live-result" role="status"><i class="live-spinner"></i><h1 class="h25">Один момент</h1><p class="m20">Загружается страница</p></div>`,
    mount(root){setTimeout(()=>{if(root.isConnected&&currentId===id)go("~"+next);},1000);}});
}
function selectedPolicy(s) {
  const company=insurerData.find(x=>x.key===s.insurer) || insurerData[0];
  return { company, tariff:s.insTariffs?.[company.key]??0, term:s.insTerm||"year" };
}
screen("ins-pay",{title:"Оплата страховки",group:INS,html:s=>{
  const {company,tariff,term}=selectedPolicy(s);
  return demoPayment(s,"Оплата страховки",expenseMoney(insAmount(company,tariff,term)),"ins-wait");
}});
pollingScreen("ins-wait","Оплата страховки: загрузка",INS,"ins-ok");
screen("ins-ok",{title:"Оплата страховки: прошла",group:INS,html:()=>livePage("",resultMessage("Оплата прошла","Эту страницу можно закрыть"),'<button class="btn primary" data-set=\'{"insured":true,"tab":"own","goal":"own"}\' data-go="home">Вернуться в Мой дом</button>')});

screen("mi-offers",{title:"Страхование ипотеки: предложения",group:MI,html:s=>livePage("Страхование ипотеки",`
  <h2 class="h25">Предложения страховых</h2><button class="chip" data-go="mi-terms">Условия страхования</button>
  ${insurerData.map((company,i)=>`<article class="card live-panel"><div class="ins-summary"><img class="ins-logo" src="${A("ins-logo-"+company.key+".svg")}" alt=""><b>${company.name}</b></div><b class="h25">${expenseMoney([20000,22500,24800][i])}</b><p class="m20 sec">Стоимость полиса в год</p><button class="btn primary" data-set='{"miInsurer":${i}}' data-go="mi-pay">Оформить страховку</button></article>`).join("")}`)});
screen("mi-terms",{title:"Условия страховки ипотеки",group:MI,html:()=>livePage("Условия страхования","<p>Полис действует один год. Стоимость зависит от долга по ипотеке и выбранной программы.</p>",'<button class="btn primary" data-go="back">Понятно</button>')});
screen("mi-pay",{title:"Страхование ипотеки: оплата",group:MI,html:s=>demoPayment(s,"Оплата страховки",expenseMoney([20000,22500,24800][s.miInsurer||0]),"mi-wait")});
pollingScreen("mi-wait","Страхование ипотеки: загрузка",MI,"mi-ok");
screen("mi-ok",{title:"Страхование ипотеки: оплата прошла",group:MI,html:()=>livePage("",resultMessage("Оплата прошла","Ваш полис оформлен"),'<button class="btn primary" data-go="home">Хорошо</button>')});

const SN = "Продать: новые состояния";
for (const [id,title,patch] of [
  ["sell-ad","Продать: активное объявление",{tab:"sell",sellStatus:"ad",planCursor:{sell:5},sold:false}],
  ["sell-ks","Продать: подключена Комфортная сделка",{tab:"sell",sellStatus:"ks",planCursor:{sell:5},sold:false}],
  ["sell-deal","Продать: оформите сделку",{tab:"sell",planCursor:{sell:7},sold:false}],
  ["own-noaddr","Владеть: без адреса",{tab:"own",hasAddress:false}],
]) screen(id,{title,group:SN,html:s=>SCREENS.home.html({...s,...patch}),mount(){set({...patch,onboarded:true},false);go("~home");}});
screen("sell-analytics",{title:"Статистика продвижения",group:SN,html:s=>livePage("Статистика продвижения",adStatus(s))});
screen("ins-policy",{title:"Действующий полис",group:INS,html:s=>{
  const {company,tariff,term}=selectedPolicy(s);
  return livePage("Страховка активна",`<article class="card live-panel"><div class="ins-summary"><img class="ins-logo" src="${A("ins-logo-"+company.key+".svg")}" alt=""><b>${company.name}</b></div>
    <b>${term==="year"?"Годовой полис":"Полис на месяц"}</b><p>${expenseMoney(insAmount(company,tariff,term))}</p><p class="m20 sec">Санкт-Петербург, Проспект Славы, 51, кв. 84</p></article>`,
    '<button class="btn primary" data-go="home">Вернуться в Мой дом</button>');
}});
