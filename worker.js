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
  const msg = update.message;
  if (!msg || !msg.chat) return;
  const botName = env.BOT_USERNAME || 'GryadkaGame_bot';
  const text = (msg.text || '').trim();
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

    if (url.pathname === '/tg-setup') {
      if (!env.BOT_TOKEN) {
        return new Response('BOT_TOKEN не задан. Добавь секрет BOT_TOKEN в Cloudflare: Settings → Variables and Secrets.', { status: 500, headers: { 'content-type': 'text/plain; charset=utf-8' } });
      }
      const results = {
        webhook: await tg(env, 'setWebhook', { url: origin + '/tg-webhook', secret_token: await secretFor(env.BOT_TOKEN), allowed_updates: ['message'] }),
        menu: await tg(env, 'setChatMenuButton', { menu_button: { type: 'web_app', text: '🌱 Играть', web_app: { url: origin + '/' } } }),
        commands: await tg(env, 'setMyCommands', { commands: [{ command: 'start', description: 'Открыть ферму' }] }),
      };
      const ok = Object.values(results).every(r => r && r.ok);
      return new Response((ok ? '✅ Бот подключён! Напиши ему /start в Telegram.\n\n' : '❌ Что-то пошло не так:\n\n') + JSON.stringify(results, null, 2),
        { headers: { 'content-type': 'text/plain; charset=utf-8' } });
    }

    return env.ASSETS.fetch(request);
  },
};
