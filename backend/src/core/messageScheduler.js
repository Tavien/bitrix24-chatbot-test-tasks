'use strict';
import cron from 'node-cron';

class GoodMorningScheduler {
    constructor(botHandler) {
        this.botHandler = botHandler;
        this.botId = 6;

        //for the test once a minute
        cron.schedule('0 * * * * *', this.doThing);
    }

    doNewBot = async () => {
      try {
        const options = {
          body: {
            CODE: 'GoodMorningBot',
            EVENT_HANDLER: 'https://ghy380qe136na4.ru/api/bitrix/callback',
            PROPERTIES: {
              NAME: 'GoodMorningBot'
            },
          },
        };

        const data = await this.botHandler.createBot(options);
        this.botId = data.result;
        console.log(`Bot create ok: ${data}`);
      } catch (err) {
          console.log(`Bot create err: ${err}`);
      }
    }

    doThing = async () => {
    await this.doNewBot();

      try {
        const options = {
          body: {
            BOT_ID: this.botId,
            DIALOG_ID: '1',
            MESSAGE: 'Hello wordl',
          },
        };

        const data = await this.botHandler.sendMessage(options);
        console.log(`Send ok: ${data}`);
      } catch (err) {
        console.log(`Send err: ${err}`);
      }
    };
}

export default GoodMorningScheduler;