import {
  serviceListSendDocument,
  serviceDetailSendDocument,
  serviceGetPreviewSendDocument,
  serviceUpdatePreviewSendDocument,
  serviceGetSettingDocument,
  serviceUpdateSettingDocument,
  serviceUpdateContractManual,
  serviceGenerateContractTemplate,
  serviceUpdateExistingContract,
  serviceSendingDocument,
  serviceSendAllDocument,
  serviceGetListContractTemplete,
  serviceSendContractTemplate,
  serviceUpdateFileDocumentTracking,
  serviceSendByInboxContractTemplate,
} from "../../../service/document/send/index.js";

// src/utils/domain/index.js
import { getDomain } from "../../../../src/utils/domain/index.js";

export const listSendDocument = async (req, res, next) => {
  try {
    const queryDTO = {
      years: req?.query?.years,
      month: req?.query?.month,
      product_digital_name: req?.query?.product_digital_name,
      currentTime: req?.currentTime,
      user_id: req?.user?.user_id,
    };

    const result = await serviceListSendDocument(queryDTO);

    res.status(200).json({
      data: result,
    });
  } catch (e) {
    next(e);
  }
};

export const detailSendDocument = async (req, res, next) => {
  try {
    const user_id = req.user.user_id;
    const request = req.body;
    request.user_id = user_id;
    request.currentTime = req.currentTime;
    request.batch_remuneration_id = req.query.batch_remuneration_id;
    const result = await serviceDetailSendDocument(request);
    res.status(200).json({
      data: result,
    });
  } catch (e) {
    next(e);
  }
};

export const listSettingDocument = async (req, res, next) => {
  try {
    const user_id = req.user.user_id;
    const request = req.body;
    request.user_id = user_id;
    request.currentTime = req.currentTime;
    const result = await serviceGetSettingDocument(request);
    res.status(200).json({
      data: result,
    });
  } catch (e) {
    next(e);
  }
};

export const listContractTemplete = async (req, res, next) => {
  try {
    const user_id = req.user.user_id;
    const request = {
      ...req.body,
      user_id: user_id,
      currentTime: req.currentTime,
      type_document: req.query.type_document,
      job_provider_id: req.query.job_provider_id,
      employee_id: req.query.employee_id,
    };
    const result = await serviceGetListContractTemplete(request);
    res.status(200).json({
      data: result,
    });
  } catch (e) {
    next(e);
  }
};

export const updateSettingDocument = async (req, res, next) => {
  try {
    const user_id = req.user.user_id;
    const request = req.body;
    request.user_id = user_id;
    request.currentTime = req.currentTime;
    const result = await serviceUpdateSettingDocument(request);
    res.status(200).json({
      data: result,
    });
  } catch (e) {
    next(e);
  }
};
export const generateContractTemplate = async (req, res, next) => {
  try {
    // const user_id = req.user.user_id;
    const request = req.body;
    const result = await serviceGenerateContractTemplate(request);
    res.status(200).json({
      data: result,
    });
  } catch (e) {
    next(e);
  }
};
export const sendContractByInboxTemplate = async (req, res, next) => {
  try {
    // const user_id = req.user.user_id;
    const user_id = req.user.user_id;
    const request = req.body;
    request.user_id = user_id;
    request.currentTime = req.currentTime;
    const result = await serviceSendByInboxContractTemplate(request, user_id);
    res.status(200).json({
      data: result,
    });
  } catch (e) {
    next(e);
  }
};

export const updateFileDocumentTracking = async (req, res, next) => {
  try {
    // const user_id = req.user.user_id;
    const user_id = req.user.user_id;
    const request = req.body;
    request.user_id = user_id;
    request.currentTime = req.currentTime;
    const result = await serviceUpdateFileDocumentTracking(req.files, request);
    res.status(200).json({
      data: result,
    });
  } catch (e) {
    next(e);
  }
};

export const sendContractTemplate = async (req, res, next) => {
  try {
    const user_id = req.user.user_id;
    const request = req.body;
    request.user_id = user_id;
    request.currentTime = req.currentTime;
    const result = await serviceSendContractTemplate(request, user_id);
    res.status(200).json({
      data: result,
    });
  } catch (e) {
    next(e);
  }
};

export const updateContractManual = async (req, res, next) => {
  try {
    const user_id = req.user.user_id;
    const request = req.body;
    request.user_id = user_id;
    request.currentTime = req.currentTime;
    const result = await serviceUpdateContractManual(
      req.files,
      request,
      user_id
    );
    res.status(200).json({
      data: result,
    });
  } catch (e) {
    next(e);
  }
};

export const updateExistingContract = async (req, res, next) => {
  try {
    const user_id = req.user.user_id;
    const request = req.body;
    request.user_id = user_id;
    request.currentTime = req.currentTime;
    const result = await serviceUpdateExistingContract(req.files, request);
    res.status(200).json({
      data: result,
    });
  } catch (e) {
    next(e);
  }
};

export const previewSetupBeforeSendDocument = async (req, res, next) => {
  try {
    const user_id = req.user.user_id;
    const request = req.body;
    request.user_id = user_id;
    request.currentTime = req.currentTime;
    request.document_id = req.query.document_id;
    const result = await serviceGetPreviewSendDocument(request);
    res.status(200).json({
      data: result,
    });
  } catch (e) {
    next(e);
  }
};

export const updateSetupBeforeSendDocument = async (req, res, next) => {
  try {
    const user_id = req.user.user_id;
    const request = req.body;
    request.user_id = user_id;
    request.currentTime = req.currentTime;
    request.document_id = req.query.document_id;
    const result = await serviceUpdatePreviewSendDocument(request);
    res.status(200).json({
      data: result,
    });
  } catch (e) {
    next(e);
  }
};

export const updateSendingSendDocument = async (req, res, next) => {
  try {
    const user_id = req.user.user_id;
    const request = req.body;
    request.user_id = user_id;
    request.currentTime = req.currentTime;
    request.document_id = req.query.document_id;
    request.domain = getDomain(req);
    console.log("request domain", request.domain);
    const result = await serviceSendingDocument(request);
    res.status(200).json({
      data: result,
    });
  } catch (e) {
    next(e);
  }
};

export const sendAllSendingDocument = async (req, res, next) => {
  try {
    const user_id = req.user.user_id;
    const request = req.body;
    request.user_id = user_id;
    request.currentTime = req.currentTime;
    console.log(req.currentTime);
    const data = await serviceSendAllDocument(request);
    res.status(200).json({
      message: "ok",
    });
  } catch (e) {
    next(e);
  }
};
