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
  gold_pig:     { title: 'Золотой поросёнок',     desc: 'Взрослая золотая свинья, находит по 2 трюфеля', price: 30 },
  outfit_forest:{ title: 'Наряд «Лесник»',        desc: 'Зелёная шляпа и комбинезон', price: 20 },
  outfit_cowboy:{ title: 'Наряд «Ковбой»',        desc: 'Ковбойская шляпа и джинсовый костюм', price: 20 },
  outfit_gold:  { title: 'Наряд «Золотой фермер»',desc: 'Золотой костюм с блеском', price: 50 },
  decor_sak:    { title: 'Сакура',                desc: 'Цветущее дерево, +15 красоты', price: 10 },
  decor_peach:  { title: 'Персиковое дерево',     desc: 'Даёт персики, +14 красоты', price: 15 },
  decor_fount:  { title: 'Фонтан',                desc: 'Фонтан для участка, +30 красоты', price: 25 },
  vip:          { title: 'VIP-фермер на 30 дней', desc: 'Энергия 50 и вдвое быстрее, корзина +4, корона в рейтинге, ежедневный подарок', price: 150 },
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
    let id = null; try { id = JSON.parse(q.invoice_payload).id; } catch {}
    const item = CATALOG[id];
    await tg(env, 'answerPreCheckoutQuery', item && item.price === q.total_amount
      ? { pre_checkout_query_id: q.id, ok: true }
      : { pre_checkout_query_id: q.id, ok: false, error_message: 'Товар не найден, попробуй ещё раз из игры' });
    return;
  }
  const msg = update.message;
  if (!msg || !msg.chat) return;
  const botName = env.BOT_USERNAME || 'GryadkaGame_bot';
  if (msg.successful_payment) {
    let id = null; try { id = JSON.parse(msg.successful_payment.invoice_payload).id; } catch {}
    const item = CATALOG[id];
    await tg(env, 'sendMessage', { chat_id: msg.chat.id, text: `✨ Спасибо за покупку${item ? ` «${item.title}»` : ''}! Она уже в игре.`, reply_markup: keyboard(origin + '/', botName) });
    return;
  }
  const text = (msg.text || '').trim();
  if (text.startsWith('/paysupport') || text.startsWith('/terms')) {
    await tg(env, 'sendMessage', { chat_id: msg.chat.id, parse_mode: 'HTML', text: text.startsWith('/terms')
      ? '📄 <b>Условия</b>\nПокупки за Telegram Stars дают внутриигровые предметы и бонусы. Они не имеют денежной ценности и не обмениваются на деньги. VIP действует 30 дней с момента покупки и не продлевается автоматически. Прогресс и покупки хранятся в твоём аккаунте Telegram.'
      : '🛟 <b>Помощь с оплатой</b>\nОпиши проблему одним сообщением: что купил, когда, и что пошло не так. ' + (env.SUPPORT_CONTACT ? 'Или напиши: ' + env.SUPPORT_CONTACT : 'Мы ответим здесь же.') });
    return;
  }
  const isStart = text.startsWith('/start') || text.startsWith('/help') || text.startsWith('/play');
  await tg(env, 'sendMessage', {
    chat_id: msg.chat.id,
    text: isStart ? WELCOME : 'Я бот игры «Грядка» 🌱 Нажми «Играть», чтобы открыть ферму 👇',
    parse_mode: 'HTML',
    reply_markup: keyboard(origin + '/', botName),
  });
}

export default {
  async fetch(request, env) {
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
      const inv = {
        title: item.title, description: item.desc,
        payload: JSON.stringify({ id: body.id, u: user.id }),
        provider_token: '', currency: 'XTR', prices: [{ label: item.title, amount: item.price }],
      };
      const r = await tg(env, 'createInvoiceLink', inv);
      return r.ok ? json({ link: r.result }) : json({ error: r.description || 'Telegram error' }, 502);
    }

    if (url.pathname === '/tg-status') {
      if (!env.BOT_TOKEN) return json({ error: 'BOT_TOKEN не задан' }, 500);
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

    return env.ASSETS.fetch(request);
  },
};
