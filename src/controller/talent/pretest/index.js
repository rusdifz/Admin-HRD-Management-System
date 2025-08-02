import { 
    serviceListProductDigital,
    servicePretestByCategory,
    serviceListModulQuestion,
    serviceGetQuestion,
    servicePostAnswer,
    serviceFinishAnswer
 } from '../../../service/talent/pretest/index.js';

export const getListProductDigital = async (req, res, next) => {
    try {
        const user_id = req.user.user_id;
        const request = req.body;
        request.user_id = user_id;
        request.currentTime = req.currentTime;
        const result = await serviceListProductDigital(request);
        res.status(200).json({
            data: result
        });
    } catch (e) {
        next(e);
    }
}

export const getListPretestByCategory = async (req, res, next) => {
    try {
        const user_id = req.user.user_id;
        const request = req.body;
        request.user_id = user_id;
        request.currentTime = req.currentTime;
        request.category_id = req.params.category_id;
        const result = await servicePretestByCategory(request);
        res.status(200).json({
            data: result
        });
    } catch (e) {
        next(e);
    }
}

export const getListQuestionPretest = async (req, res, next) => {
    try {
        const user_id = req.user.user_id;
        const request = req.body;
        request.user_id = user_id;
        request.currentTime = req.currentTime;
        request.job_post_id = req.params.job_post_id;
        request.detailmodul_id = req.params.detailmodul_id;
        const result = await serviceListModulQuestion(request);
        res.status(200).json({
            data: result
        });
    } catch (e) {
        next(e);
    }
}

export const getQuestion = async (req, res, next) => {
    try {
        const user_id = req.user.user_id;
        const request = req.body;
        request.user_id = user_id;
        request.currentTime = req.currentTime;
        request.paginate = req.params.paginate;
        request.job_post_id = req.params.job_post_id;
        request.detailmodul_id = req.params.detailmodul_id;
        const result = await serviceGetQuestion(request);
        res.status(200).json({
            data: result
        });
    } catch (e) {
        next(e);
    }
}

export const postAnswer = async (req, res, next) => {
    try {
        const user_id = req.user.user_id;
        const request = req.body;
        request.user_id = user_id;
        request.currentTime = req.currentTime;
        request.detailmodul_id = req.params.detailmodul_id;
        const result = await servicePostAnswer(req.files, request);
        res.status(200).json({
            data: result
        });
    } catch (e) {
        next(e);
    }
}

export const finishAnswer = async (req, res, next) => {
    try {
        const user_id = req.user.user_id;
        const request = req.body;
        request.user_id = user_id;
        request.currentTime = req.currentTime;
        request.job_post_id = req.params.job_post_id;
        request.detailmodul_id = req.params.detailmodul_id;
        const result = await serviceFinishAnswer(req.files, request);
        res.status(200).json({
            data: result
        });
    } catch (e) {
        next(e);
    }
}

export const savePretestTalent = async (req, res, next) => {
    try {
        const user_id = req.user.user_id;
        const request = req.body;
        request.user_id = user_id;
        request.currentTime = req.currentTime;
        request.question_id = req.params.question_id;
        let result;
        if(request.type === "multiple_choice"){
            result = await serviceAnswerPretestQuestionMultipleChoice(request);
        }else{
            result = await serviceAnswerPretestQuestion(request);
        }
        res.status(200).json({
            data: result
        });
    } catch (e) {
        next(e);
    }
}