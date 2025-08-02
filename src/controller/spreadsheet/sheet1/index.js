import { 
    serviceGetListSheet,
    serviceGetListSheet1Batch
} from "../../../service/spreadsheet/sheet1/index.js";

export const getListSheet1 = async (req, res, next) => {
    try {

        
        const user_id = req.user.user_id;
        const request = req.body;
        request.user_id = user_id;
        request.currentTime = req.currentTime;
        request.page = req.query.page;
        request.size = req.query.size;
        request.bulan = req.query.bulan;
        request.tahun = req.query.tahun;
        request.search = req.query.search; 
        console.log("request param: "+req.params);
        const result = await serviceGetListSheet(request)
        res.status(200).json({
            data: result
        });
    } catch (e) {
        next(e);
    }
}

export const getListSheet1Batch = async (req, res, next) => {
    try{
        const request = {
            user_id: req.user.user_id,
            bulan: req.query.bulan,
            tahun: req.query.tahun
        }
        const result = await serviceGetListSheet1Batch(request);
        res.status(200).json({
            data: result
        });
    }catch (e){
        next(e);
    }
}