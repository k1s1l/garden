// Feature short: the kitchen (house level 2+). Ingredients go in, a dish comes out; prices are the game's GOODS table.
const {story}=require('./story');
story('x4',{world:'rich',hud:false,lines:()=>`
A|Нашёл в Телеграме игру-ферму «Грядка». А тут есть даже своя *кухня!*
B|Кухня открывается в доме, когда улучшишь его до _усадьбы._
C|Две форели и щука, всё с рыбалки… Варю _уху!_
D|Рыба стоит *сто шестьдесят* монет, а уха — *четыреста!*
E|Яйца и молоко — это _омлет._ Шерсть — тёплый _свитер._
F|Продаю всё на складе — и это намного дороже, чем сырые продукты.
G|Какое блюдо приготовил бы ты? Пиши в комментах!
`},async S=>{
  await S.lowModals();
  const {ev,fx,sec,until,sfx,pg,say,stamp}=S;
  // ingredients from the farm's own animals and the forest stream
  await ev(`inv={trout:2,pike:1,egg:2,milk:1,wool:3};renderHud()`);
  await S.house();await fx('zoom',1.15,0);await fx('zoom',1.0,3,202,360);
  // A
  await stamp('КУХНЯ 🍳','y',110,2.0);await say('A');
  // B open the kitchen tab
  await until(S.T.B-0.1);await ev(`openHouse('kitchen')`);sfx('pop',.6);await say('B');
  const cook=async id=>{await ev(`(()=>{const b=document.querySelector('[data-cook="${id}"]');b.scrollIntoView({block:'center'});b.closest('.row').style.cssText+=';outline:3px solid #ffd84d;border-radius:12px'})()`);await sec(0.35);
    await ev(`document.querySelector('[data-cook="${id}"]').click()`);sfx('ding',.7);await fx('punch',.05)};
  // C uha
  await until(S.T.C-0.1);await ev(`document.querySelector('[data-cook="uha"]').scrollIntoView({block:'center'})`);await say('C');
  await until(S.wt('C','уху')-0.2);await cook('uha');await stamp('🍲 Уха!','g',110,1.2);
  // D price compare (from the game's table)
  await until(S.T.D-0.1);await say('D');const raw=await ev(`GOODS.trout.p*2+GOODS.pike.p`),uha=await ev(`GOODS.uha.p`);
  await until(S.wt('D','сто'));await stamp(`🐟🐟🦈 = ${raw} 🪙`,'',100,1.3);await until(S.wt('D','четыреста'));sfx('coin',.7);await stamp(`🍲 = ${uha} 🪙`,'y',100,1.6);
  // E omelet + sweater
  await until(S.T.E-0.1);await ev(`document.querySelector('[data-cook="omelet"]').scrollIntoView({block:'center'})`);await say('E');
  await until(S.wt('E','омлет')-0.2);await cook('omelet');await stamp('🍳 Омлет','g',110,1.0);
  await until(S.wt('E','свитер')-0.2);await cook('sweater');await stamp('🧥 Свитер','g',110,1.0);
  // F sell in the barn: the button shows the game's own total
  await until(S.T.F-0.1);await S.close();await ev(`openBarn('inv')`);sfx('pop',.6);await say('F');S.hud(1,['c']);
  const c0=await ev('coins');await until(S.wt('F','продаю')+0.5);await ev(`$('sellAll').click()`);sfx('coins',.8);await fx('flash',.25);
  const got=(await ev('coins'))-c0,rawAll=await ev(`[['trout',2],['pike',1],['egg',2],['milk',1],['wool',3]].reduce((s,[k,n])=>s+GOODS[k].p*n,0)`);
  console.log('sold',got,'raw',rawAll);await stamp(`+${got} 🪙`,'y',100,1.4);
  await until(S.wt('F','дороже')-0.3);await stamp(`сырьё: ${rawAll} 🪙`,'',150,1.8);
  // G
  await until(S.T.G-0.1);await S.close();await say('G');
  await S.endCard(`<div class="q">Что бы ты<br>приготовил? 🍳</div><div class="o"><div>🍲</div><div>🍳</div><div>🧥</div><div>🍝</div><div>🍰</div></div><div class="cm">💬 Пиши в комментах 👇</div><div class="g">Игра «Грядка» — в Telegram</div>`);
  await S.finish();
});
