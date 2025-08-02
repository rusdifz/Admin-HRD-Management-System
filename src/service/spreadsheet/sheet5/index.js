import axios from "axios";
import { v4 as uuidv4 } from "uuid";
import { logger } from "../../../application/logging/index.js";
import { prismaClient } from "../../../application/database/index.js";
import { ResponseError } from "../../../helper/error/global/index.js";
import "dotenv/config";
import { UrlSpreadsheets } from "../../../helper/url/index.js";

export const serviceGetListSheet = async (request) => {
  try {
    const filters = [];

    if (request.bulan) filters.push(`saltabs.bulan = ${request.bulan}`);
    if (request.tahun) filters.push(`saltabs.tahun = ${request.tahun}`);

    const whereClause = filters.length ? `WHERE ${filters.join(" AND ")}` : "";

    const page = parseInt(request.page, 10) || 1;
    const size = parseInt(request.size, 10) || 5;
    const offset = (page - 1) * size;

    const data = await prismaClient.$queryRawUnsafe(`
      SELECT
          saltabs.tahun AS tahun,
          saltabs.bulan AS bulan,
          saltabs.jenis_client AS jenis_client,
          saltabs.client AS client,
          saltabs.product_digital_id AS product_digital,
          saltabs.skema AS skema,
          saltabs.employment_status AS employment_status,
          saltabs.nik_metranet AS nik_metranet,
          saltabs.name AS name,
          mjs.job_specialist_name AS role,
          ROUND(COALESCE(saltabs.gaji_pokok, 0), 0) AS gaji_pokok,
          ROUND(COALESCE(saltabs.tunjangan_posisi, 0), 0) AS tunjangan_posisi,
          ROUND(COALESCE(saltabs.overtime, 0), 0) AS overtime,
          ROUND(COALESCE(saltabs.rapel_gaji, 0), 0) AS rapel_gaji,
          ROUND(COALESCE(saltabs.kompensasi_akhir_kontrak, 0), 0) AS kompensasi_akhir_kontrak,
          ROUND(COALESCE(saltabs.thr, 0), 0) AS thr,
          ROUND(COALESCE(saltabs.performance_bonus, 0), 0) AS performance_bonus,
          ROUND(COALESCE(saltabs.lain_lain, 0), 0) AS lain_lain,
          ROUND(COALESCE(saltabs.keterangan_lain_lain, 0), 0) AS keterangan_lain_lain,
          ROUND(COALESCE(saltabs.total_addition, 0), 0) AS total_allowance,
          ROUND(COALESCE(saltabs.potongan_absen, 0), 0) AS potongan_absen,
          ROUND(COALESCE(saltabs.pengiriman_fasilitas_kantor, 0), 0) AS pengiriman_fasilitas_kantor,
          ROUND(COALESCE(saltabs.kriling, 0), 0) AS kliring,
          ROUND(COALESCE(saltabs.other_1, 0), 0) AS other_1,
          ROUND(COALESCE(saltabs.other_2, 0), 0) AS other_2,
          ROUND(COALESCE(bpjstks.jht_karyawan, 0), 0) AS jht_karyawan,
          ROUND(COALESCE(bpjstks.jp_karyawan, 0), 0) AS jp_karyawan,
          ROUND(COALESCE(bpjstks.total_karyawan, 0), 0) AS total_iuran_bpstk_karyawan,
          ROUND(COALESCE(bpjskes.premi_karyawan, 0), 0) AS premi_bpjskes_karyawan,
          ROUND((COALESCE(saltabs.potongan_absen, 0) + COALESCE(saltabs.pengiriman_fasilitas_kantor, 0) + COALESCE(saltabs.kriling, 0) + COALESCE(saltabs.other_1, 0) + COALESCE(bpjstks.total_perusahaan, 0) + COALESCE(bpjskes.total_premi, 0)) , 0) AS total_deduction,
          ROUND(COALESCE(bpjstks.jkk_perusahaan, 0), 0) AS jkk_perusahaan,
          ROUND(COALESCE(bpjstks.jkm_perusahaan, 0), 0) AS jkm_perusahaan,
          ROUND(COALESCE(bpjstks.jht_perusahaan, 0), 0) AS jht_perusahaan,
          ROUND(COALESCE(bpjstks.jp_perusahaan, 0), 0) AS jp_perusahaan,
          ROUND(COALESCE(bpjstks.total_perusahaan, 0), 0) AS total_iuran_bpstk_perusahaan,
          ROUND(COALESCE(bpjskes.total_premi, 0), 0) AS premi_bpjskes_perusahaan,
          ROUND(COALESCE(pajaks.nilai, 0), 0) AS pajak,
          ROUND((COALESCE(bpjstks.total_perusahaan, 0) + COALESCE(bpjskes.total_premi, 0) + COALESCE(pajaks.nilai, 0)) , 0) AS tanggungan_perusahaan,
          ROUND(
              CASE
                  WHEN saltabs.skema = 'KHUSUS' THEN (COALESCE(saltabs.total_addition, 0) - COALESCE(saltabs.total_deduction, 0))
                  ELSE (COALESCE(saltabs.total_addition, 0) - COALESCE(saltabs.total_deduction, 0))
              END, 0
          ) AS nett_salary,
          ROUND(
              CASE
                  WHEN saltabs.skema = 'KHUSUS' THEN (COALESCE(saltabs.total_addition, 0) - COALESCE(saltabs.total_deduction, 0) + COALESCE(saltabs.total_deduction, 0) + COALESCE(bpjstks.total_perusahaan, 0) + COALESCE(bpjskes.total_premi, 0) + COALESCE(pajaks.nilai, 0))
                  ELSE (COALESCE(saltabs.total_addition, 0) - COALESCE(saltabs.total_deduction, 0) + COALESCE(saltabs.total_deduction, 0) + COALESCE(bpjstks.total_perusahaan, 0) + COALESCE(bpjskes.total_premi, 0) + COALESCE(pajaks.nilai, 0))
              END, 0
          ) AS total_biaya
      FROM
          m_d_saltabs saltabs
      LEFT JOIN 
          m_d_bpjstks bpjstks ON
          saltabs.user_id = bpjstks.user_id COLLATE utf8mb4_general_ci
          AND saltabs.tahun = bpjstks.tahun COLLATE utf8mb4_general_ci
          AND saltabs.bulan = bpjstks.bulan COLLATE utf8mb4_general_ci
          AND saltabs.nik_metranet = bpjstks.nik_metranet COLLATE utf8mb4_general_ci
      LEFT JOIN 
          m_d_bpjskes bpjskes ON
          saltabs.user_id = bpjskes.user_id COLLATE utf8mb4_general_ci
          AND saltabs.tahun = bpjskes.tahun COLLATE utf8mb4_general_ci
          AND saltabs.bulan = bpjskes.bulan COLLATE utf8mb4_general_ci
          AND saltabs.nik_metranet = bpjskes.nik_metranet COLLATE utf8mb4_general_ci
      LEFT JOIN 
          m_d_pajaks pajaks ON
          saltabs.user_id = pajaks.user_id COLLATE utf8mb4_general_ci
          AND saltabs.tahun = pajaks.tahun COLLATE utf8mb4_general_ci
          AND saltabs.bulan = pajaks.bulan COLLATE utf8mb4_general_ci
          AND saltabs.nik_metranet = pajaks.nik_metranet COLLATE utf8mb4_general_ci
      LEFT JOIN     
          employee emp ON
          saltabs.nik_metranet = emp.company_registration_number COLLATE utf8mb4_general_ci
      LEFT JOIN
          master_job_specialists mjs ON
          emp.job_specialist_id = mjs.id COLLATE utf8mb4_general_ci
      ${whereClause}
      LIMIT ${size} OFFSET ${offset};
      `);
    // LIMIT 15 OFFSET ${offset};

    const totalData = await prismaClient.$queryRawUnsafe(`
      SELECT COUNT(*) AS total_item
      FROM m_d_saltabs saltabs
      LEFT JOIN 
        m_d_bpjstks bpjstks ON saltabs.user_id = bpjstks.user_id COLLATE utf8mb4_general_ci AND saltabs.tahun = bpjstks.tahun COLLATE utf8mb4_general_ci AND saltabs.bulan = bpjstks.bulan COLLATE utf8mb4_general_ci AND saltabs.nik_metranet = bpjstks.nik_metranet COLLATE utf8mb4_general_ci
      LEFT JOIN 
        m_d_bpjskes bpjskes ON saltabs.user_id = bpjskes.user_id COLLATE utf8mb4_general_ci AND saltabs.tahun = bpjskes.tahun COLLATE utf8mb4_general_ci AND saltabs.bulan = bpjskes.bulan COLLATE utf8mb4_general_ci AND saltabs.nik_metranet = bpjskes.nik_metranet COLLATE utf8mb4_general_ci
      LEFT JOIN 
        m_d_pajaks pajaks ON saltabs.user_id = pajaks.user_id COLLATE utf8mb4_general_ci AND saltabs.tahun = pajaks.tahun COLLATE utf8mb4_general_ci AND saltabs.bulan = pajaks.bulan COLLATE utf8mb4_general_ci AND saltabs.nik_metranet = pajaks.nik_metranet COLLATE utf8mb4_general_ci
      LEFT JOIN 
        employee emp ON saltabs.nik_metranet = emp.company_registration_number COLLATE utf8mb4_general_ci
      LEFT JOIN
        master_job_specialists mjs ON emp.job_specialist_id = mjs.id COLLATE utf8mb4_general_ci
      ${whereClause};
    `);

    const totalItems = parseInt(totalData[0]?.total_item) || 0;
    const totalPages = Math.ceil(totalItems / size);
    const hasNextPage = page < totalPages;
    const hasPreviousPage = page > 1;

    return {
      data,
      page,
      size,
      total_items: totalItems,
      total_pages: totalPages,
      has_next_page: hasNextPage,
      has_previous_page: hasPreviousPage,
    };
  } catch (error) {
    console.log(error);
    throw new ResponseError(500, error.message || "Internal Server Error");
  }
};

export const serviceGetListSheet5Batch = async (request, res) => {
  try {
    let filters = {};
    if (request.bulan) filters.bulan = { contains: request.bulan };
    if (request.tahun) filters.tahun = { contains: request.tahun };
    const batchData = await prismaClient.m_d_merge_all_ta.groupBy({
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

export const exportDataSheet5 = async (request, res) => {
  try {
    const totalData = await prismaClient.$queryRawUnsafe(`
      SELECT COUNT(*) AS total_item
      FROM m_d_saltabs saltabs
      LEFT JOIN 
        m_d_bpjstks bpjstks ON saltabs.user_id = bpjstks.user_id COLLATE utf8mb4_general_ci AND saltabs.tahun = bpjstks.tahun COLLATE utf8mb4_general_ci AND saltabs.bulan = bpjstks.bulan COLLATE utf8mb4_general_ci AND saltabs.nik_metranet = bpjstks.nik_metranet COLLATE utf8mb4_general_ci
      LEFT JOIN 
        m_d_bpjskes bpjskes ON saltabs.user_id = bpjskes.user_id COLLATE utf8mb4_general_ci AND saltabs.tahun = bpjskes.tahun COLLATE utf8mb4_general_ci AND saltabs.bulan = bpjskes.bulan COLLATE utf8mb4_general_ci AND saltabs.nik_metranet = bpjskes.nik_metranet COLLATE utf8mb4_general_ci
      LEFT JOIN 
        m_d_pajaks pajaks ON saltabs.user_id = pajaks.user_id COLLATE utf8mb4_general_ci AND saltabs.tahun = pajaks.tahun COLLATE utf8mb4_general_ci AND saltabs.bulan = pajaks.bulan COLLATE utf8mb4_general_ci AND saltabs.nik_metranet = pajaks.nik_metranet COLLATE utf8mb4_general_ci
      LEFT JOIN 
        employee emp ON saltabs.nik_metranet = emp.company_registration_number COLLATE utf8mb4_general_ci
      LEFT JOIN
        master_job_specialists mjs ON emp.job_specialist_id = mjs.id COLLATE utf8mb4_general_ci
    `);
    const totalItems = parseInt(totalData[0]?.total_item) || 0;
    request.page = 1;
    request.size = totalItems;
    const data = await serviceGetListSheet(request);

    console.log("Data length", data.data.length);
    console.log("Data example 1", data.data[0]);

    const combinedData = data.data.map((item, index) => ({
      no: index + 1,
      tahun: item.tahun || "",
      bulan: item.bulan || "",
      jenis_client: item.jenis_client || "",
      client: item.client || "",
      // job_provider_name: item.job_provider_name || "",
      skema: item.skema || "",
      employment_status: item.employment_status || "",
      nik_metranet: item.nik_metranet || "",
      name: item.name || "",
      role: item.role || "",
      gaji_pokok: item.gaji_pokok,
      tunjangan_posisi: item.tunjangan_posisi,
      // tunjangan_kompetensi: item.tunjangan_kompetensi,
      overtime: item.overtime,
      rapel_gaji: item.rapel_gaji,
      kompensasi_akhir_kontrak: item.kompensasi_akhir_kontrak,
      thr: item.thr,
      performance_bonus: item.performance_bonus,
      lain_lain: item.lain_lain,
      keterangan_lain_lain: item.keterangan_lain_lain,
      total_allowance: item.total_allowance,
      potongan_absen: item.potongan_absen,
      pengiriman_fasilitas_kantor: item.pengiriman_fasilitas_kantor,
      kriling: item.kliring,
      other_1: item.other_1,
      other_2: item.other_2,
      jht_karyawan: item.jht_karyawan,
      jp_karyawan: item.jp_karyawan,
      total_karyawan: item.total_iuran_bpstk_karyawan,
      premi_karyawan: item.premi_bpjskes_karyawan,
      total_deduction: item.total_deduction,
      jkk_perusahaan: item.jkk_perusahaan,
      jkm_perusahaan: item.jkm_perusahaan,
      jht_perusahaan: item.jht_perusahaan,
      jp_perusahaan: item.jp_perusahaan,
      total_bpjs_perusahaan: item.total_iuran_bpstk_perusahaan,
      // total_perusahaan: item.total_iuran_bpstk_perusahaan,
      premi_perusahaan: item.premi_bpjskes_perusahaan,
      pajak: item.pajak,
      tanggungan_perusahaan: item.tanggungan_perusahaan,
      nett_salary: item.nett_salary,
      total_biaya: item.total_biaya,
    }));

    const sheetsData = [
      {
        sheetname: "MD MERGE ALL TALENT",
        headers: [
          "Tahun",
          "Bulan",
          "Jenis Client",
          "Client",
          "Produk Digital",
          "Skema",
          "Employment Status",
          "NIK Metranet",
          "Nama",
          "Role",
          "Gaji Pokok",
          "Tunjangan Posisi",
          // "Tunjangan Kompetensi",
          "Overtime",
          "Rapel",
          "Kompensasi Akhir Kontrak",
          "THR",
          "Bonus",
          "Lain-lain",
          "Keterangan Lain-lain",
          "Total Allowance",
          "Potongan Absen",
          "Pengiriman Fasilitas Kantor",
          "Kliring",
          "Lain-lain",
          "Keterangan Lain-lain",
          "BPJSTK Iuran JHT (2,00%)",
          "BPJSTK Iuran JP (1,00%)",
          "Total Iuran BPJSTK",
          "Premi BPJSKES",
          "Total Deduction",
          "BPJSTK Iuran JKK (0,24%)",
          "BPJSTK Iuran JKM (0,30%)",
          "BPJSTK Iuran JHT (3,70%)",
          "BPJSTK Iuran JP (2,00%)",
          "Total Iuran BPJSTK",
          "Premi BPJSKES",
          "Pajak",
          "Tanggungan Perusahaan",
          "Nett Salary",
          "Total Biaya",
        ],
        columnwidths: [200, 200, 200, 200, 200, 200, 200, 200, 200, 200, 200, 200, 200, 200,
          200, 200, 200, 200, 200, 200, 200, 200, 200, 200, 200, 200, 200, 200,
          200, 200, 200, 200, 200, 200, 200, 200, 200, 200, 200, 200,],
        keys: Object.keys(combinedData[0]),
        data: combinedData,
      }
    ];

    // const googleSheetResponse = await axios.post(
    //   "https://script.google.com/macros/s/AKfycbwgQ0DCLjeWaWLevTA899crKAgmoC675V-NJIgMFNcH209sNxtoy_PeaIswlzv_-NZB/exec",
    //   sheetsData,
    //   {
    //     headers: {
    //       "Content-Type": "application/json",
    //     },
    //   }
    // );

    const googleSheetResponse = await axios.post(UrlSpreadsheets, { sheets: sheetsData}, {
      headers: {
        "Content-Type": "application/json",
      },
    });

    console.log("Google Sheets response:", googleSheetResponse.data);

    const createData = await prismaClient.m_d_merge_all_ta.createMany({
      data: combinedData,
    });

    if (!createData) {
      return res.status(400).json({
        message: "error create data",
      });
    }

    if (googleSheetResponse.data === "Success") {
      return res.status(200).json({
        message: "Data successfully synchronized",
      });
    } else {
      return res.status(500).json({
        message: "An error occurred while processing the data",
        error: googleSheetResponse.data.error,
      });
    }
  } catch (error) {
    console.log("Error inserting batch:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const serviceExportDataToSheet = async (request) => {
  const url = `${UrlSpreadsheets}?tipe=5`;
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
  const clientNames = dataResp.map((item) => item.Client);
  const productDigitalNames = dataResp.map((item) => item["Product Digital"]);
  const clientTypeNames = dataResp.map((item) => item["Jenis Client"]);

  const usersData = await prismaClient.users.findMany({
    where: { username: { in: userNames } },
    include: {
      jobSeekers: {
        select: {
          employee: { select: { id: true } },
        },
      },
    },
  });

  const clientsData = await prismaClient.client.findMany({
    where: { client_name: { in: clientNames } },
    select: { id: true, client_name: true },
  });

  const productDigitalData = await prismaClient.job_provider.findMany({
    where: { name: { in: productDigitalNames } },
    select: { id: true, name: true },
  });

  const clientTypeData = await prismaClient.masterClientType.findMany({
    where: { client_type_name: { in: clientTypeNames } },
    select: { id: true, client_type_name: true },
  });

  // const partnership = await prismaClient.partnership.findMany({
  //     where: {
  //         client_id: { in: clientsData.map(c => c.id) },
  //         product_digital_id: { in: productDigitalData.map(p => p.id) }
  //     },
  //     select: { id: true, client_id: true, product_digital_id: true }
  // });

  const clientTypeUsed = await prismaClient.clientTypeUsed.findMany({
    where: {
      client_id: { in: clientsData.map((c) => c.id) },
      client_type_id: { in: clientTypeData.map((ct) => ct.id) },
    },
    select: { id: true, client_id: true, client_type_id: true },
  });

  for (let i = 0; i < dataResp.length; i++) {
    const item = dataResp[i];

    const user = usersData.find((u) => u.username === item.NAMA);
    const client = clientsData.find((c) => c.client_name === item.Client);
    const productDigital = productDigitalData.find(
      (p) => p.name === item["Product Digital"]
    );
    const clientType = clientTypeData.find(
      (ct) => ct.client_type_name === item["Jenis Client"]
    );

    // const partnershipData = client && productDigital
    //     ? partnership.find(ps => ps.client_id === client.id && ps.product_digital_id === productDigital.id)
    //     : null;

    const clientTypeUsedData =
      client && clientType
        ? clientTypeUsed.find(
            (ctu) =>
              ctu.client_id === client.id &&
              ctu.client_type_id === clientType.id
          )
        : null;

    const employeeId = user?.jobSeekers[0]?.employee[0]?.id || null;
    const userId = user?.id || null;

    if (!user)
      response.push(
        `Data row ${i + 1} tidak ditemukan data users untuk username ${
          item.NAMA
        }`
      );
    if (!client)
      response.push(
        `Data row ${i + 1} tidak ditemukan di client data untuk client name: ${
          item.Client
        }`
      );
    if (!productDigital)
      response.push(
        `Data row ${i + 1} product digital ${
          item["Product Digital"]
        } tidak ditemukan`
      );
    if (!clientType)
      response.push(
        `Data row ${i + 1} Data clientTyp ${
          item["Jenis Client"]
        } tidak ditemukan `
      );
    // if (!partnershipData) response.push(`Data row ${i + 1} tidak ada relasi product digital ${item["Product Digital"]} dengan client ${item.Client}`);
    if (!clientTypeUsedData)
      response.push(`Data row ${i + 1} tidak ditemukan di clientTypeUsedData`);

    // if (user && client && productDigital && clientType && partnershipData && clientTypeUsedData) {
    if (user && client && productDigital && clientType && clientTypeUsedData) {
      validRecords.push({
        id: uuidv4(),
        user_id: userId,
        tahun: item.Tahun.toString(),
        bulan: item.Bulan,
        jenis_client: item["Jenis Client"],
        jenis_client_id: clientType?.id || null,
        client: item.Client,
        client_id: client?.id || null,
        product_digital: item["Product Digital"],
        product_digital_id: productDigital?.id || null,
        skema: item.Skema,
        employment_status: item["Employment Status"],
        nik_metranet: item["NIK Metranet"].toString(),
        nama: item.NAMA,
        employee_id: employeeId,
        role: item.Role,
        gaji_pokok: parseFloat(item["Gaji Pokok"]),
        tunjangan_posisi: parseFloat(item["Tunjangan Posisi"]),
        overtime: parseFloat(item.Overtime),
        rapel: parseFloat(item.Rapel),
        kompensasi_akhir_kontrak: parseFloat(item["Kompensasi Akhir Kontrak"]),
        thr: parseFloat(item.THR),
        bonus: parseFloat(item.Bonus),
        lain_lain: parseFloat(item["Lain-lain"]),
        pajak: parseFloat(item.Pajak),
        total_1: parseFloat(item["Total 1"]),
        potongan_absen: parseFloat(item["Potongan Absen"]),
        pengiriman_fasilitas_kantor: parseFloat(
          item["Pengiriman Fasilitas Kantor"]
        ),
        kriling: parseFloat(item.Kriling),
        keterangan_lain_lain: parseFloat(item["Keterangan Lain-lain"]),
        bpjstk_iuran_jht_2_00: parseFloat(item["BPJSTK Iuran JHT (2,00%)"]),
        bpjstk_iuran_jp_1_00: parseFloat(item["BPJSTK Iuran JP (1,00%)"]),
        total_iuran_bpstk_karyawan: parseFloat(
          item["Total Iuran BPSTK Karyawan"]
        ),
        premi_bpjskes: parseFloat(item["Premi BPJSKES"]),
        total_2: parseFloat(item["Total 2"]),
        bpjstk_iuran_jkk_0_24: parseFloat(item["BPJSTK Iuran JKK (0,24%)"]),
        bpjstk_iuran_jkm_0_30: parseFloat(item["BPJSTK Iuran JKM (0,30%)"]),
        bpjstk_iuran_jht_3_70: parseFloat(item["BPJSTK Iuran JHT (3,70%)"]),
        bpjstk_iuran_jp_2_00: parseFloat(item["BPJSTK Iuran JP (2,00%)"]),
        total_iuran_bpstk_perusahaan: parseFloat(
          item["Total Iuran BPSTK Perusahaan"]
        ),
        premi_bpjskes_2: parseFloat(item["Premi BPJSKES "]),
        total_3: parseFloat(item["Total 3"]),
        total_4: parseFloat(item["Total 4"]),
        total_5: parseFloat(item["Total 5"]),
      });
    }
  }

  if (response.length > 0) {
    return response;
  }

  try {
    for (let i = 0; i < validRecords.length; i += batchSize) {
      const batch = validRecords.slice(i, i + batchSize);
      await prismaClient.m_d_merge_all_ta.createMany({ data: batch });
      logger.info(`Inserted batch of ${batch.length} records`);
    }
  } catch (error) {
    logger.error("Error inserting batch:", error);
    response.push("Error inserting data to database");
  }

  return response;
};
