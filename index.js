const mineflayer = require('mineflayer');

function startBot() {
  const bot = mineflayer.createBot({
    host: 'sigmy_z_osiedla.aternos.me',
    port: 25565,
    username: 'SisiekPL',
    auth: 'offline',
    version: false // automatycznie wykryje wersję serwera
  });

  bot.on('spawn', () => {
    console.log('Bot wszedł na serwer sigmy_z_osiedla.aternos.me');

    // Anty-AFK: skakanie i obrót co 15 sekund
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
