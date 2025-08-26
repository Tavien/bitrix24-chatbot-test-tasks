'use strict';
import config from '../config/config.js';
import ValidateFetchBodyHandlers from './validateHandler.js';

class BitrixAppInstaller extends ValidateFetchBodyHandlers{
    constructor(authMiddleware) {
        super();

        this.authMiddleware = authMiddleware;
        this.eventList = config.bitrixEventBindList;
    }

    install = (req, res) => {
        const endpoint = 'event.bind';

        Object.keys(this.eventList).map(async key => {
            let options = {
                method: 'POST',
                body: {
                    event: key,
                    handler: this.eventList[key],
                }
            };

            this.validateOptions(endpoint, options.body);

            const data = await this.authMiddleware.authPatchedFetch(endpoint, options);
            //todo log
            console.log(data);
        })       

        res.status(200).send();
    }
}

export default BitrixAppInstaller;