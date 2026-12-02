const mc = require('minecraft-protocol');
const express = require('express');

const app = express();
app.get('/', (req, res) => res.send('Zbychu_Andrzej23 jest online 24/7!'));
app.listen(process.env.PORT || 3000, () => {
  console.log('Serwer WWW dziala, uruchamiam lekkiego klienta MC...');
  setTimeout(startBot, 10000);
});

const config = {
  host: '149.86.227.106',
  port: 50456,
  username: 'Zbychu_Andrzej23',
  version: '1.20.1',
  hideErrors: true
};

let reconnectTimer = null;

function zaplanujRestart() {
  if (reconnectTimer) return;
  console.log('Ponowne polaczenie za 20 sekund...');
  reconnectTimer = setTimeout(() => {
    reconnectTimer = null;
    startBot();
  }, 20000);
}

function startBot() {
  console.log('Laczenie jako ' + config.username + '...');
  const client = mc.createClient(config);

  client.on('login', () => {
    console.log('SUKCES! ' + config.username + ' zalogowany i stoi stabilnie bez parsowania pakietow!');
  });

  client.on('kick_disconnect', (packet) => {
    console.log('Wyrzucono:', packet.reason);
  });

  client.on('disconnect', (packet) => {
    console.log('Rozlaczono:', packet.reason);
  });

  client.on('end', () => {
    console.log('Polaczenie zakonczone.');
    zaplanujRestart();
  });

  client.on('error', (err) => {
    console.log('Blad:', err.message);
    zaplanujRestart();
  });
}
