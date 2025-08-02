
import moment from 'moment-timezone';
import {
    servicePretestCreate,
    servicePretestGet,
    servicePretestDelete,
    servicepretestDetailGet,
    servicepretestDetailPick,
    servicePretestUpdate,
    serviceScoringList,
    servicePretestDetailAnswer,
    servicePretestScoring,
    servicePretestScoringFinish
} from "../../service/pretest/index.js"


export const pretestCreate = async (req, res, next) => {
    try {
        const currentTimes = moment().add(7, 'hours').format(process.env.FORMAT_TIMEZONE);
        const request = {
            queries: req?.query,
            body: req?.body,
            currentTime: new Date(currentTimes).toISOString()
        }

        const result = await servicePretestCreate(request)
        res.status(200).json(result);
    } catch (e) {
        next(e)
    }
}

export const pretestGet = async (req, res, next) => {
    try {
        const currentTimes = moment().add(7, 'hours').format(process.env.FORMAT_TIMEZONE);
        const request = {
            queries: req?.query,
            currentTime: new Date(currentTimes).toISOString()
        }

        const result = await servicePretestGet(request)
        res.status(200).json(result);
    } catch (e) {
        next(e)
    }
}

export const pretestDelete = async (req, res, next) => {
    try {
        const currentTimes = moment().add(7, 'hours').format(process.env.FORMAT_TIMEZONE);
        const request = {
            queries: req?.query,
            currentTime: new Date(currentTimes).toISOString()
        }

        const result = await servicePretestDelete(request)
        res.status(200).json(result);
    } catch (e) {
        next(e)
    }
}

export const pretestUpdate = async (req, res, next) => {
    try {
        const currentTimes = moment().add(7, 'hours').format(process.env.FORMAT_TIMEZONE);
        const request = {
            body: req?.body,
            queries: req?.query,
            currentTime: new Date(currentTimes).toISOString()
        }

        const result = await servicePretestUpdate(request)
        res.status(200).json(result);
    } catch (e) {
        next(e)
    }
}

export const pretestDetailGet = async (req, res, next) => {
    try {
        const currentTimes = moment().add(7, 'hours').format(process.env.FORMAT_TIMEZONE);
        const request = {
            queries: req?.query,
            currentTime: new Date(currentTimes).toISOString()
        }

        const result = await servicepretestDetailGet(request)
        res.status(200).json(result);
    } catch (e) {
        next(e)
    }
}

export const pretestDetailPick = async (req, res, next) => {
    try {
        const currentTimes = moment().add(7, 'hours').format(process.env.FORMAT_TIMEZONE);
        const request = {
            queries: req?.query,
            body: req?.body,
            currentTime: new Date(currentTimes).toISOString()
        }

        const result = await servicepretestDetailPick(request)
        res.status(200).json(result);
    } catch (e) {
        next(e)
    }
}

export const pretestScoringList = async (req, res, next) => {
    try {
        const currentTimes = moment().add(7, 'hours').format(process.env.FORMAT_TIMEZONE);
        const request = {
            queries: req?.query,
            currentTime: new Date(currentTimes).toISOString()
        }

        const result = await serviceScoringList(request)
        res.status(200).json(result);
    } catch (e) {
        next(e)
    }
}

export const pretestDetailAnswer = async (req, res, next) => {
    try {
        const currentTimes = moment().add(7, 'hours').format(process.env.FORMAT_TIMEZONE);
        const request = {
            queries: req?.query,
            currentTime: new Date(currentTimes).toISOString()
        }

        const result = await servicePretestDetailAnswer(request)
        res.status(200).json(result);
    } catch (e) {
        next(e)
    }
}

export const pretestScoring = async (req, res, next) => {
    try {
        const currentTimes = moment().add(7, 'hours').format(process.env.FORMAT_TIMEZONE);
        const request = {
            queries: req?.query,
            body: req?.body,
            currentTime: new Date(currentTimes).toISOString()
        }

        const result = await servicePretestScoring(request)
        res.status(200).json(result);
    } catch (e) {
        next(e)
    }
}

export const pretestScoringFinish = async (req, res, next) => {
    try {
        const currentTimes = moment().add(7, 'hours').format(process.env.FORMAT_TIMEZONE);
        const request = {
            body: req?.body,
            currentTime: new Date(currentTimes).toISOString()
        }

        const result = await servicePretestScoringFinish(request)
        res.status(200).json(result);
    } catch (e) {
        next(e)
    }
}