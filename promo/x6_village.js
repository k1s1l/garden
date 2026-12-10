// Feature short: the village. Residents and their perks come from the game's RES_KINDS table; rent is collected by doVillage().
const {story}=require('./story');
story('x6',{world:'rich',hud:false,lines:()=>`
A|Нашёл в Телеграме игру-ферму «Грядка». А тут, кроме фермы, есть своя *деревня!*
B|Строишь дома и заселяешь *жителей.* У каждого — своя польза.
C|_Фермер_ ускоряет урожай, _рыбак_ — рыбалку, а *кузнец* даёт больше энергии.
D|А за звёзды есть волшебные жители: *фея, волшебник* и даже *королева!*
E|И каждый житель платит *ренту.* Монеты копятся, даже когда ты не в игре.
F|Обхожу дома — и собираю ренту!
G|Кого бы ты заселил первым? Пиши в комментах!
`},async S=>{
  await S.lowModals();
  const {ev,fx,sec,until,sfx,pg,say,stamp}=S;
  // lot 2 keeps one free place so the game shows its invite list
  await ev(`window.__camMin=-90;window.__camLock=0;goVillage()`);await pg.clock.runFor(700);
  await ev(`P.x=VLOTS[2].x+115;P.y=VLOTS[2].y+VLOTS[2].h+20;dog.x=P.x-30;dog.y=P.y+10;window.__camLock=1;cam.x=P.x-W/2;cam.y=P.y-H/2-60;clampCam()`);
  await fx('zoom',1.2,0);await fx('zoom',1.0,3,202,360);
  // A
  await stamp('ДЕРЕВНЯ 🏘️','y',110,2.0);await say('A');
  // B open a house: residents
  await until(S.T.B-0.1);await ev(`openVil(0)`);sfx('pop',.6);await say('B');
  // C invite list with perks (the house on lot 3 has a free place)
  const mark=async k=>{await ev(`(()=>{document.querySelectorAll('[data-inv]').forEach(b=>b.style.outline='');const b=document.querySelector('[data-inv="${k}"]');b.scrollIntoView({block:'center'});b.style.outline='3px solid #ffd84d'})()`);sfx('tap',.5)};
  await until(S.T.C-0.1);await ev(`openVil(2)`);await ev(`document.querySelector('.vinv').scrollIntoView({block:'start'})`);await say('C');
  await until(S.wt('C','фермер'));await mark('farmer');await until(S.wt('C','рыбак'));await mark('fisher');await until(S.wt('C','кузнец'));await mark('smith');
  // D star residents
  await until(S.T.D-0.1);await say('D');await until(S.wt('D','фея'));await mark('fairy');await until(S.wt('D','волшебник'));await mark('wizard');await until(S.wt('D','королева'));await mark('queen');
  // E rent rate of a full house
  await until(S.T.E-0.1);await ev(`openVil(0)`);await say('E');
  await until(S.wt('E','ренту'));await stamp(`🪙 ${await ev('Math.round(vRentRate(vLot(0)))')} в час с одного дома`,'',100,1.8);
  await until(S.wt('E','копятся'));await stamp('копится до 8 часов ⏳','g',150,1.8);
  // F walk the houses and collect (doVillage)
  await until(S.T.F-0.1);await S.close();await say('F');S.hud(1,['c','r']);const c0=await ev('coins');
  const lots=[0,1,3,5];const per=(S.TL.F.dur+0.6)/lots.length;
  for(const i of lots){await ev(`P.x=VLOTS[${i}].x+115;P.y=VLOTS[${i}].y+VLOTS[${i}].h+20;dog.x=P.x-30;dog.y=P.y+10;cam.x=P.x-W/2;cam.y=P.y-H/2-60;clampCam();P.busy=0;doVillage({k:'vlot',o:VLOTS[${i}],x:VLOTS[${i}].x+115,y:VLOTS[${i}].y+VLOTS[${i}].h-30})`);
    sfx('coin',.7);await fx('punch',.04);await sec(per)}
  const got=(await ev('coins'))-c0;console.log('rent',got);await fx('flash',.25);sfx('coins',.8);await stamp(`+${got} 🪙`,'y',100,1.6);
  // G
  await until(S.T.G-0.1);await say('G');
  await S.endCard(`<div class="q">Кого заселишь<br>первым? 🏘️</div><div class="o"><div>👨‍🌾</div><div>🎣</div><div>🧔</div><div>🧚</div><div>👸</div></div><div class="cm">💬 Пиши в комментах 👇</div><div class="g">Игра «Грядка» — в Telegram</div>`);
  await S.finish();
});
