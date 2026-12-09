// Feature short: live weather (one for all players). Every effect shown is the game's own weather code (wxAt forced per scene).
const {story}=require('./story');
story('x1',{world:'rich',hud:false,lines:()=>`
A|В «Грядке» есть *живая погода.* Одна на всех игроков.
B|_Дождь_ — грядки поливаются *сами,* а лейка наполняется.
C|*Гроза* — всё растёт быстрее, но на грядки лезут *жуки.*
D|_Снегопад_ — урожай стоит на *тридцать процентов дороже.* А по ферме лежат *снежинки.*
E|Самая редкая — *радуга.* Рост в полтора раза быстрее и *двойной опыт.*
F|Сверху всегда видно, сколько продлится погода.
G|А какая погода у тебя сейчас? Пиши в комментах!
`},async S=>{
  const {ev,fx,sec,until,sfx,pg,say,stamp,skip}=S;
  const W=w=>ev(`wxAt=()=>'${w}'`);
  await ev(`plots.forEach((p,i)=>{if(i<6){p.st=1;p.wet=false}})`);
  // A a wide look at the farm, the weather chip turning
  await S.wide(1);await ev(`window.__camLock=1;cam.x=0;cam.y=260;clampCam()`);
  await stamp('ЖИВАЯ ПОГОДА 🌦️','y',110,2.4);await say('A');
  await until(S.T.B-0.1);await S.wide(0);
  // B rain: beds get wet by themselves
  await W('rain');await ev(`__goPlot(1);cam.x=P.x-W/2+70;cam.y=P.y-H/2+40;clampCam()`);await fx('zoom',1.2,0,202,380);await S.ghost(.3);
  await say('B');await stamp('🌧️ ДОЖДЬ','',110,1.6);
  // C storm: lightning and bugs; the player chases one away
  await until(S.T.C-0.1);await W('storm');await ev(`wxFlash=.35;plots[1].bug=true;plots[4].bug=true`);await fx('flash',.5);sfx('thunder',1);
  await say('C');await stamp('⛈️ ГРОЗА','',110,1.6);
  await until(S.wt('C','жуки'));await ev(`__goPlot(1);P.busy=0;doAction()`);sfx('pop',.6);await sec(0.5);await ev(`wxFlash=.35`);sfx('thunder',.6);
  // D snow: harvest with +30%, pick up a snowflake
  await until(S.T.D-0.1);await W('snow');await ev(`plots.forEach(p=>p.bug=false);plots[2].st=3;plots[3].st=3;__goPlot(2);cam.x=P.x-W/2+70;cam.y=P.y-H/2+40;clampCam();snowF=[]`);await S.ghost(.4);
  await say('D');await stamp('❄️ СНЕГОПАД','',110,1.6);
  await until(S.wt('D','тридцать')-0.2);await ev(`__goPlot(2);P.busy=0;doAction()`);sfx('pop',.6);await sec(0.4);await ev(`__goPlot(3);P.busy=0;doAction()`);sfx('pop',.6);
  await until(S.wt('D','снежинки')-0.3);await ev(`snowF=[{x:P.x+70,y:P.y+4,ph:0}];keys.d=true`);await sec(0.55);await ev(`keys.d=false`);sfx('chime',.6);
  // E rainbow
  await until(S.T.E-0.1);await W('rainbow');await ev(`cam.x=0;cam.y=300;clampCam()`);await fx('zoom',1.05,0);await S.ghost(.4);sfx('chime',.8);
  await say('E');await stamp('🌈 РАДУГА','g',430,2.2);
  // F the real countdown bar and weather chip at the top (game UI on)
  await until(S.T.F-0.1);await W('rain');await fx('ui',1);await fx('zoom',1,0);await ev(`P.x=330;P.y=420;cam.x=P.x-W/2;cam.y=P.y-H/2;clampCam()`);
  await ev(`window.__r0=Date.now()-40e3;wxLeft=()=>WX_LEN-(Date.now()-__r0)`);await say('F');
  await until(S.T.G-0.1);await fx('ui',0);await W('sun');
  await say('G');
  await S.endCard(`<div class="q">Какая погода<br>у тебя? 🌦️</div><div class="o"><div>☀️</div><div>🌧️</div><div>⛈️</div><div>❄️</div><div>🌈</div></div><div class="cm">💬 Пиши в комментах 👇</div><div class="g">Игра «Грядка» — в Telegram</div>`);
  await S.finish();
});
