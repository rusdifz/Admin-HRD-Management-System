import {
    serviceListEducation,
    serviceCreateEducation,
    serviceEditEducation,
    serviceDeleteEducation
} from "../../../service/job_post/education/index.js";
import moment from 'moment-timezone';
import 'dotenv/config';

export const getListEducation = async (req, res, next) => {
    try {
        const user_id = req.user.user_id;
        const request = req.body; 
        request.user_id = user_id;
        request.currentTime = req.currentTime;
        request.education_name = req.query.education_name;
        const data = await serviceListEducation(request);
        res.status(200).json({
            data: data
        });
    } catch (e) {
        next(e);
    }
}

export const createEducation = async (req, res, next) => {
    try {
        const currentTime = moment().add(7, 'hours').format(process.env.FORMAT_TIMEZONE);
        const request = req.body;
        request.currentTime = new Date(currentTime).toISOString();
        const result = await serviceCreateEducation(request);
        res.status(200).json({
            data: result
        });
    } catch (e) {
        next(e);
    }
}

export const editEducation = async (req, res, next) => {
    try {
        const request = req.body;
        request.id = req.params.id;
        const result = await serviceEditEducation(request);
        res.status(200).json({
            data: result
        });
    } catch (e) {
        next(e);
    }
}

export const deleteEducation = async (req, res, next) => {
    try {
        const request = {
            id : req.params.id
        }
        const result = await serviceDeleteEducation(request);
        res.status(200).json({
            data: result
        });
    } catch (e) {
        next(e);
    }
}