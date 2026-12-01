'use strict';

const {createHeoServer} = require('./HEO_Server.js');

const password = process.env.HEO_DEMO_PASSWORD;
if (!password || password.length < 16) {
  throw new Error('HEO_DEMO_PASSWORD muss mindestens 16 Zeichen lang sein.');
}

const url = new URL(process.env.RENDER_EXTERNAL_URL);
if (url.protocol !== 'https:') {
  throw new Error('RENDER_EXTERNAL_URL muss HTTPS verwenden.');
}

const port = Number(process.env.PORT || 10000);
const {server} = createHeoServer({hosted: {url, password}});
server.listen(port, '0.0.0.0');

process.on('SIGTERM', () => server.close());
