// Feature short: fishing. Each catch is the game's own fishTap() roll; the roll is fixed to show one of each kind
// (real chances from the FISH table are written on screen for the rare ones).
const {story}=require('./story');
story('x2',{world:'rich',hud:false,lines:()=>`
A|Что можно поймать на рыбалке в «Грядке»? Проверим.
B|Жду, пока поплавок *нырнёт…* тяни! _Карась._
C|А это… *сапог.* Бывает.
D|В пруду живёт *черепаха.* Она редкая — сто двадцать монет.
E|В лесной речке другая рыба: _форель_ и даже *щука.*
F|Но мечта каждого рыбака — *золотая рыбка.* Двести пятьдесят монет!
G|А тебе что попадалось? Пиши в комментах!
`},async S=>{
  const {ev,fx,sec,until,sfx,pg,say,stamp}=S;
  // roll value r picks the catch from the weighted table (pond: karas 0-42%, boot 88-97%, turtle 97-99%, goldfish 99-100%)
  const cast=async(where,wait=0.9)=>{await ev(`energy=30;fishing=null;startFishing('${where}');if(fishing){fishing.st='wait';fishing.tm=${wait}}`)};
  const pull=async r=>{await ev(`if(!fishing){energy=30;startFishing(scene==='forest'?'forest':'pond')}fishing.st='bite';const r_=Math.random;Math.random=()=>${r};fishTap();Math.random=r_`);sfx('splash',.8);await fx('punch',.06)};
  const pond=async()=>{await ev(`window.__camLock=1;P.x=482;P.y=1034;P.face=1;dog.x=440;dog.y=1060;cam.x=P.x-W/2+60;cam.y=P.y-H/2;clampCam()`)};
  await pond();const fp=await ev(`[POND.x-cam.x,POND.y-cam.y]`);await fx('zoom',1.3,0,fp[0]-60,fp[1]);
  // A
  await stamp('РЫБАЛКА 🎣','y',110,2.0);await say('A');await cast('pond',2.0);
  // B karas
  await until(S.T.B-0.1);await say('B');
  await until(S.wt('B','тяни')-0.25);sfx('bubble',.6);await until(S.wt('B','тяни'));await pull(0.1);await stamp('🐟 +12 🪙','g',150,1.2);
  // C boot
  await until(S.T.C-0.1);await cast('pond',0.6);await say('C');await until(S.wt('C','сапог')-0.1);await pull(0.93);await stamp('🥾 😅','',150,1.2);
  // D turtle
  await until(S.T.D-0.1);await cast('pond',0.5);await say('D');await until(S.wt('D','черепаха'));await pull(0.98);await stamp('🐢 шанс ~2%','g',150,1.6);
  // E the forest stream: trout and pike
  await until(S.T.E-0.1);await ev(`window.__camLock=0;goForest()`);await pg.clock.runFor(700);
  await ev(`window.__camLock=1;P.x=520;P.y=streamY(520)+46;P.face=1;dog.x=P.x-40;dog.y=P.y+10;cam.x=P.x-W/2;cam.y=P.y-H/2-20;clampCam()`);await fx('zoom',1.25,0,202,330);await S.ghost(.3);
  await say('E');await cast('forest',0.5);
  await until(S.wt('E','форель'));await pull(0.2);
  await cast('forest',0.3);await until(S.wt('E','щука'));await pull(0.8);await stamp('🦈 Щука · 90 🪙','g',150,1.2);
  // F golden fish back at the pond
  await until(S.T.F-0.1);await ev(`window.__camLock=0;goFarm()`);await pg.clock.runFor(700);await pond();await fx('zoom',1.4,0,fp[0]-60,fp[1]);await S.ghost(.3);
  await cast('pond',0.6);await say('F');
  await until(S.wt('F','золотая'));await pull(0.9999);sfx('chime',.8);await fx('flash',.4);await stamp('🐠 шанс ~1%','y',150,2.0);
  // G
  await until(S.T.G-0.1);await say('G');
  await S.endCard(`<div class="q">Что тебе<br>попадалось? 🎣</div><div class="o"><div>🐟</div><div>🥾</div><div>🐢</div><div>🐠</div></div><div class="cm">💬 Пиши в комментах 👇</div><div class="g">Игра «Грядка» — в Telegram</div>`);
  await S.finish();
});
