const mc = require('minecraft-protocol');
const express = require('express');

const app = express();
app.get('/', (req, res) => res.send('Bot czuwa 24/7!'));
app.listen(process.env.PORT || 3000);

const config = {
  host: '149.86.227.106',
  port: 50456,
  username: 'Zbychu_Andrzej23',
  version: '1.20.1',
  hideErrors: true
};

let polaczony = false;

// Co 20 sekund sprawdza pingiem, czy na serwerze jest gracz - wchodzi TYLKO gdy serwer jest pusty (0 graczy)!
setInterval(() => {
  if (polaczony) return;

  mc.ping({ host: config.host, port: config.port, version: config.version }, (err, res) => {
    if (err) {
      console.log('Serwer offline lub brak odpowiedzi ping:', err.message);
      return;
    }
    const online = res.players ? res.players.online : 0;
    console.log('Sprawdzam serwer... Graczy online: ' + online);

    // Wchodzi TYLKO wtedy, gdy na serwerze jest 0 graczy (nie ma zadnej kopii bota!)
    if (online === 0) {
      polaczBota();
    }
  });
}, 20000);

function polaczBota() {
  if (polaczony) return;
  polaczony = true;
  console.log('Serwer pusty! Wchodze jako ' + config.username + '...');

  const client = mc.createClient(config);

  client.on('login', () => {
    console.log('SUKCES! ' + config.username + ' wszedl i trzyma serwer!');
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
