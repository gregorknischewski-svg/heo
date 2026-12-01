'use strict';

const fs = require('node:fs/promises');
const path = require('node:path');
const {createHeoServer} = require('./HEO_Server.js');

async function prepareGreeting() {
  const {config,createSpeech} = createHeoServer();
  if (!config.key) {
    console.log('HEO nutzt die Gerätestimme. Keine Begrüßungsaufnahme erstellt.');
    return;
  }
  // The standalone HTML owns the script shown on screen and read aloud.
  const html = await fs.readFile(path.join(__dirname,'HEO.html'),'utf8');
  const match = /^const INTRO=(".+");$/m.exec(html);
  if (!match) throw new Error('Das Begrüßungsmanuskript fehlt.');
  const text = JSON.parse(match[1]).replace(/\bHEO\b/g,'Heo');
  const directory = path.join(__dirname,'assets');
  await fs.mkdir(directory,{recursive:true});
  for (const voice of ['cedar','marin']) {
    const audio = await createSpeech(text,'',AbortSignal.timeout(180000),voice);
    await fs.writeFile(path.join(directory,'greeting-'+voice+'.wav'),audio);
    console.log('HEO-Begrüßung vorbereitet ('+voice+', '+audio.length+' Bytes).');
  }
}

prepareGreeting().catch(error => {
  console.error('Begrüßung konnte nicht vorbereitet werden:',error.code || error.message);
  process.exitCode = 1;
});
