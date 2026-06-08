const Cryptr = require('/app/node_modules/cryptr');
const fs = require('fs');

const SECRET = 'dbuB1wwB106vSiRhVPDVI5kKW3Lz2q3tgScZSy3SWvcFOyTHGftsHpVvSGUhi0rT';
const KEY_FILE = '/tmp/gsc-key.json';
const SETTINGS_FILE = '/app/data/settings.json';

const cryptr = new Cryptr(SECRET);
const key = JSON.parse(fs.readFileSync(KEY_FILE, 'utf8'));
const settings = JSON.parse(fs.readFileSync(SETTINGS_FILE, 'utf8'));

settings.search_console_client_email = cryptr.encrypt(key.client_email);
settings.search_console_private_key  = cryptr.encrypt(key.private_key);
settings.search_console_integrated   = true;
settings.search_console             = true;

fs.writeFileSync(SETTINGS_FILE, JSON.stringify(settings));
console.log('Done. Encrypted email for:', key.client_email);
