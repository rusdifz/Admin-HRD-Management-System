import { 
    serviceListQuestionType, 
    serviceListMasterCategory,
    serviceListPretestModulDetail,
    serviceListPretestModul
} from "../../../../service/mitra/pretest/list/index.js";

export const getListQuestionType = async (req, res, next) => {
    try {
        const user_id = req.user.user_id;
        const request = req.body;
        request.user_id = user_id;
        request.currentTime = req.currentTime;
        const result = await serviceListQuestionType(request)
        res.status(200).json({
            data: result
        });
    } catch (e) {
        next(e);
    }
}

export const getListMasterCategory = async (req, res, next) => {
    try {
        const user_id = req.user.user_id;
        const request = req.body;
        request.user_id = user_id;
        request.currentTime = req.currentTime;
        const result = await serviceListMasterCategory(request)
        res.status(200).json({
            data: result
        });
    } catch (e) {
        next(e);
    }
}

export const getListPretestModul = async (req, res, next) => {
    try {
        const user_id = req.user.user_id;
        const request = req.body;
        request.user_id = user_id;
        request.currentTime = req.currentTime;
        const result = await serviceListPretestModul(request)
        res.status(200).json({
            data: result
        });
    } catch (e) {
        next(e);
    }
}

export const getListPretestModulDetail = async (req, res, next) => {
    try {
        const user_id = req.user.user_id;
        const request = req.body;
        request.user_id = user_id;
        request.pretest_modul_id = req.params.pretest_modul_id;
        request.currentTime = req.currentTime;
        const result = await serviceListPretestModulDetail(request)
        res.status(200).json({
            data: result
        });
    } catch (e) {
        next(e);
    }
}