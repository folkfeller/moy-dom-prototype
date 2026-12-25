const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const root = path.join(__dirname, '../prototype');
const noop = () => {};
const context = vm.createContext({ console, URLSearchParams, Intl, Date, Map, Set, WeakMap,
  location: {search:'?review',hash:'#/home'}, localStorage:{getItem:()=>null,setItem:noop},
  document:{addEventListener:noop,querySelector:()=>null,querySelectorAll:()=>[]},
  window:{addEventListener:noop}, setInterval:noop, setTimeout:noop,
  matchMedia:()=>({matches:false}), requestAnimationFrame:noop, clearTimeout:noop });
const html = fs.readFileSync(path.join(root,'index.html'),'utf8');
for (const [,file] of html.matchAll(/<script src="([^"?]+)(?:\?[^\"]*)?"/g)) {
  vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),context,{filename:file});
}
const run = source => vm.runInContext(source,context);
function check(name, source) { assert.ok(run(source), name); console.log('PASS', name); }
check('Partial money answers are known without completing quiz', 'quizKnowledge({...DEFAULT_STATE,savings:"5000000"}).finance && !DEFAULT_STATE.quizDone');
check('Unanswered preferences are unknown', '!hasBuyContext(DEFAULT_STATE)');
check('Closing stage selection immediately changes plan', 'quizHomeState({...DEFAULT_STATE,goal:"buy",quizStages:{buy:"Подготовка к сделке"}}).planCursor.buy === 8');
check('Combined sale and purchase stage', 'quizHomeState({...DEFAULT_STATE,goal:"buy",sellingToo:true,quizStages:{buy:"Жду покупателя"}}).planCursor.sell === 5');
check('Disabling simultaneous sale removes stale tab flag', '!quizHomeState({...DEFAULT_STATE,goal:"buy",sellingToo:false,showSell:true}).showSell');
check('Late purchase stage shortens quiz', 'obFlow({...DEFAULT_STATE,goal:"buy",quizStages:{buy:"Подготовка к сделке"}}).length === 3');
check('Early stage restores full quiz', 'obFlow({...DEFAULT_STATE,goal:"buy",quizStages:{buy:"Присматриваю варианты"}}).length === 6');
check('Country self-build skips repair', '!obFlow({...DEFAULT_STATE,goal:"buy",lifeIdx:2,lifeChips:{2:[buildOwn]}}).includes("ob-remont")');
check('Mortgage refusal removes two mortgage steps', 'visiblePlan("buy",{...DEFAULT_STATE,quizMortgage:false}).length === 9');
check('Unknown mortgage answer keeps both options', 'visiblePlan("buy",DEFAULT_STATE).length === 11');
check('No mortgage promise when refused', '!buyFinance({...DEFAULT_STATE,savings:"5000000",quizMortgage:false}).includes("предодобрена")');
check('Known budget filters expensive listings', 'buyOpps({...DEFAULT_STATE,savings:"10000000",quizMortgage:false}).includes("Нет подходящих объявлений")');
check('Manual filters apply before quiz completion', 'buyOpps({...DEFAULT_STATE,manualFilters:{priceMax:"1000000"}}).includes("Нет подходящих объявлений")');
check('No-address owner sees blurred costs and add-address action', 'SCREENS.home.html({...DEFAULT_STATE,hasAddress:false,tab:"own"}).includes("own-address-preview")');
check('Zero budget keeps discovery even after completing quiz', 'buyOpps({...DEFAULT_STATE,savings:"0",quizDone:true,obPassed:["ob-buy-terms"]}).includes("Присмотреть новое жильё")');
check('Two districts are summarized in the chip', 'buyLocationLabel({...DEFAULT_STATE,quizDistricts:["Фрунзенский","Московский"]}).replaceAll(" "," ") === "2 района"');
check('Purchase header uses the booked listing address, independent of owned home', 'heroAddressSlides({...DEFAULT_STATE,onboarded:true,tab:"buy",buyStatus:"book",bookedListing:"3"})[0] === BUY_LISTINGS[2].address');
check('Sale tab remains available when an owner switches to buying', 'SCREENS.home.html({...DEFAULT_STATE,onboarded:true,goal:"own",tab:"buy",hasAddress:true}).includes(\'>Продать</button>\')');
check('Changing address isolates policy and sale cursor', '(() => {const a={...DEFAULT_STATE,insured:true,planCursor:{sell:5,buy:3}}; const b={...a,...switchProperty(a,HERO_ADDRESSES[1])}; const c=switchProperty(b,HERO_ADDRESSES[0]); return !b.insured && !b.planCursor.sell && b.planCursor.buy===3 && c.insured && c.planCursor.sell===5;})()');
check('No-address sale preview is inert', 'SCREENS.home.html({...DEFAULT_STATE,hasAddress:false,tab:"sell"}).includes("inert aria-hidden")');
check('All moving contractors exist', '["Яндекс Доставка","ГрузовичкоФ","Газелькин"].every(name=>movingHelp(DEFAULT_STATE).includes(name))');
check('Viewing prompt contains photo and both answers', 'reviewViewing({...DEFAULT_STATE,buyViewing:true}).includes("buy-viewing.png") && reviewViewing({...DEFAULT_STATE,buyViewing:true}).includes("Не очень")');
check('Paid policy is independent of later quote selection', 'activePolicy({...DEFAULT_STATE,insurer:"reso",paidPolicy:{insurer:"alfa",tariff:1,term:"year"}}).company.key === "alfa"');
check('Active policy tile has insurer, tariff, status', 'ownCases({...DEFAULT_STATE,insured:true,paidPolicy:{insurer:"alfa",tariff:0,term:"year"}}).includes("«Оптимальная»")');
check('Favorites without a submitted check stay out of My checks', '(() => {const s={...DEFAULT_STATE,buyFavorites:["1"],buyCheckRecords:{2:{legal:{}}}}; return !hasBuyChecks(s) && !buyPlanContent(s).includes("Мои проверки");})()');
check('My checks includes pending and completed records and rejects stale filters', '(() => {const s={...DEFAULT_STATE,buyFavorites:["3"],buyCheckPreview:true,chkFilter:"none"}; const html=buyChecks(s); return html.includes(">Проверено<") && html.includes(">Проверяется<") && !html.includes("listing-3.jpg") && !html.includes("Не провер");})()');
let cases = 0;
for (const goal of ['sell','buy','own']) for (const address of [true,false]) for (const mortgage of [undefined,false,true]) {
  for (let cursor=0; cursor<(goal==='own'?1:run(`PLANS.${goal}.length`)); cursor++) {
    context.fixture={goal,tab:goal,hasAddress:address,quizMortgage:mortgage,planCursor:{[goal]:cursor}};
    assert.ok(run('state={...DEFAULT_STATE,...fixture}; SCREENS.home.html(state)').includes('Мой дом'));
    cases++;
  }
}
console.log(`PASS render matrix: ${cases} goal/address/mortgage/step states`);
