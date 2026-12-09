// "С нуля до замка", day 4: Усадьба -> Каменный особняк (2000 🪙, 80 🪵, 60 🪨). Forest day: a better axe, forest finds.
const {story}=require('./story');const fs=require('fs');
const st=JSON.parse(fs.readFileSync(__dirname+'/s3/end_state.json','utf8'));
story('s4',{from:'s3/end_state.json',lines:()=>`
A|День четвёртый. Цель — _каменный особняк._ Монеты почти есть, а брёвен — всего *${st.wood}.*
B|Значит, сегодня — *лес.* Рублю дерево… три удара.
C|Долго. Нужен топор *получше.*
D|Новый топор — *два удара* на дерево!
E|А ещё в лесу бывают *находки.* Их тоже можно продать.
F|Весь день: лес, свиньи, трюфели…
G|Две тысячи, восемьдесят, шестьдесят… *Хватает!*
H|_Каменный особняк!_ Теперь у меня больше *энергии.*
I|До замка — *последний дом.* Но завтра я открою кое-что новое… *свою деревню.*
`},async S=>{
  const {ev,fx,sec,until,sfx,pg,say,stamp,skip}=S;
  console.log('start',await ev(`JSON.stringify({coins,wood,stone,houseLv,axe:tools.axe,pick:tools.pick,energy})`));
  await ev(`energy=maxEn()`);
  // A
  await S.house();await fx('zoom',1.2,0,170,300);await fx('zoom',1.05,2.5,170,300);
  await stamp('ДЕНЬ 4','');sfx('level',.5);await say('A');
  await until(S.wt('A','особняк'));await stamp('ЦЕЛЬ: ОСОБНЯК 🏛️','y',150,1.8);
  // B chop a tree with the basic axe: count the hits
  await until(S.T.B-0.1);
  await ev(`goForest()`);await pg.clock.runFor(700);await S.ghost(.25);
  const tree=async()=>{await ev(`window.__tree=FT.filter(o=>o.hp>0&&!o.fall).sort((a,b)=>Math.hypot(a.x-P.x,a.y-P.y)-Math.hypot(b.x-P.x,b.y-P.y))[0];__goNear('chop',__tree);cam.x=P.x-W/2;cam.y=P.y-H/2-30;clampCam();window.__camLock=1`);
    let h=0;for(let i=0;i<6;i++){if(await ev('__tree.hp<=0'))break;await ev('P.busy=0;doAction()');h++;sfx('tap',.7);await fx('punch',.03);await sec(0.28)}return h};
  const rock=async()=>{await ev(`window.__rock=ROCKS.filter(o=>o.hp>0).sort((a,b)=>Math.hypot(a.x-P.x,a.y-P.y)-Math.hypot(b.x-P.x,b.y-P.y))[0];__goNear('mine',__rock);cam.x=P.x-W/2;cam.y=P.y-H/2-30;clampCam()`);
    for(let i=0;i<6;i++){if(await ev('__rock.hp<=0'))break;await ev('P.busy=0;doAction()');sfx('tap',.6);await sec(0.2)}};
  await say('B');await fx('zoom',1.2,0,202,330);
  const w0=await ev('wood'),s0=await ev('stone');
  const h1=await tree();await stamp(`${h1} удара 😩`,'',150,1.2);
  // C trips until the axe is affordable (skipped, labelled, each trip = 1 tree + 1 rock like on screen), then the shed
  await until(S.T.C-0.1);
  await rock();
  const trip={w:await ev('wood')-w0,s:await ev('stone')-s0};
  const ax=await ev(`JSON.stringify(TOOLS.axe.lv[1])`);const A=JSON.parse(ax);
  const cur=JSON.parse(await ev(`JSON.stringify({w:wood,s:stone})`));
  const nT=Math.max(0,Math.ceil(Math.max((A.w-cur.w)/Math.max(1,trip.w),(A.r-cur.s)/Math.max(1,trip.s))));
  await ev(`wood+=${nT*trip.w};stone+=${nT*trip.s};goFarm()`);await pg.clock.runFor(700);
  await S.house();await S.ghost(.25);
  if(nT)await skip(`⏩ ещё ${nT} ${nT===1?"поход":nT<5?"похода":"походов"} в лес`);
  await say('C');await ev(`openHouse('tools')`);await sec(1.2);
  await ev(`document.querySelector('[data-tool="axe"]').click()`);sfx('level',.6);console.log('axe now',await ev('tools.axe'));
  await sec(0.4);await S.close();await skip('');
  // D the new axe: 2 hits
  await until(S.T.D-0.1);
  await ev(`goForest()`);await pg.clock.runFor(700);await S.ghost(.25);
  await say('D');
  const w1=await ev('wood'),s1=await ev('stone');
  const h2=await tree();await stamp(`${h2} удара 💪`,'g',150,1.2);
  // E a forest find: walk to the nearest one and pick it up
  await until(S.T.E-0.1);
  await say('E');
  const fd=await ev(`(()=>{const f=finds.slice().sort((a,b)=>Math.hypot(a.x-P.x,a.y-P.y)-Math.hypot(b.x-P.x,b.y-P.y))[0];if(!f)return null;__goNear('find',f);cam.x=P.x-W/2;cam.y=P.y-H/2-30;clampCam();return JSON.stringify({e:f.e,n:f.n,p:f.p})})()`);
  console.log('find',fd);await sec(0.3);
  if(fd){await ev('P.busy=0;doAction()');sfx('chime',.6);const F=JSON.parse(fd);await stamp(`${F.e} +${F.p} 🪙`,'g',150,1.4)}
  await rock();
  const trip2={w:await ev('wood')-w1,s:await ev('stone')-s1};console.log('trip2',trip2);
  // F rest of the day: forest trips with the new axe + pig feedings (1 truffle = 90, as on day 3), sold in the barn
  await until(S.T.F-0.1);
  await ev(`goFarm()`);await pg.clock.runFor(700);
  const need={c:2000,w:80,s:60};const c=JSON.parse(await ev(`JSON.stringify({c:coins+(inv.truffle||0)*90,w:wood,s:stone})`));
  const nF=Math.max(0,Math.ceil((need.c-c.c)/90)),nT2=Math.max(0,Math.ceil(Math.max((need.w-c.w)/Math.max(1,trip2.w),(need.s-c.s)/Math.max(1,trip2.s))));
  await ev(`inv.truffle=(inv.truffle||0)+${nF};wood+=${nT2*trip2.w};stone+=${nT2*trip2.s}`);
  await S.house();await S.ghost(.3);await fx('zoom',1.1,0,170,300);
  await skip(`⏩ до вечера: ещё ${nT2} походов в лес и ${nF} трюфелей со свиньями`);await say('F');
  await ev(`openBarn()`);await sec(0.6);await ev(`$('sellAll')&&$('sellAll').click()`);sfx('coins',.8);await sec(0.6);await S.close();
  // G
  await say('G');await ev(`openHouse()`);
  await until(S.T.H-0.05);await skip('');
  // H upgrade
  await S.upgrade();await say('H');sfx('level',.8);sfx('chime',.6,.1);await fx('flash',.6);await fx('punch',.1);
  await ev(`sparkle(HOUSE.x,HOUSE.y-40,'🎉');sparkle(HOUSE.x+40,HOUSE.y,'✨');cam.x=0;cam.y=-200`);
  await stamp('ОСОБНЯК ✅','g',150,1.6);
  // I teaser
  await say('I');
  await S.endCard(`<div class="q">День 5:<br>своя деревня 🏘️</div><div class="q2">Жители платят аренду.<br>Кого заселить первым?</div><div class="o"><div>👵 Бабушка</div><div>👨‍🌾 Фермер</div><div>🎣 Рыбак</div></div><div class="cm">💬 Пиши в комментах 👇</div><div class="g">Игра «Грядка» — в Telegram</div>`);
  await S.finish();
});
