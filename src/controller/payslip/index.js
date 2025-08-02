import {
    serviceListPayslip,
    serviceManualSend
} from "../../service/payslip/index.js";
import { getDomain } from '../../utils/domain/index.js';

export const getListPayslip = async (req, res, next) => {
    try {
        const user_id = req.user.user_id;
        const request = req.body;
        request.user_id = user_id;
        request.currentTime = req.currentTime;
        request.years = req.query.years;
        request.month = req.query.month;
        request.product_digital_name = req.query.product_digital_name;
        const domain = getDomain(req);
        const result = await serviceListPayslip(request, domain)
        res.status(200).json({
            data: result
        });
    } catch (e) {
        next(e);
    }
}

export const manualSend = async (req, res, next) => {
    try {
        const user_id = req.user.user_id;
        const request = req.body;
        request.user_id = user_id;
        request.currentTime = req.currentTime;
        request.product_digital_id = req.query.product_digital_id;
        const result = await serviceManualSend(request)
        res.status(200).json({
            data: result
        });
    } catch (e) {
        next(e);
    }
}