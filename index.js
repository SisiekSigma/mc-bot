const express = require('express');
const mineflayer = require('mineflayer');

const app = express();
const PORT = process.env.PORT || 3000;

app.get('/', (req, res) => res.send('Bot SisiekPL działa!'));
app.listen(PORT, () => console.log(`Serwer WWW nasłuchuje na porcie ${PORT}`));

let bot = null;
let reconnectTimer = null;

function startBot() {
  if (reconnectTimer) {
    clearTimeout(reconnectTimer);
    reconnectTimer = null;
  }

  bot = mineflayer.createBot({
    host: 'waryfish.aternos.host',
    port: 17565, // upewnij się, że to aktualny port z Aternos -> Połącz
    username: 'SisiekPL',
    auth: 'offline',
    version: '1.21.11'
  });

  bot.once('spawn', () => {
    console.log('Bot wszedł na serwer!');

    const afkInterval = setInterval(() => {
      if (!bot || !bot.entity) return;
      bot.setControlState('jump', true);
      setTimeout(() => {
        if (bot) bot.setControlState('jump', false);
      }, 500);
      bot.look(Math.random() * Math.PI * 2, 0);
    }, 15000);

    bot.once('end', () => clearInterval(afkInterval));
  });

  bot.on('kicked', (reason) => {
    console.log('Wyrzucono z serwera:', reason);
  });

  bot.on('error', (err) => {
    console.log('Błąd:', err.message);
  });

  bot.once('end', () => {
    console.log('Rozłączono. Ponowne łączenie za 15 sekund...');
    reconnectTimer = setTimeout(startBot, 15000);
  });
}

startBot();
