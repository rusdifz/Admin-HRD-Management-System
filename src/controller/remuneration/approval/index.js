import {
  serviceListApprovalRemuneration,
  serviceDetailRemuneration,
  serviceRemunerationApprovedRejected,
  serviceDeleteRemunerationDetail,
  serviceDeleteEmployeeFromRemuneration,
} from "../../../service/remuneration/approval/index.js";

export const listApprovalRemuneration = async (req, res, next) => {
  try {
    const request = req.body;
    request.currentTime = req.currentTime;
    request.status = req.query.status;
    request.years = req.query.years;
    request.month = req.query.month;
    request.product_digital_name = req.query.product_digital_name;
    const result = await serviceListApprovalRemuneration(request);
    res.status(200).json({
      data: result,
    });
  } catch (e) {
    next(e);
  }
};

export const detailApprovalRemuneration = async (req, res, next) => {
  try {
    const request = req.body;
    request.currentTime = req.currentTime;
    request.remuneration_id = req.params.remuneration_id;
    console.log(request);
    const result = await serviceDetailRemuneration(request);
    res.status(200).json({
      data: result,
    });
  } catch (e) {
    next(e);
  }
};

export const updateApprovedRejectedRemuneration = async (req, res, next) => {
  try {
    // if (!req.files || Object.keys(req.files).length === 0) {
    //     return res.status(400).json({
    //         error: "No files uploaded"
    //     });
    // }
    const user_id = req.user.user_id;
    const request = req.body;
    request.currentTime = req.currentTime;
    request.remuneration_id = req.params.remuneration_id;
    request.status = req.params.status;
    request.user_id = user_id;
    const result = await serviceRemunerationApprovedRejected(
      req.files,
      request
    );
    res.status(200).json({
      data: result,
    });
  } catch (e) {
    next(e);
  }
};

export const deleteDetailRemuneration = async (req, res, next) => {
  try {
    const user_id = req.user.user_id;
    const request = req.body;
    request.currentTime = req.currentTime;
    request.remuneration_id = req.params.remuneration_id;
    request.user_id = user_id;
    const result = await serviceDeleteRemunerationDetail(request);
    res.status(200).json({
      data: result,
    });
  } catch (e) {
    next(e);
  }
};

export const deleteEmployeeFromRemuneration = async (req, res, next) => {
  try {
    const remuneration_detail_id = req.params.remuneration_detail_id;

    const result = await serviceDeleteEmployeeFromRemuneration({
      remuneration_detail_id,
    });

    res.status(200).json({
      message: "Employee removed successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};
