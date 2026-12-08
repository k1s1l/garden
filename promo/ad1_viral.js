// Ad #1 "Hook / Viral": 18 s, 128 BPM, every cut on a beat, 1-3 words of text, no voice.
const {open,friends,net}=require('./lib');
const BEAT=60/128,b=n=>n*BEAT;           // scene boundaries are counted in beats
const CTA=b(30);                          // 14.06 s, the music drops here (audio.py gets CTA env)
(async()=>{
  const R=await open('ad1');const {ev,fx,sec,until,tween,sfx}=R;
  await friends(R);
  await fx('ui',0);await ev(`toast=()=>{}`);
  const cut=async(p=.09,fl=.35)=>{await fx('punch',p);await fx('flash',fl);sfx('whoosh',.6,-0.12)};

  // ---- 0: golden fish, close-up. The rarest catch of the pond (fishTap picks it from the real table)
  await ev(`P.x=482;P.y=1034;P.face=1;dog.x=440;dog.y=1060;energy=30;startFishing('pond');fishing.st='wait';fishing.tm=99;cam.x=P.x-W/2+60;cam.y=P.y-H/2;clampCam();window.__camLock=1`);
  await R.pg.clock.runFor(300);
  const fpos=await ev(`[fishing.f.x-cam.x,fishing.f.y-cam.y]`);
  await fx('zoom',1.75,0,fpos[0],fpos[1]-20);await fx('vig',1);
  await ev(`fishing.tm=0.02`);sfx('bubble',.7);
  await sec(0.33);
  await ev(`if(!fishing){energy=30;startFishing('pond')}fishing.st='bite';const r=Math.random;Math.random=()=>0.9999;fishTap();Math.random=r`);sfx('splash',1);sfx('coins',.8,.1);
  await fx('zoom',1.35,0.9,fpos[0],fpos[1]-20);await fx('punch',.12);
  await fx('text','ЭТО<br>TELEGRAM?!','v',96,1.0);sfx('boom',.35);
  await until(b(3));

  // ---- 1.4: house grows one level per beat: Домик → Веранда → Усадьба → Особняк → Замок
  await ev(`window.__camMin=-200;houseLv=1;P.x=HOUSE.x+60;P.y=HOUSE.y+110;P.face=-1;dog.x=P.x+40;dog.y=P.y+10;cam.x=0;cam.y=-200`);
  await R.pg.clock.runFor(100);
  await fx('vig',0);await fx('zoom',1.2,0,170,330);await cut();
  for(let lv=2;lv<=5;lv++){await until(b(2+lv));await ev(`houseLv=${lv};sparkle(HOUSE.x,HOUSE.y-40,'🎉');sparkle(HOUSE.x,HOUSE.y,'✨');cam.x=0;cam.y=-200`);await fx('punch',.07);sfx('level',.7)}
  await fx('text','ДОМИК → ЗАМОК','v s',110,0.9);
  await until(b(8));

  // ---- 3.75: whoosh up over the whole village (zoomed-out camera)
  await ev(`window.__camMin=-90;window.__camLock=0;goVillage()`);await R.pg.clock.runFor(700);
  await R.wide(1);await fx('zoom',1,0);
  await ev(`window.__camLock=1;P.x=VENT.x;P.y=VLOTS[6].y+150;dog.x=P.x-30;dog.y=P.y+10;cam.x=(VW-W)/2;cam.y=VH-H`);
  await cut(.1,.3);sfx('whoosh',1);
  await fx('text','СВОЯ<br>ДЕРЕВНЯ','v g',110,1.5);
  await tween(b(12),async k=>{const e=1-Math.pow(1-k,3);await ev(`cam.y=${1-e}*(VH-H);${Math.random()<.18?`{const L=VLOTS[${Math.floor(Math.random()*10)}];sparkle(L.x+115,L.y+60,'🪙')}`:''}`)});

  // ---- 5.6: harvest combo on the strawberry beds, then sell the basket at the stall
  await R.wide(0);await ev(`window.__camLock=0;goFarmFromVillage()`);await R.pg.clock.runFor(700);
  await ev(`window.__goPlot=i=>{for(let dx=-50;dx<=50;dx+=5)for(let dy=-60;dy<=90;dy+=5){P.x=plots[i].x+dx;P.y=plots[i].y+dy;const n=near();if(n&&n.k==='plot'&&n.o===plots[i])return true}return false};
    plots.forEach(p=>p.bug=false);__goPlot(0);cam.x=P.x-W/2+70;cam.y=P.y-H/2+40;clampCam();window.__camLock=1`);
  await fx('zoom',1.25,0,202,400);await cut();
  await fx('text','ФЕРМА','v y',110,1.3);
  for(const [i,k] of [[0,0],[1,.5],[3,1],[8,1.5],[2,2],[4,2.5]]){await until(b(12+k));await ev(`plots.forEach(p=>p.bug=false);__goPlot(${i});P.busy=0;doAction()`);sfx('pop',.7);await fx('punch',.03)}
  await until(b(15));
  await ev(`P.x=STALL.x;P.y=STALL.y+34;P.face=1;cam.x=P.x-W/2;cam.y=P.y-H/2-30;clampCam();P.busy=0;doAction()`);sfx('coins',1);await fx('punch',.08);
  await until(b(16));

  // ---- 7.5: pigs: one finds a truffle and a piglet is born (the game's own 35% roll, forced to succeed)
  await ev(`pigs=[newPig(1,false),newPig(1,false)];pigs.forEach((p,i)=>{p.timer=99;p.x=PEN.x+PEN.w/2-30+i*60;p.y=PEN.y+PEN.h/2+20;p.tx=p.x;p.ty=p.y});
    P.x=PEN.x+PEN.w/2;P.y=PEN.y+PEN.h+20;dog.x=P.x+40;dog.y=P.y+10;cam.x=P.x-W/2;cam.y=PEN.y+PEN.h/2-H/2+40;clampCam()`);
  await R.pg.clock.runFor(60);
  const pp=await ev(`[pigs[0].x-cam.x,pigs[0].y-cam.y]`);
  await fx('zoom',1.7,0,pp[0]+30,pp[1]);await cut();
  await sec(0.45);
  await ev(`pigs[0].timer=0.001;window.__r=Math.random;Math.random=()=>0.1`);await sec(1/30);await ev(`Math.random=__r`);
  sfx('heart',.9);sfx('chime',.6);
  await fx('zoom',1.45,0.8,pp[0]+30,pp[1]);
  await fx('text','+1 🐷','v',130,0.9);
  await until(b(20));

  // ---- 9.4: live weather: rainbow, then a storm with lightning
  await ev(`window.__camLock=1;wxAt=()=>'rainbow';P.x=420;P.y=640;cam.x=0;cam.y=300;clampCam()`);await R.pg.clock.runFor(60);
  await fx('zoom',1.08,0);await cut();sfx('chime',.8);
  await fx('text','ЖИВАЯ<br>ПОГОДА','v',430,2.0);
  await tween(b(22),async k=>{await fx('zoom',1.08+0.06*k,0)});
  await ev(`wxAt=()=>'storm';wxFlash=.35`);await fx('flash',.6);sfx('thunder',1);
  await tween(b(24),async k=>{if(Math.abs(k-.55)<.03)await ev(`wxFlash=.35`)});

  // ---- 11.25: leaderboard -> visit a friend's farm -> like
  await ev(`wxAt=()=>'sun';window.__camLock=0;P.x=330;P.y=380;cam.x=P.x-W/2;cam.y=P.y-H/2;clampCam()`);
  await fx('ui',1);await fx('zoom',1,0);
  await ev(`openTop()`);await net(R);await R.pg.clock.runFor(200);
  await cut(.05,.3);
  await fx('text','С ДРУЗЬЯМИ','v y',96,2.4);
  await until(b(26));
  await ev(`document.querySelector('[data-v="905"]').click()`);sfx('tap',1);await net(R);
  await ev(`P.x=HOUSE.x+260;P.y=HOUSE.y+260;cam.x=P.x-W/2;cam.y=P.y-H/2-40;clampCam()`);
  await R.pg.clock.runFor(300);await fx('punch',.06);sfx('whoosh',.5);
  await until(b(28));
  await ev(`$('visitLike').click()`);sfx('heart',1);sfx('pop',.6,.05);await net(R);
  await ev(`sparkle(P.x,P.y-40,'❤️');sparkle(P.x+30,P.y-60,'❤️')`);await fx('punch',.05);
  await until(CTA);

  // ---- 14.06: CTA (music drop)
  await ev(`leaveVisit()`);await R.pg.clock.runFor(300);await fx('ui',0);
  await ev(`window.__camLock=1;P.x=330;P.y=420;cam.x=P.x-W/2;cam.y=P.y-H/2;clampCam();window.__auto=true`);
  await fx('blur',9);await fx('flash',.7);await fx('vig',1);await fx('cta');sfx('pop',.6,.15);sfx('pop',.6,.4);sfx('ding',.8,.75);
  await until(18.0);
  await R.done();
})();
