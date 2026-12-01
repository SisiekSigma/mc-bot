const mineflayer = require('mineflayer');
const express = require('express');

const app = express();
app.get('/', (req, res) => res.send('Bot AFK dziala!'));
app.listen(process.env.PORT || 3000);

const config = {
  host: 'sigmyzosiedla.play-mc.fun', // np. 's1.cloudy.pl' (bez portu!)
  port: 50456,                     // wpisz swój port (liczba po dwukropku!)
  username: 'BotAFK_247',
  version: '1.21.11'
};

function startBot() {
  const bot = mineflayer.createBot(config);

  bot.on('spawn', () => {
    console.log('Bot wszedl na serwer!');
    setInterval(() => {
      if (!bot.entity) return;
      bot.setControlState('jump', true);
      setTimeout(() => bot.setControlState('jump', false), 300);
      bot.look(Math.random() * Math.PI * 2, 0);
    }, 15000);
  });

  bot.on('end', () => {
    console.log('Rozlaczono. Ponowne polaczenie za 10s...');
    setTimeout(startBot, 10000);
  });

  bot.on('error', (err) => {
    console.log('Blad:', err.message);
  });
}

startBot();
