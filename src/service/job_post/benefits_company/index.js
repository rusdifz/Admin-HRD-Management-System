import { prismaClient } from "../../../application/database/index.js";
import { message as message, status } from "../../../helper/message/index.js";
import { paginate } from "../../../helper/pagination/index.js";
import { ResponseError } from "../../../helper/error/global/index.js";
import moment from "moment-timezone";

export const serviceListBenefitsCompany = async (request) => {
  try {
    const filters = {};
    if (request.benefit_name) {
      filters.benefit_name = {
        contains: request.benefit_name,
        mode: status.insensitive,
      };
    }
    const data = await prismaClient.master_benefits.findMany({
      where: filters,
    });
    return data;
  } catch (error) {
    throw new ResponseError(500, error);
  } finally {
    await prismaClient.$disconnect();
  }
};

export const serviceCreateBenefitsCompany = async (request) => {
  try {
    if (!["Active", "Deactive"].includes(request.status)) {
      throw new ResponseError(500, message.invalidStatusValue);
    }
    const currentTime = moment().tz("Asia/Jakarta").format();

    const resultData = {
      benefit_name: request.benefit_name,
      status: request.status,
      created_at: currentTime,
      updated_at: currentTime,
    };
    const data = await prismaClient.master_benefits.create({
      data: resultData,
    });
    return { message: message.success };
  } catch (error) {
    throw new ResponseError(500, error);
  } finally {
    await prismaClient.$disconnect();
  }
};

export const serviceEditBenfitCompany = async (request) => {
  try {
    let updatedData = {};
    if (request.benefit_name) {
      updatedData.benefit_name = request.benefit_name;
      updatedData.updated_at = moment().tz("Asia/Jakarta").format();
    }
    if (request.status) {
      updatedData.status = request.status;
      updatedData.updated_at = moment().tz("Asia/Jakarta").format();
    }

    const data = await prismaClient.master_benefits.update({
      where: {
        id: request.id,
      },
      data: updatedData,
    });
    return {
      message: message.success,
      data: data,
    };
  } catch (error) {
    throw new ResponseError(500, error);
  } finally {
    await prismaClient.$disconnect();
  }
};

export const serviceDeleteBenefitCompany = async (request) => {
  try {
    const data = await prismaClient.master_benefits.delete({
      where: {
        id: request.id,
      },
    });
    return {
      message: message.deleted,
      data: data,
    };
  } catch (e) {
    throw new ResponseError(500, e);
  } finally {
    await prismaClient.$disconnect();
  }
};
