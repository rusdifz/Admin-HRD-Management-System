import express from "express";
import {
  createAccountSetup,
  listAccountSetup,
  editAccountSetup,
  deleteAccountSetup,
} from "../../controller/account/index.js";
import {
  editAdminAccount,
  createAdminAccount,
  detailAdminAccount,
  listAdminAccount,
} from "../../controller/admin/index.js";
import {
  getHelpCenter,
  updateHelpCenter,
  createHelpCenter,
} from "../../controller/help_center/index.js";

import {
  getListBenefitsCompany,
  createBenefitsCompany,
  editBenefitsCompany,
  deleteBenefitsCompany,
} from "../../controller/job_post/benefits_company/index.js";

import {
  getListEducation,
  createEducation,
  editEducation,
  deleteEducation,
} from "../../controller/job_post/education/index.js";

import {
  getListExperience,
  createExperience,
  editExperience,
  deleteExperience,
} from "../../controller/job_post/experience/index.js";

import {
  getListJobSpecialization,
  createJobSpecialization,
  editJobSpecialization,
  deleteJobSpecialization,
} from "../../controller/job_post/job_specialization/index.js";

import {
  getListWorkLevel,
  createWorkLevel,
  editWorkLevel,
  deleteWorkLevel,
} from "../../controller/job_post/work_level/index.js";

import {
  getListWorkLocation,
  createWorkLocation,
  editWorkLocation,
  deleteWorkLocation,
} from "../../controller/job_post/work_location/index.js";

import {
  updateApprovalJobApproved,
  updateApprovalJobRejected,
  listApprovalJob,
  detailApprovalJob,
} from "../../controller/job_post/approval/index.js";

import {
  getListRolesProductDigital,
  getUsersProductDigital,
  createRoomMessage,
  listRoomMessage,
  detailRoomMessage,
  createReplyDetailMessage,
  createRoomMessageInDetail,
} from "../../controller/inbox/room_message/inbox.js";

import {
  createRemunerationCalculates,
  serviceGetDetailRemunerationCalculates,
} from "../../controller/remuneration/calculates/index.js";

import {
  listApprovalRemuneration,
  detailApprovalRemuneration,
  updateApprovedRejectedRemuneration,
  deleteDetailRemuneration,
  deleteEmployeeFromRemuneration,
} from "../../controller/remuneration/approval/index.js";

import {
  getDataSheet1,
  getDataSheet12,
} from "../../service/spreadsheet/sheet1/index.js";
import { getDataSheet2 } from "../../service/spreadsheet/sheet2/index.js";
import { getDataSheet3 } from "../../service/spreadsheet/sheet3/index.js";
import { getDataSheet4 } from "../../service/spreadsheet/sheet4/index.js";
import { exportDataSheet5 } from "../../service/spreadsheet/sheet5/index.js";
// import { getDataSheet6 } from "../../service/spreadsheet/sheet6/index.js";
import { exportDataSheet6 } from "../../service/spreadsheet/sheet6/index.js";

import {
  getListTalent,
  getDetailTalent,
  getTalentHistory,
  mitraTalentList,
  getDetailTalentMitra
} from "../../controller/talent/index.js";

import {
  createDocument,
  listDocumentType,
  getSetupDocument,
  getSetupDetailDocument,
  trackingDocument,
  getTemporaryFilesSendDocument,
} from "../../controller/document/setup/index.js";

import {
  listSendDocument,
  detailSendDocument,
  previewSetupBeforeSendDocument,
  updateSetupBeforeSendDocument,
  listSettingDocument,
  updateSettingDocument,
  updateContractManual,
  updateExistingContract,
  updateSendingSendDocument,
  sendAllSendingDocument,
  listContractTemplete,
  generateContractTemplate,
  sendContractTemplate,
  sendContractByInboxTemplate,
  updateFileDocumentTracking,
} from "../../controller/document/send/index.js";

import { getCommonListProductDigital } from "../../controller/common/product_digital/index.js";

import {
  getListDashboard,
  getFluktuatif,
  getListAllAvailablePosition,
} from "../../controller/dashboard/index.js";

import {
  listNotif,
  detailNotif,
  createNotif,
  deleteNotif,
} from "../../controller/notification/index.js";

import { getListPayslip, manualSend } from "../../controller/payslip/index.js";

import {
  getListSheet1,
  getListSheet1Batch,
} from "../../controller/spreadsheet/sheet1/index.js";
import {
  getListSheet2,
  getListSheet2Batch,
} from "../../controller/spreadsheet/sheet2/index.js";
import {
  getListSheet3,
  getListSheet3Batch,
} from "../../controller/spreadsheet/sheet3/index.js";
import {
  getListSheet4,
  getListSheet4Batch,
} from "../../controller/spreadsheet/sheet4/index.js";
import {
  getListSheet5,
  getListSheet5Batch,
} from "../../controller/spreadsheet/sheet5/index.js";
import {
  getListSheet6,
  getListSheet6Batch,
} from "../../controller/spreadsheet/sheet6/index.js";

// master data
import { masterJobSpecialistGet } from "../../controller/master_data/index.js";

import {
  pretestCreate,
  pretestGet,
  pretestDelete,
  pretestDetailGet,
  pretestDetailPick,
  pretestUpdate,
  pretestScoringList,
  pretestDetailAnswer,
  pretestScoring,
  pretestScoringFinish
} from "../../controller/pretest/index.js";

export const privateRouter = new express.Router();

// Common
privateRouter.get(
  "/api/common/list/product_digital",
  getCommonListProductDigital
);

// Payslip
privateRouter.get("/api/admin/payslip/list", getListPayslip);
privateRouter.post("/api/admin/payslip/send", manualSend);

// Dashboard
privateRouter.get("/api/admin/dashboard/list", getListDashboard);
privateRouter.get("/api/admin/dashboard/available_position", getListAllAvailablePosition);
privateRouter.get("/api/admin/dashboard/fluktuatif", getFluktuatif);

// Notif
privateRouter.get("/api/admin/notif/list", listNotif);
privateRouter.get("/api/admin/notif/detail/:notifId", detailNotif);
privateRouter.post("/api/admin/notif/create", createNotif);
privateRouter.delete("/api/admin/notif/delete/:notifId", deleteNotif);

// get Data From SpreadSheet
// privateRouter.get('/api/sheet1', getDataSheet1);
// privateRouter.get('/api/list/sheet1', getListSheet1);
// privateRouter.get("/api/sheet/saltab/sync", getDataSheet12);
privateRouter.get("/api/sheet/saltab/sync", getDataSheet1);
privateRouter.get("/api/sheet/saltab", getListSheet1);
privateRouter.get("/api/sheet/saltab/batch", getListSheet1Batch);

// privateRouter.get('/api/sheet2', getDataSheet2);
// privateRouter.get('/api/list/sheet2', getListSheet2);
privateRouter.get("/api/sheet/bpjskes/sync", getDataSheet2);
privateRouter.get("/api/sheet/bpjskes", getListSheet2);
privateRouter.get("/api/sheet/bpjskes/batch", getListSheet2Batch);

// privateRouter.get('/api/sheet3', getDataSheet3);
// privateRouter.get('/api/list/sheet3', getListSheet3);
privateRouter.get("/api/sheet/bpjstk/sync", getDataSheet3);
privateRouter.get("/api/sheet/bpjstk", getListSheet3);
privateRouter.get("/api/sheet/bpjstk/batch/", getListSheet3Batch);

// privateRouter.get('/api/sheet4', getDataSheet4);
// privateRouter.get('/api/list/sheet4', getListSheet4);
privateRouter.get("/api/sheet/pajak/sync", getDataSheet4);
privateRouter.get("/api/sheet/pajak", getListSheet4);
privateRouter.get("/api/sheet/pajak/batch", getListSheet4Batch);

// privateRouter.get('/api/sheet5', getDataSheet5);
// privateRouter.get('/api/list/sheet5', getListSheet5);
// privateRouter.get("/api/sheet/mergeTA/sync", getDataSheet5);
privateRouter.get("/api/sheet/mergeTA/sync", exportDataSheet5);
privateRouter.get("/api/sheet/mergeTA", getListSheet5);
privateRouter.get("/api/sheet/mergeTA/batch", getListSheet5Batch);

// privateRouter.get('/api/sheet6', getDataSheet6);
// privateRouter.get('/api/list/sheet6', getListSheet6);
privateRouter.get("/api/sheet/mergeProduct/sync", exportDataSheet6);
privateRouter.get("/api/sheet/mergeProduct", getListSheet6);
privateRouter.get("/api/sheet/mergeProduct/batch", getListSheet6Batch);

// admin
privateRouter.patch("/api/admin/edit_account", editAdminAccount);
privateRouter.get("/api/admin/detail/account", detailAdminAccount);
privateRouter.get("/api/admin/account", listAdminAccount);
privateRouter.post("/api/admin/account", createAdminAccount);

// Help Center
privateRouter.get("/api/admin/help_center/", getHelpCenter);
privateRouter.post("/api/admin/help_center/", createHelpCenter);
privateRouter.patch("/api/admin/help_center/:helpCenterId", updateHelpCenter);

// Account Setup
privateRouter.get("/api/admin/account_setup", listAccountSetup);
privateRouter.post("/api/admin/account_setup", createAccountSetup);
privateRouter.patch("/api/admin/account_setup/:id", editAccountSetup);
privateRouter.delete("/api/admin/account_setup/:id", deleteAccountSetup);

// Job Post
// Benefit Company
privateRouter.get(
  "/api/admin/job_post/benefits_company",
  getListBenefitsCompany
);
privateRouter.post(
  "/api/admin/job_post/benefits_company",
  createBenefitsCompany
);
privateRouter.put(
  "/api/admin/job_post/benefits_company/:id",
  editBenefitsCompany
);
privateRouter.delete(
  "/api/admin/job_post/benefits_company/:id",
  deleteBenefitsCompany
);

// Education
privateRouter.get("/api/admin/job_post/education", getListEducation);
privateRouter.post("/api/admin/job_post/education", createEducation);
privateRouter.put("/api/admin/job_post/education/:id", editEducation);
privateRouter.delete("/api/admin/job_post/education/:id", deleteEducation);

// Experience
privateRouter.get("/api/admin/job_post/experience", getListExperience);
privateRouter.post("/api/admin/job_post/experience", createExperience);
privateRouter.put("/api/admin/job_post/experience/:id", editExperience);
privateRouter.delete("/api/admin/job_post/experience/:id", deleteExperience);

// Job Specialization
privateRouter.get(
  "/api/admin/job_post/job_specialization",
  getListJobSpecialization
);
privateRouter.post(
  "/api/admin/job_post/job_specialization",
  createJobSpecialization
);
privateRouter.put(
  "/api/admin/job_post/job_specialization/:id",
  editJobSpecialization
);
privateRouter.delete(
  "/api/admin/job_post/job_specialization/:id",
  deleteJobSpecialization
);

// Work Level
privateRouter.get("/api/admin/job_post/work_level", getListWorkLevel);
privateRouter.post("/api/admin/job_post/work_level", createWorkLevel);
privateRouter.put("/api/admin/job_post/work_level/:id", editWorkLevel);
privateRouter.delete("/api/admin/job_post/work_level/:id", deleteWorkLevel);

// Work Location
privateRouter.get("/api/admin/job_post/work_location", getListWorkLocation);
privateRouter.post("/api/admin/job_post/work_location", createWorkLocation);
privateRouter.put("/api/admin/job_post/work_location/:id", editWorkLocation);
privateRouter.delete(
  "/api/admin/job_post/work_location/:id",
  deleteWorkLocation
);

// Approvel
privateRouter.post(
  "/api/admin/job_post/approve/:jobPostId",
  updateApprovalJobApproved
);
privateRouter.post(
  "/api/admin/job_post/rejected/:jobPostId",
  updateApprovalJobRejected
);
privateRouter.get("/api/admin/job_post", listApprovalJob);
privateRouter.get("/api/admin/job_post/:jobPostId", detailApprovalJob);

// Inbox
privateRouter.get(
  "/api/admin/inbox/room_message/detail_room/:room_message_id",
  detailRoomMessage
);
privateRouter.get(
  "/api/admin/inbox/room_message/list_roles/:roles",
  getListRolesProductDigital
);
privateRouter.get(
  "/api/admin/inbox/room_message/list_users",
  getUsersProductDigital
);
privateRouter.post(
  "/api/admin/inbox/room_message/create/:employee_id",
  createRoomMessage
);
privateRouter.post(
  "/api/admin/inbox/room_message/create_room/detail_room",
  createRoomMessageInDetail
);
privateRouter.get("/api/admin/inbox/room_message", listRoomMessage);
privateRouter.post(
  "/api/admin/inbox/room_message/detail_room/reply/:room_message_id",
  createReplyDetailMessage
);

// remuneration calculates
privateRouter.post(
  "/api/admin/remuneration/calculates",
  createRemunerationCalculates
);
privateRouter.get(
  "/api/admin/remuneration/calculates",
  serviceGetDetailRemunerationCalculates
);
privateRouter.get("/api/admin/remuneration/list", listApprovalRemuneration);
privateRouter.get(
  "/api/admin/remuneration/detail/:remuneration_id",
  detailApprovalRemuneration
);
privateRouter.post(
  "/api/admin/remuneration/update/employee/:remuneration_id/:status",
  updateApprovedRejectedRemuneration
);
privateRouter.delete(
  "/api/admin/remuneration/detail/:remuneration_id",
  deleteDetailRemuneration
);
privateRouter.delete(
  "/api/admin/remuneration/detail/employee/:remuneration_detail_id",
  deleteEmployeeFromRemuneration
);

// Talent
privateRouter.get("/api/admin/talent/list", getListTalent);
privateRouter.get("/api/admin/talent/detail/:employeeId", getDetailTalent);
privateRouter.get("/api/admin/talent/history", getTalentHistory);

// SEND DOCUMNET
// Document
privateRouter.get("/api/admin/document/tracking/:userId", trackingDocument);
privateRouter.get("/api/admin/document/setup_document/type", listDocumentType);
privateRouter.get("/api/admin/document/setup_document", getSetupDocument);
privateRouter.get("/api/admin/document/setup_document/detail", getSetupDetailDocument);
privateRouter.post("/api/admin/document/setup_document", createDocument);
privateRouter.get("/api/admin/document/get_document_template", getTemporaryFilesSendDocument);
privateRouter.get("/api/admin/document/send_document/list", listSendDocument);
privateRouter.get(
  "/api/admin/document/send_document/detail",
  detailSendDocument
);
privateRouter.get(
  "/api/admin/document/preview/send_document/detail",
  previewSetupBeforeSendDocument
);

privateRouter.post(
  "/api/admin/document/contract_template/inbox",
  sendContractByInboxTemplate
);

privateRouter.post(
  "/api/admin/document/tracking/update",
  updateFileDocumentTracking
);

privateRouter.post(
  "/api/admin/document/contract_template/send",
  sendContractTemplate
);

privateRouter.post(
  "/api/admin/document/setup/send_document/update",
  updateSetupBeforeSendDocument
);

privateRouter.post(
  "/api/admin/document/setup/send_document/sending",
  updateSendingSendDocument
);
privateRouter.post(
  "/api/admin/document/send_document/sendall",
  sendAllSendingDocument
);

// setting documnet
privateRouter.get(
  "/api/admin/document/setting_document/list",
  listSettingDocument
);
privateRouter.post(
  "/api/admin/document/setting_document/update",
  updateSettingDocument
);

privateRouter.get(
  "/api/admin/document/setting_document/list_contract_templete", 
  listContractTemplete
);

// Contract Manula
privateRouter.post(
  "/api/admin/document/contract_manual/update",
  updateContractManual
);
// Existing Contract
privateRouter.post(
  "/api/admin/document/existing_contract/update",
  updateExistingContract
);

// master job specialisr
privateRouter.get("/api/admin/master/job_specialist", masterJobSpecialistGet);

//set up pretest
privateRouter.get("/api/admin/pretest", pretestGet);
privateRouter.post("/api/admin/pretest", pretestCreate);
privateRouter.put("/api/admin/pretest", pretestUpdate);
privateRouter.delete("/api/admin/pretest", pretestDelete);
privateRouter.get("/api/admin/pretest_detail", pretestDetailGet);
privateRouter.post("/api/admin/pretest_pick", pretestDetailPick);
privateRouter.get("/api/admin/pretest_scoring", pretestScoringList);
privateRouter.get("/api/admin/pretest_scoring_detail", pretestDetailAnswer);
privateRouter.put("/api/admin/pretest_scoring", pretestScoring);
privateRouter.post("/api/admin/pretest_scoring_finish", pretestScoringFinish);

// talent mitra list
privateRouter.get("/api/admin/mitra/talent", mitraTalentList);
privateRouter.get("/api/admin/mitra/talent/:employeeId", getDetailTalentMitra);

