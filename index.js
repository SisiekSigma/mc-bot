const mc = require('minecraft-protocol');
const express = require('express');

const app = express();
app.get('/', (req, res) => res.send('Zbychu_Andrzej23 jest online 24/7!'));
app.listen(process.env.PORT || 3000);

const config = {
  host: '149.86.227.106',
  port: 50456,
  username: 'Zbychu_Andrzej23',
  version: '1.20.1',
  hideErrors: true
};

let polaczony = false;

// Co 15 sekund sprawdza listę graczy na serwerze - wchodzi ZAWSZE, jeśli nie ma jeszcze Zbychu_Andrzej23!
setInterval(() => {
  if (polaczony) return;

  mc.ping({ host: config.host, port: config.port, version: config.version }, (err, res) => {
    if (err) {
      console.log('Serwer offline lub brak odpowiedzi ping:', err.message);
      return;
    }

    const listaGraczy = (res.players && res.players.sample) ? res.players.sample : [];
    const botJuzJest = listaGraczy.some(gracz => gracz.name === config.username);

    if (botJuzJest) {
      console.log(config.username + ' jest juz na serwerze - czekam.');
    } else {
      polaczBota();
    }
  });
}, 15000);

function polaczBota() {
  if (polaczony) return;
  polaczony = true;
  console.log('Wchodze na serwer jako ' + config.username + '...');

  const client = mc.createClient(config);

  client.on('login', () => {
    console.log('SUKCES! ' + config.username + ' wszedl i zostaje na serwerze 24/7!');
  });

  client.on('kick_disconnect', (packet) => {
    console.log('Wyrzucono:', packet.reason);
    polaczony = false;
  });

  client.on('disconnect', (packet) => {
    console.log('Rozlaczono:', packet.reason);
    polaczony = false;
  });

  client.on('end', () => {
    console.log('Rozlaczono z serwerem.');
    polaczony = false;
  });

  client.on('error', (err) => {
    console.log('Blad:', err.message);
    polaczony = false;
  });
}
