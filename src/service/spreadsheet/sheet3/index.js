import axios from "axios";
import { v4 as uuidv4 } from "uuid";
import { logger } from "../../../application/logging/index.js";
import { prismaClient } from "../../../application/database/index.js";
import { ResponseError } from "../../../helper/error/global/index.js";
import "dotenv/config";
import { paginate } from "../../../helper/pagination/index.js";
import { UrlSpreadsheets } from "../../../helper/url/index.js";

export const serviceGetListSheet = async (request) => {
  try {
    let filters = {};
    if (request.bulan) filters.bulan = { contains: request.bulan };
    if (request.tahun) filters.tahun = { contains: request.tahun };

    let after = {
      // jenis_client_id    :true,
      // client_id          :true,
      // product_digital    :true,
      id: true,
      name: true,
      user_id: true,
      tahun: true,
      bulan: true,
      jenis_client: true,
      client: true,
      job_provider: {
        select: {
          name: true, // Ambil nama dari tabel job_seeker
        },
      },
      product_digital_id: true,
      skema: true,
      employment_status: true,
      nik_metranet: true,
      gaji_pokok: true,
      jkk_perusahaan: true,
      jkm_perusahaan: true,
      jht_perusahaan: true,
      jp_perusahaan: true,
      total_perusahaan: true,
      jht_karyawan: true,
      jp_karyawan: true,
      total_karyawan: true,
      total_iuran: true,
      created_at: true,
      updated_at: true,
    };
    return paginate(
      prismaClient.m_d_bpjstks,
      request.page,
      request.size,
      filters,
      after
    );
  } catch (error) {
    throw new ResponseError(500, error);
  } finally {
    await prismaClient.$disconnect();
  }
};

export const serviceGetListSheet3Batch = async (request) => {
  try {
    let filters = {};
    if (request.bulan) filters.bulan = { contains: request.bulan };
    if (request.tahun) filters.tahun = { contains: request.tahun };
    const batchData = await prismaClient.m_d_bpjstks.groupBy({
      where: filters,
      by: ["bulan", "tahun"],
      _max: {
        created_at: true,
      },
    });

    const result = await Promise.all(
      batchData.map(async (bData) => {
        return {
          created_at: bData._max.created_at,
          tahun: bData.tahun,
          bulan: bData.bulan,
        };
      })
    );

    return result;
  } catch (error) {
    throw new ResponseError(500, error);
  } finally {
    await prismaClient.$disconnect();
  }
};

export const getDataSheet3 = async (req, res, next) => {
  try {
    const request = req.body;
    request.user_id = req.user.user_id;

    const dataFromSheet = await serviceGetDataFromSheet3(request);

    const BATCH_SIZE = parseInt(process.env.BATCH_SIZE);

    const response = await insertDataInBatches(dataFromSheet, BATCH_SIZE);
    if (response.length > 0) {
      return res.status(500).json({
        errors: response,
      });
    } else {
      return res.status(200).json({
        message: "Data successfully inserted",
      });
    }
  } catch (e) {
    return res.status(500).json({
      message: "An error occurred while processing the data",
      error: e.message,
    });
  }
};

export const serviceGetDataFromSheet3 = async (request) => {
  const url = `${UrlSpreadsheets}?tipe=3`;

  let attempts = 0;
  const maxRetries = parseInt(process.env.MAX_RETRIES);
  const retryDelay = parseInt(process.env.RETRY_DELAY);

  const response = await axios.get(url);
  while (attempts < maxRetries) {
    try {
      attempts++;

      if (!response || response.status !== 200 || !response.data) {
        logger.error(
          `Invalid response from Google Sheets. Status: ${
            response?.status
          }, Data: ${JSON.stringify(response?.data)}`
        );
        throw new ResponseError(500, "Invalid response from Google Sheets");
      }

      return response.data.data;
    } catch (error) {
      logger.error(
        `Error fetching data from Google Sheets (Attempt ${attempts} of ${maxRetries}): ${error.message}`
      );

      if (attempts >= maxRetries) {
        logger.error(
          "Max retries reached. Unable to fetch data from Google Sheets"
        );
        throw new ResponseError(
          500,
          "Unable to fetch data from Google Sheets after " +
            attempts +
            " attempts"
        );
      }

      await new Promise((res) => setTimeout(res, retryDelay));
    }
  }
};

//Temporary disable partnership
// const insertDataInBatches_old = async (dataResp, batchSize) => {
//   let response = [];
//   let validRecords = [];

//   const userNames = dataResp.map((item) => item.NAMA);
//   const clientNames = dataResp.map((item) => item.Client);
//   const productDigitalNames = dataResp.map((item) => item["Product Digital"]);
//   const clientTypeNames = dataResp.map((item) => item["Jenis Client"]);

//   const usersData = await prismaClient.users.findMany({
//     where: { name: { in: userNames } },
//     include: {
//       jobSeekers: {
//         select: {
//           employee: { select: { id: true } },
//         },
//       },
//     },
//   });

//   const clientsData = await prismaClient.client.findMany({
//     where: { client_name: { in: clientNames } },
//     select: { id: true, client_name: true },
//   });

//   const productDigitalData = await prismaClient.job_provider.findMany({
//     where: { product_digital_name: { in: productDigitalNames } },
//     select: { id: true, product_digital_name: true },
//   });

//   const clientTypeData = await prismaClient.masterClientType.findMany({
//     where: { client_type_name: { in: clientTypeNames } },
//     select: { id: true, client_type_name: true },
//   });

//   // const partnership = await prismaClient.partnership.findMany({
//   //     where: {
//   //         client_id: { in: clientsData.map(c => c.id) },
//   //         product_digital_id: { in: productDigitalData.map(p => p.id) }
//   //     },
//   //     select: { id: true, client_id: true, product_digital_id: true }
//   // });

//   const clientTypeUsed = await prismaClient.clientTypeUsed.findMany({
//     where: {
//       client_id: { in: clientsData.map((c) => c.id) },
//       client_type_id: { in: clientTypeData.map((ct) => ct.id) },
//     },
//     select: { id: true, client_id: true, client_type_id: true },
//   });

//   for (let i = 0; i < dataResp.length; i++) {
//     const item = dataResp[i];

//     const user = usersData.find((u) => u.name === item.NAMA);
//     const client = clientsData.find((c) => c.client_name === item.Client);
//     const productDigital = productDigitalData.find(
//       (p) => p.name === item["Product Digital"]
//     );
//     const clientType = clientTypeData.find(
//       (ct) => ct.client_type_name === item["Jenis Client"]
//     );

//     // const partnershipData = client && productDigital
//     //     ? partnership.find(ps => ps.client_id === client.id && ps.product_digital_id === productDigital.id)
//     //     : null;

//     const clientTypeUsedData =
//       client && clientType
//         ? clientTypeUsed.find(
//             (ctu) =>
//               ctu.client_id === client.id &&
//               ctu.client_type_id === clientType.id
//           )
//         : null;

//     const employeeId = user?.jobSeekers[0]?.employee[0]?.id || null;
//     const userId = user?.id || null;

//     if (!user)
//       response.push(
//         `Data row ${i + 1} tidak ditemukan data users untuk username ${
//           item.NAMA
//         }`
//       );
//     if (!client)
//       response.push(
//         `Data row ${i + 1} tidak ditemukan di client data untuk client name: ${
//           item.Client
//         }`
//       );
//     if (!productDigital)
//       response.push(
//         `Data row ${i + 1} product digital ${
//           item["Product Digital"]
//         } tidak ditemukan`
//       );
//     if (!clientType)
//       response.push(
//         `Data row ${i + 1} Data clientTyp ${
//           item["Jenis Client"]
//         } tidak ditemukan `
//       );
//     // if (!partnershipData) response.push(`Data row ${i + 1} tidak ada relasi product digital ${item["Product Digital"]} dengan client ${item.Client}`);
//     if (!clientTypeUsedData)
//       response.push(`Data row ${i + 1} tidak ditemukan di clientTypeUsedData`);

//     if (
//       user &&
//       client &&
//       productDigital &&
//       clientType &&
//       partnershipData &&
//       clientTypeUsedData
//     ) {
//       validRecords.push({
//         id: uuidv4(),
//         user_id: userId,
//         service: "SheetService",
//         tahun: item.Tahun ? item.Tahun.toString() : null,
//         bulan: item.Bulan || null,
//         jenis_client: item["Jenis Client"] || null,
//         jenis_client_id: clientType?.id || null,
//         client: item.Client || null,
//         client_id: client?.id || null,
//         product_digital: item["Product Digital"] || null,
//         product_digital_id: productDigital?.id || null,
//         skema: item.Skema || null,
//         employment_status: item["Employment Status"] || null,
//         nik_metranet: item["NIK Metranet"]
//           ? item["NIK Metranet"].toString()
//           : null,
//         nik_ktp: null,
//         nama: item.NAMA || null,
//         employee_id: employeeId,
//         gaji_pokok: item["Gaji Pokok"] ? item["Gaji Pokok"].toString() : null,
//         jkk_perusahaan: item["Iuran JKK (0,24%)"]
//           ? item["Iuran JKK (0,24%)"].toString()
//           : null,
//         jkm_perusahaan: item["Iuran JKM (0,30%)"]
//           ? item["Iuran JKM (0,30%)"].toString()
//           : null,
//         jht_perusahaan: item["Iuran JHT (3,70%)"]
//           ? item["Iuran JHT (3,70%)"].toString()
//           : null,
//         jp_perusahaan: item["Iuran JP (2,00%)"]
//           ? item["Iuran JP (2,00%)"].toString()
//           : null,
//         total_perusahaan: item["Total Iuran Perusahaan"]
//           ? item["Total Iuran Perusahaan"].toString()
//           : null,
//         jht_karyawan: item["Iuran JHT (2,00%)"]
//           ? item["Iuran JHT (2,00%)"].toString()
//           : null,
//         jp_karyawan: item["Iuran JP (1,00%)"]
//           ? item["Iuran JP (1,00%)"].toString()
//           : null,
//         total_karyawan: item["Total Iuran Karyawan"]
//           ? item["Total Iuran Karyawan"].toString()
//           : null,
//         total_iuran: item["Sum of Total Iuran ( )"]
//           ? item["Sum of Total Iuran ( )"].toString()
//           : null,
//       });
//     }
//   }

//   if (response.length > 0) {
//     return response;
//   }

//   try {
//     for (let i = 0; i < validRecords.length; i += batchSize) {
//       const batch = validRecords.slice(i, i + batchSize);
//       await prismaClient.m_d_bpjstks.createMany({ data: batch });
//       logger.info(`Inserted batch of ${batch.length} records`);
//     }
//   } catch (error) {
//     logger.error("Error inserting batch:", error);
//     response.push("Error inserting data to database");
//   }

//   return response;
// };

const insertDataInBatches = async (dataResp, batchSize) => {
  let response = [];
  let validRecords = [];

  const userNames = dataResp.map((item) => item.NAMA);
  const productDigitalNames = dataResp.map((item) => item["Product Digital"]);

  const usersData = await prismaClient.users.findMany({
    where: { name: { in: userNames } },
    include: {
      employee: {
        select: {
          id: true,
        },
      },
    },
  });

  const productDigitalData = await prismaClient.job_provider.findMany({
    where: { name: { in: productDigitalNames } },
    select: { id: true, name: true },
  });

  // Buat mapping nama ke ID agar tidak hanya mengambil indeks pertama
  const userDataMap = usersData.reduce((acc, item) => {
    acc[item.name] = item.id.toString();
    return acc;
  }, {});

  const productDigitalMap = productDigitalData.reduce((acc, item) => {
    acc[item.name] = item.id;
    return acc;
  }, {});

  for (let i = 0; i < dataResp.length; i++) {
    const item = dataResp[i];

    // Cari user berdasarkan nama
    const user = usersData.find((u) => u.name === item.NAMA);

    // Ambil user ID dari userDataMap jika user ditemukan, jika tidak, null
    const userId = user ? userDataMap[user.name] || null : null;

    const employeeId = user?.employee[0]?.id || null;
    const productDigitalData_id =
      productDigitalMap[item["Product Digital"]] || null;

    validRecords.push({
      // service: "SheetService",
      //   product_digital: item["Product Digital"] || null,
      user_id: userId,
      tahun: item.Tahun ? item.Tahun.toString() : null,
      bulan: item.Bulan || null,
      jenis_client: item["Jenis Client"] || null,
      client: item.Client || null,
      product_digital_id: productDigitalData_id || null,
      skema: item.Skema || null,
      employment_status: item["Employment Status"] || null,
      nik_metranet: item["NIK Metranet"]
        ? item["NIK Metranet"].toString()
        : null,
      name: item.NAMA || null,
      employee_id: employeeId,
      gaji_pokok: item["Gaji Pokok"] ? item["Gaji Pokok"].toString() : null,
      jkk_perusahaan: item["Iuran JKK (0,24%)"]
        ? item["Iuran JKK (0,24%)"].toString()
        : null,
      jkm_perusahaan: item["Iuran JKM (0,30%)"]
        ? item["Iuran JKM (0,30%)"].toString()
        : null,
      jht_perusahaan: item["Iuran JHT (3,70%)"]
        ? item["Iuran JHT (3,70%)"].toString()
        : null,
      jp_perusahaan: item["Iuran JP (2,00%)"]
        ? item["Iuran JP (2,00%)"].toString()
        : null,
      total_perusahaan: item["Total Iuran Perusahaan"]
        ? item["Total Iuran Perusahaan"].toString()
        : null,
      jht_karyawan: item["Iuran JHT (2,00%)"]
        ? item["Iuran JHT (2,00%)"].toString()
        : null,
      jp_karyawan: item["Iuran JP (1,00%)"]
        ? item["Iuran JP (1,00%)"].toString()
        : null,
      total_karyawan: item["Total Iuran Karyawan"]
        ? item["Total Iuran Karyawan"].toString()
        : null,
      total_iuran: item["Sum of Total Iuran ( )"]
        ? item["Sum of Total Iuran ( )"].toString()
        : null,
      created_at: new Date(),
    });
  }

  if (response.length > 0) {
    return response;
  }

  await prismaClient.m_d_bpjstks.deleteMany();

  try {
    for (let i = 0; i < validRecords.length; i += batchSize) {
      const batch = validRecords.slice(i, i + batchSize);

      await prismaClient.m_d_bpjstks.createMany({
        data: batch,
      });
    }
  } catch (error) {
    console.log(error);
    response.push("Error inserting data to database");
  }

  return response;
};
