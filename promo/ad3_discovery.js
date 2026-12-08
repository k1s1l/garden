// Ad #3 "Game Discovery": ~21 s, first-person voice with word-by-word subtitles.
// Shows the real way in: search the bot in Telegram -> /start -> the bot's real welcome text -> "🌱 Играть" -> the game.
const {open}=require('./lib');const fs=require('fs');
const TL=JSON.parse(fs.readFileSync(__dirname+'/ad3/timeline.json'));
const WELCOME=(fs.readFileSync(__dirname+'/../worker.js','utf8').match(/const WELCOME = `([\s\S]*?)`;/)[1]);  // the bot's real /start text
const GAP=0.22;let at=0.12;const T={};for(const k of Object.keys(TL)){T[k]=at;at+=TL[k].dur+GAP}   // start time of each line
const wt=(k,word)=>T[k]+TL[k].chunks.flatMap(c=>c.w).find(w=>w.s.includes(word)).t;               // time a word is spoken
const END=T.L6+TL.L6.dur+2.3;
(async()=>{
  const R=await open('ad3');const {ev,fx,sec,until,tween,sfx,pg}=R;
  await ev(`toast=(o=>s=>{if(/Редкий|трюфель|поросёнок|Свинья/.test(s))o(s)})(toast)`);
  const say=async k=>{await pg.evaluate(c=>__fx.sub(c),TL[k].chunks)};
  // ---------- messenger screens (HTML overlay; the bot name, avatar, welcome text and button are the real ones)
  await pg.addStyleTag({content:`
    #tg{position:absolute;inset:0;z-index:52;zoom:1.25;background:#0e1621;color:#fff;font-family:-apple-system,'Inter',system-ui;display:none;flex-direction:column}
    #tg .hd{height:96px;background:#17212b;display:flex;align-items:flex-end;padding:0 12px 10px;gap:10px;box-sizing:border-box}
    #tg .sr{flex:1;background:#242f3d;border-radius:18px;padding:9px 14px;font-size:16px;color:#fff}
    #tg .sr i{color:#7f91a4;font-style:normal}
    #tg .cur{display:inline-block;width:2px;height:17px;background:#5eb5f7;vertical-align:-3px;margin-left:1px}
    #tg .res{padding:6px 0}#tg .row{display:flex;gap:12px;align-items:center;padding:10px 14px}
    #tg .av{width:52px;height:52px;border-radius:50%;background:#3a8f2a center/cover}
    #tg .row b{font-size:17px}#tg .row span{display:block;font-size:14px;color:#7f91a4;margin-top:2px}
    #tg .row.hl{background:#2b5278}
    #tg .ch{flex:1;display:flex;flex-direction:column;justify-content:flex-end;padding:10px 10px 160px;gap:8px;background:#0e1621}
    #tg .ch .me{align-self:flex-end;background:#2b5278;border-radius:16px 16px 4px 16px;padding:8px 12px;font-size:16px}
    #tg .ch .bot{align-self:flex-start;max-width:86%;background:#182533;border-radius:16px 16px 16px 4px;padding:10px 12px;font-size:14px;line-height:1.38;white-space:pre-line}
    #tg .ch .kb{align-self:flex-start;width:86%;background:#24435f;border-radius:10px;text-align:center;padding:10px;font-weight:700;font-size:16px}
    #tg .ch .kb.hl{background:#3a6a96;box-shadow:0 0 0 3px #ffd84d}
    #tg .cht{display:flex;gap:10px;align-items:center}#tg .cht .av{width:40px;height:40px}#tg .cht b{font-size:16px}#tg .cht span{display:block;font-size:13px;color:#7f91a4}
    #tapDot{position:absolute;z-index:59;width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:50%;background:#fff6;border:3px solid #fff;display:none;pointer-events:none}
  `});
  await pg.evaluate(()=>{const app=document.getElementById('app');const d=document.createElement('div');d.id='tg';app.appendChild(d);const t=document.createElement('div');t.id='tapDot';app.appendChild(t)});
  const tg=(html,show=true)=>pg.evaluate(([h,s])=>{const d=document.getElementById('tg');d.style.display=s?'flex':'none';if(h!=null)d.innerHTML=h},[html,show]);
  const tap=async(x,y)=>{await pg.evaluate(([x,y])=>{const t=document.getElementById('tapDot');t.style.left=x+'px';t.style.top=y+'px';t.style.display='block';setTimeout(()=>t.style.display='none',260)},[x,y]);sfx('tap',.9)};
  const AV=`style="background-image:url(/media/bot_avatar_v2.png)"`;

  await ev(`window.__goPlot=i=>{for(let dx=-50;dx<=50;dx+=5)for(let dy=-60;dy<=90;dy+=5){P.x=plots[i].x+dx;P.y=plots[i].y+dy;const n=near();if(n&&n.k==='plot'&&n.o===plots[i])return true}return false};
    [0,1,2].forEach(i=>Object.assign(plots[i],{s:null,st:0,g:0,wet:false}));sel=SEEDS.findIndex(x=>x.e==='🍓')`);

  // ---- L1 "Я нашёл в Телеграме игру — и это не просто бот": a flight over the player's village
  await fx('ui',0);await ev(`goVillage()`);await pg.clock.runFor(700);await R.wide(1);
  await ev(`window.__camLock=1;P.x=VENT.x;P.y=VLOTS[6].y+150;cam.x=(VW-W)/2;cam.y=VH-H`);
  await fx('text','Нашёл ферму в&nbsp;Telegram 🤯','c',70,2.4);
  await until(T.L1);await say('L1');
  await tween(T.L2-0.05,async k=>{await ev(`cam.y=${1-k}*(VH-H)`)});

  // ---- L2 "Пишешь в поиске «Грядка Гейм бот», жмёшь «Играть»…": search -> chat -> /start -> button -> game
  await R.wide(0);await ev(`window.__camLock=0;goFarmFromVillage()`);await pg.clock.runFor(700);
  await ev(`window.__camLock=1;P.x=330;P.y=420;cam.x=P.x-W/2;cam.y=P.y-H/2;clampCam()`);
  await say('L2');sfx('whoosh',.4);
  const q='@GryadkaGame_bot';
  const search=n=>`<div class="hd"><div class="sr">${n?q.slice(0,n):'<i>Поиск</i>'}<span class="cur"></span></div></div>`+
    (n>=8?`<div class="res"><div class="row hl"><div class="av" ${AV}></div><div><b>Грядка 🌱</b><span>@GryadkaGame_bot · бот</span></div></div></div>`:'');
  await tg(search(0));
  const typeEnd=wt('L2','бот»')+0.1,t0=R.t()+0.2;
  for(let n=1;n<=q.length;n++){await until(t0+(typeEnd-t0)*n/q.length);await tg(search(n));sfx('type',.35)}
  {const r=await pg.evaluate(()=>{const b=document.querySelector('#tg .row').getBoundingClientRect();return[b.x+b.width/2,b.y+b.height/2]});await tap(r[0],r[1])}await sec(0.15);
  const chat=(stage)=>`<div class="hd" style="height:96px"><div class="cht"><div class="av" ${AV}></div><div><b>Грядка 🌱</b><span>бот</span></div></div></div>
    <div class="ch">${stage>=1?'<div class="me">/start</div>':''}${stage>=2?`<div class="bot">${WELCOME.replace(/\n/g,'<br>')}</div><div class="kb${stage>=3?' hl':''}">🌱 Играть</div>`:''}</div>`;
  await tg(chat(1));sfx('pop',.4);await sec(0.25);await tg(chat(2));sfx('pop',.5);
  await until(wt('L2','жмёшь'));await tg(chat(3));
  await until(wt('L2','«Играть»')+0.15);
  const kb=await pg.evaluate(()=>{const r=document.querySelector('#tg .kb').getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]});
  await tap(kb[0],kb[1]);await sec(0.12);
  // the mini app slides up over the chat
  await fx('ui',1);await pg.evaluate(()=>{const d=document.getElementById('tg');d.style.transition='none'});
  await tween(T.L3-0.05,async k=>{await pg.evaluate(k=>{document.getElementById('tg').style.opacity=String(Math.max(0,1-k*1.6))},k);await fx('zoom',1.12-0.12*k,0)});
  await tg('',false);sfx('whoosh',.5);

  // ---- L3 "…и это настоящая ферма: сажаешь, поливаешь, продаёшь урожай"
  await say('L3');
  await ev(`__goPlot(1);cam.x=P.x-W/2+60;cam.y=P.y-H/2+20;clampCam()`);
  await until(wt('L3','сажаешь'));
  for(let i=0;i<3;i++){await ev(`__goPlot(${i});P.busy=0;doAction()`);sfx('pop',.4);await sec(0.22)}
  await until(wt('L3','поливаешь'));
  for(let i=0;i<3;i++){await ev(`__goPlot(${i});P.busy=0;doAction()`);sfx('bubble',.35);await sec(0.2)}
  await until(wt('L3','продаёшь')-0.1);
  await ev(`basket=[...Array(6)].map(()=>({e:'🍓',p:35,type:'veg'}));P.x=STALL.x;P.y=STALL.y+34;P.face=1;dog.x=P.x-40;dog.y=P.y+10;cam.x=P.x-W/2;cam.y=P.y-H/2-20;clampCam()`);
  await sec(0.25);await ev(`P.busy=0;doAction()`);sfx('coins',.8);
  await until(T.L4-0.05);

  // ---- L4 "Рыбалка, свинки с трюфелями, а дом растёт до замка"
  await R.ghost(0.25);
  await ev(`P.x=482;P.y=1034;P.face=1;dog.x=440;dog.y=1060;energy=30;cam.x=P.x-W/2+60;cam.y=P.y-H/2;clampCam();startFishing('pond');fishing.st='wait';fishing.tm=0.25`);
  await say('L4');
  await sec(0.55);await ev(`if(!fishing){energy=30;startFishing('pond')}fishing.st='bite';const r=Math.random;Math.random=()=>0.6;fishTap();Math.random=r`);sfx('splash',.7);
  await until(wt('L4','свинки')-0.1);
  await R.ghost(0.25);
  await ev(`pigs=[newPig(1,false),newPig(1,false)];pigs.forEach((p,i)=>{p.timer=99;p.x=PEN.x+PEN.w/2-30+i*60;p.y=PEN.y+PEN.h/2+20;p.tx=p.x;p.ty=p.y});
    P.x=PEN.x+PEN.w/2;P.y=PEN.y+PEN.h+20;dog.x=P.x+40;dog.y=P.y+10;cam.x=P.x-W/2;cam.y=PEN.y+PEN.h/2-H/2+40;clampCam()`);
  await until(wt('L4','трюфелями')-0.05);await ev(`pigs[0].timer=0.001`);sfx('chime',.5);
  await until(wt('L4','дом')-0.1);
  await R.ghost(0.25);
  await ev(`window.__camMin=-200;houseLv=4;P.x=HOUSE.x+60;P.y=HOUSE.y+110;P.face=-1;dog.x=P.x+40;dog.y=P.y+10;cam.x=0;cam.y=-200`);
  await until(wt('L4','замка')-0.05);await ev(`houseLv=5;sparkle(HOUSE.x,HOUSE.y-40,'🎉');sparkle(HOUSE.x,HOUSE.y,'✨');renderHud();cam.x=0;cam.y=-200`);sfx('level',.7);await fx('punch',.05);
  await until(T.L5-0.05);

  // ---- L5 "А ещё своя деревня — жители платят тебе аренду"
  await ev(`window.__camMin=-90;goVillage()`);await pg.clock.runFor(700);await R.ghost(0.01);
  await ev(`window.__camLock=1;P.x=VLOTS[0].x+115;P.y=VLOTS[0].y+VLOTS[0].h-20;dog.x=P.x-30;dog.y=P.y+15;cam.x=P.x-W/2+60;cam.y=P.y-H/2-30;clampCam()`);
  await say('L5');sfx('whoosh',.4);
  await until(wt('L5','аренду')-0.05);
  await ev(`P.busy=0;doVillage({k:'vlot',o:VLOTS[0],x:VLOTS[0].x+115,y:VLOTS[0].y+VLOTS[0].h-30})`);sfx('coins',.9);await fx('punch',.05);
  await until(T.L6-0.05);

  // ---- L6 "Бесплатно, и ничего не надо скачивать" + CTA
  await ev(`goFarmFromVillage()`);await pg.clock.runFor(700);
  await ev(`window.__camLock=1;P.x=330;P.y=420;cam.x=P.x-W/2;cam.y=P.y-H/2;clampCam()`);await fx('ui',0);
  await pg.evaluate(()=>{document.getElementById('fxSub').style.top='520px'});
  await say('L6');await fx('blur',9);await fx('vig',1);await fx('cta');sfx('ding',.6,.8);
  await until(END);
  await R.done({voice:Object.keys(TL).map(k=>({t:T[k],file:TL[k].file}))});
})();
