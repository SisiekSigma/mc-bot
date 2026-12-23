const mineflayer = require('mineflayer');

function startBot() {
  const bot = mineflayer.createBot({
    host: 'waryfish.aternos.host',
    port: 17565,
    username: 'SisiekPL',
    auth: 'offline',
    version: false
  });

  bot.on('spawn', () => {
    console.log('Bot wszedł na serwer goat.aternos.host:17565');

    setInterval(() => {
      bot.setControlState('jump', true);
      setTimeout(() => bot.setControlState('jump', false), 500);
      bot.look(Math.random() * Math.PI * 2, 0);
    }, 15000);
  });

  bot.on('kicked', (reason) => {
    console.log('Wyrzucono z serwera:', reason);
  });

  bot.on('error', (err) => {
    console.log('Błąd połączenia:', err.message);
  });

  bot.on('end', () => {
    console.log('Rozłączono. Ponowne łączenie za 10 sekund...');
    setTimeout(startBot, 10000);
  });
}

startBot();
