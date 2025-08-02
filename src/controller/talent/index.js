import {
  serviceLoginTalent,
  serviceListTalent,
  serviceDetailTalent,
  serviceHistoryTalent,
  serviceMitraTalentList,
  serviceDetailTalentMitra,
} from "../../service/talent/index.js";
import { getDomain } from "../../utils/domain/index.js";

export const loginTalent = async (req, res, next) => {
  try {
    const request = req.body;
    request.currentTime = req.currentTime;
    const result = await serviceLoginTalent(request);
    res.status(200).json({
      data: result,
    });
  } catch (e) {
    next(e);
  }
};

export const getListTalent = async (req, res, next) => {
  try {
    //define DTO

    const queryDTO = {
      page: req?.query?.page ? parseInt(req.query.page) : 1,
      limit: req?.query?.size ? parseInt(req.query.size) : 10,
      sort: req?.query?.sort,
      order: req?.query?.order,
      digital_product: req?.query?.digital_product,
      document: req?.query?.document,
      document_tracking: req?.query?.document_tracking ? req.query.document_tracking.toLowerCase().replace(/_/g, ' ') : undefined,
      selection_type: req?.query?.selection_type,
      employee_type: req?.query?.employee_type,
      user_id: req?.user?.user_id,
      currentTime: req?.currentTime,
    };

    const result = await serviceListTalent(queryDTO);

    res.status(200).json({
      data: result,
    });
  } catch (e) {
    next(e);
  }
};

export const getDetailTalent = async (req, res, next) => {
  try {
    const user_id = req.user.user_id;
    const employeeId = req.params.employeeId;
    const request = req.body;
    request.user_id = user_id;
    request.currentTime = req.currentTime;
    request.employeeId = employeeId;
    const result = await serviceDetailTalent(request);
    res.status(200).json({
      data: result,
    });
  } catch (e) {
    next(e);
  }
};

export const getTalentHistory = async (req, res, next) => {
  try {
    const result = await serviceHistoryTalent();
    res.status(200).json({
      data: result,
    });
  } catch (e) {
    next(e);
  }
};

export const mitraTalentList = async (req, res, next) => {
  try {
    const queryDTO = {
      page: req?.query?.paginate ? Number(req.query.paginate) : 1,
      limit: req?.query?.limit ? Number(req.query.limit) : 10,
      key_search: req?.query?.key_search ?? null,
      education_id: req?.query?.education_id ?? null,
      experience_id: req?.query?.experience_id ?? null,
      job_specialist_id: req?.query?.job_specialist_id ?? null,
      mitra_id: req?.query?.mitra_id ?? null,
      competence_test_id: req?.query?.competence_test_id ?? null,
    };

    const result = await serviceMitraTalentList(queryDTO);

    res.status(200).json({
      data: result,
    });
  } catch (e) {
    next(e);
  }
};
export const getDetailTalentMitra = async (req, res, next) => {
  try {
    const request = {
      params: req?.params,
    };
    const result = await serviceDetailTalentMitra(request);
    res.status(200).json({
      data: result,
    });
  } catch (e) {
    next(e);
  }
};
