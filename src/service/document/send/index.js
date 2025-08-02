import { prismaClient } from "../../../application/database/index.js";
import { message as message, status } from "../../../helper/message/index.js";
import { ResponseError } from "../../../helper/error/global/index.js";
import { logger } from "../../../application/logging/index.js";
import { BASE_URL } from "../../../helper/file/index.js";
import { getDomain } from "../../../utils/domain/index.js";
import moment from "moment-timezone";
import Joi from "joi";

import {
  generateContractPDF,
  amandemen_pkwt_khusus_normal,
  kontrak_freelance,
  kontrak_internship,
  offering_letter_khusus,
  offering_letter_normal,
  pkwt_khusus_normal,
  kontrak_perjanjian_pekerja_harian_lepas,
  offering_letter_normal_template,
  amandemen_pkwt_khusus_normal_template,
  generatePKWTTemplate,
  generateFreelanceInternship,
} from "./generateContractPDF.js";

export const serviceListSendDocument = async (request) => {
  try {
    const years = request.years ? parseInt(request.years) : null;
    const month = request.month ? parseInt(request.month) : null;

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

    const queryRb = {
      where: {
        is_status: status.approved.toLowerCase(),
        remuneration_detail: {
          some: {
            process: "true",
          },
        },
      },
      include: {
        job_provider: {
          select: {
            id: true,
            name: true,
          },
        },
        remuneration_detail: {
          where: {
            process: "true", // Tambahkan where di sini agar hanya yang sesuai yang diambil
          },
          select: {
            id: true,
            request_type: true,
            batch_remuneration_id: true,
            employee: {
              select: {
                id: true,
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
      orderBy: {
        createdAt: "desc",
      },
    };

    if (request.product_digital_name) {
      Object.assign(queryRb.where, {
        job_provider: { name: { contains: request.product_digital_name } },
      });
    }

    if (startDate && endDate) {
      Object.assign(queryRb.where, {
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
      });
    }

    const data = await prismaClient.remuneration_batch.findMany(queryRb);

    if (data.length === 0) {
      return [];
    }

    const dataDocument = await prismaClient.setup_documents.findMany({
      where: {
        job_provider_id: { in: data.map((remun) => remun.job_provider_id) },
      },
      select: {
        id: true,
        job_provider_id: true,
        type_document: true,
      },
    });

    const employeeIds = data.flatMap((item) =>
      item.remuneration_detail.map((user) => user.employee.id)
    );
    const remunerationBatchIds = data.map((remun) => remun.id);
    const remunerationDetailIds = data.flatMap((remun) =>
      remun.remuneration_detail.map((detail) => detail.id)
    );

    const temporaryFiles = await prismaClient.temporary_files.findMany({
      where: {
        batch_remuneration_id: { in: remunerationBatchIds },
        employee_id: { in: employeeIds },
        detail_remuneration_id: { in: remunerationDetailIds },
      },

      orderBy: {
        created_at: "desc",
      },
    });

    const temporaryFileMap = new Map();
    const temporaryFileIdMap = new Map();

    temporaryFiles.forEach((file) => {
      const key = `${file.detail_remuneration_id}_${file.batch_remuneration_id}_${file.employee_id}`;
      temporaryFileMap.set(key, file.type);
      temporaryFileIdMap.set(key, file.id);
    });

    const temporaryStatus = await prismaClient.document_tracking.findMany({
      where: {
        employee_id: { in: employeeIds },
        batch_remuneration_id: { in: remunerationBatchIds },
      },
      select: {
        employee_id: true,
        status: true,
        file: true,
        batch_remuneration_id: true,
        createdAt: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    const temporaryStatusMap = new Map();

    temporaryStatus.forEach((status) => {
      const key = `${status.employee_id}_${status.batch_remuneration_id}`;
      temporaryStatusMap.set(key, status.status); //checking new update
    });

    const formattedData = data.map((item) => {
      const createdAtWithOffset = new Date(item.createdAt);
      createdAtWithOffset.setHours(createdAtWithOffset.getHours() + 7);

      const matchingDocuments = dataDocument
        .filter((doc) => doc.job_provider_id === item.job_provider?.id)
        .map((doc) => ({
          id: doc.id,
          type_document: doc.type_document,
        }));

      return {
        remuneration_id: item.id,
        status: item.is_status,
        created_at: createdAtWithOffset,
        type_setting_document: item.type_setting_document,
        product_digital_id: item.job_provider_id,
        product_digital_name: item?.job_provider?.name,
        document_type: matchingDocuments,
        employee_list: item.remuneration_detail.map((data) => {
          const userId = data.employee.id;
          // console.log('ini data',data)
          const batchId = data.batch_remuneration_id;
          const key = `${userId}_${batchId}`;
          const keyFile = `${data.id}_${batchId}_${userId}`;
          return {
            remuneration_detail_id: data.id,
            user_id: userId,
            photo: data.employee.users.photo,
            email: data.employee.users.email,
            employee_name: data.employee.users.name,
            employee_type: data.employee.employee_type,
            temporary_status: temporaryStatusMap?.get(key) || null,
            temporary_file_id: temporaryFileIdMap.get(keyFile) || null,
            temporary_type_document: temporaryFileMap.get(keyFile) || null,
          };
        }),
      };
    });

    return formattedData;
  } catch (error) {
    console.log(error);
    throw new ResponseError(500, error);
  } finally {
    await prismaClient.$disconnect();
  }
};

export const serviceDetailSendDocument = async (request) => {
  try {
    logger.info("Request : ", request);
    const data = await prismaClient.remuneration_batch.findFirst({
      where: {
        id: request.batch_remuneration_id,
        is_status: status.approved.toLowerCase(),
      },
      include: {
        job_provider: {
          select: {
            id: true,
            name: true,
          },
        },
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

    if (!data || data.length === 0) {
      return {};
    }

    logger.info("Data : ", data);

    const dataUsers = await prismaClient.users.findMany({
      where: {
        job_provider_id: data.job_provider.id,
      },
    });

    logger.info("dataUsers : ", dataUsers);

    const dataDocument = await prismaClient.setup_documents.findMany({
      where: {
        job_provider_id: data.job_provider_id,
      },
      select: {
        id: true,
        type_document: true,
      },
    });

    logger.info("dataDocument : ", dataDocument);

    const result = {
      remuneration_id: data.id,
      status: data.is_status,
      type_setting_document: data.type_setting_document,
      created_at: data.created_at,
      product_digital_id: data.job_provider.id,
      product_digital_name: data.job_provider.name,
      employee_list: data.remuneration_detail.map((item) => {
        return {
          request_type: item.request_type,
          user_id: item.employee.users.id,
          photo: item.employee.users.photo,
          username: item.employee.users.name,
          employee_type: item.employee.employee_type,
          salary: item.employee.salary,
          start_date: item.employee.start_date,
          end_date: item.employee.end_date,
        };
      }),
    };
    return result;
  } catch (error) {
    throw new ResponseError(500, error);
  } finally {
    await prismaClient.$disconnect();
  }
};

export const serviceGetSettingDocument = async (request) => {
  try {
    const result = await prismaClient.SettingDocument.findMany({});
    return result;
  } catch (error) {
    throw new ResponseError(500, error);
  } finally {
    await prismaClient.$disconnect();
  }
};

const requestSchema = Joi.object({
  job_provider_id: Joi.string().required(),
  type_document: Joi.string().required(),
  employee_id: Joi.string().required(),
});

export const serviceGetListContractTemplete = async (request) => {
  try {
    logger.info("Request parameters: ", request);

    // Remove user_id from request if it is not needed
    const { user_id, currentTime, ...filteredRequest } = request;

    // Validate request parameters
    const { error } = requestSchema.validate(filteredRequest);
    if (error) {
      throw new ResponseError(400, error.details[0].message);
    }

    const result = await prismaClient.$queryRaw`
      SELECT 
      sd.id AS sd_id, sd.job_provider_id AS sd_job_provider_id, sd.type_document AS sd_type_document, sd.responsible_person AS sd_responsible_person, sd.responsible_role AS sd_responsible_role, sd.responsible_level AS sd_responsible_level, sd.power_of_attorney_number AS sd_power_of_attorney_number, sd.power_of_attorney_date AS sd_power_of_attorney_date, sd.consideration AS sd_consideration, sd.clause_6 AS sd_clause_6, sd.clause_1 AS sd_clause_1, sd.clause_9 AS sd_clause_9, sd.pasal_1_amandemen AS sd_pasal_1_amandemen, sd.pasal_2_amandemen AS sd_pasal_2_amandemen, sd.created_at AS sd_created_at, sd.updated_at AS sd_updated_at, sd.clause_6_2 AS sd_clause_6_2, sd.clause_6_3 AS sd_clause_6_3, sd.clause_5 AS sd_clause_5, u.id AS u_id, u.name AS u_name, u.email AS u_email, u.email_verified_at AS u_email_verified_at, u.password AS u_password, u.remember_token AS u_remember_token, u.created_at AS u_created_at, u.updated_at AS u_updated_at, u.role AS u_role, u.job_provider_id AS u_job_provider_id, u.photo AS u_photo, u.admin_id AS u_admin_id, u.divisi AS u_divisi, u.jabatan AS u_jabatan, u.permissions AS u_permissions, u.is_status AS u_is_status, u.mitra_id AS u_mitra_id, e.id AS e_id, e.registration_number_employees AS e_registration_number_employees, e.job_provider_id AS e_job_provider_id, e.job_seeker_id AS e_job_seeker_id, e.job_level_id AS e_job_level_id, e.job_specialist_id AS e_job_specialist_id, e.employee_type AS e_employee_type, e.salary AS e_salary, e.start_date AS e_start_date, e.end_date AS e_end_date, e.selection_type AS e_selection_type, e.new_hiring AS e_new_hiring, e.is_active AS e_is_active, e.createdAt AS e_createdAt, e.updatedAt AS e_updatedAt, e.job_post_id AS e_job_post_id, e.ptkp_status AS e_ptkp_status, e.company_registration_number AS e_company_registration_number, jp.id AS jp_id, jp.job_provider_id AS jp_job_provider_id, jp.job_title AS jp_job_title, jp.job_type AS jp_job_type, jp.start_date AS jp_start_date, jp.end_date AS jp_end_date, jp.job_level_id AS jp_job_level_id, jp.number_of_candidates AS jp_number_of_candidates, jp.job_specialist_id AS jp_job_specialist_id, jp.job_location_id AS jp_job_location_id, jp.experience_id AS jp_experience_id, jp.workplace_type AS jp_workplace_type, jp.start_from_salary AS jp_start_from_salary, jp.end_from_salary AS jp_end_from_salary, jp.description AS jp_description, jp.start_post AS jp_start_post, jp.closed_post AS jp_closed_post, jp.status_approve AS jp_status_approve, jp.drafting AS jp_drafting, jp.status_active AS jp_status_active, jp.createdAt AS jp_createdAt, jp.updatedAt AS jp_updatedAt
      FROM setup_documents sd
      LEFT JOIN users u ON sd.job_provider_id COLLATE utf8mb4_general_ci = u.job_provider_id COLLATE utf8mb4_general_ci
      LEFT JOIN employee e ON sd.job_provider_id COLLATE utf8mb4_general_ci = e.job_provider_id COLLATE utf8mb4_general_ci
      LEFT JOIN job_post jp ON e.job_post_id COLLATE utf8mb4_general_ci = jp.id COLLATE utf8mb4_general_ci
      WHERE sd.job_provider_id COLLATE utf8mb4_general_ci = ${filteredRequest.job_provider_id}
      AND sd.type_document = ${filteredRequest.type_document}
      AND e.id = ${filteredRequest.employee_id}
    `;

    return result;
  } catch (error) {
    throw new ResponseError(500, error);
  } finally {
    await prismaClient.$disconnect();
  }
};

export const serviceUpdateSettingDocument = async (request) => {
  try {
    const result = await prismaClient.SettingDocument.findFirst({
      where: {
        id: request.setting_document_id,
      },
    });

    if (!result) {
      throw new ResponseError(400, "Setting Document Not Found");
    }

    await prismaClient.remuneration_batch.update({
      where: {
        id: request.remuneration_id,
      },
      data: {
        type_setting_document: result.type,
      },
    });

    // await prismaClient.temporary_files.deleteMany({
    //     where: {
    //         employee_id: {in: request.employee_list}
    //     }
    // })

    await prismaClient.temporary_files.updateMany({
      where: {
        employee_id: { in: request.employee_list },
      },
      data: {
        type: result.type,
      },
    });

    return { message: message.success };
  } catch (error) {
    throw new ResponseError(500, error);
  } finally {
    await prismaClient.$disconnect();
  }
};
export const serviceGenerateContractTemplate = async (request) => {
  try {
    return await prismaClient.$transaction(async (prisma) => {
      // Ambil data remunerasi berdasarkan request.remuneration_id
      const dataRemun = await prisma.remuneration_batch.findFirst({
        where: { id: request.remuneration_id },
      });
      const dataRemunDetail = await prisma.remuneration_detail.findFirst({
        where: { id: request.remuneration_detail_id },
      });

      if (!dataRemun) {
        throw new ResponseError(400, "Data remunerasi tidak ditemukan");
      }

      // Ambil data employee untuk mendapatkan informasi user (penerima pesan)
      const employeeData = await prisma.employee.findFirst({
        where: { id: request.employee_id },
        include: { users: true },
      });
      const masterJobLevel = await prisma.master_job_levels.findFirst({
        where: {
          id: employeeData?.job_level_id
            ? employeeData.job_level_id
            : undefined,
        },
      });

      const masterJobSpecialist = await prisma.master_job_specialists.findFirst(
        {
          where: {
            id: employeeData?.job_specialist_id
              ? BigInt(employeeData.job_specialist_id)
              : undefined,
          },
        }
      );

      const jobSeekerData = await prisma.job_seeker.findFirst({
        where: { user_id: employeeData.job_seeker_id }, // Gunakan user_id, bukan job_seeker_id atau employeeId
      });

      let contractData = {
        namaPenanggungJawab: request.responsible_person ?? "admin",
        rolePenanggungJawab: request.responsible_role ?? "admin",
        levelPenanggungJawab: request.responsible_level ?? "admin",
      };

      let generatedFile;

      switch (request.type_document) {
        case "Amandemen PKWT Khusus & Normal":
          contractData = {
            ...contractData,
            noSurat: request.no_surat,
            namaKandidat: request.nama_kandidat ?? employeeData.users.name,
            pasal1: request.clause_1 ?? "",
            pasal6: request.clause_6 ?? "",
            pasal9: request.clause_9 ?? "",
            posisiKandidat: masterJobSpecialist?.name ?? "",
            pertimbangan: request.consideration ?? "",
            tanggalSuratKuasa: request.power_of_attorney_date ?? "",
            noSuratKuasa: request.power_of_attorney_number ?? "",
            ktp: request.ktp ?? jobSeekerData.identity_number,
            npwp: request.npwp ?? jobSeekerData.npwp_number,
            tempatLahir: request.tempat_lahir ?? jobSeekerData.place_birth,
            tanggalLahir: jobSeekerData?.date_birth
              ? new Date(jobSeekerData.date_birth).toLocaleDateString("id-ID", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })
              : request.tanggal_lahir,
            alamatKandidat:
              jobSeekerData?.residential_address ?? request.alamat_kandidat,
            employee: {
              users: {
                name: employeeData.users.name,
              },
            },
            takeHomePay: request.thp ?? employeeData.salary,
            role: masterJobSpecialist?.name ?? "",
            gajiPokok: request.gaji_pokok ?? 0,
            consideration: request.consideration,
            tunjangan: request.tunjangan ?? 0,
            jhtPotongan: request.jht_potongan ?? 0,
            jpPotongan: request.jp_potongan ?? 0,
            bpjsPotongan: request.bpjs_potongan ?? 0,
            awalKontrak: request.awalKontrak
              ? new Date(request.awal_kontrak).toLocaleDateString("id-ID", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })
              : new Date(employeeData.start_date).toLocaleDateString("id-ID", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                }),
            akhirKontrak: request.awalKontrak
              ? new Date(request.akhir_kontrak).toLocaleDateString("id-ID", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })
              : new Date(employeeData.end_date).toLocaleDateString("id-ID", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                }),
            tanggal: new Date().toLocaleDateString("id-ID", {
              day: "numeric",
              month: "long",
              year: "numeric",
            }),
          };
          generatedFile = await amandemen_pkwt_khusus_normal_template(
            contractData
          );
          break;

        case "Kontrak Freelance":
          contractData = {
            ...contractData,
            noSurat: request.no_surat,
            namaKandidat: request.nama_kandidat ?? employeeData.users.name,
            ktp: request.ktp ?? jobSeekerData.identity_number,
            npwp: request.npwp ?? jobSeekerData.npwp_number,
            tempatLahir: request.tempat_lahir ?? jobSeekerData.place_birth,
            tanggalLahir: jobSeekerData?.date_birth
              ? new Date(jobSeekerData.date_birth).toLocaleDateString("id-ID", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })
              : request.tanggal_lahir,
            alamatKandidat:
              jobSeekerData?.residential_address ?? request.alamat_kandidat,
            ruangLingkup: request.scope,
            employee: {
              users: {
                name: employeeData.users.name,
              },
            },
            takeHomePay: request.thp ?? employeeData.salary,
            role: masterJobSpecialist?.name ?? "",
            level: masterJobLevel?.name ?? "",
            gajiPokok: request.gaji_pokok ?? 0,
            tunjangan: request.tunjangan ?? 0,
            jhtPotongan: request.jht_potongan ?? 0,
            jpPotongan: request.jp_potongan ?? 0,
            bpjsPotongan: request.bpjs_potongan ?? 0,
            awalKontrak: request.awalKontrak
              ? new Date(request.awal_kontrak).toLocaleDateString("id-ID", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })
              : new Date(employeeData.start_date).toLocaleDateString("id-ID", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                }),
            akhirKontrak: request.awalKontrak
              ? new Date(request.akhir_kontrak).toLocaleDateString("id-ID", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })
              : new Date(employeeData.end_date).toLocaleDateString("id-ID", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                }),
            tanggal: new Date().toLocaleDateString("id-ID", {
              day: "numeric",
              month: "long",
              year: "numeric",
            }),
            type: "Freelance",
          };
          generatedFile = await generateFreelanceInternship(contractData);
          break;

        case "Kontrak Internship":
          contractData = {
            ...contractData,
            noSurat: request.no_surat,
            namaKandidat: request.nama_kandidat ?? employeeData.users.name,
            ktp: request.ktp ?? jobSeekerData.identity_number,
            npwp: request.npwp ?? jobSeekerData.npwp_number,
            tempatLahir: request.tempat_lahir ?? jobSeekerData.place_birth,
            tanggalLahir: jobSeekerData?.date_birth
              ? new Date(jobSeekerData.date_birth).toLocaleDateString("id-ID", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })
              : request.tanggal_lahir,
            alamatKandidat:
              jobSeekerData?.residential_address ?? request.alamat_kandidat,
            ruangLingkup: request.scope,
            employee: {
              users: {
                name: employeeData.users.name,
              },
            },
            takeHomePay: request.thp ?? employeeData.salary,
            role: masterJobSpecialist?.name ?? "",
            level: masterJobLevel?.name ?? "",
            gajiPokok: request.gaji_pokok ?? 0,
            tunjangan: request.tunjangan_posisi ?? 0,
            jhtPotongan: request.jht_potongan ?? 0,
            jpPotongan: request.jp_potongan ?? 0,
            bpjsPotongan: request.bpjs_potongan ?? 0,
            awalKontrak: request.awalKontrak
              ? new Date(request.awal_kontrak).toLocaleDateString("id-ID", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })
              : new Date(employeeData.start_date).toLocaleDateString("id-ID", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                }),
            akhirKontrak: request.awalKontrak
              ? new Date(request.akhir_kontrak).toLocaleDateString("id-ID", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })
              : new Date(employeeData.end_date).toLocaleDateString("id-ID", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                }),
            tanggal: new Date().toLocaleDateString("id-ID", {
              day: "numeric",
              month: "long",
              year: "numeric",
            }),
            type: "Internship",
          };
          generatedFile = await generateFreelanceInternship(contractData);
          break;

        case "Offering Letter Khusus":
          contractData = {
            ...contractData,
            no_surat: request.no_surat,
            employee: {
              users: { name: employeeData.users.name },
              salary: employeeData.salary,
            },
            alamatDomisili: jobSeekerData?.residential_address ?? "",
            level: masterJobLevel?.name ?? "",
            ruang_lingkup: request.scope,
            takeHomePay: request.thp ?? employeeData.salary,
            gajiPokok: 0,
            tunjangan: 0,
            jhtPotongan: 0,
            awalKontrak: request.awalKontrak
              ? new Date(request.awal_kontrak).toLocaleDateString("id-ID", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })
              : new Date(employeeData.start_date).toLocaleDateString("id-ID", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                }),
            akhirKontrak: request.awalKontrak
              ? new Date(request.akhir_kontrak).toLocaleDateString("id-ID", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })
              : new Date(employeeData.end_date).toLocaleDateString("id-ID", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                }),
            jpPotongan: 0,
            bpjsPotongan: 0,
            tanggal_hari_ini: new Date().toLocaleDateString("id-ID", {
              day: "numeric",
              month: "long",
              year: "numeric",
            }),
          };

          generatedFile = await offering_letter_normal_template(contractData);
          break;

        case "Offering Letter Normal":
          contractData = {
            ...contractData,
            noSurat: request.no_surat,
            employee: {
              users: { name: employeeData.users.name },
              salary: employeeData.salary,
            },
            alamatDomisili: jobSeekerData?.residential_address ?? "",
            level: masterJobLevel?.name ?? "",
            role: masterJobSpecialist?.name ?? "",
            ruangLingkup: request.scope,
            gajiPokok: request.gaji_pokok,
            awalKontrak: request.awalKontrak
              ? new Date(request.awal_kontrak).toLocaleDateString("id-ID", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })
              : new Date(employeeData.start_date).toLocaleDateString("id-ID", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                }),
            akhirKontrak: request.awalKontrak
              ? new Date(request.akhir_kontrak).toLocaleDateString("id-ID", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })
              : new Date(employeeData.end_date).toLocaleDateString("id-ID", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                }),
            takeHomePay: request.thp ?? employeeData.salary,
            tunjangan: 0,
            jhtPotongan: 0,
            jpPotongan: 0,
            bpjsPotongan: 0,
            tanggal_hari_ini: new Date().toLocaleDateString("id-ID", {
              day: "numeric",
              month: "long",
              year: "numeric",
            }),
          };

          generatedFile = await offering_letter_normal_template(contractData);
          break;

        case "PKWT Khusus & Normal":
          contractData = {
            ...contractData,
            noSurat: request.no_surat,
            hari: request.hari ?? "",
            level: masterJobLevel?.name ?? "",
            tanggal: request.tanggal ?? "",
            bulan: request.bulan ?? "",
            tahun: request.tahun ?? "",
            awalKontrak: request.awalKontrak
              ? new Date(request.awal_kontrak).toLocaleDateString("id-ID", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })
              : new Date(employeeData.start_date).toLocaleDateString("id-ID", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                }),
            akhirKontrak: request.awalKontrak
              ? new Date(request.akhir_kontrak).toLocaleDateString("id-ID", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })
              : new Date(employeeData.end_date).toLocaleDateString("id-ID", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                }),
            namaKandidat: employeeData.users.name ?? "",
            employee: {
              users: { name: employeeData.users.name },
              salary: employeeData.salary,
            },
            namaBank: jobSeekerData.bank_name,
            nomorRekening: jobSeekerData.bank_account_number,
            namaPemilikRekening: jobSeekerData.bank_account_name,
            role: masterJobSpecialist?.name ?? "",
            takeHomePay: request.thp ?? employeeData.salary,
            thpTerbilang: request.thpTerbilang,
            gajiPokok: request.gaji_pokok,
            gajiPokokTerbilang: request.gaji_pokokTerbilang,
            tunjangan: request.tunjangan,
            tunjanganTerbilang: request.tunjanganTerbilang,
            durasiKontrak: request.durasi_kontrak,
            ruangLingkup: request.scope,
            nomorSuratKuasa: request.power_of_attorney_number,
            tanggalSuratKuasa: request.power_of_attorney_date,
            consideration: request.consideration,
            tanggal_hari_ini: new Date().toLocaleDateString("id-ID", {
              day: "numeric",
              month: "long",
              year: "numeric",
            }),
            usia: request.age ?? 0,
            pasal9: request.clause_9 ?? "",
            tempatLahir: request.place_of_birth ?? jobSeekerData.place_birth,
            ktp: request.ktp ?? jobSeekerData.identity_number,
            npwp: request.npwp ?? jobSeekerData.npwp_number,
            tempatLahir: request.tempat_lahir ?? jobSeekerData.place_birth,
            tanggalLahir: jobSeekerData?.date_birth
              ? new Date(jobSeekerData.date_birth).toLocaleDateString("id-ID", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })
              : request.tanggal_lahir,
            employee: {
              users: {
                name: employeeData.users.name,
              },
            },
            alamatKandidat: jobSeekerData?.residential_address ?? "",
            jenisKelamin: jobSeekerData?.gender ?? "",
          };
          generatedFile = await generatePKWTTemplate(contractData);
          break;

        case "Kontrak Perjanjian Pekerja Harian Lepas":
          generatedFile = await kontrak_perjanjian_pekerja_harian_lepas(
            contractData
          );
          break;
        default:
          generatedFile = await generateContractPDF(contractData);
          break;
      }
      const file = process.env.BASE_URL + "/" + generatedFile;

      const saveData = {
        employee_id: request.employee_id,
        batch_remuneration_id: request.remuneration_id,
        detail_remuneration_id: request.remuneration_detail_id,
        type: request.type_document,
        no_surat: request.no_surat,
        hari: request.hari,
        tanggal: request.tanggal,
        bulan: request.bulan,
        tahun: request.tahun,
        usia: request.usia,
        no_pkwt: request.no_pkwt,
        tanggal_pkwt: request.tanggal_pkwt,
        no_pkwt_baru: request.no_pkwt_baru,
        tanggal_hari_ini: request.tanggal_hari_ini,
        thp: request.thp,
        ruang_lingkup: request.scope,
        durasi_kontrak_bulan: request.durasi_kontrak,
        durasi_kontrak_bulan_angka: request.durasi_kontrak_bulan_angka,
        gaji_pokok: request.gaji_pokokTerbilang,
        gaji_pokok_angka: request.gaji_pokok,
        tunjangan_posisi: request.tunjanganTerbilang,
        tunjangan_posisi_angka: request.tunjangan,
        files: file,
      };

      const createTempFile = await prisma.temporary_files.create({
        data: saveData,
      });

      // const createDocumentTracking = await prisma.document_tracking.create({
      //   data: {
      //     job_provider_id: dataRemun.job_provider_id,
      //     batch_remuneration_id: dataRemun.id,
      //     employee_id: request.employee_id,
      //     file: file,
      //     status: "none",
      //     createdAt: request.currentTime,
      //     updatedAt: request.currentTime,
      //   },
      // });

      return { message: "Sukses generate kontrak", file: file };
    });
  } catch (error) {
    console.error("Error:", error);
    throw new ResponseError(500, error.message || "Terjadi kesalahan");
  } finally {
    await prismaClient.$disconnect();
  }
};

export const serviceSendContractTemplate = async (request, userSession) => {
  try {
    return await prismaClient.$transaction(async (prisma) => {
      const fileName = request.file_name;
      // Ambil data remunerasi berdasarkan request.remuneration_id
      const dataRemun = await prisma.remuneration_batch.findFirst({
        where: { id: request.remuneration_id },
      });

      if (!dataRemun) {
        throw new ResponseError(400, "Data remunerasi tidak ditemukan");
      }

      // Ambil data employee untuk mendapatkan informasi user (penerima pesan)
      const employeeData = await prisma.employee.findFirst({
        where: { id: request.employee_id },
        include: {
          users: true,
          // masterJobLevel:true
        },
      });

      if (!employeeData) {
        throw new ResponseError(400, "Data employee tidak ditemukan");
      }

      if (!employeeData.users) {
        throw new ResponseError(
          400,
          "Data user dalam employee tidak ditemukan"
        );
      }

      const sentTo = Number(employeeData.users.id);

      // Ambil history tracking dokumen untuk menentukan status terbaru
      const documentHistory = await prisma.document_tracking.findMany({
        where: {
          batch_remuneration_id: dataRemun.id,
          employee_id: request.employee_id,
        },
        orderBy: { id: "desc" },
      });

      const newStatus = "sent";
      console.log("ini user", userSession);
      // Simpan document tracking
      const docTrackingPromise = prisma.document_tracking.create({
        data: {
          job_provider_id: dataRemun.job_provider_id,
          batch_remuneration_id: dataRemun.id,
          employee_id: request.employee_id,
          file: fileName,
          status: newStatus,
          createdAt: request.currentTime,
          updatedAt: request.currentTime,
        },
      });

      // Simpan room message
      const roomMessagePromise = prisma.room_message.create({
        data: {
          type_user: "job seeker",
          job_provider_id: dataRemun.job_provider_id,
          sender_id: Number(userSession),
          recipent_id: sentTo,
          title: `Penandatanganan Dokumen ${request.type_document}`,
          status: "active",
          createdAt: request.currentTime,
          updatedAt: request.currentTime,
          is_priority: "true",
        },
      });

      const [resDocTracking, roomMessage] = await Promise.all([
        docTrackingPromise,
        roomMessagePromise,
      ]);

      // Simpan detail message
      await prisma.detail_message.create({
        data: {
          room_message: { connect: { id: Number(roomMessage.id) } },
          sender_id: Number(userSession),
          main_text: `Penandatanganan Dokumen ${request.type_document}`,
          is_read: "false",
          file: resDocTracking.file,
          createdAt: request.currentTime,
          updatedAt: request.currentTime,
        },
      });

      return { message: "Sukses send kontrak", data: resDocTracking };
    });
  } catch (error) {
    console.error("Error:", error);
    throw new ResponseError(500, error.message || "Terjadi kesalahan");
  } finally {
    await prismaClient.$disconnect();
  }
};
export const serviceUpdateFileDocumentTracking = async (fileData, request) => {
  try {
    console.log("ini req", fileData);
    const updatedDocument = await prismaClient.document_tracking.update({
      where: {
        id:
          Number(request.document_tracking_id) || request.document_tracking_id,
      },
      data: {
        file: BASE_URL + "/" + fileData.file[0].path,
      },
    });

    return {
      success: true,
      message: "File berhasil diperbarui",
      data: updatedDocument,
    };
  } catch (error) {
    console.error("Error:", error);
    throw new ResponseError(500, error.message || "Terjadi kesalahan");
  } finally {
    await prismaClient.$disconnect();
  }
};

export const serviceSendByInboxContractTemplate = async (
  request,
  userSession
) => {
  try {
    return await prismaClient.$transaction(async (prisma) => {
      const dataTemp = await prisma.temporary_files.findFirst({
        where: {
          id: request.file_id,
        },
      });
      // Ambil data remunerasi berdasarkan request.remuneration_id
      const dataRemun = await prisma.remuneration_batch.findFirst({
        where: { id: dataTemp.batch_remuneration_id },
      });

      if (!dataRemun) {
        throw new ResponseError(400, "Data remunerasi tidak ditemukan");
      }

      // Ambil data employee untuk mendapatkan informasi user (penerima pesan)
      const employeeData = await prisma.employee.findFirst({
        where: { id: dataTemp.employee_id },
        include: {
          users: true,
          // masterJobLevel:true
        },
      });

      if (!employeeData) {
        throw new ResponseError(400, "Data employee tidak ditemukan");
      }

      if (!employeeData.users) {
        throw new ResponseError(
          400,
          "Data user dalam employee tidak ditemukan"
        );
      }
      const sentTo = Number(employeeData.users.id);

      // Ambil history tracking dokumen untuk menentukan status terbaru
      const documentHistory = await prisma.document_tracking.findMany({
        where: {
          batch_remuneration_id: dataRemun.id,
          employee_id: dataTemp.employee_id,
        },
        orderBy: { id: "desc" },
      });

      const newStatus = "sent";

      // Simpan document tracking
      const docTrackingPromise = prisma.document_tracking.create({
        data: {
          job_provider_id: dataRemun.job_provider_id,
          batch_remuneration_id: dataRemun.id,
          employee_id: dataTemp.employee_id,
          file: dataTemp?.files,
          status: newStatus,
          createdAt: request.currentTime,
          updatedAt: request.currentTime,
        },
      });

      // Simpan room message
      const roomMessagePromise = prisma.room_message.create({
        data: {
          type_user: "job seeker",
          job_provider_id: dataRemun.job_provider_id,
          sender_id: Number(userSession),
          recipent_id: sentTo,
          title: `Penandatanganan Dokumen ${dataTemp.type}`,
          status: "active",
          createdAt: request.currentTime,
          updatedAt: request.currentTime,
          is_priority: "true",
        },
      });

      const [resDocTracking, roomMessage] = await Promise.all([
        docTrackingPromise,
        roomMessagePromise,
      ]);

      // Simpan detail message
      await prisma.detail_message.create({
        data: {
          room_message: { connect: { id: Number(roomMessage.id) } },
          sender_id: Number(userSession),
          main_text:
            request.message ?? `Penandatanganan Dokumen ${dataTemp.type}`,
          is_read: "false",
          file: resDocTracking.file,
          createdAt: request.currentTime,
          updatedAt: request.currentTime,
        },
      });

      return { message: "Sukses send kontrak", data: resDocTracking };
    });
  } catch (error) {
    console.error("Error:", error);
    throw new ResponseError(500, error.message || "Terjadi kesalahan");
  } finally {
    await prismaClient.$disconnect();
  }
};

export const serviceUpdateContractManual = async (
  fileData,
  request,
  userSession
) => {
  try {
    const dataRemun = await prismaClient.remuneration_batch.findFirst({
      where: {
        id: request.remuneration_id,
      },
    });
    if (!dataRemun) {
      throw new ResponseError(400, message.notFound);
    }

    // if (!["semua", "contract_manual"].includes(dataRemun.type_setting_document)) {
    //   throw new ResponseError(400, "Access Setting Document decline");
    // }

    const userSess = userSession;
    const documentHistory = await prismaClient.document_tracking.findMany({
      where: {
        batch_remuneration_id: dataRemun.id,
        employee_id: request.employee_id,
      },
      orderBy: {
        id: "desc",
      },
    });

    const employeeData = await prismaClient.employee.findFirst({
      where: {
        id: request.employee_id,
      },
      include: {
        users: true,
      },
    });

    const sentTo = Number(employeeData.users.id);

    const createDocumentTracking = async (status) => {
      console.log("process saving in document tracking");
      console.log("status", status);
      return await prismaClient.document_tracking.create({
        data: {
          job_provider_id: dataRemun.job_provider_id,
          batch_remuneration_id: dataRemun.id,
          employee_id: request.employee_id,
          file: `https://admin-rework-be.scalastaging.online/${fileData.file[0].path}`,
          status,
          createdAt: request.currentTime,
          updatedAt: request.currentTime,
        },
      });
    };

    const createRoomMessage = async (senderId, sentToId, titleText) => {
      return await prismaClient.room_message.create({
        data: {
          type_user: "job seeker",
          job_provider_id: dataRemun.job_provider_id,
          sender_id: Number(senderId), // Convert BigInt to Int
          recipent_id: Number(sentToId), // Convert BigInt to Int
          title: titleText || "Penandatanganan Dokumen Offering Letter Normal",
          status: "active",
          createdAt: request.currentTime,
          updatedAt: request.currentTime,
          is_priority: "true",
        },
      });
    };

    const createDetailMessage = async (
      roomId,
      senderId,
      mainText,
      fileName
    ) => {
      await prismaClient.detail_message.create({
        data: {
          room_message: {
            connect: { id: Number(roomId) },
          },
          sender_id: Number(senderId), // Convert BigInt to Int
          main_text: mainText,
          is_read: "false",
          file: fileName,
          createdAt: request.currentTime,
          updatedAt: request.currentTime,
        },
      });
    };

    // const latestStatus get latest status from document history
    const latestStatus = documentHistory[0]?.status;

    switch (latestStatus) {
      case "sent":
        console.log("sent");
        const resDocTrackingSent = await createDocumentTracking("sent");
        const roomMessageSent = await createRoomMessage(userSess, sentTo);
        await createDetailMessage(
          roomMessageSent.id,
          userSess,
          "Penandatanganan Dokumen Offering Letter Normal",
          resDocTrackingSent.file
        );
        return { message: message.success };

      case "employee_signed":
      case "employee signed":
        console.log("curent latestStatus", latestStatus);
        const resDocTrackingEmployeeSigned = await createDocumentTracking(
          "full signed"
        );
        const roomMessageEmployeeSigned = await createRoomMessage(
          userSess,
          sentTo
        );
        await createDetailMessage(
          roomMessageEmployeeSigned.id,
          userSess,
          "Penandatanganan Dokumen Offering Letter Normal",
          resDocTrackingEmployeeSigned.file
        );
        return { message: message.success };

      case "full signed":
      case "full signed":
        const resDocTrackingFullSigned = await createDocumentTracking("sent");
        const roomMessageFullSigned = await createRoomMessage(userSess, sentTo);
        await createDetailMessage(
          roomMessageFullSigned.id,
          userSess,
          "Penandatanganan Dokumen Offering Letter Normal",
          resDocTrackingFullSigned.file
        );
        return { message: message.success };

      default:
        const resDocTrackingDefault = await createDocumentTracking("sent");
        const roomMessageDefault = await createRoomMessage(userSess, sentTo);
        await createDetailMessage(
          roomMessageDefault.id,
          userSess,
          "Penandatanganan Dokumen Offering Letter Normal",
          resDocTrackingDefault.file
        );
    }

    return { message: message.success };
  } catch (error) {
    throw new ResponseError(500, error.message);
  } finally {
    await prismaClient.$disconnect();
  }
};

export const serviceUpdateExistingContract = async (fileData, request) => {
  try {
    const dataRemun = await prismaClient.remuneration_batch.findFirst({
      where: {
        id: request.remuneration_id,
      },
    });

    if (!dataRemun) {
      throw new ResponseError(400, message.notFound);
    }

    if (
      !["semua", "existing_contract"].includes(dataRemun.type_setting_document)
    ) {
      throw new ResponseError(400, "Access Setting Document decline");
    }

    const fileKeys = [
      { key: "file_send", status: "sent" },
      { key: "file_employee_signed", status: "employee_signed" },
      { key: "file_full_signed", status: "full_signed" },
    ];

    for (const fileInfo of fileKeys) {
      if (fileData[fileInfo.key]?.[0]?.path) {
        const filePath =
          process.env.BASE_URL + `/${fileData[fileInfo.key]?.[0]?.path}`;

        if (!filePath) {
          logger.info(`Skipping ${fileInfo.key}, file not provided.`);
          continue;
        }

        const data = {
          job_provider_id: dataRemun.job_provider_id,
          batch_remuneration_id: dataRemun.id,
          employee_id: request.employee_id,
          file: filePath,
          status: fileInfo.status,
          createdAt: request.currentTime,
          updatedAt: request.currentTime,
        };

        await prismaClient.document_tracking.create({
          data: data,
        });
      }
    }

    return { message: message.success };
  } catch (error) {
    throw new ResponseError(500, error.message || error);
  } finally {
    await prismaClient.$disconnect();
  }
};

export const serviceGetPreviewSendDocument = async (request) => {
  try {
    const dataSetupDocument = await prismaClient.setup_documents.findFirst({
      where: {
        id: request.document_id,
      },
    });
    const result = {
      id: dataSetupDocument.id,
      job_provider_id: dataSetupDocument.job_provider_id,
      type_document: dataSetupDocument.type_document,
      responsible_person: dataSetupDocument.responsible_person,
      power_of_attorney_number: dataSetupDocument.power_of_attorney_number,
      power_of_attorney_date: dataSetupDocument.power_of_attorney_date,
      consideration: dataSetupDocument.consideration,
      clause_6: dataSetupDocument.clause_6,
      clause_1: dataSetupDocument.clause_1,
      clause_9: dataSetupDocument.clause_9,
      created_at: dataSetupDocument.created_at,
      updated_at: dataSetupDocument.updated_at,
      responsible_role: dataSetupDocument.responsible_role,
      responsible_level: dataSetupDocument.responsible_level,
      clause_6_2: dataSetupDocument.clause_6_2,
      clause_6_3: dataSetupDocument.clause_6_3,
      clause_5: dataSetupDocument.clause_5,
    };
    return result;
  } catch (error) {
    throw new ResponseError(500, error);
  } finally {
    await prismaClient.$disconnect();
  }
};

export const serviceUpdatePreviewSendDocument = async (request) => {
  try {
    logger.info("request : ", request);
    const dataSetupDocument = await prismaClient.setup_documents.findFirst({
      where: {
        id: request.document_id,
      },
    });

    const validDays = [
      "sunday",
      "monday",
      "tuesday",
      "wednesday",
      "thursday",
      "friday",
      "saturday",
    ];
    if (request?.hari && !validDays.includes(request.hari.toLowerCase())) {
      throw new ResponseError(400, "Invalid day");
    }

    if (!dataSetupDocument) {
      throw new ResponseError(404, message.notFound);
    }

    if (!request?.employee_id) {
      throw new ResponseError(400, "Employee ID must not be null");
    }

    const result = {
      employee: { connect: { id: request.employee_id } },
      detail_remuneration_id: request?.detail_remuneration_id || null,
      batch_remuneration_id: request?.batch_remuneration_id || null,
      type: request?.type || null,
      no_surat: request?.no_surat || null,
      hari: request?.hari || null,
      tanggal: request?.tanggal || null,
      bulan: request?.bulan || null,
      tahun: request?.tahun || null,
      usia: request?.usia || null,
      no_pkwt: request?.no_pkwt || null,
      tanggal_pkwt: request?.tanggal_pkwt || null,
      no_pkwt_baru: request?.no_pkwt_baru || null,
      durasi_kontrak_bulan: request?.durasi_kontrak_bulan || null,
      ruang_lingkup: request?.ruang_lingkup || null,
      tanggal_hari_ini: request?.tanggal_hari_ini || null,
      thp: request?.thp || null,
      gaji_pokok: request?.gaji_pokok || null,
      tunjangan_posisi: request?.tunjangan_posisi || null,
      created_at: request.currentTime,
      updated_at: request.currentTime,
    };

    await prismaClient.temporary_files.create({
      data: result,
    });
    return { message: message.success };
  } catch (error) {
    throw new ResponseError(500, error);
  } finally {
    await prismaClient.$disconnect();
  }
};

export const serviceSendingDocument = async (request) => {
  try {
    logger.info("request : ", request);
    const temporaryDocument = await prismaClient.temporary_files.findFirst({
      where: {
        id: request.document_id,
      },
      include: {
        employee: {
          include: {
            users: true,
          },
        },
      },
    });
    temporaryDocument.tanggal_hari_ini = moment
      .tz("Asia/Jakarta")
      .format("dddd, D MMMM YYYY");
    await generateContractPDF(temporaryDocument);

    // format filename = nama tipedokumen _ nama employee _ tanggal hari ini
    const fileName = `${temporaryDocument.type}_${
      temporaryDocument.employee.users.name
    }_${moment.tz("Asia/Jakarta").format("YYYY-MM-DD")}.pdf`.replace(/ /g, "_");
    // TODO create new data for document_tracking
    await prismaClient.document_tracking.create({
      data: {
        job_provider_id: temporaryDocument.employee.job_provider_id,
        batch_remuneration_id: temporaryDocument.batch_remuneration_id,
        employee_id: Number(temporaryDocument.employee.id),
        file: `${BASE_URL}public/file/1/${fileName}`,
        status: "sent",
        createdAt: request.currentTime,
        updatedAt: request.currentTime,
      },
    });

    // TODO create new data for room_message > Penandatanganan Dokumen + temporary_files.tipe
    const roomMessage = await prismaClient.room_message.create({
      data: {
        type_user: "job seeker",
        job_provider_id: temporaryDocument.employee.job_provider_id,
        sender_id: Number(request.user_id),
        recipent_id: Number(temporaryDocument.employee.users.id),
        title: `Penandatanganan Dokumen ${temporaryDocument.type}`,
        status: "active",
        createdAt: request.currentTime,
        updatedAt: request.currentTime,
        is_priority: "true",
      },
    });

    // TODO create new data for detail_message > Penandatanganan Dokumen + temporary_files.tipe
    await prismaClient.detail_message.create({
      data: {
        room_message: {
          connect: { id: Number(roomMessage.id) },
        },
        sender_id: Number(request.user_id),
        main_text: `Penandatanganan Dokumen ${temporaryDocument.type}`,
        createdAt: request.currentTime,
        updatedAt: request.currentTime,
      },
    });

    return { message: message.success };
  } catch (error) {
    throw new ResponseError(500, error);
  } finally {
    await prismaClient.$disconnect();
  }
};

export const serviceSendAllDocument = async (request) => {
  try {
    const dataRemun = await prismaClient.remuneration_batch.findFirst({
      where: {
        id: request.batch_remuneration_id,
      },
    });
    // logger.info("Request : ", request);
    if (!dataRemun) {
      throw new ResponseError(400, "data remuneration not found");
    }

    const temporaryDocuments = await prismaClient.temporary_files.findMany({
      where: {
        batch_remuneration_id: request.batch_remuneration_id,
      },
    });

    if (temporaryDocuments.length == 0) {
      throw new ResponseError(400, "data not found in table temporary_files");
    }

    /**
     * todo:
     * 1. generate contract pdf
     * 2. save hasil contract pdf berupa link yang dapat di download di table document tracking kolom files
     */
    const currentTime = request.currentTime;
    const promiseDocumentTracking = temporaryDocuments.map(async (item) => {
      let fileName = "";
      switch (item.type) {
        case "Amandemen PKWT Khusus & Normal":
          fileName = await amandemen_pkwt_khusus_normal(item);
          break;
        case "Kontrak Freelance":
          fileName = await kontrak_freelance(item);
          break;
        case "Kontrak Internship":
          fileName = await kontrak_internship(item);
          break;
        case "Offering Letter Khusus":
          fileName = await offering_letter_khusus(item);
          break;
        case "Offering Letter Normal":
          fileName = await offering_letter_normal(item);
          break;
        case "PKWT Khusus & Normal":
          fileName = await pkwt_khusus_normal(item);
          break;
        case "Kontrak Perjanjian Pekerja Harian Lepas":
          fileName = await kontrak_perjanjian_pekerja_harian_lepas(item);
          break;
      }
      const downloadUrl =
        request.domain + "/download/send-document-file/" + fileName;
      // console.log("download nya di: " + downloadUrl);

      return {
        // tanggal_hari_ini: moment.tz("Asia/Jakarta").format("dddd, D MMMM YYYY"),
        job_provider_id: dataRemun.job_provider_id,
        batch_remuneration_id: dataRemun.id,
        employee_id: item.employee_id,
        file: downloadUrl,
        status: "sent",
        createdAt: currentTime,
        updatedAt: currentTime,
      };
    });

    const documentTracking = await Promise.all(promiseDocumentTracking);

    await prismaClient.document_tracking.createMany({
      data: documentTracking,
    });
  } catch (error) {
    console.log("error in serviceSendAllDocument. stacktrace: " + error.stack);
    throw new ResponseError(500, error);
  }
};

// export const serviceSendingDocument = async (request) => {
//     try {
//         logger.info("request : " ,request)
//         const to =  "hudallilmuthaqin123@gmail.com";
//         const subject = "Document Attached 22";
//         const text = "Please find the attached document.";
//         const attachments = [
//             {
//                 filename: '1727764867255Screenshot2024-09-23151617.png',
//                 path:  path.join(process.cwd(),'\\public\\company_photo\\2f1f6977-0dc5-4c1c-9766-11a6fbd503b2\\1731493677531-download.jpg'), // Lokasi gambar di komputer/server
//                 cid: 'unique@image.cid'
//             }
//         ];
//         await serviceSendEmail(to, subject, text, attachments);
//         return {message : message.success};
//     } catch (error) {
//         throw new ResponseError (500, error)
//     } finally {
//         await prismaClient.$disconnect();
//     }
// }
