const mineflayer = require('mineflayer');
const express = require('express');

const app = express();
app.get('/', (req, res) => res.send('Bot AFK dziala!'));
app.listen(process.env.PORT || 3000, () => {
  console.log('Serwer WWW wystartowal, lacze z Minecraftem...');
  setTimeout(startBot, 5000);
});

const config = {
  host: '149.86.227.106',
  port: 50456,
  username: 'BotAFK_247',
  version: '1.21.4'
};

let reconnectTimer = null;

function zaplanujRestart() {
  if (reconnectTimer) return;
  console.log('Ponowne polaczenie za 25 sekund...');
  reconnectTimer = setTimeout(() => {
    reconnectTimer = null;
    startBot();
  }, 25000);
}

function startBot() {
  console.log('Proba polaczenia z ' + config.host + ':' + config.port);
  const bot = mineflayer.createBot(config);

  bot.on('login', () => {
    console.log('Bot zalogowany do sieci! Czekam na zaladowanie swiata (spawn)...');
  });

  bot.on('message', (msg) => {
    console.log('[CZAT]:', msg.toString());
  });

  bot.on('spawn', () => {
    console.log('SUKCES! Bot wszedl na serwer!');
    setInterval(() => {
      if (!bot.entity) return;
      bot.setControlState('jump', true);
      setTimeout(() => bot.setControlState('jump', false), 300);
      bot.look(Math.random() * Math.PI * 2, 0);
    }, 15000);
  });

  bot.on('kicked', (reason) => {
    console.log('Wyrzucono bota:', reason);
  });

  bot.on('end', (reason) => {
    console.log('Rozlaczono:', reason);
    zaplanujRestart();
  });

  bot.on('error', (err) => {
    console.log('Blad polaczenia:', err.message);
    zaplanujRestart();
  });
}
