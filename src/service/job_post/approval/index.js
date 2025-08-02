import { ResponseError } from "../../../helper/error/global/index.js";
import { prismaClient } from "../../../application/database/index.js";
import { message, status } from "../../../helper/message/index.js";
import { validate } from "../../../validation/index.js";
import { pagination, paginate } from "../../../helper/pagination/index.js";
import { updateApprovalJobRejectedValidation } from "../../../validation/job_post/approval/index.js";
import moment from "moment-timezone";
import { logger } from "../../../application/logging/index.js";
import "dotenv/config";
import { convertMonthStringToNumber } from "../../../helper/date/index.js";

export const serviceUpdateApprovalJobApproved = async (request) => {
  try {
    const { jobPostId, currentTime } = request;
    const jobPost = await prismaClient.job_post.findFirst({
      where: { id: jobPostId },
    });

    logger.info("Request : ", request);

    const currentTimeInsert = moment().format(process.env.FORMAT_TIMEZONE);
    const valueCurrentTime = new Date(currentTimeInsert).toISOString();

    if (!jobPost) {
      throw new ResponseError(404, message.notFound);
    }

    let updatedData = {};
    if (currentTime < jobPost.start_post) {
      updatedData = {
        status_approve: status.approved,
        status_active: status.Active,
      };
    }
    if (currentTime > jobPost.start_post) {
      updatedData = {
        start_post: valueCurrentTime,
        status_approve: status.approved,
        status_active: status.Active,
      };
    }
    if (currentTime > jobPost.closed_post) {
      updatedData = {
        status_active: status.unActive,
        status_approve: status.approved,
        status_active: status.Active,
      };
    }

    const updatedJobPost = await prismaClient.job_post.update({
      where: { id: jobPostId },
      data: updatedData,
    });

    return { message: message.success };
  } catch (error) {
    throw new ResponseError(500, error);
  } finally {
    await prismaClient.$disconnect();
  }
};

export const serviceUpdateApprovalJobRejected = async (request) => {
  try {
    const data = validate(updateApprovalJobRejectedValidation, request);
    logger.info("Request : ", request);
    const dataRejected = await prismaClient.job_post_reject.findMany({
      where: {
        job_post_id: data.jobPostId,
      },
    });

    if (dataRejected.length > 0) {
      throw new ResponseError(404, message.alreadyProcess);
    }

    await Promise.all([
      prismaClient.job_post_reject.create({
        data: {
          job_post_id: data.jobPostId,
          reason: data.reason,
          admin_id: Number(data.user_id),
          createdAt: data.currentTime,
          updatedAt: data.currentTime,
        },
      }),
      prismaClient.job_post.update({
        where: { id: jobPostId },
        data: {
          status_approve: "Rejected",
          updatedAt: data.currentTime,
        },
      }),
    ]);

    return { message: message.success };
  } catch (error) {
    throw new ResponseError(500, error);
  } finally {
    await prismaClient.$disconnect();
  }
};

export const serviceListApprovalJobRejected = async (request) => {
  try {
    const currentTime = new Date(request.currentTime);

    const status = request.status;

    const years = request.years
      ? parseInt(request.years)
      : currentTime.getUTCFullYear();

    const month = request.month
      ? convertMonthStringToNumber(request.month)
      : null;

    const productDigitalName = request.product_digital_name;

    // if (status && !["Approved", "Onprogress"].includes(request.status)) {
    //   throw new ResponseError(400, "Invalid status " + request.status);
    // }

    let startDate = null;
    let endDate = null;

    if (month) {
      startDate = new Date(
        `${years}-${String(month).padStart(2, "0")}-01T00:00:00Z`
      );
      if (month === 12) {
        endDate = new Date(`${years + 1}-01-01T00:00:00Z`);
      } else {
        endDate = new Date(
          `${years}-${String(month + 1).padStart(2, "0")}-01T00:00:00Z`
        );
      }
    } else if (years) {
      startDate = new Date(`${years}-01-01T00:00:00Z`);
      endDate = new Date(`${years + 1}-01-01T00:00:00Z`);
    }

    logger.info("Request : ", request);

    const query = {
      where: {},
    };

    if (startDate && endDate) {
      Object.assign(query.where, {
        start_post: {
          gte: startDate,
          lt: endDate,
        },
      });
    }

    if (status) {
      Object.assign(query.where, {
        status_approve: status,
      });
    } else {
      Object.assign(query.where, {
        status_approve: {
          not: "Rejected",
        },
      });
    }

    if (productDigitalName) {
      Object.assign(query.where, {
        jobProvider: {
          name: productDigitalName,
        },
      });
    }

    const [data, countData] = await Promise.all([
      prismaClient.job_post.findMany(query),
      prismaClient.job_post.count(query),
    ]);

    return {
      data,
      countData,
    };
  } catch (error) {
    throw new ResponseError(500, error);
  } finally {
    await prismaClient.$disconnect();
  }
};

export const serviceDetailApprovalJobRejected = async (request) => {
  try {
    logger.info("Request : ", request);
    const dataJobPost = await prismaClient.job_post.findFirst({
      where: {
        id: request.jobPostId,
      },
      include: {
        masterJobLevels: {
          select: {
            id: true,
            job_level_name: true,
          },
        },
        masterJobSpecialist: {
          select: {
            id: true,
            job_specialist_name: true,
          },
        },
        masterJobLocation: {
          select: {
            id: true,
            job_location_name: true,
          },
        },
        masterExperience: {
          select: {
            id: true,
            experience_name: true,
          },
        },
        jobPostEducation: {
          select: {
            id: true,
            masterEducation: {
              select: {
                id: true,
                education_name: true,
              },
            },
          },
        },
        jobPostBenefit: {
          select: {
            id: true,
            masterBenefits: {
              select: {
                id: true,
                benefit_name: true,
              },
            },
          },
        },
        jobProvider: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    const datajobPostEducation = dataJobPost.jobPostEducation.map((item) => {
      return {
        id: item.id,
        education_name: item.masterEducation?.education_name ?? null,
      };
    });

    const datajobPostBenefit = dataJobPost.jobPostBenefit.map((item) => {
      return {
        id: item.id,
        benefit_name: item.masterBenefits?.benefit_name ?? null,
      };
    });

    const result = {
      id: dataJobPost.id,
      job_provider_id: dataJobPost.job_provider_id,
      job_title: dataJobPost.job_title,
      job_type: dataJobPost.job_type,
      start_date: dataJobPost.start_date,
      end_date: dataJobPost.end_date,
      job_level_id: dataJobPost.job_level_id,
      number_of_candidates: dataJobPost.number_of_candidates,
      job_specialist_id: dataJobPost.job_specialist_id,
      job_location_id: dataJobPost.job_location_id,
      experience_id: dataJobPost.experience_id,
      workplace_type: dataJobPost.workplace_type,
      start_from_salary: dataJobPost.start_from_salary,
      end_from_salary: dataJobPost.end_from_salary,
      description: dataJobPost.description,
      start_post: dataJobPost.start_post,
      closed_post: dataJobPost.closed_post,
      status_approve: dataJobPost.status_approve,
      drafting: dataJobPost.drafting,
      status_active: dataJobPost.status_active,
      created_at: dataJobPost.created_at,
      updated_at: dataJobPost.updated_at,
      masterJobLevels: dataJobPost.masterJobLevels,
      masterJobSpecialist: dataJobPost.masterJobSpecialist,
      masterJobLocation: dataJobPost.masterJobLocation,
      masterExperience: dataJobPost.masterExperience,
      jobPostEducation: datajobPostEducation,
      jobPostBenefit: datajobPostBenefit,
      job_provider_name: dataJobPost.jobProvider.name,
    };
    return result;
  } catch (error) {
    throw new ResponseError(500, error);
  } finally {
    await prismaClient.$disconnect();
  }
};
