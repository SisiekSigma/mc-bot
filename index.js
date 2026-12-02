const mc = require('minecraft-protocol');
const express = require('express');

const app = express();
app.get('/', (req, res) => res.send('Zbychu_Andrzej23 jest online 24/7!'));
app.listen(process.env.PORT || 3000, () => {
  console.log('Serwer WWW dziala!');
});

const config = {
  host: '149.86.227.106',
  port: 50456,
  username: 'Zbychu_Andrzej23',
  version: '1.20.1',
  hideErrors: true
};

let aktywnyKlient = null;
let reconnectTimer = null;

function zaplanujRestart(sekundy) {
  if (reconnectTimer) return;
  console.log('Ponowne polaczenie za ' + sekundy + 's...');
  reconnectTimer = setTimeout(() => {
    reconnectTimer = null;
    startBot();
  }, sekundy * 1000);
}

function startBot() {
  // Zawsze zamyka poprzedni klient przed otwarciem nowego - zero duplicate_login!
  if (aktywnyKlient) {
    try {
      aktywnyKlient.removeAllListeners();
      aktywnyKlient.end();
    } catch (e) {}
    aktywnyKlient = null;
  }

  console.log('Laczenie jako ' + config.username + '...');
  const client = mc.createClient(config);
  aktywnyKlient = client;

  client.on('login', () => {
    console.log('SUKCES! ' + config.username + ' zalogowany i stoi stabilnie!');
  });

  client.on('kick_disconnect', (packet) => {
    console.log('Wyrzucono:', packet.reason);
    zaplanujRestart(35);
  });

  client.on('disconnect', (packet) => {
    console.log('Rozlaczono:', packet.reason);
    zaplanujRestart(35);
  });

  client.on('end', () => {
    console.log('Polaczenie zakonczone.');
    zaplanujRestart(35);
  });

  client.on('error', (err) => {
    console.log('Blad:', err.message);
    zaplanujRestart(35);
  });
}

// Uruchamia bota dokladnie RAZ 15 sekund po starcie serwera
setTimeout(startBot, 15000);
