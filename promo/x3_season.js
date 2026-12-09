// Feature short: the winter season (until 2027-02-01): snowflakes from daily gift / quests / orders / snow, 25 reward levels.
const {story}=require('./story');
story('x3',{world:'rich',hud:false,lines:()=>`
A|В «Грядке» начался *зимний сезон!* Он идёт до *первого февраля.*
B|За всё собираешь _снежинки:_ ежедневный подарок, задания, заказы жителей.
C|А в снегопад снежинки лежат прямо *на ферме.*
D|Снежинки открывают *двадцать пять уровней* наград.
E|Монеты, семена, *снеговик, ёлка*… а в самом конце — *фея* для твоей деревни!
F|И всё это — в *бесплатной* линейке наград.
G|Сколько снежинок у тебя? Пиши в комментах!
`},async S=>{
  const {ev,fx,sec,until,sfx,pg,say,stamp}=S;
  const scrollSeason=async f=>{await ev(`(()=>{const m=document.querySelector('#mDaily .sheet')||document.querySelector('#mDaily');const els=[m,...m.querySelectorAll('*')].filter(e=>e.scrollHeight>e.clientHeight+20);const e=els[els.length-1]||m;e.scrollTop=(e.scrollHeight-e.clientHeight)*${f}})()`)};
  await ev(`wxAt=()=>'snow';P.x=330;P.y=520;cam.x=P.x-W/2;cam.y=P.y-H/2-40;clampCam();window.__camLock=1`);
  await S.hud(1,['sn','c']);
  // A
  await fx('zoom',1.15,0);await fx('zoom',1.0,3,202,360);
  await stamp('ЗИМНИЙ СЕЗОН ❄️','y',150,2.4);await say('A');
  // B daily gift: +10 snowflakes (real claim)
  await until(S.T.B-0.1);await ev(`prem.daily={last:dayKey(Date.now()-864e5),streak:2,lost:0};openDaily('gift')`);await say('B');
  await until(S.wt('B','подарок'));await ev(`claimDaily()`);sfx('chime',.7);await stamp('+10 ❄️','g',110,1.2);
  await until(S.T.C-0.1);await S.close();
  // C snowflakes on the farm during snowfall: walk over one
  await ev(`snowF=[{x:P.x+70,y:P.y+4,ph:0},{x:P.x+150,y:P.y+30,ph:2}]`);await say('C');
  await until(S.wt('C','ферме')-0.5);const sn0=await ev('ssn().pts');await ev(`snowF=[{x:P.x+40,y:P.y+8,ph:0}];P.face=1;keys.d=true`);
  for(let i=0;i<25&&(await ev('ssn().pts'))===sn0;i++){if(i===5)console.log('dbg',await ev('JSON.stringify([Math.round(P.x),snowF,dir(),wx,scene,document.querySelectorAll(".modal.show").length])'));await sec(1/30)}await ev(`keys.d=false`);
  const dsn=(await ev('ssn().pts'))-sn0;console.log('snow +',dsn);if(dsn>0){sfx('chime',.6);await stamp(`+${dsn} ❄️`,'g',110,1.2)}
  // D the season window
  await until(S.T.D-0.1);await ev(`openDaily('season')`);await say('D');
  // E scroll through the rewards to the end
  await until(S.T.E-0.1);await say('E');
  const n=Math.round(S.TL.E.dur*30);for(let i=0;i<n;i++){await scrollSeason(Math.min(1,i/(n*0.85)));await sec(1/30)}
  // F free line
  await until(S.T.F-0.1);await say('F');await stamp('БЕСПЛАТНО ✅','g',110,2.0);
  await until(S.T.G-0.1);await S.close();await say('G');
  await S.endCard(`<div class="q">Сколько у тебя<br>снежинок? ❄️</div><div class="o"><div>0–50</div><div>50–200</div><div>200+</div></div><div class="cm">💬 Пиши в комментах 👇</div><div class="g">Игра «Грядка» — в Telegram</div>`);
  await S.finish();
});
