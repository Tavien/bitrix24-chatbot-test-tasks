'use strict';
import BitrixBotHandler from './bitrixBotHandler.js';
import GoodMorningScheduler from '../core/messageScheduler.js';

class BitrixCallbackHabdler{
    constructor(authMiddleware) {
        this.authMiddleware = authMiddleware;

        this.bitrixBotHandler = new BitrixBotHandler(this.authMiddleware);
        
    }

    handleEvent = (req, res) => {
        
        switch(req.body.event){
            case 'ONAPPINSTALL':
                this.goodMorningScheduler = new GoodMorningScheduler(this.bitrixBotHandler);
                console.log('run CRON task');
                console.log('ONAPPINSTALL todo'); 
                break;
            case 'ONAPPUPDATE': 
                console.log('ONAPPUPDATE todo'); 
                break;
            case 'ONIMBOTMESSAGEADD': 
                console.log('ONIMBOTMESSAGEADD todo'); 
                break;
            case 'ONIMBOTMESSAGEUPDATE': 
                console.log('ONIMBOTMESSAGEUPDATE todo'); 
                break;
            case 'ONIMBOTMESSAGEDELETE': 
                console.log('ONIMBOTMESSAGEDELETE todo'); 
                break;
            case 'ONIMCOMMANDADD': 
                console.log('ONIMCOMMANDADD todo'); 
                break;
            case 'ONIMBOTJOINCHAT': 
                console.log('ONIMBOTJOINCHAT todo'); 
                break;
            case 'ONIMBOTDELETE': 
                console.log('ONIMBOTDELETE todo'); 
                break;
            default:
            console.log(req.body.event);
        }
        
        res.send();
    }

}

export default BitrixCallbackHabdler;