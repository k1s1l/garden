// "С нуля до замка", day 2: Дом с верандой -> Усадьба (800 🪙, 40 🪵, 30 🪨). Starts from the end state of day 1.
const {story}=require('./story');
const n=x=>x; // numbers are spoken as digits, Edge TTS reads them correctly
story('s2',{from:'s1/end_state.json',lines:st=>{const d=JSON.parse(st&&st.coins!==undefined?JSON.stringify(st):'{}');return `
A|День второй. Вчера я построил *дом с верандой.* Сегодня цель — _усадьба._
B|Нужно восемьсот монет, сорок брёвен и тридцать камней. А у меня — *${d.coins} монет.*
C|Сажаю _клубнику_ — она дороже морковки.
D|Пока растёт — *рыбалка.*
E|Клубника готова — на рынок!
F|Теперь лес: брёвна и *камни.*
G|И так весь день: грядки, лес, рынок…
H|Восемьсот, сорок, тридцать… *Хватает!*
I|Есть! _Усадьба!_ Теперь у меня есть своя *кухня.*
J|Завтра — *свиньи и трюфели.* Говорят, один трюфель стоит девяносто монет.
`}},async S=>{
  const {ev,fx,sec,until,sfx,pg,say,wt,stamp,skip}=S;
  const st0=JSON.parse(await ev(`JSON.stringify({coins,wood,stone,houseLv,own:plots.filter(p=>p.own).length})`));console.log('start',st0);
  const own=st0.own;
  // A: the veranda house from yesterday
  await S.house();await fx('zoom',1.2,0,170,300);await fx('zoom',1.05,2.5,170,300);
  await stamp('ДЕНЬ 2','');sfx('level',.5);await say('A');
  await until(S.wt('A','усадьба'));await stamp('ЦЕЛЬ: УСАДЬБА 🏘️','y',150,1.6);
  // B: the real upgrade window with the requirements
  await say('B');await ev(`openHouse()`);
  await until(S.T.C-0.05);await S.close();
  // C: plant strawberries on every bed
  await ev(`window.__camMin=-90;__goPlot(0);cam.x=P.x-W/2+80;cam.y=P.y-H/2+30;clampCam();window.__camLock=1`);await fx('zoom',1.15,0,202,380);await S.ghost(.25);
  await say('C');
  for(let i=0;i<own;i++){await S.plant(i,'🍓');sfx('pop',.4);await sec(0.12)}
  for(let i=0;i<own;i++){await S.act(i);sfx('bubble',.3);await sec(0.07)}
  // D: fishing at the pond, the catch goes to the barn
  await until(S.T.D-0.1);
  await ev(`P.x=482;P.y=1034;P.face=1;dog.x=440;dog.y=1060;cam.x=P.x-W/2+60;cam.y=P.y-H/2;clampCam();startFishing('pond');if(fishing){fishing.st='wait';fishing.tm=0.5}`);await S.ghost(.25);
  await say('D');await sec(0.9);
  await ev(`if(!fishing)startFishing('pond');fishing.st='bite';const r=Math.random;Math.random=()=>0.15;fishTap();Math.random=r`);sfx('splash',.7);
  await sec(0.4);await ev(`fishing=null;startFishing('pond');if(fishing){fishing.st='bite';const r=Math.random;Math.random=()=>0.5;fishTap();Math.random=r}`);sfx('splash',.6);
  // E: harvest (growth skipped, labelled) and sell
  await until(S.T.E-0.1);
  await ev(`plots.forEach(p=>{if(p.own&&p.s){p.st=3;p.wet=false}});__goPlot(0);cam.x=P.x-W/2+80;cam.y=P.y-H/2+30;clampCam()`);await S.ghost(.25);
  await skip('⏩ клубника выросла');await say('E');
  for(let i=0;i<own;i++){await S.act(i);sfx('pop',.4);await sec(0.1)}await skip('');
  const sold=await S.sell();sfx('coins',.9);await stamp(`+${sold} 🪙`,'g');
  const cycle=sold-own*10; // profit of one strawberry round (seeds cost 10 each)
  // F: forest: chop a tree and break a rock
  await until(S.T.F-0.1);
  await ev(`goForest()`);await pg.clock.runFor(700);await S.ghost(.25);
  await say('F');
  const w0=await ev('wood'),s0=await ev('stone');
  await ev(`window.__tree=FT.filter(o=>o.hp>0&&!o.fall).sort((a,b)=>Math.hypot(a.x-ENTR.x,a.y-ENTR.y)-Math.hypot(b.x-ENTR.x,b.y-ENTR.y))[0];__goNear('chop',__tree);cam.x=P.x-W/2;cam.y=P.y-H/2-30;clampCam();window.__camLock=1`);
  for(let i=0;i<6;i++){if(await ev('__tree.hp<=0'))break;await ev('P.busy=0;doAction()');sfx('tap',.7);await sec(0.2)}
  await ev(`window.__rock=ROCKS.filter(o=>o.hp>0).sort((a,b)=>Math.hypot(a.x-P.x,a.y-P.y)-Math.hypot(b.x-P.x,b.y-P.y))[0];__goNear('mine',__rock);cam.x=P.x-W/2;cam.y=P.y-H/2-30;clampCam()`);
  for(let i=0;i<6;i++){if(await ev('__rock.hp<=0'))break;await ev('P.busy=0;doAction()');sfx('tap',.7);await sec(0.2)}
  const trip={w:await ev('wood')-w0,s:await ev('stone')-s0};console.log('round',cycle,'trip',trip);
  // G: the rest of the day, skipped: exactly as many rounds as needed, each worth what we just measured
  await until(S.T.G-0.1);
  await ev(`goFarm()`);await pg.clock.runFor(700);
  const need={c:800,w:40,s:30};const cur=JSON.parse(await ev(`JSON.stringify({c:coins,w:wood,s:stone})`));
  const nc=Math.max(0,Math.ceil((need.c-cur.c)/cycle)),nt=Math.max(0,Math.ceil(Math.max((need.w-cur.w)/Math.max(1,trip.w),(need.s-cur.s)/Math.max(1,trip.s))));
  await ev(`coins+=${nc*cycle};wood+=${nt*trip.w};stone+=${nt*trip.s};renderHud()`);
  await S.house();await S.ghost(.3);
  await skip(`⏩ до вечера: ещё ${nc} урожаев клубники и ${nt} походов в лес`);await say('G');await fx('zoom',1.1,0,170,300);await fx('zoom',1.3,S.TL.G.dur+1,170,300);
  // H: the window, everything is green
  await say('H');await ev(`openHouse()`);
  await until(S.T.I-0.05);await skip('');
  // I: upgrade (real button, real payment)
  await S.upgrade();await say('I');sfx('level',.8);sfx('chime',.6,.1);await fx('flash',.6);await fx('punch',.1);await fx('zoom',1.1,0.6,170,300);
  await ev(`sparkle(HOUSE.x,HOUSE.y-40,'🎉');sparkle(HOUSE.x+40,HOUSE.y,'✨');cam.x=0;cam.y=-200`);
  await stamp('УСАДЬБА ✅','g',150,1.6);
  await until(S.wt('I','кухня'));await ev(`openHouse('kitchen')`);await sec(1.0);await S.close();
  // J: teaser for tomorrow + comment question
  await say('J');
  await S.endCard(`<div class="q">День 3:<br>свиньи и трюфели 🐷</div><div class="q2">Трюфель — 90 🪙.<br>Сколько найду за день?</div><div class="o"><div>3</div><div>5</div><div>10+</div></div><div class="cm">💬 Пиши в комментах 👇</div><div class="g">Игра «Грядка» — в Telegram</div>`);
  await S.finish();
});
