'use strict';
const { jest, describe, it, expect, beforeEach } = await import('@jest/globals');

const module = await import('../handlers/bitrixAuthHandler.js');
const BitrixAuthHandler = module.default;

global.fetch = jest.fn();


class AppError extends Error {
    constructor(message, statusCode) {
        super(message);
        this.statusCode = statusCode;
    }
}
global.AppError = AppError;

describe('BitrixAuthHandler', () => {
    let mockDbHandler;
    let authHandler;
    let mockReq;
    let mockRes;
    let mockNext;

    beforeEach(() => {
        mockDbHandler = {
            saveValues: jest.fn(),
            appInstalled: jest.fn()
        };

        authHandler = new BitrixAuthHandler(mockDbHandler);

        mockReq = {
            method: 'POST',
            body: {}
        };
        
        mockRes = {
            code: jest.fn().mockReturnThis(),
            send: jest.fn()
        };
        
        mockNext = jest.fn();

        jest.clearAllMocks();
        fetch.mockClear();
    });

    describe('init', () => {
        it('должен инициализировать authData из базы данных', async () => {
            const mockData = {
                domain: 'test.bitrix24.com',
                accessToken: 'test_token',
                isInstalled: true
            };

            mockDbHandler.appInstalled.mockResolvedValue(mockData);

            await authHandler.init();

            expect(mockDbHandler.appInstalled).toHaveBeenCalledTimes(1);
            expect(mockDbHandler.saveValues).not.toHaveBeenCalled();
        });

        it('должен обрабатывать пустые данные из базы', async () => {
            mockDbHandler.appInstalled.mockResolvedValue({});

            await authHandler.init();

            expect(mockDbHandler.appInstalled).toHaveBeenCalledTimes(1);
        });
    });

    describe('callbackAuth middleware', () => {
        describe('при отсутствии аутентификационных данных', () => {
            it('должен вызвать res.code(400) и next с AppError когда body пустое', () => {
                mockReq.body = null;

                authHandler.callbackAuth(mockReq, mockRes, mockNext);

                expect(mockRes.code).toHaveBeenCalledWith(400);
                expect(mockRes.send).toHaveBeenCalled();
                expect(mockNext).toHaveBeenCalledWith(
                    expect.objectContaining({
                        message: 'Missing authentication data',
                        statusCode: 400
                    })
                );
            });

            it('должен вызвать res.code(400) и next с AppError когда auth отсутствует', () => {
                mockReq.body = { some: 'data' };

                authHandler.callbackAuth(mockReq, mockRes, mockNext);

                expect(mockRes.code).toHaveBeenCalledWith(400);
                expect(mockRes.send).toHaveBeenCalled();
                expect(mockNext).toHaveBeenCalledWith(
                    expect.objectContaining({
                        message: 'Missing authentication data',
                        statusCode: 400
                    })
                );
            });

            it('должен вызвать res.code(400) и next с AppError когда auth не объект', () => {
                mockReq.body = { auth: 'not_object' };

                authHandler.callbackAuth(mockReq, mockRes, mockNext);

                expect(mockRes.code).toHaveBeenCalledWith(400);
                expect(mockRes.send).toHaveBeenCalled();
                expect(mockNext).toHaveBeenCalledWith(
                    expect.objectContaining({
                        message: 'Missing authentication data',
                        statusCode: 400
                    })
                );
            });
        });

        describe('для неустановленного приложения', () => {
            beforeEach(async () => {
                mockDbHandler.appInstalled.mockResolvedValue({});
                await authHandler.init();
            });

            it('должен обрабатывать событие ONAPPINSTALL', () => {
                mockReq.body = {
                    event: 'ONAPPINSTALL',
                    auth: {
                        domain: 'test.bitrix24.com',
                        application_token: 'app_token',
                        client_endpoint: 'https://test.bitrix24.com/rest/',
                        server_endpoint: 'https://oauth.bitrix.info/oauth/token/',
                        access_token: 'access_token',
                        refresh_token: 'refresh_token'
                    }
                };

                authHandler.callbackAuth(mockReq, mockRes, mockNext);

                expect(mockDbHandler.saveValues).toHaveBeenCalledWith({
                    domain: 'test.bitrix24.com',
                    applicationToken: 'app_token',
                    clientEndpoint: 'https://test.bitrix24.com/rest/',
                    serverEndpoint: 'https://oauth.bitrix.info/oauth/token/',
                    accessToken: 'access_token',
                    refreshToken: 'refresh_token',
                    isInstalled: true
                });
                expect(mockNext).toHaveBeenCalledWith();
            });

            it('должен вызвать res.code(400) если это не установка', () => {
                mockReq.body = {
                    event: 'SOMEOTHER',
                    auth: {
                        domain: 'test.bitrix24.com',
                        access_token: 'token'
                    }
                };

                authHandler.callbackAuth(mockReq, mockRes, mockNext);

                expect(mockRes.code).toHaveBeenCalledWith(400);
                expect(mockRes.send).toHaveBeenCalled();
                expect(mockNext).toHaveBeenCalledWith(
                    expect.objectContaining({
                        message: 'Need to install this application',
                        statusCode: 400
                    })
                );
            });

            it('должен вызвать res.code(400) для GET запроса', () => {
                mockReq.method = 'GET';
                mockReq.body = {
                    event: 'ONAPPINSTALL',
                    auth: { domain: 'test.bitrix24.com' }
                };

                authHandler.callbackAuth(mockReq, mockRes, mockNext);

                expect(mockRes.code).toHaveBeenCalledWith(400);
                expect(mockRes.send).toHaveBeenCalled();
                expect(mockNext).toHaveBeenCalledWith(
                    expect.objectContaining({
                        message: 'Need to install this application',
                        statusCode: 400
                    })
                );
            });
        });

        describe('для установленного приложения', () => {
            beforeEach(async () => {
                mockDbHandler.appInstalled.mockResolvedValue({
                    domain: 'test.bitrix24.com',
                    applicationToken: 'app_token',
                    accessToken: 'old_access_token',
                    isInstalled: true
                });
                await authHandler.init();
            });

            it('должен разрешить доступ с корректными данными', () => {
                mockReq.body = {
                    auth: {
                        domain: 'test.bitrix24.com',
                        application_token: 'app_token',
                        access_token: 'old_access_token'
                    }
                };

                authHandler.callbackAuth(mockReq, mockRes, mockNext);

                expect(mockNext).toHaveBeenCalledWith();
                expect(mockDbHandler.saveValues).not.toHaveBeenCalled();
                expect(mockRes.code).not.toHaveBeenCalled();
                expect(mockRes.send).not.toHaveBeenCalled();
            });

            it('должен обновить accessToken если он изменился', () => {
                mockReq.body = {
                    auth: {
                        domain: 'test.bitrix24.com',
                        application_token: 'app_token',
                        access_token: 'new_access_token'
                    }
                };

                authHandler.callbackAuth(mockReq, mockRes, mockNext);

                expect(mockDbHandler.saveValues).toHaveBeenCalledWith(
                    expect.objectContaining({
                        accessToken: 'new_access_token'
                    })
                );
                expect(mockNext).toHaveBeenCalledWith();
            });

            it('должен вызвать res.code(401) при неверном domain', () => {
                mockReq.body = {
                    auth: {
                        domain: 'wrong.bitrix24.com',
                        application_token: 'app_token',
                        access_token: 'token'
                    }
                };

                authHandler.callbackAuth(mockReq, mockRes, mockNext);

                expect(mockRes.code).toHaveBeenCalledWith(401);
                expect(mockRes.send).toHaveBeenCalled();
                expect(mockNext).toHaveBeenCalledWith(
                    expect.objectContaining({
                        message: 'Invalid authentication data',
                        statusCode: 401
                    })
                );
            });

            it('должен вызвать res.code(401) при неверном applicationToken', () => {
                mockReq.body = {
                    auth: {
                        domain: 'test.bitrix24.com',
                        application_token: 'wrong_token',
                        access_token: 'token'
                    }
                };

                authHandler.callbackAuth(mockReq, mockRes, mockNext);

                expect(mockRes.code).toHaveBeenCalledWith(401);
                expect(mockRes.send).toHaveBeenCalled();
                expect(mockNext).toHaveBeenCalledWith(
                    expect.objectContaining({
                        message: 'Invalid authentication data',
                        statusCode: 401
                    })
                );
            });
        });
    });

    describe('authPatchedFetch', () => {
        beforeEach(async () => {
            mockDbHandler.appInstalled.mockResolvedValue({
                clientEndpoint: 'https://test.bitrix24.com/rest/',
                accessToken: 'valid_token',
                serverEndpoint: 'https://oauth.bitrix.info/oauth/token/',
                clientId: 'client_id',
                clientSecret: 'client_secret',
                refreshToken: 'refresh_token'
            });
            await authHandler.init();
        });

        it('должен выполнить успешный запрос', async () => {
            const mockResponse = { result: 'success' };
            fetch.mockResolvedValueOnce({
                status: 200,
                json: jest.fn().mockResolvedValue(mockResponse)
            });

            const result = await authHandler.authPatchedFetch('crm.contact.list');

            expect(fetch).toHaveBeenCalledWith(
                'https://test.bitrix24.com/rest/crm.contact.list',
                expect.objectContaining({
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ auth: 'valid_token' })
                })
            );
            expect(result).toEqual(mockResponse);
        });

        it('должен добавить кастомные заголовки и тело запроса', async () => {
            const mockResponse = { result: 'success' };
            fetch.mockResolvedValueOnce({
                status: 200,
                json: jest.fn().mockResolvedValue(mockResponse)
            });

            const customOptions = {
                method: 'GET',
                headers: { 'Custom-Header': 'value' },
                body: { customField: 'customValue' }
            };

            await authHandler.authPatchedFetch('crm.contact.list', customOptions);

            expect(fetch).toHaveBeenCalledWith(
                'https://test.bitrix24.com/rest/crm.contact.list',
                expect.objectContaining({
                    method: 'GET',
                    headers: {
                        'Content-Type': 'application/json',
                        'Custom-Header': 'value'
                    },
                    body: JSON.stringify({ 
                        customField: 'customValue',
                        auth: 'valid_token' 
                    })
                })
            );
        });

        it('должен обновить токен при получении 401 ошибки', async () => {
            fetch.mockResolvedValueOnce({
                status: 401,
                json: jest.fn().mockResolvedValue({ error: 'Unauthorized' })
            });

            fetch.mockResolvedValueOnce({
                status: 200,
                json: jest.fn().mockResolvedValue({
                    access_token: 'new_access_token',
                    refresh_token: 'new_refresh_token'
                })
            });

            const mockResponse = { result: 'success' };
            fetch.mockResolvedValueOnce({
                status: 200,
                json: jest.fn().mockResolvedValue(mockResponse)
            });

            const result = await authHandler.authPatchedFetch('crm.contact.list');

            expect(fetch).toHaveBeenCalledTimes(3);
            
            expect(fetch).toHaveBeenNthCalledWith(2,
                'https://oauth.bitrix.info/oauth/token/?grant_type=refresh_token&client_id=client_id&client_secret=client_secret&refresh_token=refresh_token'
            );

            expect(fetch).toHaveBeenNthCalledWith(3,
                'https://test.bitrix24.com/rest/crm.contact.list',
                expect.objectContaining({
                    body: JSON.stringify({ auth: 'new_access_token' })
                })
            );

            expect(mockDbHandler.saveValues).toHaveBeenCalledWith(
                expect.objectContaining({
                    accessToken: 'new_access_token',
                    refreshToken: 'new_refresh_token'
                })
            );

            expect(result).toEqual(mockResponse);
        });

        it('должен обновить токен при получении 403 ошибки', async () => {
            fetch.mockResolvedValueOnce({
                status: 403,
                json: jest.fn().mockResolvedValue({ error: 'Forbidden' })
            });

            fetch.mockResolvedValueOnce({
                status: 200,
                json: jest.fn().mockResolvedValue({
                    access_token: 'new_access_token',
                    refresh_token: 'new_refresh_token'
                })
            });

            const mockResponse = { result: 'success' };
            fetch.mockResolvedValueOnce({
                status: 200,
                json: jest.fn().mockResolvedValue(mockResponse)
            });

            const result = await authHandler.authPatchedFetch('crm.contact.list');

            expect(fetch).toHaveBeenCalledTimes(3);
            expect(result).toEqual(mockResponse);
        });

        it('должен выбросить ошибку при отсутствии clientEndpoint', async () => {
            mockDbHandler.appInstalled.mockResolvedValue({
                accessToken: 'valid_token'
            });
            
            const newAuthHandler = new BitrixAuthHandler(mockDbHandler);
            await newAuthHandler.init();

            await expect(
                newAuthHandler.authPatchedFetch('crm.contact.list')
            ).rejects.toThrow('Missing clientEndpoint or accessToken');
        });

        it('должен выбросить ошибку при отсутствии accessToken', async () => {
            mockDbHandler.appInstalled.mockResolvedValue({
                clientEndpoint: 'https://test.bitrix24.com/rest/'
            });
            
            const newAuthHandler = new BitrixAuthHandler(mockDbHandler);
            await newAuthHandler.init();

            await expect(
                newAuthHandler.authPatchedFetch('crm.contact.list')
            ).rejects.toThrow('Missing clientEndpoint or accessToken');
        });

        it('должен пробросить ошибку при проблемах с сетью', async () => {
            const networkError = new Error('Network error');
            fetch.mockRejectedValue(networkError);

            await expect(
                authHandler.authPatchedFetch('crm.contact.list')
            ).rejects.toThrow('Network error');
        });

        it('должен логировать ошибки при неудачном обновлении токена', async () => {
            const consoleSpy = jest.spyOn(console, 'log').mockImplementation();

            fetch.mockResolvedValueOnce({
                status: 401,
                json: jest.fn().mockResolvedValue({ error: 'Unauthorized' })
            });

            fetch.mockRejectedValueOnce(new Error('Token refresh failed'));

            const mockResponse = { result: 'success' };
            fetch.mockResolvedValueOnce({
                status: 200,
                json: jest.fn().mockResolvedValue(mockResponse)
            });

            const result = await authHandler.authPatchedFetch('crm.contact.list');

            expect(consoleSpy).toHaveBeenCalledWith(
                'Token update error:', 
                expect.any(Error)
            );

            consoleSpy.mockRestore();
        });

        it('должен логировать ошибки при отсутствии данных для обновления токена', async () => {
            const consoleSpy = jest.spyOn(console, 'log').mockImplementation();

            mockDbHandler.appInstalled.mockResolvedValue({
                clientEndpoint: 'https://test.bitrix24.com/rest/',
                accessToken: 'valid_token'
            });
            
            const newAuthHandler = new BitrixAuthHandler(mockDbHandler);
            await newAuthHandler.init();

            fetch.mockResolvedValueOnce({
                status: 401,
                json: jest.fn().mockResolvedValue({ error: 'Unauthorized' })
            });

            const mockResponse = { result: 'success' };
            fetch.mockResolvedValueOnce({
                status: 200,
                json: jest.fn().mockResolvedValue(mockResponse)
            });

            await newAuthHandler.authPatchedFetch('crm.contact.list');

            expect(consoleSpy).toHaveBeenCalledWith(
                'Missing required auth data for token refresh'
            );

            consoleSpy.mockRestore();
        });
    });

    describe('edge cases', () => {
        it('должен корректно обрабатывать undefined значения в auth объекте', () => {
            mockReq.body = {
                auth: {
                    domain: undefined,
                    application_token: 'token'
                }
            };

            authHandler.callbackAuth(mockReq, mockRes, mockNext);

            expect(mockRes.code).toHaveBeenCalledWith(400);
            expect(mockRes.send).toHaveBeenCalled();
            expect(mockNext).toHaveBeenCalledWith(
                expect.objectContaining({
                    message: 'Need to install this application'
                })
            );
        });

        it('должен работать с пустым телом запроса в authPatchedFetch', async () => {
            mockDbHandler.appInstalled.mockResolvedValue({
                clientEndpoint: 'https://test.bitrix24.com/rest/',
                accessToken: 'valid_token'
            });
            await authHandler.init();

            const mockResponse = { result: 'success' };
            fetch.mockResolvedValueOnce({
                status: 200,
                json: jest.fn().mockResolvedValue(mockResponse)
            });

            const result = await authHandler.authPatchedFetch('crm.contact.list', {
                body: undefined
            });

            expect(fetch).toHaveBeenCalledWith(
                'https://test.bitrix24.com/rest/crm.contact.list',
                expect.objectContaining({
                    body: JSON.stringify({ auth: 'valid_token' })
                })
            );
            expect(result).toEqual(mockResponse);
        });
    });
});