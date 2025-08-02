import {
    serviceListWorkLocation,
    serviceCreateWorkLocation,
    serviceEditWorkLocation,
    serviceDeleteWorkLevel
} from "../../../service/job_post/work_location/index.js";
import moment from 'moment-timezone';
import 'dotenv/config';

export const getListWorkLocation = async (req, res, next) => {
    try {
        const user_id = req.user.user_id;
        const request = req.body; 
        request.user_id = user_id;
        request.currentTime = req.currentTime;
        request.job_location_name  = req.query.job_location_name;
        const data = await serviceListWorkLocation(request);
        res.status(200).json({
            data: data
        });
    } catch (e) {
        next(e);
    }
}

export const createWorkLocation = async (req, res, next) => {
    try {
        const currentTime = moment().add(7, 'hours').format(process.env.FORMAT_TIMEZONE);
        const request = req.body;
        request.currentTime = new Date(currentTime).toISOString();
        const result = await serviceCreateWorkLocation(request);
        res.status(200).json({
            data: result
        });
    } catch (e) {
        next(e);
    }
}

export const editWorkLocation = async (req, res, next) => {
    try {
        const request = req.body;
        request.id = req.params.id;
        const result = await serviceEditWorkLocation(request);
        res.status(200).json({
            data: result
        });
    } catch (e) {
        next(e);
    }
}

export const deleteWorkLocation = async (req, res, next) => {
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