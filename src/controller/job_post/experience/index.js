import {
    serviceListExperience,
    serviceCreateExperience,
    serviceEditExperience,
    serviceDeleteExperience
} from "../../../service/job_post/experience/index.js";
import moment from 'moment-timezone';
import 'dotenv/config';

export const getListExperience = async (req, res, next) => {
    try {
        const user_id = req.user.user_id;
        const request = req.body; 
        request.user_id = user_id;
        request.currentTime = req.currentTime;
        request.experience_name = req.query.experience_name;
        const data = await serviceListExperience(request);
        res.status(200).json({
            data: data
        });
    } catch (e) {
        next(e);
    }
}

export const createExperience = async (req, res, next) => {
    try {
        const currentTime = moment().add(7, 'hours').format(process.env.FORMAT_TIMEZONE);
        const request = req.body;
        request.currentTime = new Date(currentTime).toISOString();
        const result = await serviceCreateExperience(request);
        res.status(200).json({
            data: result
        });
    } catch (e) {
        next(e);
    }
}

export const editExperience = async (req, res, next) => {
    try {
        const request = req.body;
        request.id = req.params.id;
        const result = await serviceEditExperience(request);
        res.status(200).json({
            data: result
        });
    } catch (e) {
        next(e);
    }
}

export const deleteExperience = async (req, res, next) => {
    try {
        const request = {
            id : req.params.id
        }
        const result = await serviceDeleteExperience(request);
        res.status(200).json({
            data: result
        });
    } catch (e) {
        next(e);
    }
}