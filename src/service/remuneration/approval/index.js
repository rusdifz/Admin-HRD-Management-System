import { prismaClient } from "../../../application/database/index.js";
import { ResponseError } from "../../../helper/error/global/index.js";
import { message, status } from "../../../helper/message/index.js";
import { logger } from "../../../application/logging/index.js";
import { BASE_URL } from "../../../helper/file/index.js";
import "dotenv/config";

export const serviceListApprovalRemuneration = async (request) => {
  try {
    const currentTime = new Date(request.currentTime);
    const years = request.years
      ? parseInt(request.years)
      : currentTime.getUTCFullYear();
    const month = request.month ? parseInt(request.month) : null;
    const productDigitalName = request.product_digital_name;
    const status_remun = request.status;

    logger.info("Request : ", request);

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

    console.log("Filter tanggal:", startDate, endDate);

    const data = await prismaClient.remuneration_batch.findMany({
      where: {
        is_status: {
          not: {
            equals: status.draft,
          },
        },
        ...(status_remun && {
          is_status: {
            contains: status_remun,
            mode: status.insensitive,
          },
        }),
        ...(startDate &&
          endDate && {
            createdAt: {
              gte: startDate,
              lt: endDate,
            },
          }),
        ...(productDigitalName && {
          job_provider: {
            name: {
              contains: productDigitalName,
              mode: status.insensitive,
            },
          },
        }),
      },
      orderBy: {
        createdAt: "desc",
      },
      include: {
        job_provider: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    if (!data || data.length === 0) {
      return {};
    }

    const formattedData = data.map((item) => {
      const createdAtWithOffset = new Date(item.createdAt);
      createdAtWithOffset.setHours(createdAtWithOffset.getHours() + 7);
      return {
        remuneration_id: item.id,
        status: item.is_status,
        created_at: createdAtWithOffset,
        product_digital_id: item.job_provider?.id || null,
        product_digital_name: item.job_provider?.name || null,
      };
    });
    return formattedData;
  } catch (error) {
    throw new ResponseError(500, error);
  } finally {
    await prismaClient.$disconnect();
  }
};

export const serviceDetailRemuneration = async (request) => {
  try {
    logger.info("Request : ", request);

    const dataRemunerationBatch =
      await prismaClient.remuneration_batch.findMany({
        where: {
          id: request.remuneration_id,
        },
        include: {
          remuneration_detail: {
            select: {
              request_type: true,
              employee: {
                select: {
                  salary: true,
                  start_date: true,
                  end_date: true,
                  employee_type: true,
                  users: {
                    select: {
                      id: true,
                      name: true,
                      email: true,
                      photo: true,
                    },
                  },
                },
              },
            },
          },
        },
      });

    if (!dataRemunerationBatch || dataRemunerationBatch.length === 0) {
      return {};
    }

    const listRemunerationDetail =
      dataRemunerationBatch[0].remuneration_detail.map((item) => {
        return {
          request_type: item.request_type,
          employee_name: item.employee?.users?.name || null,
          employee_photo: item.employee?.users?.photo ?? null,
          type_karyawan: item.employee?.employee_type || null,
          take_home_pay: item.employee?.salary || 0,
          start_date: item.employee?.start_date || null,
          end_date: item.employee?.end_date || null,
        };
      });

    const dataRemunerationSimulation =
      await prismaClient.remuneration_simulation.findFirst({
        where: {
          batch_remuneration_id: dataRemunerationBatch[0].id,
        },
        select: {
          budget_this_month: true,
          budget_count_contract: true,
        },
      });

    const dataRemunerationAttachment =
      await prismaClient.remuneration_attachment.findMany({
        where: {
          batch_remuneration_id: dataRemunerationBatch[0].id,
        },
        select: {
          files: true,
        },
      });

    const formattedData = {
      remuneration_id: dataRemunerationBatch[0].id,
      total_employee: listRemunerationDetail.length,
      budget_this_month: dataRemunerationSimulation?.budget_this_month,
      budget_count_contract: dataRemunerationSimulation?.budget_count_contract,
      createdAt: dataRemunerationBatch[0].createdAt,
      excel: dataRemunerationBatch[0].files,
      attached: dataRemunerationAttachment,
      list_remuneration: listRemunerationDetail,
      is_status: dataRemunerationBatch[0].is_status,
    };
    return formattedData;
  } catch (error) {
    throw new ResponseError(500, error);
  } finally {
    await prismaClient.$disconnect();
  }
};

export const serviceRemunerationApprovedRejected = async (
  fileData,
  request
) => {
  try {
    if (!["approved", "rejected"].includes(request.status)) {
      throw new ResponseError(500, message.invalidStatusValue);
    }

    const remuneration_id = request.remuneration_id;

    logger.info("Request : ", request);

    const checkRemunerationBatch =
      await prismaClient.remuneration_batch.findFirst({
        where: {
          id: remuneration_id,
        },
        select: {
          is_status: true,
        },
      });

    if (checkRemunerationBatch.is_status.includes("approved", "rejected")) {
      throw new ResponseError(500, message.alreadyProcess);
    }

    let pathFile = null;

    if (fileData && fileData.file && fileData.file.length > 0) {
      pathFile = fileData.file[0].path;
    } else {
      pathFile = null;
    }

    const dataRemunerationDetail =
      await prismaClient.remuneration_detail.findMany({
        where: {
          batch_remuneration_id: remuneration_id,
        },
        select: {
          id: true,
          employee_id: true,
          salary: true,
          employee_type: true,
          start_date: true,
          end_date: true,
          job_specialist_id: true,
          job_level_id: true,
        },
      });

    const updateRemunerationBatch =
      await prismaClient.remuneration_batch.update({
        where: {
          id: remuneration_id,
        },
        data: {
          is_status: request.status,
        },
      });

    if (request.status == "approved") {
      const createRemunerationFeedback =
        await prismaClient.remuneration_feedback.create({
          data: {
            type_feedback: "approved",
            note: request.note,
            batch_remuneration_id: remuneration_id,
            admin_id: request.user_id,
            createdAt: request.currentTime,
            updatedAt: request.currentTime,
          },
        });

      const createRemunerationFeedbackAttachment =
        await prismaClient.remuneration_feedback_attachment.create({
          data: {
            remunteration_feedback_id: createRemunerationFeedback.id,
            file: pathFile,
            createdAt: request.currentTime,
            updatedAt: request.currentTime,
          },
        });

      for (const detail of dataRemunerationDetail) {
        const employee = await prismaClient.employee.findUnique({
          where: {
            id: detail.employee_id,
          },
          select: {
            id: true,
            salary: true,
            employee_type: true,
            start_date: true,
            end_date: true,
            job_specialist_id: true,
            job_level_id: true,
          },
        });

        const dataUpdateEmployee = {};

        if (detail.salary !== null) {
          dataUpdateEmployee.salary = detail.salary;
        }

        if (detail.employee_type !== null) {
          dataUpdateEmployee.employee_type = detail.employee_type;
        }

        if (detail.start_date !== null) {
          dataUpdateEmployee.start_date = detail.start_date;
        }

        if (detail.end_date !== null) {
          dataUpdateEmployee.end_date = detail.end_date;
        }

        if (detail.job_level_id !== null) {
          dataUpdateEmployee.job_level_id = detail.job_level_id;
        }

        if (detail.job_specialist_id !== null) {
          dataUpdateEmployee.job_specialist_id = detail.job_specialist_id;
        }

        logger.info("Data Update Employee : ", dataUpdateEmployee);

        if (Object.keys(dataUpdateEmployee).length > 0) {
          await prismaClient.employee.update({
            where: {
              id: detail.employee_id,
            },
            data: dataUpdateEmployee,
          });
        }
      }
    } else if (request.status == "rejected") {
      const createRemunerationFeedback =
        await prismaClient.remuneration_feedback.create({
          data: {
            type_feedback: "rejected",
            note: request.note,
            batch_remuneration_id: remuneration_id,
            admin_id: request.user_id,
            createdAt: request.currentTime,
            updatedAt: request.currentTime,
          },
        });

      const createRemunerationFeedbackAttachment =
        await prismaClient.remuneration_feedback_attachment.create({
          data: {
            remunteration_feedback_id: createRemunerationFeedback.id,
            file: pathFile,
            createdAt: request.currentTime,
            updatedAt: request.currentTime,
          },
        });
    }

    return { message: message.success };
  } catch (error) {
    throw new ResponseError(500, error);
  } finally {
    await prismaClient.$disconnect();
  }
};

export const serviceDeleteRemunerationDetail = async (request) => {
  try {
    const updatedData = await prismaClient.remuneration_detail.update({
      where: {
        id: request.remuneration_id,
      },
      data: {
        process: 'false',
      },
    });

    return updatedData;    
  } catch (error) {
    throw new ResponseError(500, error);
  }
};

export const serviceDeleteEmployeeFromRemuneration = async (request) => {
  const { remuneration_detail_id } = request;

  try {
    const remunerationDetail =
      await prismaClient.remuneration_detail.findUnique({
        where: { id: remuneration_detail_id },
      });

    if (remunerationDetail === null) {
      throw new ResponseError(
        404,
        "Remuneration detail for employee not found"
      );
    }

    // Delete the employee from the remuneration detail
    await prismaClient.remuneration_detail.delete({
      where: { id: remuneration_detail_id },
    });

    return {
      message: "Employee removed from remuneration successfully",
      remuneration_detail_id,
    };
  } catch (error) {
    throw new ResponseError(500, `${error.message}`);
  }
};
