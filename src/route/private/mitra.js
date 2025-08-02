import express from "express";
import { download } from "../../helper/file/index.js";
// import { createMitraAccount } from "../../controller/mitra/talent_mitra/create_mitra_account/index.js";
// import { listMitraAccount } from "../../controller/mitra/list_mitra/index.js";
import {
    createMitraAccount,
    listMitraAccount,
    mitraAccountDetail
} from "../../controller/mitra/index.js"
import {
    createPretestModul,
    createPretestModulBefore,
    createPretestQuestion,
    createMasterCategory,
} from "../../controller/mitra/pretest/setup/index.js";
import {
    getListMasterCategory,
    getListPretestModul,
    getListPretestModulDetail,
    getListQuestionType
} from "../../controller/mitra/pretest/list/index.js";

import {
    generateByJobPost,
    listQuestionAnswer,
    createEvaluateQuestion
} from "../../controller/mitra/pretest/evaluate/index.js";

export const privateRouterMitra = new express.Router();
// privateRouterMitra.get('/download/:file_type/:doc_id', download);
privateRouterMitra.post('/api/admin/mitra', createMitraAccount)
privateRouterMitra.get('/api/admin/mitra', listMitraAccount)
privateRouterMitra.get('/api/admin/mitra_detail/:mitra_id', mitraAccountDetail)

// PRETEST
privateRouterMitra.get('/api/admin/mitra/pretest/question', getListQuestionType)
privateRouterMitra.get('/api/admin/mitra/pretest/master_category', getListMasterCategory)
privateRouterMitra.post('/api/admin/mitra/pretest/master_category', createMasterCategory)
privateRouterMitra.get('/api/admin/mitra/pretest/master', getListPretestModul)
privateRouterMitra.get('/api/admin/mitra/pretest/modul_detail/:pretest_modul_id', getListPretestModulDetail)

//Create Free Test Modul
privateRouterMitra.post('/api/admin/mitra/pretest/modul/create/before', createPretestModulBefore)

//Create Pretest
privateRouterMitra.post('/api/admin/mitra/pretest/question/create/:pretest_modul_id', createPretestQuestion)
privateRouterMitra.post('/api/admin/mitra/pretest/modul/update/:pretest_modul_id', createPretestModul)

//Evaluate Pretest
privateRouterMitra.post('/api/admin/pretest/evaluate/generate', generateByJobPost);
privateRouterMitra.get('/api/admin/pretest/evaluate/result/:category_id', listQuestionAnswer);
privateRouterMitra.post('/api/admin/pretest/evaluate/save/:pretest_modul_id', createEvaluateQuestion);