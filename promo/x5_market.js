// Feature short: the player market. Every lot goes through the real /api/market (worker.js Market) on the dev server.
// The friend is a second Telegram account (id 778) that opens the lot link and buys it; the bot notice text is the one worker.js sent.
const {story}=require('./story');const {net}=require('./lib');
story('x5',{world:'rich',hud:false,lines:()=>`
A|Нашёл в Телеграме игру-ферму «Грядка». А тут есть настоящий *рынок* с другими игроками!
B|Поймал _золотую рыбку?_ На складе за неё дадут *двести пятьдесят.*
C|А на рынке цену ставишь *сам.* Выставляю за *четыреста!*
D|Кидаю другу ссылку на лот — и он покупает в один тап.
E|Бот сразу пишет: лот купили! Забираю *триста восемьдесят* — рынок берёт пять процентов.
F|А у других игроков можно купить то, чего нет у тебя.
G|Что бы ты продал на рынке? Пиши в комментах!
`},async S=>{
  await S.lowModals();
  const {ev,fx,sec,until,sfx,pg,say,stamp,B,initData}=S;
  const api=(id,name,o)=>fetch(B+'/api/market',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({initData:initData(id,name),...o})}).then(r=>r.json());
  const reload=async()=>{await ev(`barnTab='market';renderBarn()`);await net(S)};
  // the friend's own lots (posted from account 778)
  await api(778,'Саша',{op:'post',item:'feather',qty:1,price:150});await api(778,'Саша',{op:'post',item:'cheese',qty:2,price:320});
  await ev(`inv={goldfish:1,karas:3,egg:4};renderHud()`);
  await ev(`window.__camLock=1;P.x=482;P.y=1034;P.face=1;dog.x=440;dog.y=1060;cam.x=P.x-W/2+60;cam.y=P.y-H/2;clampCam()`);
  await fx('zoom',1.2,0);await fx('zoom',1.0,3,202,360);
  // A
  await stamp('РЫНОК 🤝','y',110,2.0);await say('A');
  // B the barn price
  await until(S.T.B-0.1);await ev(`openBarn('inv')`);sfx('pop',.6);await say('B');
  await until(S.wt('B','двести')-0.1);await ev(`(()=>{const b=document.querySelector('[data-sell="goldfish"]');b.closest('.row').style.cssText+=';outline:3px solid #ffd84d;border-radius:12px'})()`);
  await stamp(`🐠 = ${await ev('GOODS.goldfish.p')} 🪙`,'',100,1.4);
  // C post a lot at my own price through the market form
  await until(S.T.C-0.1);await reload();await say('C');
  await ev(`$('mkItem').value='goldfish';$('mkItem').onchange();$('mkQty').value=1`);
  await until(S.wt('C','выставляю'));const typ=async v=>{await ev(`$('mkPrice').value='${v}'`);sfx('tap',.4)};
  for(const v of['4','40','400']){await typ(v);await sec(0.12)}
  await until(S.wt('C','четыреста')+0.2);await ev(`$('mkPost').click()`);await net(S);await net(S);sfx('ding',.7);await fx('punch',.05);
  const mine=(await api(777,'Алекс',{op:'list'})).mine.find(l=>l.status==='open');console.log('my lot',mine);
  // D share button -> the friend (account 778) buys the lot by its id
  await until(S.T.D-0.1);await say('D');
  await ev(`(()=>{const b=document.querySelector('[data-share]');if(b){b.scrollIntoView({block:'center'});b.style.cssText+=';outline:3px solid #ffd84d;transform:scale(1.15)'}})()`);
  await until(S.wt('D','ссылку'));await stamp('📣 ссылка → Саше','',100,1.3);
  await until(S.wt('D','покупает'));const bought=await api(778,'Саша',{op:'buy',id:mine.id});console.log('friend bought',bought);sfx('coin',.7);await stamp('Саша купил 🤝','g',100,1.3);
  // E the bot's real message + claim on next market open
  await until(S.T.E-0.1);const calls=await fetch(B+'/__tg').then(r=>r.json());const msg=calls.filter(c=>c[0]==='sendMessage').pop()[1].text;console.log('bot',msg);
  await S.close();await say('E');
  await pg.evaluate(t=>{const d=document.createElement('div');d.id='tgN';d.style.cssText='position:absolute;left:14px;right:14px;top:96px;z-index:57;background:#17212bf2;color:#fff;border-radius:14px;padding:10px 12px;font:600 13px/1.35 -apple-system,Inter,system-ui;box-shadow:0 8px 24px #0008';
    d.innerHTML='<div style="font-weight:800;color:#5eb5f7;margin-bottom:3px">🌱 Грядка · бот</div>'+t.replace(/\n/g,'<br>');document.getElementById('app').appendChild(d)},msg);sfx('chime',.6);
  await until(S.wt('E','забираю')-0.3);await pg.evaluate(()=>document.getElementById('tgN').remove());S.hud(1,['c']);
  const c0=await ev('coins');await reload();const got=(await ev('coins'))-c0;console.log('claimed',got);sfx('coins',.8);await fx('flash',.25);await stamp(`+${got} 🪙`,'y',100,1.6);
  await until(S.wt('E','пять'));await stamp('комиссия 5%','',150,1.4);
  // F buy the friend's lot (the feather)
  await until(S.T.F-0.1);await S.hud(0);await ev(`openBarn('market')`);await net(S);
  const fb=`[...document.querySelectorAll('[data-buy-lot]')].find(b=>b.closest('.row').textContent.includes('Перо'))`;
  await ev(`(()=>{const b=${fb};b.scrollIntoView({block:'center'});b.closest('.row').style.cssText+=';outline:3px solid #ffd84d;border-radius:12px'})()`);await say('F');
  await until(S.wt('F','купить'));const f0=await ev('inv.feather||0');await ev(`${fb}.click()`);await net(S);sfx('ding',.7);
  const df=(await ev('inv.feather||0'))-f0;console.log('feather +',df);if(df>0)await stamp(`🪶 Перо павлина +${df}`,'g',100,1.4);
  // G
  await until(S.T.G-0.1);await S.close();await say('G');
  await S.endCard(`<div class="q">Что бы ты<br>продал? 🤝</div><div class="o"><div>🐠</div><div>🍲</div><div>🧀</div><div>🪵</div></div><div class="cm">💬 Пиши в комментах 👇</div><div class="g">Игра «Грядка» — в Telegram</div>`);
  await S.finish();
});
