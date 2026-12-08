// Ad #2 "Cozy Gaming": 22 s, lo-fi 85 BPM, slow push-ins, soft cross-fades, short calm captions, no voice.
const {open}=require('./lib');
(async()=>{
  const R=await open('ad2');const {ev,fx,sec,until,tween,sfx}=R;
  await fx('ui',0);await ev(`toast=()=>{}`);
  const XF=0.7;                                   // cross-fade length
  const fade=async()=>{await R.ghost(XF)};
  const lbl=async(on)=>{await R.pg.evaluate(on=>{let d=document.getElementById('lbl');if(!d){d=document.createElement('div');d.id='lbl';d.style.cssText='position:absolute;left:16px;top:470px;z-index:57;font:800 14px Inter,system-ui;color:#fff;background:#0007;padding:5px 10px;border-radius:10px';d.textContent='⏩ ускорено';document.getElementById('app').appendChild(d)}d.style.display=on?'':'none'},on)};
  await ev(`window.__goPlot=i=>{for(let dx=-50;dx<=50;dx+=5)for(let dy=-60;dy<=90;dy+=5){P.x=plots[i].x+dx;P.y=plots[i].y+dy;const n=near();if(n&&n.k==='plot'&&n.o===plots[i])return true}return false};
    [0,1,2,3].forEach(i=>Object.assign(plots[i],{s:null,st:0,g:0,wet:false}));window.__camLock=1`);

  // ---- 0-2.5: macro on ripe strawberries with a butterfly, camera pulls back to the whole farm
  const p8=await ev(`(()=>{const p=plots[8];P.x=p.x+150;P.y=p.y+120;dog.x=P.x+30;dog.y=P.y+10;cam.x=p.x-W/2+30;cam.y=p.y-H/2+20;clampCam();return [p.x-cam.x,p.y-cam.y,p.x,p.y]})()`);
  await fx('text','Твоя маленькая ферма','c',110,2.1);
  await tween(2.5,async k=>{const e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
    await ev(`flies[0].x=${p8[2]}+18*Math.sin(${k*5});flies[0].y=${p8[3]}-38+8*Math.cos(${k*7})`);await fx('zoom',2.3-1.25*e,0,p8[0],p8[1]-10)});

  // ---- 2.5-5.5: plant strawberries and water them; sprouts grow (sped up, labelled)
  await fade();
  await ev(`sel=SEEDS.findIndex(x=>x.e==='🍓');__goPlot(0);cam.x=P.x-W/2+80;cam.y=P.y-H/2+30;clampCam()`);
  const c0=await ev(`[plots[1].x-cam.x,plots[1].y-cam.y]`);
  await fx('zoom',1.35,0,c0[0],c0[1]);await fx('zoom',1.5,3,c0[0],c0[1]);
  await fx('text','Посади…','c',110,2.6);
  for(let i=0;i<4;i++){await until(2.6+i*0.3);await ev(`__goPlot(${i});P.busy=0;doAction()`);sfx('pop',.35)}
  for(let i=0;i<4;i++){await until(3.9+i*0.25);await ev(`__goPlot(${i});P.busy=0;doAction()`);sfx('bubble',.35)}
  await lbl(1);
  await tween(5.5,async k=>{await ev(`[0,1,2,3].forEach(i=>{const p=plots[i];if(p.s){p.st=Math.min(3,Math.floor(${k}*3.3));p.wet=p.st<3}})`)});
  await lbl(0);

  // ---- 5.5-8: harvest into the basket, then sell: a soft "ding"
  await fade();await fx('zoom',1.4,0,c0[0],c0[1]);await fx('zoom',1.25,2.4,c0[0],c0[1]);
  await fx('text','…и собери','c',110,2.0);
  for(let i=0;i<4;i++){await until(5.9+i*0.35);await ev(`__goPlot(${i});P.busy=0;doAction()`);sfx('pop',.4)}
  await until(7.3);
  await ev(`P.x=STALL.x;P.y=STALL.y+34;P.face=1;dog.x=P.x-40;dog.y=P.y+10;cam.x=P.x-W/2;cam.y=P.y-H/2-30;clampCam();P.busy=0;doAction()`);sfx('coins',.5);
  await until(8);

  // ---- 8-11: the pasture: animals wander, slow pan
  await fade();
  const pa=await ev(`(()=>{const L=lotOf('rab');return [L.x,L.y,L.w,L.h]})()`);
  await ev(`P.x=${pa[0]+pa[2]/2};P.y=${pa[1]+pa[3]+30};dog.x=P.x+30;dog.y=P.y+8;herd.forEach(a=>{a.timer=999})`);
  await fx('zoom',1.15,0);
  await tween(11,async k=>{await ev(`cam.x=${pa[0]+pa[2]/2}-W/2-60+120*${k};cam.y=${pa[1]+pa[3]/2}-H/2+20;clampCam()`)});
  await fx('text','','c');

  // ---- 11-14: snowfall: the farm turns wintry, the player picks up a snowflake (+2 ❄️ to the winter season)
  await fade();
  await ev(`wxAt=()=>'snow';P.x=420;P.y=700;P.face=1;dog.x=390;dog.y=715;cam.x=P.x-W/2;cam.y=P.y-H/2-40;clampCam();snowF=[{x:510,y:704,ph:0},{x:300,y:560,ph:2},{x:600,y:820,ph:4}]`);
  await R.pg.clock.runFor(60);
  await fx('zoom',1.1,0);await fx('zoom',1.22,3);
  await fx('text','Зима пришла ❄️','c',110,2.6);
  await until(12.2);await ev(`keys.d=true`);await until(12.85);await ev(`keys.d=false`);sfx('chime',.5);
  await until(14);

  // ---- 14-17: the village: residents stroll between their houses, rent is collected
  await fade();
  await ev(`wxAt=()=>'sun';goVillage()`);await R.pg.clock.runFor(700);
  await ev(`window.__camLock=1;P.x=VLOTS[2].x+115;P.y=VLOTS[2].y+VLOTS[2].h-20;dog.x=P.x-30;dog.y=P.y+15;cam.x=P.x-W/2+60;cam.y=P.y-H/2-20;clampCam()`);
  await fx('zoom',1.05,0);await fx('zoom',1.15,3);
  await fx('text','Соседи в деревне','c',110,2.3);
  const cy0=await ev('cam.y');
  await tween(15.6,async k=>{await ev(`cam.y=${cy0}-60*${k}`)});
  await ev(`P.busy=0;doVillage({k:'vlot',o:VLOTS[2],x:VLOTS[2].x+115,y:VLOTS[2].y+VLOTS[2].h-30})`);sfx('coins',.5);
  await tween(17,async k=>{await ev(`cam.y=${cy0}-60-40*${k}`)});

  // ---- 17-19: quiet fishing at the pond
  await fade();
  await ev(`goFarmFromVillage()`);await R.pg.clock.runFor(700);
  await ev(`window.__camLock=1;P.x=482;P.y=1034;P.face=1;dog.x=440;dog.y=1060;energy=30;cam.x=P.x-W/2+60;cam.y=P.y-H/2;clampCam();startFishing('pond');fishing.tm=0.9`);
  const fp=await ev(`[fishing.f.x-cam.x,fishing.f.y-cam.y]`);
  await fx('zoom',1.25,0,fp[0],fp[1]);await fx('zoom',1.45,2,fp[0],fp[1]);
  await until(18.2);sfx('bubble',.5);
  await until(18.5);await ev(`if(!fishing){energy=30;startFishing('pond')}fishing.st='bite';const r=Math.random;Math.random=()=>0.1;fishTap();Math.random=r`);sfx('splash',.6);
  await until(19);

  // ---- 19-22: CTA
  await fade();await ev(`P.x=330;P.y=420;cam.x=P.x-W/2;cam.y=P.y-H/2;clampCam()`);await fx('zoom',1,0);
  await fx('blur',9);await fx('vig',1);await fx('cta');sfx('chime',.5,.1);sfx('ding',.6,.8);
  await until(22);
  await R.done();
})();
