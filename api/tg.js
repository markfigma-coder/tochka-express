// Пересылка вебхука Telegram на бота курса (REG.RU):
// напрямую Telegram до российского хостинга часто не достукивается (таймаут).
export const config = { maxDuration: 30 };

const TARGET = 'https://tochka.southdev.ru/app/api/bot.php';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(200).send('ok');
    return;
  }
  const secret = req.headers['x-telegram-bot-api-secret-token'] || '';
  const body = typeof req.body === 'string' ? req.body : JSON.stringify(req.body || {});
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const r = await fetch(TARGET, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Telegram-Bot-Api-Secret-Token': secret },
        body,
        signal: AbortSignal.timeout(12000),
      });
      res.status(r.status === 403 ? 403 : 200).send('ok');
      return;
    } catch (e) {
      if (attempt === 1) res.status(502).send('upstream');
    }
  }
}
