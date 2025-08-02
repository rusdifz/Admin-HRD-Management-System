import { 
    serviceGetListSheet,
    serviceGetListSheet5Batch
} from "../../../service/spreadsheet/sheet5/index.js";

export const getListSheet5 = async (req, res, next) => {
    try {
        const user_id = req.user.user_id;
        const request = req.body;
        request.user_id = user_id;
        request.currentTime = req.currentTime;
        request.page = req.query.page;
        request.size = req.query.size;
        request.bulan = req.query.bulan;
        request.tahun = req.query.tahun;
        const result = await serviceGetListSheet(request)
        res.status(200).json({
            data: result
        });
    } catch (e) {
        next(e);
    }
}

export const getListSheet5Batch = async (req, res, next) => {
    try{
        const request = {
            user_id: req.user.user_id,
            bulan: req.query.bulan,
            tahun: req.query.tahun
        }
        const result = await serviceGetListSheet5Batch(request);
        res.status(200).json({
            data: result
        });
    }catch (e){
        next(e);
    }
}