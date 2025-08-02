import {
    serviceListJobSpecialization,
    serviceCreateJobSpecialization,
    serviceEditJobSpecialization,
    serviceDeleteJobSpecialization
} from "../../../service/job_post/job_specialization/index.js";
import moment from 'moment-timezone';
import 'dotenv/config';

export const getListJobSpecialization = async (req, res, next) => {
    try {
        const user_id = req.user.user_id;
        const request = req.body; 
        request.user_id = user_id;
        request.currentTime = req.currentTime;
        request.job_specialist_name  = req.query.job_specialist_name;
        const data = await serviceListJobSpecialization(request);
        res.status(200).json({
            data: data
        });
    } catch (e) {
        next(e);
    }
}

export const createJobSpecialization = async (req, res, next) => {
    try {
        const currentTime = moment().add(7, 'hours').format(process.env.FORMAT_TIMEZONE);
        const request = req.body;
        request.currentTime = new Date(currentTime).toISOString();
        const result = await serviceCreateJobSpecialization(request);
        res.status(200).json({
            data: result
        });
    } catch (e) {
        next(e);
    }
}

export const editJobSpecialization = async (req, res, next) => {
    try {
        const request = req.body;
        request.id = req.params.id;
        const result = await serviceEditJobSpecialization(request);
        res.status(200).json({
            data: result
        });
    } catch (e) {
        next(e);
    }
}

export const deleteJobSpecialization = async (req, res, next) => {
    try {
        const request = {
            id : req.params.id
        }
        const result = await serviceDeleteJobSpecialization(request);
        res.status(200).json({
            data: result
        });
    } catch (e) {
        next(e);
    }
}