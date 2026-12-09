// "С нуля до замка", day 7, finale: Каменный особняк -> Фермерский замок (5000 🪙, 150 🪵, 120 🪨).
const {story}=require('./story');
story('s7',{from:'s6/end_state.json',lines:()=>`
A|День седьмой. *Финал.* Монеты на замок есть. Нужно сто пятьдесят брёвен и сто двадцать камней.
B|Весь день — *в лесу.* Дерево — два удара, камень — три.
C|Поход за походом… брёвна… камни…
D|Пять тысяч. Сто пятьдесят. Сто двадцать. *Всё есть.*
E|Нажимаю…
F|_Фермерский замок!_ Мой собственный замок!
G|Семь дней назад у меня был *маленький домик* и триста монет.
H|А теперь замок ещё и платит мне *триста монет в день.*
I|Что дальше — решаете вы. Деревня на тридцать жителей… или лучшая ферма в рейтинге?
`},async S=>{
  const {ev,fx,sec,until,sfx,pg,say,stamp,skip}=S;
  console.log('start',await ev(`JSON.stringify({coins,wood,stone,houseLv,axe:tools.axe,pick:tools.pick})`));
  await ev(`energy=maxEn()`);
  // A
  await S.house();await fx('zoom',1.15,0,170,300);await fx('zoom',1.0,2.5,170,300);
  await stamp('ДЕНЬ 7 · ФИНАЛ','y',150,1.6);sfx('level',.6);await say('A');
  await until(S.wt('A','сто'));await ev(`openHouse()`);
  await until(S.T.B-0.1);await S.close();
  // B forest: a tree and a rock, measured
  await ev(`goForest()`);await pg.clock.runFor(700);await S.ghost(.25);await say('B');
  const w0=await ev('wood'),s0=await ev('stone');
  await ev(`window.__tree=FT.filter(o=>o.hp>0&&!o.fall).sort((a,b)=>Math.hypot(a.x-P.x,a.y-P.y)-Math.hypot(b.x-P.x,b.y-P.y))[0];__goNear('chop',__tree);cam.x=P.x-W/2;cam.y=P.y-H/2-30;clampCam();window.__camLock=1`);
  await fx('zoom',1.2,0,202,330);
  for(let i=0;i<6;i++){if(await ev('__tree.hp<=0'))break;await ev('P.busy=0;doAction()');sfx('tap',.7);await fx('punch',.03);await sec(0.25)}
  await ev(`window.__rock=ROCKS.filter(o=>o.hp>0).sort((a,b)=>Math.hypot(a.x-P.x,a.y-P.y)-Math.hypot(b.x-P.x,b.y-P.y))[0];__goNear('mine',__rock);cam.x=P.x-W/2;cam.y=P.y-H/2-30;clampCam()`);
  for(let i=0;i<6;i++){if(await ev('__rock.hp<=0'))break;await ev('P.busy=0;doAction()');sfx('tap',.6);await sec(0.22)}
  const trip={w:await ev('wood')-w0,s:await ev('stone')-s0};console.log('trip',trip);
  // C the rest of the day in the forest (skipped, labelled); a counter ticks up trip by trip
  await until(S.T.C-0.1);await say('C');
  const c=JSON.parse(await ev(`JSON.stringify({w:wood,s:stone})`));
  const nT=Math.max(0,Math.ceil(Math.max((150-c.w)/Math.max(1,trip.w),(120-c.s)/Math.max(1,trip.s))));
  await skip(`⏩ весь день: ещё ${nT} походов в лес`);
  const steps=12;for(let k=1;k<=steps;k++){const t=Math.round(nT*k/steps)-Math.round(nT*(k-1)/steps);await ev(`wood+=${t*trip.w};stone+=${t*trip.s};renderHud()`);sfx('tap',.3);await sec(S.TL.C.dur/steps)}
  // D back home, everything is green
  await until(S.T.D-0.1);await ev(`goFarm()`);await pg.clock.runFor(700);await S.house();await S.ghost(.3);await skip('');
  await say('D');await ev(`openHouse()`);
  await until(S.T.E-0.1);await say('E');await fx('zoom',1.15,S.TL.E.dur,202,500);
  // F the castle
  await until(S.T.F-0.1);await fx('zoom',1,0);
  await S.upgrade();await say('F');sfx('boom',.5);sfx('level',.9);sfx('chime',.7,.15);await fx('flash',.8);await fx('punch',.14);
  await ev(`sparkle(HOUSE.x,HOUSE.y-40,'🎉');sparkle(HOUSE.x+40,HOUSE.y,'✨');sparkle(HOUSE.x-40,HOUSE.y-20,'🎉');cam.x=0;cam.y=-200`);
  await stamp('ЗАМОК ✅ 🏰','g',150,2.0);await fx('zoom',1.12,2.5,170,300);
  // G montage: the same house, level by level (day 1 -> day 7)
  await until(S.T.G-0.1);await say('G');await S.hud(0);
  const days=[[1,'День 1'],[2,'День 1'],[3,'День 2'],[4,'День 4'],[5,'День 7']];
  for(const [lv,d] of days){await ev(`houseLv=${lv};cam.x=0;cam.y=-200`);await fx('punch',.06);sfx('whoosh',.35);await stamp(`${d}`,'',150,0.6);await sec(S.TL.G.dur/days.length)}
  // H castle rent (the castle's real perk: 300 🪙 a day)
  await until(S.T.H-0.1);await say('H');await S.hud(1);await ev(`prem.rent='';houseRent()`);sfx('coins',1);await stamp('+300 🪙 / день','g',150,1.8);
  // I what next: the viewers decide
  await until(S.T.I-0.1);await say('I');
  await S.endCard(`<div class="q">Замок построен 🏰</div><div class="q2">Что дальше?</div><div class="o"><div>🏘️ Деревня<br>на 30 жителей</div><div>🏆 Топ-1<br>в рейтинге</div></div><div class="cm">💬 Пиши в комментах 👇</div><div class="g">Игра «Грядка» — в Telegram</div>`);
  await S.finish();
});
