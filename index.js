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

  const nick = 'Zbychu_Andrzej' + numerBota; // maks. 15-16 znakow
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

  client.on('kick_disconnect', (packet) => {
    const powod = JSON.stringify(packet.reason);
    console.log('Wyrzucono:', powod);
    polaczony = false;

    // Jesli nick jest juz na serwerze -> ten proces zmienia swoj numer i NIE wyrzuca pierwszego bota!
    if (powod.includes('duplicate_login') || powod.includes('another location')) {
      numerBota = (numerBota === 1) ? 2 : 1;
      console.log('Nick zajety! Przelaczam sie na Zbychu_Andrzej' + numerBota);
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
