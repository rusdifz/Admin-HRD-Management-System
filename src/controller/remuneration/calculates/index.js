import {
    serviceCreateRemunerationCalculates,
    serviceDetailRemunerationCalculates
} from "../../../service/remuneration/calculates/index.js";

export const createRemunerationCalculates = async (req, res, next) => {
    try {
        const request = req.body;
        request.currentTime = req.currentTime;
        const result = await serviceCreateRemunerationCalculates(request);
        res.status(201).json({
            data: result
        });
    } catch (e) {
        next(e);
    }
}

export const serviceGetDetailRemunerationCalculates = async (req, res, next) => {
    try {
        const request = req.body;
        request.currentTime = req.currentTime;
        const result = await serviceDetailRemunerationCalculates(request);
        res.status(200).json({
            data: result
        });
    } catch (e) {
        next(e);
    }
}