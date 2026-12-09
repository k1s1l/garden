// "С нуля до замка", day 3: pigs and truffles. Goal of the next days: Каменный особняк (2000 🪙, 80 🪵, 60 🪨).
const {story}=require('./story');
story('s3',{from:'s2/end_state.json',lines:()=>`
A|День третий. Следующая цель — _особняк._ Две тысячи монет!
B|Но у меня есть *секрет.* Сажаю морковку — это еда для свиней.
C|Морковка готова. Кормлю свиней…
D|Свинья поела, ходит по загону… и находит *трюфель!*
E|Подбираю. Один трюфель — *девяносто монет.*
F|Весь день: морковка, свиньи, трюфели.
G|Вечером продаю всё со склада…
H|Больше *тысячи* монет! Это лучше, чем любая грядка.
I|Завтра — *особняк.* Но нужно ещё восемьдесят брёвен. Успею?
`},async S=>{
  const {ev,fx,sec,until,sfx,pg,say,stamp,skip}=S;
  const own=await ev(`plots.filter(p=>p.own).length`);
  console.log('start',await ev(`JSON.stringify({coins,wood,stone,houseLv,pigs:pigs.map(p=>[p.adult,p.hungry])})`));
  // A
  await S.house();await fx('zoom',1.2,0,170,300);await fx('zoom',1.05,2.5,170,300);
  await stamp('ДЕНЬ 3','');sfx('level',.5);await say('A');
  await until(S.wt('A','особняк'));await stamp('ЦЕЛЬ: ОСОБНЯК 🏛️','y',150,1.8);
  // B plant carrots
  await until(S.T.B-0.1);
  await ev(`window.__camMin=-90;__goPlot(0);cam.x=P.x-W/2+80;cam.y=P.y-H/2+30;clampCam();window.__camLock=1`);await fx('zoom',1.15,0,202,380);await S.ghost(.25);
  await say('B');
  await until(S.wt('B','Сажаю'));
  for(let i=0;i<own;i++){await S.plant(i,'🥕');sfx('pop',.4);await sec(0.1)}
  for(let i=0;i<own;i++){await S.act(i);sfx('bubble',.3);await sec(0.06)}
  // C harvest (growth skipped) and feed the pigs at the trough
  await until(S.T.C-0.1);
  await ev(`plots.forEach(p=>{if(p.own&&p.s){p.st=3;p.wet=false}})`);await skip('⏩ морковка выросла');await S.ghost(.2);
  await say('C');
  for(let i=0;i<own;i++){await S.act(i);sfx('pop',.35);await sec(0.07)}await skip('');
  await ev(`pigs.forEach(p=>{p.timer=Math.min(p.timer,0.01)})`);await sec(0.1);   // pigs that were already fed finish their search first
  await ev(`truffles=[];P.x=TROUGH.x+10;P.y=TROUGH.y+30;dog.x=P.x+40;dog.y=P.y+10;cam.x=PEN.x+PEN.w/2-W/2;cam.y=PEN.y+PEN.h/2-H/2+20;clampCam()`);
  await fx('zoom',1.35,0,202,360);await S.ghost(.2);
  const fed0=await ev(`pigs.filter(p=>p.hungry).length`);
  console.log('basket',await ev('basket.map(b=>b.e).join("")'),'near',await ev('JSON.stringify(actionFor(near()))'));
  await ev(`P.busy=0;doAction()`);sfx('heart',.7);console.log('fed',fed0,await ev('JSON.stringify(pigs.map(p=>[p.hungry,p.timer]))'));
  // D the real 9-second search, shortened on screen (labelled)
  await say('D');await sec(1.0);
  await skip('⏩ 9 секунд');await ev(`pigs.forEach(p=>{if(!p.hungry&&p.adult)p.timer=0.01})`);await sec(0.3);await skip('');
  sfx('chime',.6);await fx('punch',.06);
  const tN=await ev('truffles.length');console.log('truffles',tN);
  // E pick them up: walk over each truffle
  await until(S.T.E-0.05);await say('E');
  const inv0=await ev(`inv.truffle||0`);
  for(let k=0;k<tN;k++){await ev(`if(truffles[0]){P.x=truffles[0].x;P.y=truffles[0].y-8}`);sfx('pop',.5);await sec(0.35)}
  const got=(await ev(`inv.truffle||0`))-inv0;console.log('picked',got);
  await stamp(`+${got} 🟤 = ${got*90} 🪙`,'g',150,1.6);
  // F the rest of the day: N rounds, each worth exactly what we just saw (truffles; the carrots are eaten)
  await until(S.T.F-0.1);
  const c0=await ev('coins'),stock0=await ev(`(inv.truffle||0)*90`);
  const rounds=Math.max(1,Math.ceil((1050-c0-stock0)/(got*90)));
  await ev(`inv.truffle=(inv.truffle||0)+${rounds*got}`);
  await S.house();await S.ghost(.3);await fx('zoom',1.1,0,170,300);
  await skip(`⏩ до вечера: ещё ${rounds} кормлений, по ${got} 🟤 за раз`);await say('F');
  // G sell everything in the barn (real barn window, real "sell all")
  await until(S.T.G-0.1);await skip('');
  await say('G');await ev(`openBarn()`);await sec(1.0);
  const cb=await ev('coins');await ev(`$('sellAll')&&$('sellAll').click()`);const earned=(await ev('coins'))-cb;sfx('coins',1);console.log('barn sold',earned,'coins',await ev('coins'));
  await sec(0.6);await S.close();
  // H
  await say('H');await stamp(`+${earned} 🪙`,'g',150,1.8);await fx('punch',.08);
  // I teaser
  await say('I');
  await S.endCard(`<div class="q">День 4:<br>особняк 🏛️</div><div class="q2">Нужно 2000 🪙, 80 🪵 и 60 🪨.<br>Успею за день?</div><div class="o"><div>Да 💪</div><div>Нет 😅</div></div><div class="cm">💬 Пиши в комментах 👇</div><div class="g">Игра «Грядка» — в Telegram</div>`);
  await S.finish();
});
