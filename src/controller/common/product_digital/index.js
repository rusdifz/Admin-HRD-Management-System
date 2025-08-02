import {serviceCommonListProductDigital} from "../../../service/common/product_digital/index.js";

export const getCommonListProductDigital = async (req, res, next) => {
    try {
        const user_id = req.user.user_id;
        const request = req.body; 
        request.user_id = user_id;
        request.currentTime = req.currentTime;
        const data = await serviceCommonListProductDigital(request);
        res.status(200).json({
            data: data
        });
    } catch (e) {
        next(e);
    }
}