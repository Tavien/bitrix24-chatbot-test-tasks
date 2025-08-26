'use strict';
import BaseRouter from './baseRouter.js';

class InternalRouter extends BaseRouter{
    constructor(dbHadler) {
        super(dbHadler);
     
        this.router.route('/appData')
            .get((req, res) => {res.send();})
            .post((req, res) => {res.send();});

    }
}

export default InternalRouter;