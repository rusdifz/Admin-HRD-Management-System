import  {
    serviceGenerateByJobPost,
    serviceListQuestionAnswer,
    serviceCreateEvaluateQuestion
} from '../../../../service/mitra/pretest/evaluate/index.js';

export const generateByJobPost = async (req, res, next) => {
    try {
        const request = req.body;
        request.user_id = req.user.user_id;
        request.currentTime = req.currentTime;
        const result = await serviceGenerateByJobPost(request);
        res.status(200).json({
            data: result
        });
    } catch (e) {
        next(e);
    }
}

export const listQuestionAnswer = async (req, res, next) => {
    try {
        
    } catch (e) {
        next(e);
    }
};

export const createEvaluateQuestion = async (req, res, next) => {
    try {
        
    } catch (e) {
        next(e);
    }
}