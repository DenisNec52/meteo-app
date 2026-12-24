import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { creaGestoreStatico } from './server/statici.js';

const radice = path.join(path.dirname(fileURLToPath(import.meta.url)), 'src');
const porta = Number(process.env.PORT) || 4104;

const server = http.createServer(creaGestoreStatico(radice));
server.listen(porta, () => {
  console.log(`Meteo app in ascolto su http://localhost:${porta}`);
});
