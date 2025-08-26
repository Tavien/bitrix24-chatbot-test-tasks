'use strict';
import express from 'express';
import config from './config/config.js';

import AppDataHandler from './handlers/appDataHandler.js';
import ErrorHandler from './utils/errorHandler.js';

import InternalRouter from './routers/internalRouter.js';
import BitrixRouter from './routers/bitrixRouter.js';

//json config as DB
const dataHandler = new AppDataHandler();
const errorHandler = new ErrorHandler();

const internalRouter = new InternalRouter(dataHandler);
const bitrixRouter = new BitrixRouter(dataHandler);

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api/internal', internalRouter.getRouter());
app.use('/api/bitrix', bitrixRouter.getRouter());

app.use(errorHandler.handle);

app.listen(config.port);

export default app;