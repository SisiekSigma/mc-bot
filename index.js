const mc = require('minecraft-protocol');
const express = require('express');
const app = express();

app.get('/', (req, res) => res.send('SisiekPL jest online 24/7!'));
app.listen(process.env.PORT || 3000);

let polaczony = false;
let timerPolaczenia = null;
let interwalFizyki = null;

// Zmienne przechowujace aktualna pozycje bota
let pos = { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, onGround: false };
let czyMaPozycje = false;

function zaplanujPonownePolaczenie(opoznienie = 15000) {
  polaczony = false;
  czyMaPozycje = false;
  if (interwalFizyki) {
    clearInterval(interwalFizyki);
    interwalFizyki = null;
  }
  if (timerPolaczenia) {
    clearTimeout(timerPolaczenia);
  }
  timerPolaczenia = setTimeout(polaczBota, opoznienie);
}

function polaczBota() {
  if (polaczony) return;
  polaczony = true;

  const nick = 'SisiekPL';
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

    // Petla wysylajaca pozycje i grawitacje (zapobiega wiszeniu w powietrzu)
    interwalFizyki = setInterval(() => {
      if (!czyMaPozycje) return;
      try {
        // Jesli bot jest w powietrzu, delikatnie opada w dol
        if (!pos.onGround) {
          pos.y -= 0.5;
        }
        client.write('position_look', {
          x: pos.x,
          y: pos.y,
          z: pos.z,
          yaw: pos.yaw,
          pitch: pos.pitch,
          onGround: pos.onGround
        });
      } catch (e) {}
    }, 500);
  });

  // Odbieranie pozycji z serwera (np. przy wejsciu, teleportacji lub odrodzeniu)
  client.on('position', (packet) => {
    pos.x = packet.x;
    pos.y = packet.y;
    pos.z = packet.z;
    pos.yaw = packet.yaw;
    pos.pitch = packet.pitch;
    pos.onGround = false;
    czyMaPozycje = true;

    try {
      client.write('teleport_confirm', { teleportId: packet.teleportId });
      client.write('position_look', {
        x: pos.x,
        y: pos.y,
        z: pos.z,
        yaw: pos.yaw,
        pitch: pos.pitch,
        onGround: false
      });
    } catch (e) {}
  });

  // Automatyczne odrodzenie po smierci bota
  client.on('update_health', (packet) => {
    if (packet.health <= 0) {
      console.log(nick + ' zginal! Odradzam automatycznie...');
      czyMaPozycje = false;
      setTimeout(() => {
        try {
          client.write('client_command', { actionId: 0 });
        } catch (e) {}
      }, 1000);
    }
  });

  client.on('kick_disconnect', (packet) => {
    console.log('Wyrzucono:', JSON.stringify(packet.reason));
    zaplanujPonownePolaczenie(15000);
  });

  client.on('disconnect', (packet) => {
    console.log('Rozlaczono:', packet.reason);
    zaplanujPonownePolaczenie(15000);
  });

  client.on('end', () => {
    console.log('Polaczenie zakonczone.');
    zaplanujPonownePolaczenie(15000);
  });

  client.on('error', (err) => {
    console.log('Blad:', err.message);
    zaplanujPonownePolaczenie(15000);
  });
}

zaplanujPonownePolaczenie(5000);
