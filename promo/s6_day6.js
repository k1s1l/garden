// "С нуля до замка", day 6: saving 5000 🪙 for the castle. A rainbow comes (real weather event: growth ×1.5, double XP).
const {story}=require('./story');const fs=require('fs');
const st=JSON.parse(fs.readFileSync(__dirname+'/s5/end_state.json','utf8'));
story('s6',{from:'s5/end_state.json',lines:()=>`
A|День шестой. Цель — *пять тысяч* монет на замок. У меня — *${st.coins}.*
B|Сажаю самое дорогое, что мне уже доступно, — _арбузы._ Девяносто пять монет за штуку.
C|И тут — *радуга!* С ней всё растёт в полтора раза быстрее.
D|Арбузы готовы — на рынок!
E|И заходим к бабушке Нюре за *арендой.*
F|Весь день: арбузы, рынок, аренда…
G|Пять тысяч — *есть!* А вот брёвен… *${st.wood===1?'одно':st.wood}.*
H|Завтра *финал.* Построю замок или нет?
`},async S=>{
  const {ev,fx,sec,until,sfx,pg,say,stamp,skip}=S;
  const own=await ev(`plots.filter(p=>p.own).length`);
  console.log('start',await ev(`JSON.stringify({coins,wood,stone,level,own:${own}})`));
  // A
  await S.house();await fx('zoom',1.15,0,170,300);await fx('zoom',1.0,2.5,170,300);
  await stamp('ДЕНЬ 6','');sfx('level',.5);await say('A');
  await until(S.wt('A','пять'));await stamp('ЦЕЛЬ: 5000 🪙','y',150,1.6);
  // B plant watermelons
  await until(S.T.B-0.1);
  await ev(`window.__camMin=-90;__goPlot(0);cam.x=P.x-W/2+80;cam.y=P.y-H/2+30;clampCam();window.__camLock=1`);await fx('zoom',1.15,0,202,380);await S.ghost(.25);
  await say('B');
  for(let i=0;i<own;i++){await S.plant(i,'🍉');sfx('pop',.4);await sec(0.12)}
  for(let i=0;i<own;i++){await S.act(i);sfx('bubble',.3);await sec(0.07)}
  console.log('planted',await ev(`plots.filter(p=>p.own).map(p=>p.s?p.s.e:'-').join('')`));
  // C the rainbow (weather is the same for all players and comes at random; here it came)
  await until(S.T.C-0.1);
  await ev(`wxAt=()=>'rainbow';cam.y-=60;clampCam()`);await fx('flash',.4);sfx('chime',.8);await say('C');
  await stamp('🌈 РОСТ ×1.5','g',150,1.8);
  await skip('⏩ арбузы растут');await sec(1.2);
  await ev(`plots.forEach(p=>{if(p.own&&p.s){p.st=3;p.wet=false}})`);await skip('');
  // D harvest and sell
  await until(S.T.D-0.1);await say('D');
  for(let i=0;i<own;i++){await S.act(i);sfx('pop',.4);await sec(0.08)}
  const sold=await S.sell();sfx('coins',.9);await stamp(`+${sold} 🪙`,'g');const round=sold-own*30;
  // E rent from the village
  await until(S.T.E-0.1);await ev(`wxAt=()=>'sun';goVillage()`);await pg.clock.runFor(700);
  await ev(`window.__camLock=1;P.x=VLOTS[0].x+115;P.y=VLOTS[0].y+VLOTS[0].h-20;dog.x=P.x-30;dog.y=P.y+15;cam.x=P.x-W/2+40;cam.y=P.y-H/2-40;clampCam()`);await S.ghost(.25);
  await skip('⏩ 5 часов спустя');await ev(`vil.lots[0].rentAt=Date.now()-5*36e5`);
  await say('E');await sec(0.5);await skip('');
  const c0=await ev('coins');await ev(`P.busy=0;doVillage({k:'vlot',o:VLOTS[0],x:VLOTS[0].x+115,y:VLOTS[0].y+VLOTS[0].h-30})`);
  const r1=(await ev('coins'))-c0;console.log('rent',r1);sfx('coins',.8);await stamp(`+${r1} 🪙`,'g');
  // F the rest of the day: watermelon rounds at the profit measured above + rent (40/h)
  await until(S.T.F-0.1);
  await ev(`goFarmFromVillage()`);await pg.clock.runFor(700);
  const cur=await ev('coins');const hours=3,rentDay=hours*40;
  const n=Math.max(0,Math.ceil((5000-cur-rentDay)/round));
  await ev(`coins+=${n*round+rentDay};renderHud()`);
  await S.house();await S.ghost(.3);await fx('zoom',1.1,0,170,300);
  await skip(`⏩ до вечера: ещё ${n} урожаев арбузов и ${hours} часов аренды`);await say('F');
  // G the house window: coins are green, wood is not
  await until(S.T.G-0.1);await say('G');await ev(`openHouse()`);await skip('');
  await until(S.T.H-0.1);await S.close();
  await say('H');
  await S.endCard(`<div class="q">Завтра финал 🏰</div><div class="q2">5000 🪙 есть.<br>Нужно 150 🪵 и 120 🪨.<br>Успею?</div><div class="o"><div>Да 💪</div><div>Нет 😅</div></div><div class="cm">💬 Пиши в комментах 👇</div><div class="g">Игра «Грядка» — в Telegram</div>`);
  await S.finish();
});
