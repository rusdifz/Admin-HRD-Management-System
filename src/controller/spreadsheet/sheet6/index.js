import { 
    serviceGetListSheet,
    serviceGetListSheet6Batch
} from "../../../service/spreadsheet/sheet6/index.js";

export const getListSheet6 = async (req, res, next) => {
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

export const getListSheet6Batch = async (req, res, next) => {
    try{
        const request = {
            user_id: req.user.user_id,
            bulan: req.query.bulan,
            tahun: req.query.tahun
        }
        const result = await serviceGetListSheet6Batch(request);
        res.status(200).json({
            data: result
        });
    }catch (e){
        next(e);
    }
}