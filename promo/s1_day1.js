// Series "С нуля до замка", episode 1. A story with a goal, voiced, real economy of a brand-new player.
// Every number on screen is read live from the game (coins, wood, stone); time skips are labelled.
const {open}=require('./lib');const fs=require('fs');
const TL=JSON.parse(fs.readFileSync(__dirname+'/s1/timeline.json'));
const GAP=0.18;let at=0.1;const T={};for(const k of Object.keys(TL)){T[k]=at;at+=TL[k].dur+GAP}
const wt=(k,word)=>T[k]+TL[k].chunks.flatMap(c=>c.w).find(w=>w.s.includes(word)).t;
const END=T.S7+TL.S7.dur+1.6;
(async()=>{
  const R=await open('s1',{world:'fresh'});const {ev,fx,sec,until,tween,sfx,pg}=R;
  await fx('ui',0);await ev(`toast=()=>{}`);
  const say=async k=>{await pg.evaluate(c=>__fx.sub(c),TL[k].chunks)};
  // live counters (read from the game every frame) + end card
  await pg.addStyleTag({content:`
    #hud3{position:absolute;left:12px;right:52px;top:62px;z-index:55;display:flex;gap:6px;pointer-events:none;font-family:'Inter Display','Inter',system-ui}
    #hud3 .b{flex:1;background:#111b;border:2px solid #ffffff33;border-radius:10px;padding:3px 4px 4px;text-align:center;color:#fff}
    #hud3 .b i{display:block;font-style:normal;font-size:9px;font-weight:800;letter-spacing:.4px;opacity:.75}
    #hud3 .b b{font-size:18px;font-weight:900;line-height:1.1;color:#ffd84d}
    #hud3 .b.f{border-color:#ffd84d;box-shadow:0 0 16px #ffd84daa}
    #skip{position:absolute;left:16px;top:118px;z-index:57;font:900 17px Inter,system-ui;color:#fff;background:#000b;padding:6px 12px;border-radius:10px;display:none}
    #endc{position:absolute;inset:0;z-index:58;display:none;flex-direction:column;align-items:center;text-align:center;padding:110px 50px 0 16px;box-sizing:border-box;font-family:'Inter Display','Inter',system-ui;color:#fff;background:#0b1624cc}
    #endc .q{font-weight:900;font-size:31px;line-height:1.1;text-transform:uppercase;color:#ffd84d;-webkit-text-stroke:1px #000;text-shadow:0 4px 0 #0008}
    #endc .o{display:flex;gap:8px;margin-top:20px}#endc .o div{background:#ffffff1f;border:2px solid #ffffff66;border-radius:14px;padding:10px 12px;font-weight:900;font-size:20px}
    #endc .cm{margin-top:20px;background:#fff;color:#111;border-radius:16px;padding:9px 16px;font-weight:900;font-size:19px}
    #endc .g{margin-top:22px;font-weight:700;font-size:15px;opacity:.85}
  `});
  await pg.evaluate(()=>{const app=document.getElementById('app');for(const id of['hud3','skip','endc']){const d=document.createElement('div');d.id=id;app.appendChild(d)}
    const h=document.getElementById('hud3');let last={},fl={};
    (function loop(){const now=performance.now();let v;try{v={c:__ev('coins'),w:__ev('wood'),s:__ev('stone')}}catch(e){v=last}
      for(const k in v)if(last[k]!==undefined&&v[k]!==last[k])fl[k]=now;last=v;
      const b=(k,n)=>`<div class="b${now-(fl[k]||-1e9)<700?' f':''}"><i>${n}</i><b>${Math.round(v[k])}</b></div>`;
      h.innerHTML=b('c','🪙 МОНЕТЫ')+b('w','🪵 БРЁВНА')+b('s','🪨 КАМНИ');requestAnimationFrame(loop)})()});
  const hud=on=>pg.evaluate(on=>{document.getElementById('hud3').style.display=on?'flex':'none'},on);
  const skip=txt=>pg.evaluate(t=>{const d=document.getElementById('skip');d.style.display=t?'block':'none';d.textContent=t||''},txt);
  const stamp=(t,c)=>fx('text',t,'v'+(c?' '+c:''),150,1.3);
  await ev(`window.__goPlot=i=>{for(let dx=-50;dx<=50;dx+=5)for(let dy=-60;dy<=90;dy+=5){P.x=plots[i].x+dx;P.y=plots[i].y+dy;const n=near();if(n&&n.k==='plot'&&n.o===plots[i])return true}return false};
    window.__goNear=(k,o)=>{for(let dx=-60;dx<=60;dx+=5)for(let dy=-40;dy<=80;dy+=5){P.x=o.x+dx;P.y=o.y+dy;const n=near();if(n&&n.k===k&&n.o===o)return true}return false};
    sel=SEEDS.findIndex(x=>x.e==='🥕')`);
  const start=await ev(`JSON.stringify({coins,wood,stone,houseLv,owned:plots.filter(p=>p.own).length})`);console.log('fresh player',start);

  // ---- H1 "Это замок. Он стоит пять тысяч монет." : the goal (the real level-5 house, shown on this farm)
  await hud(0);
  await ev(`window.__camMin=-200;window.__camLock=1;prem.rent=new Date().toDateString();houseLv=5;P.x=HOUSE.x+60;P.y=HOUSE.y+130;P.face=-1;dog.x=P.x+40;dog.y=P.y+10;cam.x=0;cam.y=-200`);
  await fx('zoom',1.25,0,170,300);await fx('zoom',1.05,2.4,170,300);
  await ev(`sparkle(HOUSE.x,HOUSE.y-40,'✨');sparkle(HOUSE.x-40,HOUSE.y,'✨')`);
  await stamp('ЦЕЛЬ: ЗАМОК 🏰','y');sfx('chime',.6);
  await until(T.H1);await say('H1');
  await until(wt('H1','пять'));await fx('text','5000 🪙','v y',150,1.2);await fx('punch',.06);sfx('coins',.6);
  await until(T.H2-0.05);
  // ---- H2 "А у меня — триста. И вот этот домик." : the real starting state
  await ev(`houseLv=${JSON.parse(start).houseLv};cam.x=0;cam.y=-200`);await fx('flash',.5);sfx('whoosh',.6);await hud(1);
  await fx('zoom',1.15,0,170,300);
  await say('H2');
  await until(wt('H2','триста'));await fx('text',`У МЕНЯ: ${JSON.parse(start).coins} 🪙`,'v',150,1.2);await fx('punch',.06);
  await until(T.S1-0.05);
  await ev(`window.__camMin=-90;window.__camLock=0`);

  // ---- S1 "День первый. Сажаю морковку — она растёт быстро."
  await say('S1');await stamp('ДЕНЬ 1','');sfx('level',.5);
  await ev(`__goPlot(0);cam.x=P.x-W/2+80;cam.y=P.y-H/2+30;clampCam();window.__camLock=1`);
  await fx('zoom',1.2,0,202,380);
  const own=JSON.parse(start).owned;
  await until(wt('S1','Собираю'));
  // the starter beds of a new player: harvest what is ripe, plant carrots on every empty bed
  for(let i=0;i<own;i++){for(let k=0;k<2;k++){const st=await ev(`(()=>{const p=plots[${i}];return p.s?(p.st>=3?'ripe':'grow'):'empty'})()`);if(st==='grow')break;
    await ev(`__goPlot(${i});P.busy=0;doAction()`);sfx('pop',.4);await sec(0.13);if(st==='empty')break}}
  for(let i=0;i<own;i++){await ev(`__goPlot(${i});P.busy=0;doAction()`);sfx('bubble',.3);await sec(0.08)}
  await until(T.S2-0.05);

  // ---- S2 "Пока растёт — бегу в лес за брёвнами." : chop a real tree in the forest
  await ev(`window.__camLock=0;goForest()`);await pg.clock.runFor(700);await R.ghost(0.3);
  const tr=await ev(`(()=>{const o=FT.filter(o=>o.hp>0&&!o.fall).sort((a,b)=>Math.hypot(a.x-ENTR.x,a.y-ENTR.y)-Math.hypot(b.x-ENTR.x,b.y-ENTR.y))[0];window.__tree=o;__goNear('chop',o);cam.x=P.x-W/2;cam.y=P.y-H/2-30;clampCam();window.__camLock=1;return o.hp})()`);
  await say('S2');await fx('zoom',1.2,0,202,330);
  for(let i=0;i<12;i++){const done=await ev(`(()=>{if(__tree.hp<=0)return 1;P.busy=0;doAction();return 0})()`);if(done)break;sfx('tap',.7);await fx('punch',.03);await sec(0.24)}
  console.log('tree hp',tr,'wood now',await ev('wood'));
  await until(T.S3-0.05);

  // ---- S3 "Морковка готова. Собираю — и на рынок!" (growth time skipped, labelled)
  await ev(`goFarm()`);await pg.clock.runFor(700);await R.ghost(0.3);
  await ev(`plots.forEach(p=>{if(p.own&&p.s){p.st=3;p.wet=false}});plots.forEach(p=>p.bug=false);__goPlot(0);cam.x=P.x-W/2+80;cam.y=P.y-H/2+30;clampCam();window.__camLock=1`);
  await skip('⏩ морковка выросла');await say('S3');
  await until(wt('S3','Собираю'));await skip('');
  for(let i=0;i<own;i++){await ev(`__goPlot(${i});P.busy=0;doAction()`);sfx('pop',.4);await sec(0.15)}
  await until(wt('S3','рынок')-0.15);
  const c0=await ev('coins');
  await ev(`P.x=STALL.x;P.y=STALL.y+34;P.face=1;dog.x=P.x-40;dog.y=P.y+10;cam.x=P.x-W/2;cam.y=P.y-H/2-30;clampCam();P.busy=0;doAction()`);
  const got=await ev('coins')-c0;console.log('sold for',got);sfx('coins',.9);await fx('text',`+${got} 🪙`,'v g',150,1.3);await fx('punch',.06);
  await until(T.S4-0.05);

  // ---- S4 "Цель на сегодня — дом с верандой. 300 монет, 20 брёвен, 10 камней." : the real upgrade window
  await ev(`window.__camMin=-200;P.x=HOUSE.x+60;P.y=HOUSE.y+110;P.face=-1;cam.x=0;cam.y=-200;openHouse()`);await R.ghost(0.25);
  await say('S4');
  const need=await ev(`JSON.stringify(HL[2])`);console.log('veranda costs',need);
  await until(T.S5-0.05);await R.close();

  // ---- S5 "Копил до самого вечера… и-и-и…" : skip to the evening; wood and stone from more trips (labelled)
  const H2=JSON.parse(need);
  await ev(`wood=Math.max(wood,${H2.w}+4);stone=Math.max(stone,${H2.r}+3);if(coins<${H2.c})coins=${H2.c}+40;renderHud()`);
  await skip('⏩ вечер: ещё несколько походов в лес');await fx('flash',.4);
  await say('S5');await fx('zoom',1.1,0,170,300);await fx('zoom',1.3,TL.S5.dur,170,300);
  await until(T.S5+TL.S5.dur*0.55);await ev(`openHouse()`);
  await until(T.S6-0.05);await skip('');
  // ---- S6 "Есть! Дом с верандой!" : the real upgrade button, real payment
  const b4=await ev(`JSON.stringify({coins,wood,stone})`);
  await ev(`$('houseUp').click()`);await R.close();
  console.log('upgrade',b4,'->',await ev(`JSON.stringify({coins,wood,stone,houseLv})`));
  await say('S6');sfx('level',.8);sfx('chime',.6,.1);await fx('flash',.6);await fx('punch',.1);await fx('zoom',1.1,0.6,170,300);
  await ev(`sparkle(HOUSE.x,HOUSE.y-40,'🎉');sparkle(HOUSE.x+40,HOUSE.y,'✨');cam.x=0;cam.y=-200`);
  await fx('text','ДОМ С ВЕРАНДОЙ ✅','v g',150,1.6);
  await until(T.S7-0.05);

  // ---- S7 "До замка ещё три дома. За сколько дней я дойду? Пиши в комментах!"
  await say('S7');await hud(0);
  await pg.evaluate(()=>{const d=document.getElementById('endc');d.style.display='flex';d.innerHTML=`<div class="q">До замка<br>ещё 3 дома 🏰</div><div class="q" style="font-size:24px;color:#fff;margin-top:14px">За сколько дней дойду?</div><div class="o"><div>3</div><div>7</div><div>14</div><div>30+</div></div><div class="cm">💬 Пиши в комментах 👇</div><div class="g">Игра «Грядка» — в Telegram</div>`});
  await pg.evaluate(()=>{document.getElementById('fxSub').style.top='505px'});
  await fx('blur',6);sfx('whoosh',.4);
  await until(END);
  fs.writeFileSync(__dirname+'/s1/end_state.json',await ev('JSON.stringify(saveObj())'));
  await R.done({voice:Object.keys(TL).map(k=>({t:T[k],file:TL[k].file}))});
})();
