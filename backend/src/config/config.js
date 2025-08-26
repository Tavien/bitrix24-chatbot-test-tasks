"use strict";
import { fileURLToPath } from 'url';
import { join } from 'path';

const config = {};

const dirname = fileURLToPath(new URL('.', import.meta.url));
config.dataFile = process.env.DATA_FILE || join(dirname,'./config.json');
config.port = process.env.PORT || 8080;
config.allowedFields = [
  "domain",
  "applicationToken",
  "clientEndpoint",
  "serverEndpoint",
  "accessToken",
  "refreshToken",
  "clientId",
  "clientSecret",
  "botId",
];

config.bitrixCallbackURL = "https://ghy380qe136na4.ru/api/bitrix/callback"
config.bitrixEventBindList = {
  ONAPPINSTALL : config.bitrixCallbackURL,
  ONAPPUPDATE : config.bitrixCallbackURL,
  ONIMBOTMESSAGEADD : config.bitrixCallbackURL,
  ONIMBOTMESSAGEUPDATE : config.bitrixCallbackURL,
  ONIMBOTMESSAGEDELETE : config.bitrixCallbackURL,
  ONIMCOMMANDADD : config.bitrixCallbackURL,
  ONIMBOTJOINCHAT : config.bitrixCallbackURL,
  ONIMBOTDELETE : config.bitrixCallbackURL,
}


export default config;


