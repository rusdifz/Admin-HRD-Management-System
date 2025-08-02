import {
    serviceListBenefitsCompany,
    serviceCreateBenefitsCompany,
    serviceEditBenfitCompany,
    serviceDeleteBenefitCompany
} from "../../../service/job_post/benefits_company/index.js";
import moment from 'moment-timezone';
import 'dotenv/config';

export const getListBenefitsCompany = async (req, res, next) => {
    try {
        const user_id = req.user.user_id;
        const request = req.body; 
        request.user_id = user_id;
        request.currentTime = req.currentTime;
        request.benefit_name = req.query.benefit_name;
        const data = await serviceListBenefitsCompany(request);
        res.status(200).json({
            data: data
        });
    } catch (e) {
        next(e);
    }
}

export const createBenefitsCompany = async (req, res, next) => {
    try {
        const currentTime = moment().add(7, 'hours').format(process.env.FORMAT_TIMEZONE);
        const request = req.body;
        request.currentTime = new Date(currentTime).toISOString();
        const result = await serviceCreateBenefitsCompany(request);
        res.status(200).json({
            data: result
        });
    } catch (e) {
        next(e);
    }
}

export const editBenefitsCompany = async (req, res, next) => {
    try {
        const request = req.body;
        request.id = req.params.id;
        const result = await serviceEditBenfitCompany(request);
        res.status(200).json({
            data: result
        });
    } catch (e) {
        next(e);
    }
}

export const deleteBenefitsCompany = async (req, res, next) => {
    try {
        const request = {
            id : req.params.id
        }
        const result = await serviceDeleteBenefitCompany(request);
        res.status(200).json({
            data: result
        });
    } catch (e) {
        next(e);
    }
}