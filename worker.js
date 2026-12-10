// Cloudflare Worker: serves the game files (assets) and answers the Telegram bot.
// Secret BOT_TOKEN is set in Cloudflare (Settings -> Variables and Secrets), never in this repo.
// After adding the secret, open https://<your-worker>/tg-setup once to connect the bot.

const WELCOME = `🌱 <b>Добро пожаловать на Грядку!</b>

🥕 Сажай овощи и фрукты, собирай урожай
🐷 Расти свиней — они находят трюфели
🌲 Ходи в лес за брёвнами, камнем и редкими находками
🏡 Прокачивай грядки и дом, украшай участок
🏆 Собери самый красивый огород в чате

Жми «Играть» 👇`;

// Shop catalog: the server is the source of truth for prices (in Telegram Stars).
// gifts a player can buy for a friend (granted when the friend next opens the game)
export const GIFTABLE = ['coins_s', 'decor_sak', 'decor_fount', 'pack_moon', 'rainbow5', 'ny_set'];
// the "deal of the day": one item at half price, the same for everyone, changes at 00:00 UTC
export const DEAL_POOL = ['coins_l', 'res_l', 'fert', 'rod_gold', 'outfit_gold', 'decor_fount', 'gold_pig', 'pack_moon', 'ani_peac', 'rod_carbon'];
export function hashStr(s) { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; }
export const utcDay = (t = Date.now()) => new Date(t).toISOString().slice(0, 10);
export const dealOf = (d = utcDay()) => DEAL_POOL[hashStr('deal' + d) % DEAL_POOL.length];
export const half = p => Math.ceil(p / 2);
// a price is valid if it is the full price or today's (or, around midnight, yesterday's) deal price
export function priceOk(id, p, now = Date.now()) {
  const it = CATALOG[id]; if (!it) return false;
  if (p === it.price) return true;
  return p === half(it.price) && [utcDay(now), utcDay(now - DAY)].some(d => dealOf(d) === id);
}
export const CATALOG = {
  starter:      { title: 'Набор новичка',        desc: '1500 монет, 20 брёвен, 10 камней, полная энергия и 3 радужных семени', price: 25 },
  spring:       { title: 'Набор «Весна»',         desc: 'Сакура, персиковое дерево и фонтан для участка', price: 40 },
  coins_s:      { title: 'Мешок монет',           desc: '2000 монет', price: 20 },
  coins_l:      { title: 'Сундук монет',          desc: '12000 монет (+20% выгоды)', price: 90 },
  res_s:        { title: 'Связка ресурсов',       desc: '30 брёвен и 20 камней', price: 15 },
  res_l:        { title: 'Телега ресурсов',       desc: '120 брёвен и 80 камней', price: 50 },
  energy_full:  { title: 'Полная энергия',        desc: 'Восстановить энергию до максимума', price: 5 },
  grow_all:     { title: 'Ускорить всё',          desc: 'Весь урожай и фрукты созревают мгновенно', price: 3 },
  fert:         { title: 'Удобрение ×2',          desc: 'Всё растёт вдвое быстрее 24 часа', price: 15 },
  gold_can:     { title: 'Золотая лейка',         desc: 'Вода больше не кончается (навсегда)', price: 25 },
  rainbow5:     { title: 'Радужные семена ×5',    desc: 'Самый дорогой урожай: 300 монет за штуку', price: 15 },
  pet_name:     { title: 'Длинное имя питомцу',   desc: 'Имя питомца длиннее 5 символов (до 16)', price: 5 },
  pet_lab:      { title: 'Питомец: Лабрадор',     desc: 'Ловит жуков на грядках вдвое быстрее, +10 монет за жука', price: 15 },
  pet_blackcat: { title: 'Питомец: Чёрный кот',   desc: 'Погладь раз в час: +15 энергии', price: 10 },
  pet_ara:      { title: 'Питомец: Золотой ара',  desc: 'Подсказывает, когда урожай созрел; погладь раз в час: +50 монет', price: 25 },
  gold_pig:     { title: 'Золотой поросёнок',     desc: 'Взрослая золотая свинья, находит по 2 трюфеля', price: 30 },
  outfit_forest:{ title: 'Наряд «Лесник»',        desc: 'Зелёная шляпа и комбинезон', price: 20 },
  outfit_cowboy:{ title: 'Наряд «Ковбой»',        desc: 'Ковбойская шляпа и джинсовый костюм', price: 20 },
  outfit_gold:  { title: 'Наряд «Золотой фермер»',desc: 'Золотой костюм с блеском', price: 50 },
  decor_sak:    { title: 'Сакура',                desc: 'Цветущее дерево, +15 красоты', price: 10 },
  decor_peach:  { title: 'Персиковое дерево',     desc: 'Даёт персики, +14 красоты', price: 15 },
  decor_fount:  { title: 'Фонтан',                desc: 'Фонтан для участка, +30 красоты', price: 25 },
  land:         { title: 'Новый участок на пастбище', desc: 'Участок для животных с парой жителей, без монет и ресурсов', price: 30 },
  ani_hen:      { title: 'Курица',                desc: 'Несёт яйца, размножается', price: 5 },
  ani_rab:      { title: 'Кролик',                desc: 'Даёт пух, быстро размножается', price: 5 },
  ani_sheep:    { title: 'Овца',                  desc: 'Даёт шерсть, размножается', price: 10 },
  ani_cow:      { title: 'Корова',                desc: 'Даёт молоко, размножается', price: 15 },
  ani_ghen:     { title: 'Золотой петух',         desc: 'Несёт золотые яйца по 220 монет', price: 20 },
  ani_peac:     { title: 'Павлин',                desc: 'Перья по 160 монет и +25 красоты', price: 30 },
  ani_goat:     { title: 'Коза',                  desc: 'Козий сыр по 170 монет, размножается', price: 20 },
  rod_carbon:   { title: 'Карбоновая удочка',     desc: 'Клюёт быстрее, редкая рыба в 2.5 раза чаще', price: 25 },
  rod_gold:     { title: 'Золотая удочка',        desc: 'Клюёт вдвое быстрее, редкая рыба в 4 раза чаще', price: 60 },
  vlot:         { title: 'Участок в деревне',     desc: 'Новый участок в деревне под дом', price: 20 },
  vrush:        { title: 'Быстрая стройка',       desc: 'Мгновенно завершить стройку дома в деревне', price: 5 },
  vres_fairy:   { title: 'Жительница: Фея',       desc: 'Урожай растёт на 10% быстрее, +20 красоты', price: 25 },
  vres_wizard:  { title: 'Житель: Волшебник',     desc: 'Платит ренту 150 монет в час', price: 40 },
  vres_queen:   { title: 'Жительница: Королева',  desc: '+30 красоты и +10% опыта', price: 75 },
  pen_up:       { title: 'Расширение загона',     desc: '+3 места в свинарнике или загоне на пастбище', price: 15 },
  pack_crystal: { title: 'Кристальная ягода ×5',  desc: 'Уникальные семена, 400 монет за урожай', price: 10 },
  pack_moon:    { title: 'Лунная роза ×5',        desc: 'Уникальные семена, 800 монет за урожай', price: 20 },
  fish_refill:  { title: 'Полный водоём',         desc: 'Рыба сразу возвращается во все водоёмы', price: 3 },
  ny_set:       { title: 'Новогодний набор',      desc: 'Ёлка, снеговик, наряд «Дед Мороз», 5000 монет и 3 радужных семени', price: 49, until: '2027-01-16' },
  pass_winter:  { title: 'Зимний пропуск',        desc: 'Золотая линейка наград Зимнего сезона: наряд, ёлка, редкие семена, Фея и монеты', price: 75, until: '2027-02-01' },
  streak:       { title: 'Спасти серию подарков', desc: 'Пропущенный день не обнулит серию ежедневных подарков', price: 5 },
  vip:          { title: 'Фермер+ на 30 дней', desc: 'Энергия 50 и вдвое быстрее, корзина +4, корона в рейтинге, ежедневный подарок', price: 150 },
};

// Verify Telegram WebApp initData (https://core.telegram.org/bots/webapps#validating-data-received-via-the-mini-app)
async function hmac(key, data) {
  const k = await crypto.subtle.importKey('raw', typeof key === 'string' ? new TextEncoder().encode(key) : key, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return new Uint8Array(await crypto.subtle.sign('HMAC', k, new TextEncoder().encode(data)));
}
export async function checkInitData(initData, token) {
  const params = new URLSearchParams(initData || '');
  const hash = params.get('hash');
  if (!hash) return null;
  params.delete('hash');
  const dcs = [...params.entries()].sort(([a], [b]) => a < b ? -1 : 1).map(([k, v]) => `${k}=${v}`).join('\n');
  const secret = await hmac('WebAppData', token);
  const sig = [...await hmac(secret, dcs)].map(b => b.toString(16).padStart(2, '0')).join('');
  if (sig !== hash) return null;
  const authDate = +params.get('auth_date') || 0;
  if (Date.now() / 1000 - authDate > 86400) return null;
  try { return JSON.parse(params.get('user') || 'null'); } catch { return null; }
}

// ---------- Market (player trades) ----------
export const MARKET_ITEMS = {
  wood: '🪵 Брёвна', stone: '🪨 Камень', truffle: '🟤 Трюфель', egg: '🥚 Яйцо', gegg: '🌟 Золотое яйцо', feather: '🪶 Перо павлина',
  fluff: '☁️ Кроличий пух', wool: '🧶 Шерсть', cheese: '🧀 Козий сыр', milk: '🥛 Молоко', karas: '🐟 Карась', shrimp: '🦐 Креветка',
  ersh: '🐡 Ёрш', carp: '🎏 Карп', turtle: '🐢 Черепаха', goldfish: '🐠 Золотая рыбка', boot: '🥾 Старый сапог', trout: '🐟 Форель',
  crab: '🦀 Рак', pike: '🦈 Щука', ring: '💍 Кольцо со дна',
  omelet: '🍳 Омлет', fishpie: '🥧 Рыбный пирог', sweater: '🧥 Свитер', pillow: '🛏️ Пуховая подушка', pasta: '🍝 Паста с трюфелем',
  uha: '🍲 Уха', cheesecake: '🍰 Сырник-торт',
};
const MAX_OPEN = 6, FEE = 0.05;
const payout = price => Math.floor(price * (1 - FEE));

// One global Durable Object keeps every lot, so buying is atomic (no double sales).
// Keys: lot:<id> -> lot, open:<id> -> 1 (open lots index), u:<uid>:<id> -> 1 (lots of a seller)
export class Market {
  constructor(state, env) { this.s = state.storage; this.env = env; }
  async fetch(request) {
    let b; try { b = await request.json(); } catch { return json({ error: 'bad request' }, 400); }
    try { return json(await this.op(b)); } catch (e) { return json({ error: e.message }, 400); }
  }
  async lots(keys) {
    if (!keys.length) return [];
    const m = await this.s.get(keys);
    return keys.map(k => m.get(k)).filter(Boolean);
  }
  async myKeys(uid, limit = 40) {
    return [...(await this.s.list({ prefix: `u:${uid}:`, reverse: true, limit })).keys()].map(k => 'lot:' + k.split(':')[2]);
  }
  async op({ op, user, id, item, qty, price }) {
    if (!user || !user.id) throw new Error('Нет пользователя');
    const uid = String(user.id);
    if (op === 'list') {
      const open = [...(await this.s.list({ prefix: 'open:', reverse: true, limit: 100 })).keys()].map(k => 'lot:' + k.slice(5));
      return { open: await this.lots(open), mine: await this.lots(await this.myKeys(uid)) };
    }
    if (op === 'get') {
      const lot = await this.s.get('lot:' + String(id));
      if (!lot) throw new Error('Лот не найден');
      return { lot };
    }
    if (op === 'post') {
      if (!MARKET_ITEMS[item]) throw new Error('Этот товар нельзя продать');
      qty = Math.floor(+qty); price = Math.floor(+price);
      if (!(qty >= 1 && qty <= 999)) throw new Error('Количество от 1 до 999');
      if (!(price >= 1 && price <= 1000000)) throw new Error('Цена от 1 до 1 000 000');
      const mine = await this.lots(await this.myKeys(uid));
      if (mine.filter(l => l.status === 'open').length >= MAX_OPEN) throw new Error(`Не больше ${MAX_OPEN} лотов сразу`);
      const lid = Date.now().toString(36).padStart(9, '0') + Math.random().toString(36).slice(2, 6);
      const name = String(user.name || 'Фермер').replace(/[<>&"]/g, '').slice(0, 24) || 'Фермер';
      const lot = { id: lid, seller: uid, name, item, qty, price, status: 'open', t: Date.now() };
      await this.s.put({ ['lot:' + lid]: lot, ['open:' + lid]: 1, [`u:${uid}:${lid}`]: 1 });
      return { lot };
    }
    if (op === 'buy' || op === 'cancel') {
      const lot = await this.s.get('lot:' + String(id));
      if (!lot || lot.status !== 'open') throw new Error('Лот уже купили или сняли');
      if (op === 'buy') {
        if (lot.seller === uid) throw new Error('Это твой лот');
        Object.assign(lot, { status: 'sold', buyer: uid, soldAt: Date.now() });
      } else {
        if (lot.seller !== uid) throw new Error('Это не твой лот');
        lot.status = 'cancel';
      }
      await this.s.put('lot:' + lot.id, lot);
      await this.s.delete('open:' + lot.id);
      if (op === 'buy') await this.notify(lot);
      return { lot };
    }
    if (op === 'stats') {
      const all = [...(await this.s.list({ prefix: 'lot:' })).values()];
      const by = st => all.filter(l => l.status === st);
      return { open: by('open').length, sold: by('sold').length, cancel: by('cancel').length,
        volume: by('sold').reduce((s, l) => s + l.price, 0), recent: all.sort((a, b) => b.t - a.t).slice(0, 30) };
    }
    if (op === 'claim') {
      const sold = (await this.lots(await this.myKeys(uid))).filter(l => l.status === 'sold' && !l.claimed);
      let coins = 0;
      for (const l of sold) { l.claimed = true; coins += payout(l.price); await this.s.put('lot:' + l.id, l); }
      return { coins, lots: sold };
    }
    throw new Error('Неизвестная операция');
  }
  async notify(lot) {
    if (!this.env.BOT_TOKEN) return;
    try {
      await tg(this.env, 'sendMessage', { chat_id: Number(lot.seller),
        text: `💰 Твой лот купили: ${MARKET_ITEMS[lot.item]} ×${lot.qty} за ${lot.price} 🪙\nЗайди в игру → 📦 → 🤝 Рынок, чтобы забрать ${payout(lot.price)} 🪙 (комиссия 5%).` });
    } catch (e) { console.error(e); }
  }
}

// ---------- Stats (players, visits, payments) for the admin panel ----------
// SQLite-backed Durable Object: one global instance.
const DAY = 86400000;
const dayOf = ms => new Date(ms).toISOString().slice(0, 10);
export class Stats {
  constructor(state, env) {
    this.sql = state.storage.sql; this.env = env;
    this.sql.exec('CREATE TABLE IF NOT EXISTS users(id TEXT PRIMARY KEY, name TEXT, username TEXT, lang TEXT, first INTEGER, last INTEGER, opens INTEGER DEFAULT 0, starts INTEGER DEFAULT 0, ref TEXT)');
    this.sql.exec('CREATE TABLE IF NOT EXISTS visits(day TEXT, uid TEXT, PRIMARY KEY(day, uid))');
    this.sql.exec('CREATE TABLE IF NOT EXISTS payments(charge TEXT PRIMARY KEY, uid TEXT, item TEXT, stars INTEGER, at INTEGER, refunded INTEGER DEFAULT 0)');
    // social: public farm snapshots for the leaderboard and visits, friends, likes, referrals
    this.sql.exec('CREATE TABLE IF NOT EXISTS farms(id TEXT PRIMARY KEY, name TEXT, beauty INTEGER, level INTEGER, snap TEXT, updated INTEGER, likes INTEGER DEFAULT 0, likes_seen INTEGER DEFAULT 0)');
    this.sql.exec('CREATE TABLE IF NOT EXISTS friends(a TEXT, b TEXT, at INTEGER, PRIMARY KEY(a, b))');
    this.sql.exec('CREATE TABLE IF NOT EXISTS likes(day TEXT, src TEXT, dst TEXT, PRIMARY KEY(day, src, dst))');
    for (const c of ['save TEXT', 'save_ts INTEGER DEFAULT 0']) { try { this.sql.exec('ALTER TABLE farms ADD COLUMN ' + c); } catch {} }
    try { this.sql.exec('ALTER TABLE farms ADD COLUMN vip INTEGER DEFAULT 0'); } catch {}
    this.sql.exec('CREATE TABLE IF NOT EXISTS gifts(charge TEXT PRIMARY KEY, to_id TEXT, from_id TEXT, from_name TEXT, item TEXT, at INTEGER, claimed INTEGER DEFAULT 0)');
    this.sql.exec('CREATE TABLE IF NOT EXISTS refs(uid TEXT PRIMARY KEY, referrer TEXT, at INTEGER, gift_new INTEGER DEFAULT 0, paid_ref INTEGER DEFAULT 0)');
  }
  befriend(a, b) {
    if (!a || !b || a === b) return;
    const now = Date.now();
    this.sql.exec('INSERT OR IGNORE INTO friends(a, b, at) VALUES(?,?,?)', a, b, now);
    this.sql.exec('INSERT OR IGNORE INTO friends(a, b, at) VALUES(?,?,?)', b, a, now);
  }
  social(b) {
    const me = String(b.user.id), name = String(b.user.first_name || b.user.username || 'Фермер').slice(0, 32);
    if (b.op === 's_sync') {
      const beauty = Math.max(0, Math.min(1e6, b.beauty | 0)), level = Math.max(1, Math.min(999, b.level | 0));
      const snap = typeof b.snap === 'string' && b.snap.length <= 20000 ? b.snap : null;
      this.sql.exec(`INSERT INTO farms(id, name, beauty, level, snap, updated) VALUES(?,?,?,?,?,?)
        ON CONFLICT(id) DO UPDATE SET name=excluded.name, beauty=excluded.beauty, level=excluded.level, snap=COALESCE(excluded.snap, farms.snap), updated=excluded.updated`,
        me, name, beauty, level, snap, Date.now());
      // full game backup, so progress survives a phone that drops Telegram's local storage
      if (typeof b.save === 'string' && b.save.length <= 300000 && Number(b.saveTs) > 0)
        this.sql.exec('UPDATE farms SET save=?, save_ts=? WHERE id=? AND COALESCE(save_ts, 0)<?', b.save, Number(b.saveTs), me, Number(b.saveTs));
      // a referral counts only if the first time we ever saw this user they came by a friend's link
      const u = this.one('SELECT ref FROM users WHERE id=?', me), m = /^ref_(\d+)$/.exec(u.ref || '');
      if (m && m[1] !== me && this.one('SELECT id FROM users WHERE id=?', m[1]).id) {
        this.sql.exec('INSERT OR IGNORE INTO refs(uid, referrer, at) VALUES(?,?,?)', me, m[1], Date.now());
        this.befriend(me, m[1]);
      }
      this.sql.exec('UPDATE farms SET vip=? WHERE id=?', b.vip ? 1 : 0, me);
      const out = { ok: true, newbieGift: false, refRewards: 0, newLikes: 0, gifts: [] };
      out.gifts = this.rows('SELECT charge, from_name, item FROM gifts WHERE to_id=? AND claimed=0 ORDER BY at LIMIT 20', me);
      for (const g of out.gifts) this.sql.exec('UPDATE gifts SET claimed=1 WHERE charge=?', g.charge);
      const mine = this.one('SELECT * FROM refs WHERE uid=?', me);
      if (mine.uid && !mine.gift_new) {
        this.sql.exec('UPDATE refs SET gift_new=1 WHERE uid=?', me);
        out.newbieGift = true; out.inviter = this.one('SELECT name FROM users WHERE id=?', mine.referrer).name || 'друг';
      }
      // the inviter is rewarded once the friend has really played (level 3+)
      const ready = this.rows('SELECT r.uid FROM refs r JOIN farms f ON f.id=r.uid WHERE r.referrer=? AND r.paid_ref=0 AND f.level>=3', me);
      for (const x of ready) this.sql.exec('UPDATE refs SET paid_ref=1 WHERE uid=?', x.uid);
      out.refRewards = ready.length;
      const f = this.one('SELECT likes, likes_seen FROM farms WHERE id=?', me);
      out.newLikes = Math.max(0, (f.likes || 0) - (f.likes_seen || 0));
      if (out.newLikes) this.sql.exec('UPDATE farms SET likes_seen=likes WHERE id=?', me);
      return out;
    }
    if (b.op === 's_load') {
      const f = this.one('SELECT save, save_ts FROM farms WHERE id=?', me);
      return { save: f.save || null, ts: f.save_ts || 0 };
    }
    if (b.op === 's_top') {
      const cols = 'f.id, f.name, f.beauty, f.level, f.likes, f.vip';
      const rows = b.scope === 'friends'
        ? this.rows(`SELECT ${cols} FROM farms f WHERE f.id=? OR f.id IN (SELECT b FROM friends WHERE a=?) ORDER BY f.beauty DESC LIMIT 100`, me, me)
        : this.rows(`SELECT ${cols} FROM farms f WHERE f.updated>? ORDER BY f.beauty DESC LIMIT 50`, Date.now() - 30 * DAY);
      const my = this.one('SELECT beauty FROM farms WHERE id=?', me);
      const rank = my.beauty == null ? null : 1 + (this.one('SELECT COUNT(*) n FROM farms WHERE beauty>? AND updated>?', my.beauty, Date.now() - 30 * DAY).n || 0);
      const today = dayOf(Date.now()), liked = new Set(this.rows('SELECT dst FROM likes WHERE day=? AND src=?', today, me).map(x => x.dst));
      return { rows: rows.map(x => ({ ...x, me: x.id === me, liked: liked.has(x.id) })), rank, total: this.one('SELECT COUNT(*) n FROM farms WHERE updated>?', Date.now() - 30 * DAY).n || 0 };
    }
    if (b.op === 's_farm') {
      const id = String(b.id || '');
      const f = this.one('SELECT id, name, beauty, level, likes, snap FROM farms WHERE id=?', id);
      if (!f.id) throw new Error('Ферма не найдена');
      if (b.add) this.befriend(me, id);
      f.liked = !!this.one('SELECT dst FROM likes WHERE day=? AND src=? AND dst=?', dayOf(Date.now()), me, id).dst;
      return f;
    }
    if (b.op === 's_like') {
      const id = String(b.id || ''), today = dayOf(Date.now());
      if (id === me) throw new Error('Себе лайк нельзя 🙂');
      if (!this.one('SELECT id FROM farms WHERE id=?', id).id) throw new Error('Ферма не найдена');
      if (this.one('SELECT dst FROM likes WHERE day=? AND src=? AND dst=?', today, me, id).dst) return { ok: true, fresh: false };
      const n = this.one('SELECT COUNT(*) n FROM likes WHERE day=? AND src=?', today, me).n || 0;
      this.sql.exec('INSERT INTO likes(day, src, dst) VALUES(?,?,?)', today, me, id);
      this.sql.exec('UPDATE farms SET likes=likes+1 WHERE id=?', id);
      return { ok: true, fresh: true, rewarded: n < 10 };
    }
    if (b.op === 's_exists') return { ok: !!this.one('SELECT id FROM farms WHERE id=?', String(b.id || '')).id };
    if (b.op === 's_friends') {
      return {
        friends: this.rows(`SELECT f.id, f.name, f.beauty, f.level, f.vip, (SELECT 1 FROM refs r WHERE r.uid=f.id AND r.referrer=?) invited
          FROM farms f WHERE f.id IN (SELECT b FROM friends WHERE a=?) ORDER BY f.beauty DESC LIMIT 100`, me, me),
        invited: this.one('SELECT COUNT(*) n FROM refs WHERE referrer=?', me).n || 0,
      };
    }
    throw new Error('Неизвестная операция');
  }
  async fetch(request) {
    let b; try { b = await request.json(); } catch { return json({ error: 'bad request' }, 400); }
    try { return json(await this.op(b)); } catch (e) { return json({ error: e.message }, 400); }
  }
  rows(q, ...a) { return this.sql.exec(q, ...a).toArray(); }
  one(q, ...a) { return this.rows(q, ...a)[0] || {}; }
  touch(u, kind, ref) {
    const now = Date.now(), id = String(u.id);
    this.sql.exec(`INSERT INTO users(id, name, username, lang, first, last, opens, starts, ref) VALUES(?,?,?,?,?,?,?,?,?)
      ON CONFLICT(id) DO UPDATE SET name=COALESCE(NULLIF(excluded.name, ''), users.name), username=COALESCE(excluded.username, users.username), lang=COALESCE(excluded.lang, users.lang), last=excluded.last,
      opens=users.opens+excluded.opens, starts=users.starts+excluded.starts`,
      id, String(u.first_name || u.name || '').slice(0, 64), u.username ? String(u.username).slice(0, 64) : null, u.language_code || null,
      now, now, kind === 'open' ? 1 : 0, kind === 'start' ? 1 : 0, ref || null);
    this.sql.exec('INSERT OR IGNORE INTO visits(day, uid) VALUES(?, ?)', dayOf(now), id);
  }
  async op(b) {
    if (typeof b.op === 'string' && b.op.startsWith('s_')) return this.social(b);
    if (b.op === 'open' || b.op === 'start') { this.touch(b.user, b.op, b.ref); return { ok: true }; }
    if (b.op === 'pay') {
      this.touch(b.user, 'pay');
      this.sql.exec('INSERT OR IGNORE INTO payments(charge, uid, item, stars, at) VALUES(?,?,?,?,?)', String(b.charge), String(b.user.id), String(b.item), b.stars | 0, Date.now());
      if (b.to) this.sql.exec('INSERT OR IGNORE INTO gifts(charge, to_id, from_id, from_name, item, at) VALUES(?,?,?,?,?,?)',
        String(b.charge), String(b.to), String(b.user.id), String(b.user.first_name || 'Друг').slice(0, 32), String(b.item), Date.now());
      return { ok: true };
    }
    if (b.op === 'refunded') { this.sql.exec('UPDATE payments SET refunded=1 WHERE charge=?', String(b.charge)); return { ok: true }; }
    if (b.op === 'payment') return { p: this.one('SELECT * FROM payments WHERE charge=?', String(b.charge)) };
    if (b.op === 'report') {
      const now = Date.now(), today = dayOf(now), d7 = dayOf(now - 6 * DAY), d30 = dayOf(now - 29 * DAY);
      const cnt = (q, ...a) => this.one(q, ...a).n || 0;
      const paid = 'refunded=0';
      const days = [];
      for (let i = 29; i >= 0; i--) days.push(dayOf(now - i * DAY));
      const dau = Object.fromEntries(this.rows('SELECT day, COUNT(*) n FROM visits WHERE day>=? GROUP BY day', d30).map(r => [r.day, r.n]));
      const neu = Object.fromEntries(this.rows(`SELECT strftime('%Y-%m-%d', first/1000, 'unixepoch') day, COUNT(*) n FROM users WHERE first>=? GROUP BY day`, now - 30 * DAY).map(r => [r.day, r.n]));
      const stars = Object.fromEntries(this.rows(`SELECT strftime('%Y-%m-%d', at/1000, 'unixepoch') day, SUM(stars) n FROM payments WHERE at>=? AND ${paid} GROUP BY day`, now - 30 * DAY).map(r => [r.day, r.n]));
      return {
        users: cnt('SELECT COUNT(*) n FROM users'),
        dau: cnt('SELECT COUNT(*) n FROM visits WHERE day=?', today),
        wau: cnt('SELECT COUNT(DISTINCT uid) n FROM visits WHERE day>=?', d7),
        mau: cnt('SELECT COUNT(DISTINCT uid) n FROM visits WHERE day>=?', d30),
        newToday: cnt('SELECT COUNT(*) n FROM users WHERE first>=?', Date.parse(today)),
        payers: cnt(`SELECT COUNT(DISTINCT uid) n FROM payments WHERE ${paid}`),
        starsToday: cnt(`SELECT COALESCE(SUM(stars),0) n FROM payments WHERE at>=? AND ${paid}`, Date.parse(today)),
        stars30: cnt(`SELECT COALESCE(SUM(stars),0) n FROM payments WHERE at>=? AND ${paid}`, now - 30 * DAY),
        starsAll: cnt(`SELECT COALESCE(SUM(stars),0) n FROM payments WHERE ${paid}`),
        purchases: cnt(`SELECT COUNT(*) n FROM payments WHERE ${paid}`),
        daily: days.map(d => ({ day: d, dau: dau[d] || 0, new: neu[d] || 0, stars: stars[d] || 0 })),
        items: this.rows(`SELECT item, COUNT(*) n, SUM(stars) stars FROM payments WHERE ${paid} GROUP BY item ORDER BY stars DESC`),
        payments: this.rows('SELECT p.*, u.name, u.username FROM payments p LEFT JOIN users u ON u.id=p.uid ORDER BY at DESC LIMIT 100'),
        players: this.rows(`SELECT u.*, (SELECT COALESCE(SUM(stars),0) FROM payments p WHERE p.uid=u.id AND p.refunded=0) spent FROM users u ORDER BY last DESC LIMIT 200`),
      };
    }
    throw new Error('Неизвестная операция');
  }
}
const statsStub = env => env.STATS && env.STATS.get(env.STATS.idFromName('global'));
async function stat(env, body) {
  const st = statsStub(env); if (!st) return null;
  try { const r = await st.fetch('https://stats/op', { method: 'POST', body: JSON.stringify(body) }); return await r.json(); } catch (e) { console.error(e); return null; }
}
async function isAdmin(env, body) {
  if (env.ADMIN_KEY && body && body.key && body.key === env.ADMIN_KEY) return true;
  if (!env.BOT_TOKEN || !body || !body.initData) return false;
  const u = await checkInitData(body.initData, env.BOT_TOKEN);
  return !!u && adminIds(env).includes(String(u.id));
}
const adminIds = env => String(env.ADMIN_IDS || '').split(/[\s,]+/).filter(Boolean);

const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json' } });

async function secretFor(token) {
  const data = new TextEncoder().encode('gryadka:' + token);
  const hash = await crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(hash)].map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 48);
}

async function tg(env, method, body) {
  const r = await fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/${method}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
  return r.json();
}

function keyboard(gameUrl, botName) {
  const link = `https://t.me/${botName}/play`;
  const share = `https://t.me/share/url?url=${encodeURIComponent(link)}&text=${encodeURIComponent('🌱 Залетай ко мне на Грядку — у кого огород красивее?')}`;
  return {
    inline_keyboard: [
      [{ text: '🌱 Играть', web_app: { url: gameUrl } }],
      [{ text: '👥 Позвать друга', url: share }],
    ],
  };
}

async function handleUpdate(update, env, origin) {
  if (update.pre_checkout_query) {
    const q = update.pre_checkout_query;
    let pl = {}; try { pl = JSON.parse(q.invoice_payload) || {}; } catch {}
    await tg(env, 'answerPreCheckoutQuery', priceOk(pl.id, q.total_amount)
      ? { pre_checkout_query_id: q.id, ok: true }
      : { pre_checkout_query_id: q.id, ok: false, error_message: 'Товар не найден, попробуй ещё раз из игры' });
    return;
  }
  const msg = update.message;
  if (!msg || !msg.chat) return;
  const botName = env.BOT_USERNAME || 'GryadkaGame_bot';
  if (msg.successful_payment) {
    const sp = msg.successful_payment;
    let pl = {}; try { pl = JSON.parse(sp.invoice_payload) || {}; } catch {}
    const id = pl.id, to = pl.to ? String(pl.to) : null, from = msg.from || { id: msg.chat.id };
    await stat(env, { op: 'pay', user: from, item: id || '?', stars: sp.total_amount, charge: sp.telegram_payment_charge_id, to });
    const item = CATALOG[id];
    if (to) {
      await tg(env, 'sendMessage', { chat_id: msg.chat.id, text: `🎁 Подарок${item ? ` «${item.title}»` : ''} отправлен! Друг получит его, когда зайдёт в игру.`, reply_markup: keyboard(origin + '/', botName) });
      try { await tg(env, 'sendMessage', { chat_id: Number(to), text: `🎁 ${String(from.first_name || 'Друг').slice(0, 32)} прислал(а) тебе подарок${item ? ` «${item.title}»` : ''}! Заходи забрать 👇`, reply_markup: keyboard(origin + '/', botName) }); } catch {}
    } else {
      await tg(env, 'sendMessage', { chat_id: msg.chat.id, text: `✨ Спасибо за покупку${item ? ` «${item.title}»` : ''}! Она уже в игре.`, reply_markup: keyboard(origin + '/', botName) });
    }
    return;
  }
  const text = (msg.text || '').trim();
  if (text.startsWith('/paysupport') || text.startsWith('/terms')) {
    await tg(env, 'sendMessage', { chat_id: msg.chat.id, parse_mode: 'HTML', text: text.startsWith('/terms')
      ? '📄 <b>Условия</b>\nПокупки за Telegram Stars дают внутриигровые предметы и бонусы. Они не имеют денежной ценности и не обмениваются на деньги. VIP действует 30 дней с момента покупки и не продлевается автоматически. Прогресс и покупки хранятся в твоём аккаунте Telegram.'
      : '🛟 <b>Помощь с оплатой</b>\nОпиши проблему одним сообщением: что купил, когда, и что пошло не так. ' + (env.SUPPORT_CONTACT ? 'Или напиши: ' + env.SUPPORT_CONTACT : 'Мы ответим здесь же.') });
    return;
  }
  if (text.startsWith('/admin')) {
    const uid = String((msg.from || {}).id || msg.chat.id);
    if (adminIds(env).includes(uid)) {
      await tg(env, 'sendMessage', { chat_id: msg.chat.id, text: '📊 Админ-панель', reply_markup: { inline_keyboard: [[{ text: '📊 Открыть админку', web_app: { url: origin + '/admin' } }]] } });
    } else {
      await tg(env, 'sendMessage', { chat_id: msg.chat.id, parse_mode: 'HTML', text: `Твой Telegram ID: <code>${uid}</code>\nЧтобы стать админом, владелец бота добавляет его в Cloudflare в переменную ADMIN_IDS.` });
    }
    return;
  }
  const isStart = text.startsWith('/start') || text.startsWith('/help') || text.startsWith('/play');
  if (isStart && msg.from) await stat(env, { op: 'start', user: msg.from, ref: text.split(' ')[1] || null });
  await tg(env, 'sendMessage', {
    chat_id: msg.chat.id,
    text: isStart ? WELCOME : 'Я бот игры «Грядка» 🌱 Нажми «Играть», чтобы открыть ферму 👇',
    parse_mode: 'HTML',
    reply_markup: keyboard(origin + '/', botName),
  });
}

export default {
  async fetch(request, env) {
    // Tolerate a mistyped secret name (BOT-TOKEN, bot_token, " BOT_TOKEN", TOKEN) and stray spaces in the value.
    if (!env.BOT_TOKEN || /\s/.test(env.BOT_TOKEN)) {
      const k = Object.keys(env).find(k => /^\s*(bot[\s_-]*)?token\s*:?\s*$/i.test(k) && typeof env[k] === 'string');
      const v = k && String(env[k]).trim().replace(/^bot/i, '');
      if (v && /^\d+:[\w-]{20,}$/.test(v)) env = { ...env, BOT_TOKEN: v };
    }
    const url = new URL(request.url);
    const origin = url.origin;

    if (url.pathname === '/tg-webhook') {
      if (request.method !== 'POST' || !env.BOT_TOKEN) return new Response('no', { status: 403 });
      const expected = await secretFor(env.BOT_TOKEN);
      if (request.headers.get('x-telegram-bot-api-secret-token') !== expected) return new Response('forbidden', { status: 403 });
      try { await handleUpdate(await request.json(), env, origin); } catch (e) { console.error(e); }
      return new Response('ok');
    }

    if (url.pathname === '/api/invoice' && request.method === 'POST') {
      if (!env.BOT_TOKEN) return json({ error: 'Бот ещё не подключён' }, 503);
      let body; try { body = await request.json(); } catch { return json({ error: 'bad request' }, 400); }
      const item = CATALOG[body.id];
      if (!item) return json({ error: 'Нет такого товара' }, 404);
      const user = await checkInitData(body.initData, env.BOT_TOKEN);
      if (!user) return json({ error: 'Открой игру через Telegram' }, 401);
      if (item.until && utcDay() >= item.until) return json({ error: 'Это предложение уже закончилось' }, 410);
      const deal = !!body.deal && dealOf() === body.id;
      const price = deal ? half(item.price) : item.price;
      let to = null;
      if (body.to != null) {
        to = String(body.to);
        if (!GIFTABLE.includes(body.id) || !/^\d{1,15}$/.test(to) || to === String(user.id)) return json({ error: 'Это нельзя подарить' }, 400);
        const f = await stat(env, { op: 's_exists', user, id: to });
        if (!f || !f.ok) return json({ error: 'Друг ещё не открывал игру' }, 404);
      }
      const inv = {
        title: to ? '🎁 ' + item.title + ' в подарок' : item.title, description: item.desc,
        payload: JSON.stringify(to ? { id: body.id, u: user.id, p: price, to } : { id: body.id, u: user.id, p: price }),
        provider_token: '', currency: 'XTR', prices: [{ label: item.title, amount: price }],
      };
      const r = await tg(env, 'createInvoiceLink', inv);
      return r.ok ? json({ link: r.result }) : json({ error: r.description || 'Telegram error' }, 502);
    }

    if (url.pathname === '/api/hello' && request.method === 'POST') {
      if (!env.BOT_TOKEN) return json({ ok: false });
      let body; try { body = await request.json(); } catch { return json({ ok: false }, 400); }
      const user = await checkInitData(body.initData, env.BOT_TOKEN);
      if (!user) return json({ ok: false }, 401);
      await stat(env, { op: 'open', user, ref: new URLSearchParams(body.initData).get('start_param') });
      return json({ ok: true });
    }

    if (url.pathname === '/api/admin' && request.method === 'POST') {
      let body; try { body = await request.json(); } catch { return json({ error: 'bad request' }, 400); }
      if (!(await isAdmin(env, body))) return json({ error: 'Нет доступа' }, 403);
      if (body.op === 'refund') {
        const p = (await stat(env, { op: 'payment', charge: body.charge }) || {}).p;
        if (!p || !p.charge) return json({ error: 'Платёж не найден' }, 404);
        if (p.refunded) return json({ error: 'Уже возвращён' }, 400);
        const r = await tg(env, 'refundStarPayment', { user_id: Number(p.uid), telegram_payment_charge_id: p.charge });
        if (!r.ok) return json({ error: r.description || 'Telegram отказал' }, 502);
        await stat(env, { op: 'refunded', charge: p.charge });
        return json({ ok: true });
      }
      const report = await stat(env, { op: 'report' });
      let market = null;
      if (env.MARKET) { try { market = await (await env.MARKET.get(env.MARKET.idFromName('global')).fetch('https://market/op', { method: 'POST', body: JSON.stringify({ op: 'stats', user: { id: 'admin' } }) })).json(); } catch (e) { console.error(e); } }
      let balance = null;
      if (env.BOT_TOKEN) { try { const r = await tg(env, 'getMyStarBalance', {}); if (r.ok) balance = r.result.amount; } catch {} }
      return json({ report, market, balance, catalog: Object.fromEntries(Object.entries(CATALOG).map(([k, v]) => [k, v.title])) });
    }

    if (url.pathname === '/api/market' && request.method === 'POST') {
      if (!env.BOT_TOKEN || !env.MARKET) return json({ error: 'Рынок ещё не подключён' }, 503);
      let body; try { body = await request.json(); } catch { return json({ error: 'bad request' }, 400); }
      const user = await checkInitData(body.initData, env.BOT_TOKEN);
      if (!user) return json({ error: 'Открой игру через Telegram' }, 401);
      const { op, id, item, qty, price } = body;
      if (!['list', 'get', 'post', 'buy', 'cancel', 'claim'].includes(op)) return json({ error: 'Неизвестная операция' }, 400);
      const stub = env.MARKET.get(env.MARKET.idFromName('global'));
      return stub.fetch('https://market/op', { method: 'POST', body: JSON.stringify({ op, id, item, qty, price, user: { id: user.id, name: user.first_name || user.username || 'Фермер' } }) });
    }

    if (url.pathname === '/api/social' && request.method === 'POST') {
      if (!env.BOT_TOKEN || !env.STATS) return json({ error: 'Рейтинг ещё не подключён' }, 503);
      let body; try { body = await request.json(); } catch { return json({ error: 'bad request' }, 400); }
      const user = await checkInitData(body.initData, env.BOT_TOKEN);
      if (!user) return json({ error: 'Открой игру через Telegram' }, 401);
      const ops = { load: 's_load', sync: 's_sync', top: 's_top', farm: 's_farm', like: 's_like', friends: 's_friends' };
      if (!ops[body.op]) return json({ error: 'Неизвестная операция' }, 400);
      const st = statsStub(env);
      const r = await st.fetch('https://stats/op', { method: 'POST', body: JSON.stringify({ ...body, initData: undefined, op: ops[body.op],
        user: { id: user.id, first_name: user.first_name, username: user.username } }) });
      return new Response(r.body, { status: r.status, headers: { 'content-type': 'application/json' } });
    }

    if (url.pathname === '/tg-status') {
      if (!env.BOT_TOKEN) return json({ error: 'BOT_TOKEN не задан', variable_names_worker_sees: Object.keys(env).filter(k => typeof env[k] === 'string') }, 500);
      const info = await tg(env, 'getWebhookInfo', {});
      const me = await tg(env, 'getMe', {});
      const r = info.result || {};
      return json({ bot: me.result && me.result.username, webhook_url: r.url, pending_updates: r.pending_update_count,
        last_error: r.last_error_message || null, last_error_at: r.last_error_date ? new Date(r.last_error_date * 1000).toISOString() : null,
        allowed_updates: r.allowed_updates });
    }

    if (url.pathname === '/tg-setup') {
      if (!env.BOT_TOKEN) {
        return new Response('BOT_TOKEN не задан. Добавь секрет BOT_TOKEN в Cloudflare: Settings → Variables and Secrets.', { status: 500, headers: { 'content-type': 'text/plain; charset=utf-8' } });
      }
      const results = {
        webhook: await tg(env, 'setWebhook', { url: origin + '/tg-webhook', secret_token: await secretFor(env.BOT_TOKEN), allowed_updates: ['message', 'pre_checkout_query'] }),
        menu: await tg(env, 'setChatMenuButton', { menu_button: { type: 'web_app', text: '🌱 Играть', web_app: { url: origin + '/' } } }),
        commands: await tg(env, 'setMyCommands', { commands: [{ command: 'start', description: 'Открыть ферму' }, { command: 'paysupport', description: 'Помощь с оплатой' }, { command: 'terms', description: 'Условия покупок' }] }),
      };
      const ok = Object.values(results).every(r => r && r.ok);
      return new Response((ok ? '✅ Бот подключён! Напиши ему /start в Telegram.\n\n' : '❌ Что-то пошло не так:\n\n') + JSON.stringify(results, null, 2),
        { headers: { 'content-type': 'text/plain; charset=utf-8' } });
    }

    const res = await env.ASSETS.fetch(request);
    // Telegram's webview caches pages hard: make the game page always check for a new version
    if ((res.headers.get('content-type') || '').includes('text/html')) {
      const r2 = new Response(res.body, res);
      r2.headers.set('cache-control', 'no-cache, must-revalidate');
      return r2;
    }
    return res;
  },
};
