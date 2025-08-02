import moment from 'moment-timezone';
import {
    masterJobSpecialistGetService,
} from "../../service/master_data/index.js"



export const masterJobSpecialistGet = async (req, res, next) => {
    try {
        const currentTime = moment().add(7, 'hours').format(process.env.FORMAT_TIMEZONE);
        const request = {}
        request.currentTime = new Date(currentTime).toISOString();
        request.queries = req?.query
        const result = await masterJobSpecialistGetService(request);
        res.status(200).json(result);
    } catch (e) {
        next(e);
    }
}

