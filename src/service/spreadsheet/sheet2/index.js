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
      // product_digital    :true,
      // client_id          :true,
      id: true,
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
      name: true,
      employee_id: true,
      premi_karyawan: true,
      premi_perusahaan: true,
      total_premi: true,
      created_at: true,
      updated_at: true,
    };
    return paginate(
      prismaClient.m_d_bpjskes,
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

export const serviceGetListSheet2Batch = async (request) => {
  try {
    let filters = {};
    if (request.bulan) filters.bulan = { contains: request.bulan };
    if (request.tahun) filters.tahun = { contains: request.tahun };
    const batchData = await prismaClient.m_d_bpjskes.groupBy({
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
export const getDataSheet2 = async (req, res, next) => {
  try {
    const request = req.body;
    request.user_id = req.user.user_id;

    const dataFromSheet = await serviceGetDataFromSheet2(request);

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

export const serviceGetDataFromSheet2 = async (request) => {
  const url = `${UrlSpreadsheets}?tipe=2`;

  let attempts = 0;
  const maxRetries = parseInt(process.env.MAX_RETRIES);
  const retryDelay = parseInt(process.env.RETRY_DELAY);

  while (attempts < maxRetries) {
    try {
      attempts++;
      const response = await axios.get(url);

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
      user_id: userId,
      name: item.NAMA || null,
      tahun: item.Tahun ? item.Tahun.toString() : null,
      bulan: item.Bulan || null,
      product_digital_id: productDigitalData_id || null,
      jenis_client: item["Jenis Client"] || null,
      client: item.Client || null,
      skema: item.Skema || null,
      employment_status: item["Employment Status"] || null,
      nik_metranet: item["NIK Metranet"]
        ? item["NIK Metranet"].toString()
        : null,
      employee_id: employeeId,
      premi_karyawan: item["Premi karyawan"]
        ? item["Premi karyawan"].toString()
        : null,
      premi_perusahaan: item["Premi perusahaan"]
        ? item["Premi perusahaan"].toString()
        : null,
      total_premi: item["Total Premi"] ? item["Total Premi"].toString() : null,
      created_at: new Date(),
    });
  }

  if (response.length > 0) {
    return response;
  }

  await prismaClient.m_d_bpjskes.deleteMany();

  try {
    for (let i = 0; i < validRecords.length; i += batchSize) {
      const batch = validRecords.slice(i, i + batchSize);

      await prismaClient.m_d_bpjskes.createMany({
        data: batch,
      });
    }
  } catch (error) {
    console.log(error);
    response.push("Error inserting data to database");
  }

  return response;
};
