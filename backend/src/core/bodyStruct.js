"use strict";

export const bodyStruct = {
    //event binging
    'event.bind': {
        'event': true,
        'handler': true,
        'auth_type': false,
        'event_type': false,
        'auth_connector': false,
        'options': false,
    },
    'event.get': {},
    'event.unbind': {
        'event': true,
        'handler': true,
        'auth_type': false,
        'event_type': false,
    },
    //bot CRUD
    'imbot.register': {
        'CODE': true,
        'TYPE': false,
        'EVENT_HANDLER': true,
        'OPENLINE': false,
        'CLIENT_ID': false,
        'PROPERTIES': {
            'NAME': true,
            'LAST_NAME': false,
            'COLOR': false,
            'EMAIL': false,
            'PERSONAL_BIRTHDAY': false,
            'WORK_POSITION': false,
            'PERSONAL_WWW': false,
            'PERSONAL_GENDER': false,
            'PERSONAL_PHOTO': false,
        },
    },
    'imbot.update': {
        'BOT_ID': true,
        'CLIENT_ID': false,
        'FIELDS': {
            'CODE': false,
            'EVENT_HANDLER': true,
            'PROPERTIES': {
                'NAME': false,
                'LAST_NAME': false,
                'COLOR': false,
                'EMAIL': false,
                'PERSONAL_BIRTHDAY': false,
                'WORK_POSITION': false,
                'PERSONAL_WWW': false,
                'PERSONAL_GENDER': false,
                'PERSONAL_PHOTO': false,
            },
        },
    },
    'imbot.bot.list': {},
    'imbot.unregister': {
        'BOT_ID': true,
        'CLIENT_ID': false,
    },
    //bot message CRUD
    'imbot.message.add': {
        'BOT_ID': true,
        'DIALOG_ID': true,
        'MESSAGE': true,
        'ATTACH': false,
        'KEYBOARD': false,
        'MENU': false,
        'SYSTEM': false,
        'URL_PREVIEW': false,
    },
    //todo
    'imbot.message.update': {},
    'imbot.message.delete': {},
    'imbot.message.like': {},
    'imbot.chat.sendTyping': {},
    //... I think this is enough for an example
}