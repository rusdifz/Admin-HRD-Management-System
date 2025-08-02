import { 
    serviceCreatePretestModul, 
    serviceCreatePretestQuestionMultipleChoice, 
    serviceCreatePretestQuestion,
    serviceCreatePretestModulBefore,
    serviceCreateMasterCategory,
} from "../../../../service/mitra/pretest/setup/index.js";

export const createPretestModulBefore = async (req, res, next) => {
    try {
        const request = req.body;
        request.user_id = req.user.user_id;
        request.currentTime = req.currentTime;
        const result = await serviceCreatePretestModulBefore(request)
        res.status(200).json({
            data: result
        });
    } catch (e) {
        next(e);
    }
}

export const createPretestModul = async (req, res, next) => {
    try {
        const request = req.body;
        request.user_id = req.user.user_id;
        request.currentTime = req.currentTime;
        request.pretest_modul_id = req.params.pretest_modul_id;
        const result = await serviceCreatePretestModul(request)
        res.status(200).json({
            data: result
        });
    } catch (e) {
        next(e);
    }
}

export const createPretestQuestion = async (req, res, next) => {
    try {
        const request = req.body;
        request.user_id = req.user.user_id;
        request.currentTime = req.currentTime;
        request.pretest_modul_id = req.params.pretest_modul_id;
        let result;
        if(request.type === "multiple_choice"){
            result = await serviceCreatePretestQuestionMultipleChoice(request)
        } else {
            result = await serviceCreatePretestQuestion(request)
        }
        res.status(200).json({
            data: result
        });
    } catch (e) {
        next(e);
    }
}

export const createMasterCategory = async(req, res, next) => {
    try {
        const request = req.body;
        request.currentTime = req.currentTime;
        const result = await serviceCreateMasterCategory(request);
        res.status(200).json({
            data: result
        });
    } catch (e) {
        next(e);
    }
}