import {
    serviceGetHelpCenter,
    serviceUpdateHelpCenter,
    serviceCreateHelpCenter
} from "../../service/help_center/index.js";

// table help_centers
export const getHelpCenter = async (req, res, next) => {
    try {
        const result = await serviceGetHelpCenter()
        res.status(200).json({
            data: result
        });
    } catch (e) {
        next(e);
    }
}

export const updateHelpCenter = async (req, res, next) => {
    try {
        // if (!req.files || Object.keys(req.files).length === 0) {
        //     return res.status(400).json({
        //         error: "No files uploaded"
        //     });
        // }
        const helpCenterId = req.params.helpCenterId;
        const request = req.body;
        request.id = helpCenterId;
        request.currentTime = req.currentTime;
        const result = await serviceUpdateHelpCenter(req.files, request)
        res.status(200).json({
            data: result
        });
    } catch (e) {
        next(e);
    }
}

export const createHelpCenter = async (req, res, next) => {
    try {
        // if (!req.files || Object.keys(req.files).length === 0) {
        //     return res.status(400).json({
        //         error: "No files uploaded"
        //     });
        // }
        const request = req.body;
        request.currentTime = req.currentTime;
        const result = await serviceCreateHelpCenter(req.files, request);
        res.status(201).json({
            data: result
        });
    } catch (e) {
        next(e);
    }
}

