import 'dotenv/config';
import moment from 'moment-timezone';
import { serviceCreateMitraAccount, serviceListMitraAccount, serviceMitraAccountDetail } from "../../service/mitra/index.js";
// import { serviceListMitraAccount } from '../../../service/mitra/list_mitra/index.js';

export const createMitraAccount = async (req, res, next) => {
    try {

        const currentTime = moment().add(7, 'hours').format(process.env.FORMAT_TIMEZONE);
        const user_id = req.user.user_id;
        const request = req.body;
        request.user_id = user_id;
        request.currentTime = new Date(currentTime).toISOString();
        const result = await serviceCreateMitraAccount(request)
        res.status(200).json({
            data: result
        });
    } catch (e) {
        next(e)
    }
}

export const listMitraAccount = async (req, res, next) => {
    try {

        const request = {
            user_id: req.user.user_id,
            limit: req.query.limit,
            paginate: req.query.paginate,
            key_search: req.query.key_search,
        }

        const result = await serviceListMitraAccount(request)
        res.status(200).json(result);
    } catch (e) {
        next(e)
    }
}

export const mitraAccountDetail = async (req, res, next) => {
    try {

        const request = {
            user_id: req.user.user_id,
            mitra_id: req?.params?.mitra_id
        }

        const result = await serviceMitraAccountDetail(request)
        res.status(200).json(result);
    } catch (e) {
        next(e)
    }
}