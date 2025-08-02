import { prismaClient } from "../../../application/database/index.js";
import { message as message } from "../../../helper/message/index.js";
import { ResponseError } from "../../../helper/error/global/index.js";
import { BASE_URL_PUBLIC } from "../../../helper/file/index.js";
import moment from "moment-timezone";
import {
  generateContractPDF,
  offering_letter_normal,
} from "../send/generateContractPDF.js";
import { id } from "date-fns/locale";
import { TypeDocumentEnum } from "../../../helper/enums/document.enum.js";

export const serviceTrackingDocument = async (userId) => {
  try {
    // Prisma Query
    const data = await prismaClient.document_tracking.findMany({
      include: {
        job_provider: true,
        employee: true,
        batch_remuneration: true,
      },
      where: {
        employee: {
          id: userId,
        },
      },
    });

    return data;
  } catch (error) {
    throw new ResponseError(500, error.message);
  } finally {
    await prismaClient.$disconnect();
  }
};

export const serviceTrackingDocumentDetail = async (userId) => {
  try {
    // Prisma Query
    const data = await prismaClient.document_tracking.findMany({
      include: {
        job_provider: true,
        employee: {
          include: {
            users: {
              select: {
                id: true,
                name: true,
                photo: true,
                email: true,
              },
            },
          },
        },
        batch_remuneration: true,
      },
      where: {
        employee_id: userId,
      },
      orderBy: {
        batch_remuneration: {
          createdAt: "asc",
        },
      },
    });

    let periodeCounter = 1; // Variabel untuk menghitung periode setiap batch
    const batchOrder = {}; // Objek untuk menyimpan urutan batch

    const groupedData = data.reduce((acc, item) => {
      const batchId = item.batch_remuneration?.id || "unknown";

      // Jika batch baru ditemukan, tambahkan urutan periode
      if (!batchOrder[batchId]) {
        batchOrder[batchId] = periodeCounter++;
      }

      if (!acc[batchId]) {
        acc[batchId] = {
          // batch_remuneration: item.batch_remuneration,
          periode: batchOrder[batchId], // Tambahkan periode
          documents: [],
        };
      }

      acc[batchId].documents.push(item);
      return acc;
    }, {});

    return Object.values(groupedData);
  } catch (error) {
    console.error("Error fetching tracking document details:", error);
    throw new Error("Gagal mengambil data tracking dokumen.");
  } finally {
    await prismaClient.$disconnect();
  }
};

export const serviceListDocumentType = async (product_digital_id) => {
  if (!product_digital_id) {
    return Object.values(TypeDocumentEnum);
  }

  try {
    const getData = await prismaClient.setup_documents.findMany({
      select: { type_document: true },
      where: { job_provider_id: product_digital_id },
    });

    return getData.map((dt) => {
      return dt.type_document;
    });
  } catch (error) {
    throw new ResponseError(500, error);
  } finally {
    await prismaClient.$disconnect();
  }
};

export const serviceGetDetailSetupDocument = async (
  job_provider_id,
  type_document,
  employee_id
) => {
  try {
    // Bangun selectedFields berdasarkan tipe dokumen
    let selectedFields = {
      job_provider_id: true,
      created_at: true,
      updated_at: true,
      type_document: true,
    };

    switch (type_document) {
      case "Amandemen PKWT Khusus & Normal":
        Object.assign(selectedFields, {
          clause_6: true,
          clause_1: true,
          clause_9: true,
          consideration: true,
          responsible_person: true,
          power_of_attorney_number: true,
          power_of_attorney_date: true,
        });
        break;

      case "Kontrak Freelance":
      case "Kontrak Internship":
      case "Offering Letter Khusus":
      case "Offering Letter Normal":
        Object.assign(selectedFields, {
          responsible_person: true,
          responsible_role: true,
          responsible_level: true,
        });
        break;

      case "PKWT Khusus & Normal":
        Object.assign(selectedFields, {
          clause_6: true,
          clause_1: true,
          clause_9: true,
          consideration: true,
          responsible_person: true,
          responsible_role: true,
          power_of_attorney_number: true,
          power_of_attorney_date: true,
        });
        break;

      case "Kontrak Perjanjian Pekerja Harian Lepas":
        Object.assign(selectedFields, {
          clause_5: true,
          clause_6_2: true,
          clause_6_3: true,
          consideration: true,
          responsible_person: true,
          responsible_role: true,
          power_of_attorney_number: true,
          power_of_attorney_date: true,
        });
        break;
    }

    // Jalankan kedua query secara paralel
    const [employeeScope, data, renumDet] = await Promise.all([
      prismaClient.employee.findFirst({
        where: { id: employee_id },
        select: {
          job_post: {
            select: {
              description: true,
            },
          },
        },
      }),

      job_provider_id && type_document
        ? prismaClient.setup_documents.findFirst({
            where: { job_provider_id, type_document },
            select: selectedFields,
          })
        : Promise.resolve(null),
    ]);

    if (data) {
      data.scope_employee = employeeScope?.job_post?.description || null;
    }

    return { ...data };
  } catch (e) {
    throw new ResponseError(500, e);
  } finally {
    await prismaClient.$disconnect();
  }
};

export const serviceGetSetupDocument = async (
  job_provider_id,
  type_document
) => {
  try {
    let selectedFields = {
      job_provider_id: true,
      created_at: true,
      updated_at: true,
      type_document: true,
    };

    if (type_document == "Amandemen PKWT Khusus & Normal") {
      selectedFields.clause_6 = true;
      selectedFields.clause_1 = true;
      selectedFields.clause_9 = true;
      selectedFields.consideration = true;
      selectedFields.responsible_person = true;
      selectedFields.power_of_attorney_number = true;
      selectedFields.power_of_attorney_date = true;
    } else if (type_document == "Kontrak Freelance") {
      selectedFields.responsible_person = true;
      selectedFields.responsible_role = true;
      selectedFields.responsible_level = true;
    } else if (type_document == "Kontrak Internship") {
      selectedFields.responsible_person = true;
      selectedFields.responsible_role = true;
      selectedFields.responsible_level = true;
    } else if (type_document == "Offering Letter Khusus") {
      selectedFields.responsible_person = true;
      selectedFields.responsible_role = true;
      selectedFields.responsible_level = true;
    } else if (type_document == "Offering Letter Normal") {
      selectedFields.responsible_person = true;
      selectedFields.responsible_role = true;
      selectedFields.responsible_level = true;
    } else if (type_document == "PKWT Khusus & Normal") {
      selectedFields.clause_6 = true;
      selectedFields.clause_1 = true;
      selectedFields.clause_9 = true;
      selectedFields.consideration = true;
      selectedFields.responsible_person = true;
      selectedFields.responsible_role = true;
      selectedFields.power_of_attorney_number = true;
      selectedFields.power_of_attorney_date = true;
    } else if (type_document == "Kontrak Perjanjian Pekerja Harian Lepas") {
      selectedFields.clause_5 = true;
      selectedFields.clause_6_2 = true;
      selectedFields.clause_6_3 = true;
      selectedFields.consideration = true;
      selectedFields.responsible_person = true;
      selectedFields.responsible_role = true;
      selectedFields.power_of_attorney_number = true;
      selectedFields.power_of_attorney_date = true;
    }

    const data =
      job_provider_id && type_document
        ? await prismaClient.setup_documents.findMany({
            where: {
              job_provider_id: job_provider_id,
              type_document: type_document,
            },
            select: selectedFields,
          })
        : [];

    return { data: data };
  } catch (e) {
    throw new ResponseError(500, e);
  } finally {
    await prismaClient.$disconnect();
  }
};

// CR DONE
export const serviceCreateAmandemenPkwtKhususNormal = async (request) => {
  try {
    const resultData = {
      job_provider_id: request.job_provider_id,
      created_at: request.currentTime,
      updated_at: request.currentTime,
      type_document: request.type_document,
      clause_6: request.clause_6,
      clause_1: request.clause_1,
      clause_9: request.clause_9,
      consideration: request.consideration,
      responsible_person: request.responsible_person,
      power_of_attorney_number: request.power_of_attorney_number,
      power_of_attorney_date: request.power_of_attorney_date,
    };

    const checkDocument = await prismaClient.setup_documents.findMany({
      where: {
        job_provider_id: request.job_provider_id,
        type_document: request.type_document,
      },
    });

    if (checkDocument.length > 0) {
      await prismaClient.setup_documents.update({
        where: {
          id: checkDocument[0].id,
        },
        data: resultData,
      });
    } else {
      await prismaClient.setup_documents.create({
        data: resultData,
      });
    }

    return { message: message.success };
  } catch (error) {
    throw new ResponseError(500, error);
  } finally {
    await prismaClient.$disconnect();
  }
};

// CR DONE
export const serviceCreatePkwtKhususNormal = async (request) => {
  try {
    const resultData = {
      job_provider_id: request.job_provider_id,
      type_document: request.type_document,
      responsible_person: request.responsible_person,
      power_of_attorney_number: request.power_of_attorney_number,
      power_of_attorney_date: request.power_of_attorney_date,
      consideration: request.consideration,
      clause_9: request.clause_9,
    };

    const checkDocument = await prismaClient.setup_documents.findMany({
      where: {
        job_provider_id: request.job_provider_id,
        type_document: request.type_document,
      },
    });
    console.log("cos", checkDocument);

    if (checkDocument.length > 0) {
      await prismaClient.setup_documents.update({
        where: {
          id: checkDocument[0].id,
        },
        data: {
          ...resultData,
          updated_at: request.currentTime,
        },
      });
    } else {
      await prismaClient.setup_documents.create({
        data: { ...resultData, created_at: request.currentTime },
      });
    }

    return { message: message.success };
  } catch (error) {
    throw new ResponseError(500, error);
  } finally {
    await prismaClient.$disconnect();
  }
};

// CR DONE
export const serviceCreateKontrakFreelance = async (request) => {
  try {
    const resultData = {
      job_provider_id: request.job_provider_id,
      created_at: request.currentTime,
      updated_at: request.currentTime,
      type_document: request.type_document,
      responsible_person: request.responsible_person,
      responsible_role: request.responsible_role,
      responsible_level: request.responsible_level,
    };

    const checkDocument = await prismaClient.setup_documents.findMany({
      where: {
        job_provider_id: request.job_provider_id,
        type_document: request.type_document,
      },
    });

    if (checkDocument.length > 0) {
      await prismaClient.setup_documents.update({
        where: {
          id: checkDocument[0].id,
        },
        data: resultData,
      });
    } else {
      const data = await prismaClient.setup_documents.create({
        data: resultData,
      });
    }

    return { message: message.success };
  } catch (error) {
    throw new ResponseError(500, error);
  } finally {
    await prismaClient.$disconnect();
  }
};

// CR DONE
export const serviceCreateOfferingLetterKhusus = async (request) => {
  try {
    const resultData = {
      job_provider_id: request.job_provider_id,
      created_at: request.currentTime,
      updated_at: request.currentTime,
      type_document: request.type_document,
      responsible_person: request.responsible_person,
      responsible_role: request.responsible_role,
      responsible_level: request.responsible_level,
    };

    const checkDocument = await prismaClient.setup_documents.findMany({
      where: {
        job_provider_id: request.job_provider_id,
        type_document: request.type_document,
      },
    });

    if (checkDocument.length > 0) {
      const data = await prismaClient.setup_documents.update({
        where: {
          job_provider_id: request.job_provider_id,
          type_document: request.type_document,
        },
        data: resultData,
      });
    } else {
      const data = await prismaClient.setup_documents.create({
        data: resultData,
      });
    }

    return { message: message.success };
  } catch (error) {
    throw new ResponseError(500, error);
  } finally {
    await prismaClient.$disconnect();
  }
};

// CR DONE
export const serviceCreateKontrakInternship = async (request) => {
  try {
    const resultData = {
      job_provider_id: request.job_provider_id,
      created_at: request.currentTime,
      updated_at: request.currentTime,
      type_document: request.type_document,
      responsible_person: request.responsible_person,
      responsible_role: request.responsible_role,
      responsible_level: request.responsible_level,
    };

    const checkDocument = await prismaClient.setup_documents.findMany({
      where: {
        job_provider_id: request.job_provider_id,
        type_document: request.type_document,
      },
    });

    if (checkDocument.length > 0) {
      await prismaClient.setup_documents.update({
        where: {
          id: checkDocument[0].id,
        },
        data: resultData,
      });
    } else {
      await prismaClient.setup_documents.create({
        data: resultData,
      });
    }

    return { message: message.success };
  } catch (error) {
    throw new ResponseError(500, error);
  } finally {
    await prismaClient.$disconnect();
  }
};

// CR DONE
export const serviceCreateOfferingLetterNormal = async (request) => {
  try {
    const resultData = {
      type: request.type_document,
      employee_id: request.employee_id,
      detail_remuneration_id: request.remuneration_detail_id,
      batch_remuneration_id: request.remuneration_id,
      ruang_lingkup: request.ruang_lingkup,
      no_surat: request.no_surat,
    };

    // give proper message if keys are missing
    if (!resultData.type) {
      throw new ResponseError(400, "type_document is required");
    }
    if (!resultData.employee_id) {
      throw new ResponseError(400, "employee_id is required");
    }
    if (!resultData.detail_remuneration_id) {
      throw new ResponseError(400, "remuneration_detail_id is required");
    }
    if (!resultData.batch_remuneration_id) {
      throw new ResponseError(400, "remuneration_id is required");
    }
    if (!resultData.ruang_lingkup) {
      throw new ResponseError(400, "ruang_lingkup is required");
    }
    if (!resultData.no_surat) {
      throw new ResponseError(400, "no_surat is required");
    }

    // check if document already exists
    const checkDocument = await prismaClient.temporary_files.findMany({
      where: {
        type: request.type_document,
        employee_id: request.employee_id,
        detail_remuneration_id: request.remuneration_detail_id,
        batch_remuneration_id: request.remuneration_id,
      },
    });

    let documentId;
    if (checkDocument.length > 0) {
      documentId = checkDocument[0].id; // Assuming `id` is the unique identifier
      await prismaClient.temporary_files.update({
        where: {
          id: documentId,
        },
        data: resultData,
      });
    } else {
      const createdDocument = await prismaClient.temporary_files.create({
        data: resultData,
      });
      documentId = createdDocument.id; // Get the id of the newly created document
    }

    // Fetch the document with additional details
    const temporaryDocument = await prismaClient.temporary_files.findFirst({
      where: {
        id: documentId,
      },
      include: {
        employee: {
          select: {
            id: true,
            salary: true,
            start_date: true,
            end_date: true,
            users: {
              select: {
                name: true,
                job_seeker: true,
              },
            },
            master_job_levels: {
              select: {
                id: true,
                job_level_name: true,
              },
            },
            employee_addition_payment: {
              select: {
                title: true,
                amount: true,
              },
            },
            employee_deduction_payment: {
              select: {
                title: true,
                amount: true,
              },
            },
          },
        },
      },
    });

    return temporaryDocument;
    // Update tanggal_hari_ini field
    // temporaryDocument.tanggal_hari_ini = temporaryDocument.tanggal_hari_ini
    //   ? temporaryDocument.tanggal_hari_ini
    //   : new Date().toLocaleDateString("id-ID", {
    //       weekday: "long",
    //       day: "numeric",
    //       month: "long",
    //       year: "numeric",
    //     });

    // // Format the filename
    // const fileName = `${temporaryDocument.type}_${
    //   temporaryDocument.employee.users.name
    // }_${moment.tz("Asia/Jakarta").format("YYYY-MM-DD")}.pdf`.replace(/ /g, "_");

    // // Generate the PDF
    // await offering_letter_normal(temporaryDocument, fileName);

    // // Update the filename in the database record for the temporary_files.files
    // await prismaClient.temporary_files.update({
    //   where: {
    //     id: documentId,
    //   },
    //   data: {
    //     files: `${BASE_URL_PUBLIC}public/file/1/${fileName}`,
    //   },
    // });

    // return {
    //   message: message.success,
    //   fileName: `${BASE_URL_PUBLIC}public/file/1/${fileName}`,
    // };
  } catch (error) {
    throw new ResponseError(500, error);
  } finally {
    await prismaClient.$disconnect();
  }
};

export const serviceGetTemporaryFilesSendDocument = async (
  employee_id,
  detail_renumeration,
  batch_renumeration
) => {
  try {
    const data = await prismaClient.temporary_files.findMany({
      where: {
        employee_id: employee_id,
        detail_remuneration_id: detail_renumeration,
        batch_remuneration_id: batch_renumeration,
      },
    });

    return data;
  } catch (error) {
    throw new ResponseError(500, error);
  } finally {
    await prismaClient.$disconnect();
  }
};

// CR DONE
export const serviceCreateKontrakPerjanjianPekerjaHarianLepas = async (
  request
) => {
  try {
    const resultData = {
      job_provider_id: request.job_provider_id,
      created_at: request.currentTime,
      updated_at: request.currentTime,
      type_document: request.type_document,
      responsible_person: request.responsible_person,
      responsible_role: request.responsible_role,
      responsible_level: request.responsible_level,
      clause_5: request.clause_5,
      clause_6_2: request.clause_6_2,
      clause_6_3: request.clause_6_3,
    };

    const checkDocument = await prismaClient.setup_documents.findMany({
      where: {
        job_provider_id: request.job_provider_id,
        type_document: request.type_document,
      },
    });

    if (checkDocument.length > 0) {
      const data = await prismaClient.setup_documents.update({
        where: {
          job_provider_id: request.job_provider_id,
          type_document: request.type_document,
        },
        data: resultData,
      });
    } else {
      const data = await prismaClient.setup_documents.create({
        data: resultData,
      });
    }

    return { message: message.success };
  } catch (error) {
    throw new ResponseError(500, error);
  } finally {
    await prismaClient.$disconnect();
  }
};
