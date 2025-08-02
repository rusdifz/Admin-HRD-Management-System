import { logger } from "../../../application/logging/index.js";
import { ResponseError } from "../../../helper/error/global/index.js";
import {
  serviceGetSetupDocument,
  serviceGetDetailSetupDocument,
  serviceCreateAmandemenPkwtKhususNormal,
  serviceCreateKontrakFreelance,
  serviceCreateKontrakInternship,
  serviceCreateKontrakPerjanjianPekerjaHarianLepas,
  serviceCreateOfferingLetterKhusus,
  serviceCreateOfferingLetterNormal,
  serviceCreatePkwtKhususNormal,
  serviceListDocumentType,
  serviceTrackingDocument,
  serviceTrackingDocumentDetail,
  serviceGetTemporaryFilesSendDocument,
} from "../../../service/document/setup/index.js";
import moment from "moment-timezone";
import "dotenv/config";
import { TypeDocumentEnum } from "../../../helper/enums/document.enum.js";

export const listDocumentType = async (req, res, next) => {
  try {
    const result = await serviceListDocumentType(
      req?.query?.product_digital_id
    );

    res.status(200).json({
      message: "success",
      data: result,
    });
  } catch (e) {
    next(e);
  }
};

export const getSetupDetailDocument = async (req, res, next) => {
  try {
    const { job_provider_id, type_document, employee_id } = req.query;

    if (!job_provider_id || !type_document || !employee_id) {
      throw new Error(
        "Invalid parameters: job_provider_id , employee_id , type_document must be filled."
      );
    }

    const result = await serviceGetDetailSetupDocument(
      job_provider_id,
      type_document,
      employee_id
    );
    res.status(200).json({
      data: result,
    });
  } catch (e) {
    next(e);
  }
};

export const getSetupDocument = async (req, res, next) => {
  try {
    const { job_provider_id, type_document } = req.query;

    const result = await serviceGetSetupDocument(
      job_provider_id,
      type_document
    );
    res.status(200).json({
      data: result,
    });
  } catch (e) {
    next(e);
  }
};

export const createDocument = async (req, res, next) => {
  try {
    const currentTime = moment()
      .add(7, "hours")
      .format(process.env.FORMAT_TIMEZONE);
    const user_id = req.user.user_id;
    const request = req.body;

    request.user_id = user_id;
    request.currentTime = new Date(currentTime).toISOString();

    logger.info("Request : ", request);

    console.log("cac");

    let result;

    switch (request.type_document) {
      case TypeDocumentEnum.amandemenPkwt:
        result = await serviceCreateAmandemenPkwtKhususNormal(request);
        break;

      case TypeDocumentEnum.kontrakFreelance:
        result = await serviceCreateKontrakFreelance(request);
        break;

      case TypeDocumentEnum.kontrakInternship:
        result = await serviceCreateKontrakInternship(request);
        break;

      case TypeDocumentEnum.offeringLetter:
        result = await serviceCreateOfferingLetterNormal(request);
        break;
      case TypeDocumentEnum.pkwt:
        result = await serviceCreatePkwtKhususNormal(request);
        break;

      default:
        throw new ResponseError(500, "Invalid Document type");
    }

    // if (request.type_document == TypeDocumentEnum.amandemenPkwt) {
    //
    // } else if (request.type_document == "Kontrak Freelance") {
    //   result = await serviceCreateKontrakFreelance(request);
    // } else if (request.type_document == "Kontrak Internship") {
    //   result = await serviceCreateKontrakInternship(request);
    // } else if (request.type_document == "Offering Letter Khusus") {
    //   result = await serviceCreateOfferingLetterKhusus(request);
    // } else if (request.type_document == "Offering Letter Normal") {
    //   result = await serviceCreateOfferingLetterNormal(request);
    // } else if (request.type_document == "PKWT Khusus & Normal") {
    //   result = await serviceCreatePkwtKhususNormal(request);
    // } else if (
    //   request.type_document == "Kontrak Perjanjian Pekerja Harian Lepas"
    // ) {
    //   result = await serviceCreateKontrakPerjanjianPekerjaHarianLepas(request);
    // } else {
    //   throw new ResponseError(500, "Invalid Document type");
    // }

    res.status(200).json({
      data: result,
    });
  } catch (e) {
    next(e);
  }
};

export const trackingDocument = async (req, res, next) => {
  try {
    const { userId } = req.params;

    const result = await serviceTrackingDocumentDetail(userId);
    res.status(200).json({
      data: result,
    });
  } catch (e) {
    next(e);
  }
};

export const getTemporaryFilesSendDocument = async (req, res, next) => {
  try {
    const { employee_id, detail_renumeration, batch_renumeration } = req.query;

    const result = await serviceGetTemporaryFilesSendDocument(
      employee_id,
      detail_renumeration,
      batch_renumeration
    );
    res.status(200).json({
      data: result,
    });
  } catch (e) {
    next(e);
  }
};
