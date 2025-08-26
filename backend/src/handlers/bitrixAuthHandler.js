'use strict';
class BitrixAuthHandler {
    #authData = new Map();

    constructor(dbHandler) {
        this.dbHandler = dbHandler;
    }

    #getValue = (key) => {
        return this.#authData.get(key);
    }

    #setValue = (key, value) => {
        this.#authData.set(key, value);
        this.dbHandler.saveValues(Object.fromEntries(this.#authData));
    }

    #saveAuthData = (dataSet) => {
        Object.entries(dataSet).forEach(([key, value]) => {
            this.#authData.set(key, value);
        });

        this.dbHandler.saveValues(Object.fromEntries(this.#authData));
    }

    #extractAuthData = (req) => {
        const body = req.body;

        if (!body || !(body instanceof Object)) return undefined;
        if (!body.auth || !(body.auth instanceof Object)) return undefined;

        const {
            domain,
            application_token,
            client_endpoint,
            server_endpoint,
            access_token,
            refresh_token
        } = body.auth;

        return {
            domain,
            applicationToken: application_token,
            clientEndpoint: client_endpoint,
            serverEndpoint: server_endpoint,
            accessToken: access_token,
            refreshToken: refresh_token,
        };
    }

    #updateTokens = async () => {
        const serverEndpoint = this.#authData.get('serverEndpoint');
        const clientId = this.#authData.get('clientId');
        const clientSecret = this.#authData.get('clientSecret');
        const refreshToken = this.#authData.get('refreshToken');

        if (serverEndpoint && clientId && clientSecret && refreshToken) {
            const baseUrl = new URL(serverEndpoint);

            const outputUrl = new URL(`https://${baseUrl.hostname}/oauth/token/`);
            outputUrl.search = new URLSearchParams({
                grant_type: 'refresh_token',
                client_id: clientId,
                client_secret: clientSecret,
                refresh_token: refreshToken,
            }).toString();

            try {
                let res = await fetch(outputUrl.toString());
                let data = await res.json();

                if (data) {
                    this.#saveAuthData({
                        accessToken: data.access_token,
                        refreshToken: data.refresh_token,
                    });
                }
            } catch (err) {
                //todo log
                console.log('Token update error:', err);
            }
        } else {
            //todo log
            console.log('Missing required auth data for token refresh');
        }
    }

    init = async () => {
        const dataSet = await this.dbHandler.appInstalled();

        Object.entries(dataSet).forEach(([key, value]) => {
            this.#authData.set(key, value);
        });
    }

    callbackAuth = (req, res, next) => {
        const authData = this.#extractAuthData(req);

        if (!authData) {
            res.code(400).send();
            return next(new AppError('Missing authentication data', 400));
        }

        if (this.#authData.get('isInstalled')) {
            if (
                authData.domain === this.#authData.get('domain')
                && authData.applicationToken === this.#authData.get('applicationToken')
            ) {
                if (authData.accessToken 
                    && authData.accessToken !== this.#authData.get('accessToken')
                ) {
                    this.#saveAuthData({ accessToken: authData.accessToken });
                    console.log('update access token');
                }
                return next();
            } else {
                res.code(401).send();
                return next(new AppError('Invalid authentication data', 401));
            }
        } else {
            if (req.method === 'POST' 
                && req.body.event === 'ONAPPINSTALL'
            ) {
                const dataSet = {
                    ...authData,
                    isInstalled: true,
                };

                this.#saveAuthData(dataSet);
                return next();
            } else {
                res.code(400).send();
                return next(new AppError('Need to install this application', 400));
            }
        }
    }
    
    authPatchedFetch = async (endpoint, options = {}) => {
        const clientEndpoint = this.#getValue('clientEndpoint');
        const accessToken = this.#getValue('accessToken');

        if (!clientEndpoint || !accessToken) {
            throw new Error('Missing clientEndpoint or accessToken');
        }

        const url = new URL(endpoint, clientEndpoint);

        let body = options.body || {};
        body.auth = accessToken;

        let fetchOptions = {
            method: options.method || 'POST',
            headers: {
                'Content-Type': 'application/json',
                ...(options.headers || {}),
            },
            body: JSON.stringify(body),
        };

        try {
            let res = await fetch(url.toString(), fetchOptions);

            if (res.status === 401 || res.status === 403) {
                await this.#updateTokens();

                const newAccessToken = this.#getValue('accessToken');
                body.auth = newAccessToken;
                fetchOptions.body = JSON.stringify(body);

                res = await fetch(url.toString(), fetchOptions);
            }

            const data = await res.json();

            // todo: http/api error handle
            return data;
        } catch (err) {
            // todo log
            console.log('Fetch with auth error:', err);
            throw err;
        }
    }
}

export default BitrixAuthHandler;