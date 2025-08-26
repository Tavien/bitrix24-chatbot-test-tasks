'use strict';
import ValidateFetchBodyHandlers from './validateHandler.js';

class BitrixBotHandler extends ValidateFetchBodyHandlers{
    constructor(authMiddleware) {
        super();

        this.authMiddleware = authMiddleware;
    }

    createBot = async (options = {}) => {
        const endpoint = 'imbot.register';
        
        this.validateOptions(endpoint, options.body);

        const data = await this.authMiddleware.authPatchedFetch(endpoint, options);
        console.log(data);

        return data;
    }

    updateBot = async (options = {}) => {
        const endpoint = 'imbot.update';

        this.validateOptions(endpoint, options.body);

        const data = await this.authMiddleware.authPatchedFetch(endpoint, options);
        console.log(data);

        return data;
    }

    getBotList = async () => {
        const endpoint = 'imbot.bot.list';

        const data = await this.authMiddleware.authPatchedFetch(endpoint, options);
        console.log(data);

        return data;
    }

    deleteBot = async (options = {}) => {
        const endpoint = 'imbot.unregister';

        this.validateOptions(endpoint, options.body);

        const data = await this.authMiddleware.authPatchedFetch(endpoint, options);
        console.log(data);

        return data;
    }

    sendMessage = async (options = {}) => {
        const endpoint = 'imbot.message.add';

        this.validateOptions(endpoint, options.body);

        const data = await this.authMiddleware.authPatchedFetch(endpoint, options);
        console.log(data);

        return data;
    }
}

export default BitrixBotHandler;