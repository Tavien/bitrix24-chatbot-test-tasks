"use strict";
import fs from 'fs/promises'; 
import config from "../config/config.js";

class AppDataHandler{
    constructor(dataFile = config.dataFile) {
        this.dataFile = dataFile;
        this.allowedFields = config.allowedFields;
    }

    #read = async () => {
        const rawData = await fs.readFile(this.dataFile, 'utf-8');
        const appData = await JSON.parse(rawData);

        return appData;
    }

    #write = async (content) => {
        await fs.writeFile(this.dataFile, content, 'utf-8');
    }

    appInstalled = async () => {
        return this.#read();
    }

    saveValues = async (values) => {
        let appData = await this.#read();

        Object.keys(values).map(key => {
            if (this.allowedFields.includes(key)) {
                appData[key] = values[key];
            }
        });

        this.#write(JSON.stringify(appData));
    }
}

export default AppDataHandler;