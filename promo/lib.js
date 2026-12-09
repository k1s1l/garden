// Shared recorder for the TikTok ads: drives the REAL game in Chromium with a virtual clock
// and saves 1080x1920 frames. Effects (zoom, punch, flash, captions, CTA) are DOM overlays on top of the game.
// Every gameplay moment is produced by the game's own functions (doAction, fishTap, openVil, ...).
const {chromium}=require('playwright');const {createHmac}=require('crypto');const fs=require('fs');const path=require('path');
const B='http://localhost:8766',TOKEN='123:ABC',FPS=+(process.env.FPS||30);
function initData(id,name){const f={auth_date:String(Math.floor(Date.now()/1000)),user:JSON.stringify({id,first_name:name})};
  const dcs=Object.keys(f).sort().map(k=>`${k}=${f[k]}`).join('\n');const sec=createHmac('sha256','WebAppData').update(TOKEN).digest();
  f.hash=createHmac('sha256',sec).update(dcs).digest('hex');return new URLSearchParams(f).toString()}

const CSS=`
  .keys,.toast.hide-all{display:none!important}
  .sheet{animation:none!important}
  canvas{transform-origin:0 0}
  body.noui .top,body.noui .res,body.noui #farmUi,body.noui .rush,body.noui .toast,body.noui .visitBar,body.noui #wxBar,body.noui #fade{display:none!important}
  #fxGhost{position:absolute;inset:0;z-index:48;pointer-events:none;opacity:0;width:100%;height:100%}
  #fxFlash{position:absolute;inset:0;z-index:58;pointer-events:none;background:#fff;opacity:0}
  #fxVig{position:absolute;inset:0;z-index:47;pointer-events:none;opacity:0;background:radial-gradient(ellipse at 50% 45%,#0000 55%,#0008 100%)}
  #fxTxt{position:absolute;left:16px;right:46px;z-index:56;display:flex;justify-content:center;pointer-events:none;text-align:center;font-family:'Inter Display','Inter',system-ui}
  #fxTxt .v{font-weight:900;font-size:46px;line-height:1;text-transform:uppercase;letter-spacing:-1px;color:#fff;-webkit-text-stroke:7px #000;paint-order:stroke fill;text-shadow:0 6px 0 #000a}
  #fxTxt .v.y{color:#ffd84d}#fxTxt .v.g{color:#6dff8e}#fxTxt .v.s{font-size:36px}
  #fxTxt .c{font-weight:800;font-size:25px;line-height:1.2;color:#4a3412;background:#fffaf0e6;border-radius:22px;padding:10px 20px;box-shadow:0 6px 24px #0004;letter-spacing:.2px}
  #fxTxt .c small{display:block;font-size:17px;font-weight:600;opacity:.9;margin-top:4px}
  #fxSub{position:absolute;left:16px;right:46px;top:58%;z-index:56;text-align:center;pointer-events:none;font-family:'Inter Display','Inter',system-ui;font-weight:900;font-size:27px;line-height:1.14;text-transform:uppercase}
  #fxSub span{color:#fff;-webkit-text-stroke:5px #000;paint-order:stroke fill;text-shadow:0 4px 0 #0008}
  #fxSub span.n{color:#ffffff80}#fxSub span.y{color:#ffd84d}#fxSub span.g{color:#6dff8e}
  #fxCta{position:absolute;inset:0;z-index:60;pointer-events:none;display:flex;flex-direction:column;align-items:center;padding:96px 46px 0 16px;box-sizing:border-box;text-align:center;font-family:'Inter Display','Inter',system-ui;color:#fff;opacity:0}
  #fxCta>*{opacity:0}
  #fxCta .sp{font-size:54px;line-height:1}
  #fxCta .logo{font-weight:900;font-size:70px;line-height:1;letter-spacing:-1px;color:#ffe36a;-webkit-text-stroke:3px #2f5a10;text-shadow:0 6px 0 #1f3f08,0 12px 30px #0008}
  #fxCta .t{font-weight:900;font-size:25px;line-height:1.2;margin-top:14px;text-shadow:0 3px 0 #0008,0 0 18px #0009}
  #fxCta .free{margin-top:16px;font-weight:900;font-size:24px;color:#3a2400;background:linear-gradient(180deg,#ffe066,#ffb800);border-radius:14px;padding:8px 18px;box-shadow:0 5px 0 #a86f00,0 10px 24px #0007;text-transform:uppercase}
  #fxCta .search{margin-top:20px;background:#fff;color:#1b1b1b;border-radius:30px;padding:13px 20px;font-weight:800;font-size:23px;box-shadow:0 0 0 4px #ffffff55,0 10px 26px #0008;white-space:nowrap}
  #fxCta .hand{font-size:40px;margin-top:6px}
`;

async function open(name,{world='rich'}={}){
  const OUT=path.join(__dirname,'build',name,'frames');fs.rmSync(OUT,{recursive:true,force:true});fs.mkdirSync(OUT,{recursive:true});
  const b=await chromium.launch();
  const ctx=await b.newContext({viewport:{width:405,height:720},deviceScaleFactor:1080/405,hasTouch:true,isMobile:true});
  const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
  const tgMock=`window.Telegram={WebApp:{initData:${JSON.stringify(initData(777,'Алекс'))},initDataUnsafe:{user:{id:777,first_name:'Алекс'}},ready(){},expand(){},setHeaderColor(){},setBackgroundColor(){},onEvent(){},isVersionAtLeast:()=>true,openInvoice(l,cb){cb('paid')},HapticFeedback:{impactOccurred(){},notificationOccurred(){}}}}`;
  await pg.route('https://telegram.org/**',r=>r.fulfill({body:tgMock,contentType:'text/javascript'}));
  await pg.clock.install();
  await pg.goto(B+'/?test');await pg.evaluate(()=>localStorage.clear());await pg.reload();await pg.clock.runFor(800);
  // freeze real time: from here the page only advances by exactly 1/FPS per captured frame
  await pg.clock.pauseAt(await pg.evaluate(()=>Date.now()+50));
  await pg.addStyleTag({content:CSS});
  await pg.evaluate(()=>{
    const app=document.getElementById('app');const mk=(tag,id)=>{const d=document.createElement(tag);d.id=id;app.appendChild(d);return d};
    const ghost=mk('img','fxGhost'),flash=mk('div','fxFlash'),vig=mk('div','fxVig'),txt=mk('div','fxTxt'),sub=mk('div','fxSub'),cta=mk('div','fxCta');
    const S={z:1,zFrom:1,zTo:1,zT0:0,zDur:0,ox:202,oy:360,wide:0,punch:0,flash:0,ghost:0,ghostT:0,ghostDur:1,txtT:0,txtDur:0,txtKind:'',blur:0,blurTo:0,ctaT:0,sub:null,subT:0};
    const ease=k=>k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
    window.__fx={
      zoom(z,dur=0,ox=202,oy=360){S.zFrom=S.z;S.zTo=z;S.zT0=performance.now();S.zDur=dur*1000;S.ox=ox;S.oy=oy;if(!dur)S.z=z},
      wide(on){S.wide=on?1:0},
      ui(on){document.body.classList.toggle('noui',!on)},
      punch(a=.08){S.punch=a},flash(a=.8){S.flash=a},vig(o){vig.style.opacity=o},
      ghost(src,dur=.5){ghost.src=src;S.ghostT=performance.now();S.ghostDur=dur*1000;S.ghost=1},
      // kind v = viral punch text, c = soft cozy caption. top = css px from the top
      text(html,kind='v',top=150,dur=1.4){txt.style.top=top+'px';txt.innerHTML=html?`<div class="${kind}">${html}</div>`:'';S.txtT=performance.now();S.txtDur=dur*1000;S.txtKind=kind[0]},
      sub(chunks){S.sub=chunks;S.subT=performance.now()},
      blur(px){S.blurTo=px},
      cta(){cta.innerHTML=`<div class="sp">🌱</div><div class="logo">Грядка</div><div class="t">Грядка — твоя собственная ферма прямо в&nbsp;Telegram</div><div class="free">Играй бесплатно</div><div class="search">🔍 @GryadkaGame_bot</div><div class="hand">👆</div>`;S.ctaT=performance.now()},
    };
    (function loop(){const now=performance.now(),cv=document.querySelector('canvas');
      if(S.zDur){const k=Math.min(1,(now-S.zT0)/S.zDur);S.z=S.zFrom+(S.zTo-S.zFrom)*ease(k);if(k>=1)S.zDur=0}
      S.punch*=0.86;const z=S.z*(1+S.punch);
      cv.style.transform=`translate(${S.ox}px,${S.oy}px) scale(${z}) translate(${-S.ox}px,${-S.oy}px) scale(${S.wide?.625:1})`;
      S.blur+=(S.blurTo-S.blur)*0.12;cv.style.filter=S.blur>.05?`blur(${S.blur.toFixed(2)}px) brightness(${1-S.blur*0.04})`:'';
      S.flash*=0.8;flash.style.opacity=S.flash<.01?0:S.flash;
      if(S.ghost){const k=(now-S.ghostT)/S.ghostDur;ghost.style.opacity=Math.max(0,1-k);if(k>=1)S.ghost=0}
      const td=txt.firstChild;if(td){const k=(now-S.txtT)/1000;
        if(S.txtKind==='v'){const s=k<.12?0.3+k/.12*0.9:k<.22?1.2-(k-.12)/.1*0.2:1;td.style.transform=`scale(${s}) rotate(${k<.22?-4+k*18:0}deg)`;td.style.opacity=1}
        else{td.style.opacity=Math.min(1,k/0.45);td.style.transform=`translateY(${Math.max(0,1-k/0.6)*14}px)`}
        if(S.txtDur&&k*1000>S.txtDur){const o=1-(k*1000-S.txtDur)/250;td.style.opacity=Math.max(0,Math.min(+td.style.opacity,o));if(o<=0)txt.innerHTML=''}}
      if(S.sub){const k=(now-S.subT)/1000;let cur=null;for(const c of S.sub)if(k>=c.t0-0.05&&k<c.t1+0.2)cur=c;
        sub.innerHTML=cur?cur.w.map(w=>`<span class="${k>=w.t?(w.c||''):'n'}">${w.s}</span>`).join(' '):''}
      if(S.ctaT){const k=(now-S.ctaT)/1000;cta.style.opacity=1;[...cta.children].forEach((el,i)=>{const kk=Math.max(0,k-i*0.12);const s=kk<.18?0.4+kk/.18*0.75:kk<.3?1.15-(kk-.18)/.12*0.15:1;
          el.style.opacity=Math.min(1,kk*6);el.style.transform=`scale(${s})`;
          if(el.className==='search'&&kk>.4)el.style.transform=`scale(${1+0.045*Math.sin((kk-.4)*7)})`;
          if(el.className==='hand'&&kk>.4)el.style.transform=`translateY(${-Math.abs(Math.sin((kk-.4)*5))*10}px)`})}
      requestAnimationFrame(loop)})();
  });
  const ev=c=>pg.evaluate(c=>__ev(c),c);
  const fx=(fn,...a)=>pg.evaluate(([fn,a])=>__fx[fn](...a),[fn,a]);
  const cdp=await ctx.newCDPSession(pg);let f=0;const sfxLog=[];
  const shot=async()=>(await cdp.send('Page.captureScreenshot',{format:'jpeg',quality:90,optimizeForSpeed:true,clip:{x:0,y:0,width:405,height:720,scale:1080/405}})).data;
  async function frame(){await pg.clock.runFor(1000/FPS);fs.writeFileSync(`${OUT}/f${String(f++).padStart(5,'0')}.jpg`,Buffer.from(await shot(),'base64'))}
  const R={pg,ev,fx,FPS,errs,initData,B,
    t:()=>f/FPS,
    async sec(n){const k=Math.round(n*FPS);for(let i=0;i<k;i++)await frame()},
    async until(t){while(f<Math.round(t*FPS))await frame()},
    // run code every frame until time t (camera moves etc.): fn(k 0..1)
    async tween(t,fn){const f0=f,f1=Math.round(t*FPS);while(f<f1){await fn((f-f0)/Math.max(1,f1-f0-1));await frame()}},
    sfx(n,g=1,dt=0){sfxLog.push({t:+(f/FPS+dt).toFixed(3),n,g})},
    async ghost(dur){await fx('ghost','data:image/jpeg;base64,'+await shot(),dur)},
    async wide(on){await ev(on?`{const cv=document.querySelector('canvas');cv.style.width='160%';cv.style.height='160%';resize()}`:`{const cv=document.querySelector('canvas');cv.style.width='';cv.style.height='';resize()}`);await fx('wide',on)},
    close:()=>ev(`document.querySelectorAll('.modal').forEach(m=>m.classList.remove('show'))`),
    async done(extra={}){fs.writeFileSync(path.join(__dirname,'build',name,'events.json'),JSON.stringify({fps:FPS,frames:f,dur:f/FPS,sfx:sfxLog,...extra},null,1));
      console.log(name,'frames',f,'sec',(f/FPS).toFixed(2),'errors',errs);await b.close()},
  };
  await setupWorld(R,world);
  return R;
}

// A mid-game farm: every object here exists in the game and is placed the way a player can place it.
async function setupWorld(R,kind){
  if(kind==='fresh'){  // a brand-new player: the game's own starting state, only the tutorial hints are switched off
    await R.ev(`wxAt=()=>'sun';prem.starter=1;prem.starterAt=1;prem.fishTip=1;prem.vHint=1;prem.vTip=1;prem.daily={last:dayKey(),streak:1,lost:0};plots.forEach(p=>p.bug=false);
      document.querySelectorAll('.modal').forEach(m=>m.classList.remove('show'))`);
    await R.pg.clock.runFor(200);return}
  await R.ev(`wxAt=()=>'sun';toast=(o=>s=>{if(!/Петя|Жук|жук|Солнечно|Следующая|Погода/.test(s))o(s)})(toast);
    prem.starter=1;prem.starterAt=1;prem.fishTip=1;prem.vHint=1;prem.vTip=1;prem.daily={last:dayKey(),streak:3,lost:0};
    coins=2450;level=10;xp=40;wood=400;stone=300;houseLv=3;energy=30;
    const sid=id=>SEEDS.find(s=>s.id===id),E_=e=>SEEDS.find(s=>s.e===e);
    const crops=['🍓','🍓','🍅','🍓','🥕','🍉','🎃','🌽','🍓','🫐','🍍','🍅'];
    plots.forEach((p,i)=>Object.assign(p,{own:i<12,lv:i%4===0?2:1,bug:false,s:i<12?E_(crops[i]):null,st:3,g:.5,wet:true}));
    decor=[{id:'apple',x:640,y:440,g:1},{id:'cherry',x:610,y:600,g:1},{id:'tulip',x:160,y:440},{id:'tulip',x:160,y:480},{id:'tulip',x:190,y:460},{id:'sunf',x:470,y:370},{id:'sunf',x:500,y:385},{id:'mush',x:680,y:760},{id:'bench',x:400,y:610},{id:'lamp',x:330,y:560}];
    land=['hen','rab','sheep','cow'];
    herd=[...['hen','hen','hen','ghen'].map(k=>newAni(k,1)),newAni('hen',0),...['rab','rab','rab'].map(k=>newAni(k,1)),newAni('rab',0),
      ...['sheep','sheep','goat'].map(k=>newAni(k,1)),...['cow','cow'].map(k=>newAni(k,1)),newAni('cow',0)];
    herd.forEach(a=>{a.hungry=false;a.timer=999});
    pigs=[newPig(1,false),newPig(1,false),newPig(0,false)];pigs.forEach(p=>p.timer=999);
    const L=(lv,res,ago)=>({own:true,lv,bt:0,res:res.map((k,j)=>({k,n:RES_NAMES[(lv*3+j)%RES_NAMES.length]})),rentAt:Date.now()-ago*36e5});
    vil={lots:[L(5,['queen','wizard','fairy','granny','cook'],3),L(4,['farmer','fisher','smith','teacher'],2),L(3,['artist'],2.5),L(5,['cook','granny','farmer','fisher','fairy'],1.5),
      L(2,['teacher','smith'],2),L(4,['wizard','artist','farmer','granny'],3),L(3,['fisher','cook','smith'],1),L(1,['granny'],2),L(2,['farmer','artist'],2.2),L(3,['fisher','teacher','cook'],1.8),{own:false},{own:false}]};
    normVil(vil);
    P.x=330;P.y=380;dog.x=300;dog.y=400;basket=[];renderBar();renderHud();
    document.querySelectorAll('.modal').forEach(m=>m.classList.remove('show'))`);
  await R.pg.clock.runFor(200);
}

// friends for the leaderboard / visit scene: real server sync calls with a decorated farm snapshot
async function friends(R){
  const snap=await R.ev(`(()=>{const sv=[houseLv,decor];houseLv=5;
    const d=[];for(let i=0;i<7;i++){d.push({id:'tulip',x:120+i*30,y:450},{id:'tulip',x:120+i*30,y:480})}
    d.push({id:'fount',x:470,y:380},{id:'sak',x:390,y:330},{id:'sak',x:560,y:330},{id:'stat',x:470,y:520},{id:'apple',x:640,y:440,g:1},{id:'cherry',x:610,y:600,g:1},{id:'peach',x:680,y:540,g:1},
      {id:'lamp',x:330,y:560},{id:'lamp',x:610,y:690},{id:'bench',x:400,y:610},{id:'sunf',x:250,y:600},{id:'sunf',x:280,y:620},{id:'mush',x:680,y:760});
    decor=d;const s=farmSnap();houseLv=sv[0];decor=sv[1];return s})()`);
  const soc=(id,n,o)=>fetch(B+'/api/social',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({op:'sync',initData:initData(id,n),snap,...o})}).then(r=>r.json());
  for(const[id,n,be,lv]of[[905,'Маша',2480,24],[901,'Дима',1730,19],[902,'Аня',1210,15],[903,'Петя',860,12],[904,'Катя',540,9]])await soc(id,n,{beauty:be,level:lv});
}
// let real network requests (fetch to the dev server) finish while the page clock is frozen
async function net(R){for(let i=0;i<6;i++){await new Promise(r=>setTimeout(r,250));await R.pg.clock.runFor(30)}}

module.exports={open,friends,net,FPS};
