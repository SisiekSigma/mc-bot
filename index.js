const mineflayer = require('mineflayer');
const express = require('express');

const app = express();
app.get('/', (req, res) => res.send('Zbychowy_Andrzej23 jest online!'));
app.listen(process.env.PORT || 3000, () => {
  console.log('Serwer WWW wystartowal, uruchamiam Zbychowy_Andrzej23...');
  // Czeka 12 sekund przy starcie, az stara wersja z Render zdazy sie wylaczyc
  setTimeout(startBot, 12000);
});

const config = {
  host: '149.86.227.106',
  port: 50456,
  username: 'Zbychu_Andrzej23', // dokładnie 16 znaków (maksymalny limit Minecrafta!)
  version: '1.20.1',
  hideErrors: true,
  checkTimeoutInterval: 120000
};


let reconnectTimer = null;
let zatrzymajNaStale = false;

function zaplanujRestart() {
  if (zatrzymajNaStale || reconnectTimer) return;
  console.log('Ponowne polaczenie za 30 sekund...');
  reconnectTimer = setTimeout(() => {
    reconnectTimer = null;
    startBot();
  }, 30000);
}

function startBot() {
  if (zatrzymajNaStale) return;
  console.log('Proba polaczenia jako ' + config.username);
  const bot = mineflayer.createBot(config);

  bot.on('spawn', () => {
    console.log('SUKCES! ' + config.username + ' wszedl na serwer i zostaje!');
    // Delikatne poruszenie glowa co 25 sekund (nie wyrzuci za AFK i nie przeciazy polaczenia)
    setInterval(() => {
      if (!bot.entity) return;
      bot.look(Math.random() * Math.PI * 2, 0);
    }, 25000);
  });

  bot.on('kicked', (reason) => {
    const tekst = JSON.stringify(reason);
    console.log('Wyrzucono bota:', tekst);
    // Jeśli serwer wyrzucił, bo nowsza instancja bota już weszła -> ta stara się całkowicie wyłącza!
    if (tekst.includes('another location') || tekst.includes('already') || tekst.includes('logged in')) {
      console.log('Nowsza instancja przejela bota - wylaczam stara.');
      zatrzymajNaStale = true;
    }
  });

  bot.on('end', () => {
    console.log('Rozlaczono.');
    zaplanujRestart();
  });

  bot.on('error', (err) => {
    console.log('Blad polaczenia:', err.message);
    zaplanujRestart();
  });
}
