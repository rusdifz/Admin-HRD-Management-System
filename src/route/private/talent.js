import express from "express";
import { 
    getListProductDigital,
    getListPretestByCategory,
    getListQuestionPretest,
    getQuestion,
    postAnswer,
    finishAnswer,
    savePretestTalent
 } from '../../controller/talent/pretest/index.js';

export const privateRouterTalent = new express.Router();

//Detail Module Pretest
privateRouterTalent.get('/api/talent/pretest/modul_detail/:category_id', getListPretestByCategory);

privateRouterTalent.get('/api/talent/getpretest', getListProductDigital);
//Preview Question Pretest
privateRouterTalent.get('/api/talent/previewquestion/:job_post_id?/:detailmodul_id', getListQuestionPretest);
privateRouterTalent.get('/api/talent/getquestion/:paginate/:job_post_id?/:detailmodul_id', getQuestion);

//Answer Pretest
privateRouterTalent.post('/api/talent/answer/:detail_modul', postAnswer);
privateRouterTalent.post('/api/talent/answerfinish/:job_post_id/:detail_modul', finishAnswer);
// privateRouterTalent.post('/api/talent/answerfinish', savePretestTalent);