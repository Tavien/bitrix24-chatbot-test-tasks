'use strict';
import { bodyStruct } from '../core/bodyStruct.js';

class ValidateFetchBodyHandlers{
    constructor(){
        this.bodyStruct = bodyStruct;
    }

    validateOptions = (endpoint, options, dataStruct = this.bodyStruct[endpoint]) => {

        Object.keys(dataStruct).map(key => {
            if (dataStruct[key] && options[key] === undefined) throw new Error(`Bot handle error: missing required field ${key} in ${endpoint} request`);
            if (dataStruct[key] instanceof Object) {
                this.validateOptions(endpoint, options[key], dataStruct[key]);
            }
        })
    }
}

export default ValidateFetchBodyHandlers;