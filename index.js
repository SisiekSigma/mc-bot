const mc = require('minecraft-protocol');
const express = require('express');

const app = express();
app.get('/', (req, res) => res.send('Zbychu_Andrzej jest online 24/7!'));
app.listen(process.env.PORT || 3000);

let numerBota = 1;
let polaczony = false;

function polaczBota() {
  if (polaczony) return;
  polaczony = true;

  const nick = 'Zbychu_Andrzej' + numerBota;
  console.log('Wchodze na serwer jako ' + nick + '...');

  const client = mc.createClient({
    host: '149.86.227.106',
    port: 50456,
    username: nick,
    version: '1.20.1',
    hideErrors: true
  });

  client.on('login', () => {
    console.log('SUKCES! ' + nick + ' wszedl i zostaje na serwerze 24/7!');
  });

  // Automatyczne klikniecie "Odrodz sie" po smierci bota!
  client.on('update_health', (packet) => {
    if (packet.health <= 0) {
      console.log(nick + ' zginal! Odradzam automatycznie...');
      setTimeout(() => {
        try {
          client.write('client_command', { actionId: 0 });
        } catch (e) {}
      }, 1000);
    }
  });

  client.on('kick_disconnect', (packet) => {
    const powod = JSON.stringify(packet.reason);
    console.log('Wyrzucono:', powod);
    polaczony = false;

    if (powod.includes('duplicate_login') || powod.includes('another location')) {
      numerBota = (numerBota === 1) ? 2 : 1;
    }
    setTimeout(polaczBota, 15000);
  });

  client.on('disconnect', (packet) => {
    console.log('Rozlaczono:', packet.reason);
    polaczony = false;
    setTimeout(polaczBota, 15000);
  });

  client.on('end', () => {
    polaczony = false;
    setTimeout(polaczBota, 15000);
  });

  client.on('error', (err) => {
    console.log('Blad:', err.message);
    polaczony = false;
    setTimeout(polaczBota, 15000);
  });
}

setTimeout(polaczBota, 5000);
