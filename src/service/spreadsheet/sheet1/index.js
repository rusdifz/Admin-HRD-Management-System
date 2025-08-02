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
    if (request.search) filters.search = { contains: request.search };

    let after = {
      // client_id: true,
      // product_digital: true,
      // jenis_client_id: true,
      name: true,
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
      employee_id: true,
      gaji_pokok: true,
      tunjangan_posisi: true,
      tunjangan_kompetensi: true,
      overtime: true,
      rapel_gaji: true,
      kompensasi_akhir_kontrak: true,
      thr: true,
      performance_bonus: true,
      lain_lain: true,
      keterangan_lain_lain: true,
      total_addition: true,
      potongan_absen: true,
      pengiriman_fasilitas_kantor: true,
      kriling: true,
      other_1: true,
      other_2: true,
      total_deduction: true,
      salary: true,
      created_at: true,
      updated_at: true,
    };
    return paginate(
      prismaClient.m_d_saltabs,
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

export const serviceGetListSheet1Batch = async (request) => {
  try {
    let filters = {};
    if (request.bulan) filters.bulan = { contains: request.bulan };
    if (request.tahun) filters.tahun = { contains: request.tahun };
    const batchData = await prismaClient.m_d_saltabs.groupBy({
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

export const getDataSheet1 = async (req, res, next) => {
  try {
    const request = req.body;
    request.user_id = req.user.user_id;

    const dataFromSheet = await serviceGetDataFromSheet1(request);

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
    console.log(e);
    return res.status(500).json({
      message: "An error occurred while processing the data",
      error: e.message,
    });
  } finally {
    await prismaClient.$disconnect();
  }
};
export const getDataSheet12 = async (req, res, next) => {
  try {
    const usersData = await prismaClient.job_seeker.findMany({
      include: {
        user: true,
        employee: true,
      },
      take: 13,
    });

    console.log(usersData);
    // Cara mengambil `employeeId`
    const employeeId = usersData[0]?.employee?.id || null;
    return console.log(employeeId);
  } catch (error) {
    console.log(error);
    throw new ResponseError(500, error);
  } finally {
    await prismaClient.$disconnect();
  }
};

export const serviceGetDataFromSheet1 = async (request) => {
  const url = `${UrlSpreadsheets}?tipe=1`;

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
const insertDataInBatches_old = async (dataResp, batchSize) => {
  let response = [];
  let validRecords = [];

  const userNames = dataResp.map((item) => item.NAMA);
  const clientNames = dataResp.map((item) => item.Client);
  const productDigitalNames = dataResp.map((item) => item["Product Digital"]);
  const clientTypeNames = dataResp.map((item) => item["Jenis Client"]);

  const usersData = await prismaClient.users.findMany({
    // where: { username: { in: userNames } },
    where: { name: { in: userNames } },
    include: {
      job_seeker: {
        select: {
          employee: { select: { id: true } },
        },
      },
    },
    take: 10,
  });

  //   const clientsData = await prismaClient.client.findMany({
  //     where: { client_name: { in: clientNames } },
  //     select: { id: true, client_name: true },
  //   });

  const productDigitalData = await prismaClient.job_provider.findMany({
    where: { name: { in: productDigitalNames } },
    select: { id: true, name: true },
  });

  // Buat mapping nama ke ID agar tidak hanya mengambil indeks pertama
  const productDigitalMap = productDigitalData.reduce((acc, item) => {
    acc[item.name] = item.id;
    return acc;
  }, {});

  //   console.log("ini productDigitalData :");
  //    console.log(productDigitalData?.[0].id);

  //   const clientTypeData = await prismaClient.masterClientType.findMany({
  //     where: { client_type_name: { in: clientTypeNames } },
  //     select: { id: true, client_type_name: true },
  //   });

  // const partnership = await prismaClient.partnership.findMany({
  //     where: {
  //         client_id: { in: clientsData.map(c => c.id) },
  //         product_digital_id: { in: productDigitalData.map(p => p.id) }
  //     },
  //     select: { id: true, client_id: true, product_digital_id: true }
  // });

  //   const clientTypeUsed = await prismaClient.clientTypeUsed.findMany({
  //     where: {
  //       client_id: { in: clientsData.map((c) => c.id) },
  //       client_type_id: { in: clientTypeData.map((ct) => ct.id) },
  //     },
  //     select: { id: true, client_id: true, client_type_id: true },
  //   });

  for (let i = 0; i < dataResp.length; i++) {
    const item = dataResp[i];

    // const user = usersData.find((u) => u.username === item.NAMA);
    const user = usersData.find((u) => u.name === item.NAMA);

    // const client = clientNames.find((c) => c.client_name === item.Client);
    // const client = clientsData.find((c) => c.client_name === item.Client);
    // const client = clientsData.find((c) => c.client_name === item.Client);
    // const productDigital = productDigitalData.find(
    //   (p) => p.name === item["Product Digital"]
    // );
    // const clientType = clientTypeData.find(
    //   (ct) => ct.client_type_name === item["Jenis Client"]
    // );

    // const partnershipData = client && productDigital
    //     ? partnership.find(ps => ps.client_id === client.id && ps.product_digital_id === productDigital.id)
    //     : null;

    // const clientTypeUsedData =
    //   client && clientType
    //     ? clientTypeUsed.find(
    //         (ctu) =>
    //           ctu.client_id === client.id &&
    //           ctu.client_type_id === clientType.id
    //       )
    //     : null;

    // const employeeId = user?.jobSeekers[0]?.employee[0]?.id || null;
    const employeeId = user?.job_seeker[0]?.employee[0]?.id || null;
    // const userId = user?.id || null;
    const userId = user?.id ? user.id.toString() : null;

    // if (!user)
    //   response.push(
    //     `Data row ${i + 1} tidak ditemukan data users untuk username ${
    //       item.NAMA
    //     }`
    //   );
    // if (!client)
    //   response.push(
    //     `Data row ${i + 1} tidak ditemukan di client data untuk client name: ${
    //       item.Client
    //     }`
    //   );
    // if (!productDigital)
    //   response.push(
    //     `Data row ${i + 1} product digital ${
    //       item["Product Digital"]
    //     } tidak ditemukan`
    //   );
    // if (!clientType)
    //   response.push(
    //     `Data row ${i + 1} Data clientTyp ${
    //       item["Jenis Client"]
    //     } tidak ditemukan `
    //   );
    // if (!partnershipData) response.push(`Data row ${i + 1} tidak ada relasi product digital ${item["Product Digital"]} dengan client ${item.Client}`);
    // if (!clientTypeUsedData)
    //   response.push(`Data row ${i + 1} tidak ditemukan di clientTypeUsedData`);

    // if (user && client && productDigital && clientType && partnershipData && clientTypeUsedData) {
    // if (user && productDigital && clientType) {

    const productDigitalData_id =
      productDigitalMap[item["Product Digital"]] || null;
    validRecords.push({
      user_id: userId,
      tahun: item.Tahun ? item.Tahun.toString() : null,
      product_digital_id: productDigitalData_id || null,
      bulan: item.Bulan || null,
      jenis_client: item["Jenis Client"] || null,
      client: item.Client || null,
      skema: item.Skema || null,
      employment_status: item["Employment Status"] || null,
      nik_metranet: item["NIK Metranet"]
        ? item["NIK Metranet"].toString()
        : null,

      employee_id: employeeId,
      gaji_pokok: item["Gaji Pokok"] ? item["Gaji Pokok"].toString() : null,
      tunjangan_posisi: item["Tunjangan Posisi"]
        ? item["Tunjangan Kompetensi"].toString()
        : null,
      tunjangan_kompetensi: item["Tunjangan Kompetensi"]
        ? item["Tunjangan Kompetensi"].toString()
        : null,
      overtime: item.Overtime ? item.Overtime.toString() : null,
      rapel_gaji: item["Rapel Gaji"] ? item["Rapel Gaji"].toString() : null,
      kompensasi_akhir_kontrak: item.KAK ? item.KAK.toString() : null,
      thr: item.THR ? item.THR.toString() : null,
      performance_bonus: item.Bonus ? item.Bonus.toString() : null,
      lain_lain: item["Lain-lain"] ? item["Lain-lain"].toString() : null,
      keterangan_lain_lain: item["Keterangan Lain-lain"]
        ? item["Keterangan Lain-lain"].toString()
        : null,
      total_addition: item.TOTAL ? item.TOTAL.toString() : null,
      potongan_absen: item["Potongan Absen"]
        ? item["Potongan Absen"].toString()
        : null,
      pengiriman_fasilitas_kantor: item["Pengiriman Fasilitas Kantor"]
        ? item["Pengiriman Fasilitas Kantor"].toString()
        : null,
      total_deduction: item["Total Deduction"]
        ? item["Total Deduction"].toString()
        : null,
      salary: item.Salary ? item.Salary.toString() : null,
      //** ================ **/
      //   id: uuidv4(),
      // jenis_client_id: clientType.id || null,
      // client_id: client.id || null,
      //   product_digital: item["Product Digital"] || null,
      //   nama: item.NAMA || null,
      // tunjangan_posisi: item["tunjangan_posisi"] || null,
      //** ================ **/
    });
    // }
  }

  if (response.length > 0) {
    return response;
  }

  try {
    for (let i = 0; i < validRecords.length; i += batchSize) {
      const batch = validRecords.slice(i, i + batchSize);
      await prismaClient.m_d_saltabs.createMany({ data: batch });
      logger.info(`Inserted batch of ${batch.length} records`);
    }
  } catch (error) {
    // logger.error("Error inserting batch:", error);
    console.log(error);
    response.push("Error inserting data to database");
  }

  return response;
};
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
      gaji_pokok: item["Gaji Pokok"] ? item["Gaji Pokok"].toString() : null,
      tunjangan_posisi: item["Tunjangan Posisi"]
        ? item["Tunjangan Posisi"].toString()
        : null,
      tunjangan_kompetensi: item["Tunjangan Kompetensi"]
        ? item["Tunjangan Kompetensi"].toString()
        : null,
      overtime: item.Overtime ? item.Overtime.toString() : null,
      rapel_gaji: item["Rapel Gaji"] ? item["Rapel Gaji"].toString() : null,
      kompensasi_akhir_kontrak: item.KAK ? item.KAK.toString() : null,
      thr: item.THR ? item.THR.toString() : null,
      performance_bonus: item.Bonus ? item.Bonus.toString() : null,
      lain_lain: item["Lain-lain"] ? item["Lain-lain"].toString() : null,
      keterangan_lain_lain: item["Keterangan Lain-lain"]
        ? item["Keterangan Lain-lain"].toString()
        : null,
      total_addition: item.TOTAL ? item.TOTAL.toString() : null,
      potongan_absen: item["Potongan Absen"]
        ? item["Potongan Absen"].toString()
        : null,
      pengiriman_fasilitas_kantor: item["Pengiriman Fasilitas Kantor"]
        ? item["Pengiriman Fasilitas Kantor"].toString()
        : null,
      kriling: item["Kriling"] ? item["Kriling"].toString() : null,
      total_deduction: item["Total Deduction"]
        ? item["Total Deduction"].toString()
        : null,
      salary: item.Salary ? item.Salary.toString() : null,
      created_at: new Date(),
    });
  }

  if (response.length > 0) {
    return response;
  }

  await prismaClient.m_d_saltabs.deleteMany();

  try {
    for (let i = 0; i < validRecords.length; i += batchSize) {
      const batch = validRecords.slice(i, i + batchSize);

      await prismaClient.m_d_saltabs.createMany({
        data: batch,
      });
    }
  } catch (error) {
    console.log(error);
    response.push("Error inserting data to database");
  }

  return response;
};
