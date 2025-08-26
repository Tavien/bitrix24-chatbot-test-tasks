'use strict';
import express from 'express';

class BaseRouter {
    constructor(dbHandler) {
        this.dbHandler = dbHandler;
        this.router = express.Router();
    }

    use = (middleware) => {
        this.router.use(middleware);
    }

    getRouter = () => {
        return this.router;
    }
}

export default BaseRouter;
