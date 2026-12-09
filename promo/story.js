// Shared engine for the voiced short videos (the "С нуля до замка" series and the feature shorts).
// An episode = a folder with lines.txt (voice) + a script that calls story(dir, opts, scenes).
// The voice timeline drives the video: scene k starts when line k starts. All numbers on screen are read live from the game.
const {open}=require('./lib');const fs=require('fs');const path=require('path');const {execSync}=require('child_process');
async function story(dir,{world='fresh',from=null,hud=true,end=1.6,lines=null,music='disc',mv=0.22},run){
  const D=path.join(__dirname,dir);fs.mkdirSync(D,{recursive:true});
  // voice lines can depend on the starting state (real numbers), then the voice is (re)generated
  if(lines){const st=from?JSON.parse(fs.readFileSync(path.join(__dirname,from),'utf8')):null;fs.writeFileSync(D+'/lines.txt',lines(st).trim()+'\n');
    execSync(`python3 ${__dirname}/voice.py ${dir}`,{stdio:'inherit'})}
  const TL=JSON.parse(fs.readFileSync(D+'/timeline.json'));
  const GAP=0.18;let at=0.1;const T={};for(const k of Object.keys(TL)){T[k]=at;at+=TL[k].dur+GAP}
  const last=Object.keys(TL).pop();const END=T[last]+TL[last].dur+end;
  const R=await open(dir.replace(/\W/g,'_'),{world});const {ev,fx,pg}=R;
  if(from){const st=fs.readFileSync(path.join(__dirname,from),'utf8');
    await ev(`applySave(${st});wxAt=()=>'sun';plots.forEach(p=>p.bug=false);prem.daily={last:dayKey(),streak:1,lost:0};document.querySelectorAll('.modal').forEach(m=>m.classList.remove('show'));renderBar();renderHud()`);
    await pg.clock.runFor(200)}
  await fx('ui',0);await ev(`toast=()=>{};prem.rent=new Date().toDateString()`);
  await pg.addStyleTag({content:`
    #hud3{position:absolute;left:12px;right:52px;top:62px;z-index:55;display:flex;gap:6px;pointer-events:none;font-family:'Inter Display','Inter',system-ui}
    #hud3 .b{flex:1;background:#111b;border:2px solid #ffffff33;border-radius:10px;padding:3px 4px 4px;text-align:center;color:#fff}
    #hud3 .b i{display:block;font-style:normal;font-size:9px;font-weight:800;letter-spacing:.4px;opacity:.75}
    #hud3 .b b{font-size:18px;font-weight:900;line-height:1.1;color:#ffd84d}
    #hud3 .b.f{border-color:#ffd84d;box-shadow:0 0 16px #ffd84daa}
    #skip{position:absolute;left:16px;top:118px;z-index:57;font:900 16px Inter,system-ui;color:#fff;background:#000b;padding:6px 12px;border-radius:10px;display:none;max-width:300px}
    #endc{position:absolute;inset:0;z-index:58;display:none;flex-direction:column;align-items:center;text-align:center;padding:104px 50px 0 16px;box-sizing:border-box;font-family:'Inter Display','Inter',system-ui;color:#fff;background:#0b1624cc}
    #endc .q{font-weight:900;font-size:30px;line-height:1.1;text-transform:uppercase;color:#ffd84d;-webkit-text-stroke:1px #000;text-shadow:0 4px 0 #0008}
    #endc .q2{font-weight:900;font-size:23px;line-height:1.15;margin-top:14px}
    #endc .o{display:flex;gap:8px;margin-top:18px;flex-wrap:wrap;justify-content:center}#endc .o div{background:#ffffff1f;border:2px solid #ffffff66;border-radius:14px;padding:9px 12px;font-weight:900;font-size:19px}
    #endc .cm{margin-top:18px;background:#fff;color:#111;border-radius:16px;padding:9px 16px;font-weight:900;font-size:19px}
    #endc .g{margin-top:20px;font-weight:700;font-size:15px;opacity:.85}
  `});
  await pg.evaluate(()=>{const app=document.getElementById('app');for(const id of['hud3','skip','endc']){const d=document.createElement('div');d.id=id;app.appendChild(d)}
    const h=document.getElementById('hud3');let last={},fl={};window.__hudKeys=['c','w','s'];
    const NM={c:['🪙 МОНЕТЫ','coins'],w:['🪵 БРЁВНА','wood'],s:['🪨 КАМНИ','stone'],r:['👥 ЖИТЕЛИ','vPop()'],l:['⭐ УРОВЕНЬ','level'],sn:['❄️ СНЕЖИНКИ','ssn().pts']};
    (function loop(){const now=performance.now();const v={};for(const k of __hudKeys){try{v[k]=__ev(NM[k][1])}catch(e){v[k]=last[k]}}
      for(const k in v)if(last[k]!==undefined&&v[k]!==last[k])fl[k]=now;last=v;
      h.innerHTML=__hudKeys.map(k=>`<div class="b${now-(fl[k]||-1e9)<700?' f':''}"><i>${NM[k][0]}</i><b>${Math.round(v[k]||0)}</b></div>`).join('');requestAnimationFrame(loop)})()});
  await ev(`window.__goPlot=i=>{for(let dx=-50;dx<=50;dx+=5)for(let dy=-60;dy<=90;dy+=5){P.x=plots[i].x+dx;P.y=plots[i].y+dy;const n=near();if(n&&n.k==='plot'&&n.o===plots[i])return true}return false};
    window.__goNear=(k,o)=>{for(let dx=-70;dx<=70;dx+=5)for(let dy=-50;dy<=90;dy+=5){P.x=o.x+dx;P.y=o.y+dy;const n=near();if(n&&n.k===k&&n.o===o)return true}return false}`);
  const S={...R,TL,T,END,
    wt:(k,word)=>{const w=TL[k].chunks.flatMap(c=>c.w).find(w=>w.s.toLowerCase().includes(word.toLowerCase()));if(!w)throw new Error('word '+word+' not in '+k);return T[k]+w.t},
    say:async k=>{await R.until(T[k]-0.02);await pg.evaluate(c=>__fx.sub(c),TL[k].chunks)},
    hud:(on,keys)=>pg.evaluate(([on,keys])=>{document.getElementById('hud3').style.display=on?'flex':'none';if(keys)window.__hudKeys=keys},[on,keys||null]),
    skip:txt=>pg.evaluate(t=>{const d=document.getElementById('skip');d.style.display=t?'block':'none';d.textContent=t||''},txt),
    stamp:(t,c,top=150,dur=1.3)=>fx('text',t,'v'+(c?' '+c:''),top,dur),
    endCard:async html=>{await S.hud(0);await pg.evaluate(h=>{const d=document.getElementById('endc');d.style.display='flex';d.innerHTML=h;document.getElementById('fxSub').style.top='505px'},html);await fx('blur',6);R.sfx('whoosh',.4)},
    // farm actions done by the game itself
    plant:async(i,emoji)=>{await ev(`sel=SEEDS.findIndex(x=>x.e==='${emoji}');__goPlot(${i});P.busy=0;doAction()`)},
    act:async(i)=>{await ev(`plots.forEach(p=>p.bug=false);__goPlot(${i});P.busy=0;doAction()`)},
    sell:async()=>{const c0=await ev('coins');await ev(`P.x=STALL.x;P.y=STALL.y+34;P.face=1;dog.x=P.x-40;dog.y=P.y+10;cam.x=P.x-W/2;cam.y=P.y-H/2-30;clampCam();P.busy=0;doAction()`);return (await ev('coins'))-c0},
    // feature shorts: modal sheets take the lower half, the subtitles sit above them
    lowModals:()=>pg.addStyleTag({content:`.modal .sheet{max-height:54%;display:flex;flex-direction:column;box-sizing:border-box}.modal .sheet .scroll{flex:1;min-height:0;max-height:none}#app:has(.modal.show) #fxSub{top:33%}`}),
    camOn:async(x,y,dy=0)=>{await ev(`window.__camLock=1;cam.x=${x}-W/2;cam.y=${y}-H/2+${dy};clampCam()`)},
    house:async()=>{await ev(`window.__camMin=-200;window.__camLock=1;P.x=HOUSE.x+60;P.y=HOUSE.y+110;P.face=-1;dog.x=P.x+40;dog.y=P.y+10;cam.x=0;cam.y=-200`)},
    upgrade:async()=>{const b=await ev(`JSON.stringify({coins,wood,stone,houseLv})`);await ev(`openHouse();$('houseUp').click()`);await R.close();const a=await ev(`JSON.stringify({coins,wood,stone,houseLv})`);console.log('upgrade',b,'->',a);return JSON.parse(a)},
    finish:async()=>{await R.until(END);fs.writeFileSync(D+'/end_state.json',await ev('JSON.stringify(saveObj())'));
      await R.done({voice:Object.keys(TL).map(k=>({t:T[k],file:TL[k].file}))});
      const name=dir.replace(/\W/g,'_'),wav=`${__dirname}/build/audio/${music}_${Math.ceil(END)}.wav`;
      execSync(`python3 ${__dirname}/audio.py music ${music} ${Math.ceil(END)+1} ${wav}`);
      execSync(`python3 ${__dirname}/mix.py ${name} ${wav} ${__dirname}/../media/gryadka_${name}.mp4 ${mv}`,{stdio:'inherit'})},
  };
  if(hud)await S.hud(1);else await S.hud(0);
  await run(S);
}
module.exports={story};
