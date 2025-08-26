'use strict';
import BaseRouter from './baseRouter.js';
import BitrixAuthHandler from '../handlers/bitrixAuthHandler.js';
import AppInstaller from '../handlers/bitrixInstallerHandler.js';
import CallbackHabdler from '../handlers/bitrixCallbackHandler.js';

class BitrixRouter extends BaseRouter{
    constructor(dbHadler) {
        super(dbHadler);

        this.bitrixAuthHandler = new BitrixAuthHandler(this.dbHandler);
        this.appInstaller = new AppInstaller(this.bitrixAuthHandler);
        this.callbackHabdler = new CallbackHabdler(this.bitrixAuthHandler);
        
        this.bitrixAuthHandler.init().then(() => {
            this.use(this.bitrixAuthHandler.callbackAuth);

            this.router.route('/install')
            .post(this.appInstaller.install);

            this.router.route('/callback')
            .post(this.callbackHabdler.handleEvent);
        });
    }
}

export default BitrixRouter;