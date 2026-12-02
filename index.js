const mineflayer = require('mineflayer');
const express = require('express');

const app = express();
app.get('/', (req, res) => res.send('Zbychu_Andrzej23 jest online!'));
app.listen(process.env.PORT || 3000, () => {
  console.log('Serwer WWW wystartowal, uruchamiam Zbychu_Andrzej23...');
  setTimeout(startBot, 10000);
});

const config = {
  host: '149.86.227.106',
  port: 50456,
  username: 'Zbychu_Andrzej23',
  version: '1.20.1',
  physicsEnabled: false,
  hideErrors: true,
  checkTimeoutInterval: 180000
};

let reconnectTimer = null;
let activityInterval = null;
let zatrzymajNaStale = false;

function zaplanujRestart() {
  if (activityInterval) {
    clearInterval(activityInterval);
    activityInterval = null;
  }
  if (zatrzymajNaStale || reconnectTimer) return;
  console.log('Ponowne polaczenie za 20 sekund...');
  reconnectTimer = setTimeout(() => {
    reconnectTimer = null;
    startBot();
  }, 20000);
}

function startBot() {
  if (zatrzymajNaStale) return;
  console.log('Proba polaczenia jako ' + config.username);
  const bot = mineflayer.createBot(config);

  bot.on('spawn', () => {
    console.log('SUKCES! ' + config.username + ' wszedl na serwer i stoi stabilnie!');
    if (activityInterval) clearInterval(activityInterval);
    // Co 4 sekundy wysyla lekki pakiet ruchu/reki, zeby utrzymac zywe polaczenie TCP
    activityInterval = setInterval(() => {
      if (!bot.entity) return;
      bot.swingArm('right');
      bot.look(bot.entity.yaw + 0.1, 0, true);
    }, 4000);
  });

  bot.on('kicked', (reason) => {
    const tekst = JSON.stringify(reason);
    console.log('Wyrzucono bota:', tekst);
    if (tekst.includes('another location') || tekst.includes('already') || tekst.includes('logged in')) {
      zatrzymajNaStale = true;
    }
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
