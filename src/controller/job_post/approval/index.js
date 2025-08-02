import moment from "moment-timezone";
import "dotenv/config";

import {
  serviceUpdateApprovalJobApproved,
  serviceUpdateApprovalJobRejected,
  serviceListApprovalJobRejected,
  serviceDetailApprovalJobRejected,
} from "../../../service/job_post/approval/index.js";
import { responseSuccess } from "../../../middleware/response/index.js";

export const updateApprovalJobApproved = async (req, res, next) => {
  try {
    const currentTime = moment()
      .add(7, "hours")
      .format(process.env.FORMAT_TIMEZONE);
    const user_id = req.user.user_id;
    const jobPostId = req.params.jobPostId;
    const request = req.body;
    request.user_id = Number(user_id);
    request.currentTime = new Date(currentTime);
    request.jobPostId = jobPostId;
    const result = await serviceUpdateApprovalJobApproved(request);
    res.status(200).json({
      data: result,
    });
  } catch (e) {
    next(e);
  }
};

export const updateApprovalJobRejected = async (req, res, next) => {
  try {
    const user_id = req.user.user_id;
    const jobPostId = req.params.jobPostId;
    const request = req.body;
    request.user_id = user_id;
    request.currentTime = req.currentTime;
    request.jobPostId = jobPostId;
    const result = await serviceUpdateApprovalJobRejected(request);
    res.status(200).json({
      data: result,
    });
  } catch (e) {
    next(e);
  }
};

export const listApprovalJob = async (req, res, next) => {
  try {
    const queryDTO = {
      page: req?.query?.paginate ? parseInt(req.query.paginate) : 1,
      limit: req?.query?.limit ? parseInt(req.query.limit) : 10,
      sort: req?.query?.sort,
      order: req?.query?.order,
      body: req?.body,
      status: req.query.status,
      years: req.query.years,
      month: req.query.month,
      product_digital_name: req.query.product_digital_name,
      currentTime: req?.currentTime,
    };

    const data = await serviceListApprovalJobRejected(queryDTO);

    res
      .status(200)
      .json(
        responseSuccess(
          data.data,
          queryDTO.page,
          queryDTO.limit,
          data.countData
        )
      );
  } catch (e) {
    next(e);
  }
};

export const detailApprovalJob = async (req, res, next) => {
  try {
    const request = req.body;
    const user_id = req.user.user_id;
    const jobPostId = req.params.jobPostId;
    request.user_id = user_id;
    request.currentTime = req.currentTime;
    request.jobPostId = jobPostId;
    const data = await serviceDetailApprovalJobRejected(request);
    res.status(200).json({
      data: data,
    });
  } catch (e) {
    next(e);
  }
};
