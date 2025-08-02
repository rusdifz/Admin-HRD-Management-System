import {
    serviceListWorkLevel,
    serviceCreateWorkLevel,
    serviceEditWorkLevel,
    serviceDeleteWorkLevel
} from "../../../service/job_post/work_level/index.js";
import moment from 'moment-timezone';
import 'dotenv/config';

export const getListWorkLevel = async (req, res, next) => {
    try {
        const user_id = req.user.user_id;
        const request = req.body; 
        request.user_id = user_id;
        request.currentTime = req.currentTime;
        request.job_level_name  = req.query.job_level_name;
        const data = await serviceListWorkLevel(request);
        res.status(200).json({
            data: data
        });
    } catch (e) {
        next(e);
    }
}

export const createWorkLevel = async (req, res, next) => {
    try {
        const currentTime = moment().add(7, 'hours').format(process.env.FORMAT_TIMEZONE);
        const request = req.body;
        request.currentTime = new Date(currentTime).toISOString();
        const result = await serviceCreateWorkLevel(request);
        res.status(200).json({
            data: result
        });
    } catch (e) {
        next(e);
    }
}

export const editWorkLevel = async (req, res, next) => {
    try {
        const request = req.body;
        request.id = req.params.id;
        const result = await serviceEditWorkLevel(request);
        res.status(200).json({
            data: result
        });
    } catch (e) {
        next(e);
    }
}

export const deleteWorkLevel = async (req, res, next) => {
    try {
        const request = {
            id : req.params.id
        }
        const result = await serviceDeleteWorkLevel(request);
        res.status(200).json({
            data: result
        });
    } catch (e) {
        next(e);
    }
}