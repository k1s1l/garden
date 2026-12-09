// "С нуля до замка", day 5: the village. Build an Избушка (800 🪙, 20 🪵, 10 🪨, 3 min), invite the first resident (500 🪙),
// she pays rent: granny 40 🪙/h, collected after a night (rent accumulates up to 8 h).
const {story}=require('./story');
story('s5',{from:'s4/end_state.json',lines:()=>`
A|День пятый. На замок нужно *пять тысяч* монет. Грядками — это очень долго.
B|Мне нужен доход, который капает *сам.* За воротами фермы — *деревня.*
C|Пустой участок. Избушка стоит восемьсот монет, двадцать брёвен и десять камней.
D|Копим… и строим!
E|Три минуты — и *избушка готова.*
F|Первый житель — _бабушка Нюра._ Она платит *сорок монет в час.*
G|Я ложусь спать… а Нюра платит.
H|Утром забираю *триста двадцать* монет. Просто так!
I|Теперь копим на _замок._ За сколько дней наберу пять тысяч?
`},async S=>{
  const {ev,fx,sec,until,sfx,pg,say,stamp,skip}=S;
  console.log('start',await ev(`JSON.stringify({coins,wood,stone,houseLv,lot0:vil.lots[0]})`));
  // A the mansion from yesterday
  await S.house();await fx('zoom',1.15,0,170,300);await fx('zoom',1.0,2.5,170,300);
  await stamp('ДЕНЬ 5','');sfx('level',.5);await say('A');
  await until(S.wt('A','пять'));await stamp('НУЖНО 5000 🪙','y',150,1.6);
  // B walk out to the village (the farm gate)
  await until(S.T.B-0.1);await say('B');
  await until(S.wt('B','деревня')-0.3);
  await ev(`window.__camMin=-90;window.__camLock=0;goVillage()`);await pg.clock.runFor(700);
  await ev(`window.__camLock=1;P.x=VLOTS[0].x+115;P.y=VLOTS[0].y+VLOTS[0].h+30;dog.x=P.x-30;dog.y=P.y+15;cam.x=P.x-W/2+40;cam.y=P.y-H/2-60;clampCam()`);
  await S.ghost(.3);await S.hud(1,['c','w','s','r']);
  // C the empty lot and its real build window
  await until(S.T.C-0.1);await say('C');await ev(`openVil(0)`);
  await until(S.T.D-0.1);await S.close();
  // D save up (skipped: trips and truffles at the rates measured on days 3-4) and build
  const need=await ev(`JSON.stringify(VH_[1])`);const N=JSON.parse(need);
  const c=JSON.parse(await ev(`JSON.stringify({c:coins,w:wood,s:stone})`));
  const goalC=N.c+500;  // the house + the first resident
  const nF=Math.max(0,Math.ceil((goalC-c.c)/90)),nT=Math.max(0,Math.ceil(Math.max((N.w-c.w)/3,(N.s-c.s)/2)));
  await ev(`coins+=${nF*90};wood+=${nT*3};stone+=${nT*2};renderHud()`);
  await skip(`⏩ ${nF} трюфелей и ${nT} походов в лес`);await say('D');
  await sec(0.6);await ev(`openVil(0)`);await sec(0.7);
  await ev(`document.getElementById('vBuild').click()`);sfx('tap',.8);await sec(0.5);await S.close();await skip('');
  // E the 3 minutes of building, skipped
  await until(S.T.E-0.1);
  await skip('⏩ 3 минуты');await ev(`vil.lots[0].bt=Date.now()`);await say('E');await sec(0.4);
  await ev(`sparkle(VLOTS[0].x+115,VLOTS[0].y+90,'🎉');sparkle(VLOTS[0].x+115,VLOTS[0].y+60,'✨')`);sfx('level',.7);await fx('punch',.06);await skip('');
  // F invite the granny (the name is random in the game; this is one of its names)
  await until(S.T.F-0.1);await say('F');await ev(`openVil(0)`);await sec(0.5);
  await ev(`const b=document.querySelector('[data-inv="granny"]');b&&b.scrollIntoView({block:'center'});b&&(b.style.outline='3px solid #ffb300')`);await sec(0.6);
  await ev(`const r_=Math.random;Math.random=()=>0;document.querySelector('[data-inv="granny"]').click();Math.random=r_`);sfx('heart',.8);
  console.log('resident',await ev('JSON.stringify(vil.lots[0].res)'),'rate',await ev('vRentRate(vil.lots[0])'));
  await sec(0.5);await S.close();
  await until(S.wt('F','сорок'));await stamp('👵 40 🪙 / час','g',150,1.6);
  // G the night: 8 hours skipped
  await until(S.T.G-0.1);await say('G');await fx('flash',.4);
  await skip('⏩ 8 часов');await ev(`vil.lots[0].rentAt=Date.now()-8*36e5`);await sec(0.3);
  // H collect the rent at the house (the game's own action)
  await until(S.T.H-0.1);await say('H');await skip('');
  const c0=await ev('coins');await ev(`P.busy=0;doVillage({k:'vlot',o:VLOTS[0],x:VLOTS[0].x+115,y:VLOTS[0].y+VLOTS[0].h-30})`);
  const rent=(await ev('coins'))-c0;console.log('rent',rent);sfx('coins',1);await fx('punch',.08);await stamp(`+${rent} 🪙`,'g',150,1.6);
  // I teaser
  await say('I');
  await S.endCard(`<div class="q">Цель:<br>замок 🏰 5000 🪙</div><div class="q2">За сколько дней<br>наберу?</div><div class="o"><div>1</div><div>2</div><div>3</div><div>5+</div></div><div class="cm">💬 Пиши в комментах 👇</div><div class="g">Игра «Грядка» — в Telegram</div>`);
  await S.finish();
});
