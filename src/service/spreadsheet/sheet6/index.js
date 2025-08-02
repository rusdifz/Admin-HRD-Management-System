import axios from "axios";
import { prismaClient } from "../../../application/database/index.js";
import { ResponseError } from "../../../helper/error/global/index.js";
import "dotenv/config";
import { UrlSpreadsheets } from "../../../helper/url/index.js";

export const serviceGetListSheet = async (request) => {
  try {
    const filters = [];

    if (request.bulan) filters.push(`m.bulan = '${request.bulan}'`);
    if (request.tahun) filters.push(`m.tahun = '${request.tahun}'`);

    const whereClause = filters.length ? `WHERE ${filters.join(" AND ")}` : "";

    const page = parseInt(request.page, 10) || 1;
    const size = parseInt(request.size, 10) || 5;
    const offset = (page - 1) * size;

    const data = await prismaClient.$queryRawUnsafe(`
        SELECT
            m.tahun AS tahun,
            m.bulan AS bulan,
            m.jenis_client AS jenis_client,
            m.client AS client,
            m.skema AS skema,
            COUNT(CASE WHEN m.employment_status = 'CONTRACT' THEN 1 END) AS contract,
            COUNT(CASE WHEN m.employment_status = 'INTERN' THEN 1 END) AS intern,
            COUNT(CASE WHEN m.employment_status = 'FREELANCE' THEN 1 END) AS freelance,
            COUNT(CASE WHEN m.employment_status IN ('CONTRACT', 'INTERN', 'FREELANCE') THEN 1 END) AS total_sdm,
            SUM(m.gaji_pokok) AS gaji_pokok,
            SUM(m.tunjangan_posisi) AS tunjangan_posisi,
            SUM(m.kompensasi_akhir_kontrak) AS kompensasi_akhir_kontrak,
            SUM(m.thr) AS thr,
            SUM(m.overtime) AS overtime,
            SUM(m.rapel_gaji) AS rapel_gaji,
            SUM(m.performance_bonus) AS performance_bonus,
            SUM(m.lain_lain) AS lain_lain,
            SUM(m.keterangan_lain_lain) AS keterangan_lain_lain,
            SUM(m.total_allowance) AS total_allowance,
            SUM(m.potongan_absen) AS potongan_absen,
            SUM(m.pengiriman_fasilitas_kantor) AS pengiriman_fasilitas_kantor,
            SUM(m.kriling) AS kriling,
            SUM(m.jht_karyawan) AS jht_karyawan,
            SUM(m.jp_karyawan) AS jp_karyawan,
            SUM(m.total_karyawan) AS total_iuran_bpstk_karyawan,
            SUM(m.premi_karyawan) AS premi_bpjskes_karyawan,
            SUM(COALESCE(m.potongan_absen, 0) + COALESCE(m.pengiriman_fasilitas_kantor, 0) + COALESCE(m.kriling, 0) + COALESCE(m.lain_lain, 0) + COALESCE(m.total_perusahaan, 0) + COALESCE(m.premi_perusahaan, 0)) AS total_deduction,
            SUM(m.jkk_perusahaan) AS jkk_perusahaan,
            SUM(m.jkm_perusahaan) AS jkm_perusahaan,
            SUM(m.jht_perusahaan) AS jht_perusahaan,
            SUM(m.jp_perusahaan) AS jp_perusahaan,
            SUM(COALESCE(m.total_perusahaan, 0)) AS total_iuran_bpstk_perusahaan,
            SUM(m.premi_perusahaan) AS premi_bpjskes_perusahaan,
            SUM(m.pajak) AS pajak,
            SUM(COALESCE(m.total_perusahaan, 0) + COALESCE(m.premi_perusahaan, 0) + COALESCE(m.pajak, 0)) AS tanggungan_perusahaan,
            CASE
                WHEN m.skema = 'KHUSUS' THEN SUM(COALESCE(m.total_allowance, 0) - (COALESCE(m.potongan_absen, 0) + COALESCE(m.pengiriman_fasilitas_kantor, 0) + COALESCE(m.kriling, 0) + COALESCE(m.lain_lain, 0) + COALESCE(m.total_perusahaan, 0) + COALESCE(m.premi_perusahaan, 0)))
                ELSE SUM(COALESCE(m.total_allowance, 0) - (COALESCE(m.potongan_absen, 0) + COALESCE(m.pengiriman_fasilitas_kantor, 0) + COALESCE(m.kriling, 0) + COALESCE(m.lain_lain, 0) + COALESCE(m.total_perusahaan, 0) + COALESCE(m.premi_perusahaan, 0)))
            END AS nett_salary,
            CASE
                WHEN COALESCE(m.skema, 0) = 'KHUSUS' THEN SUM(COALESCE(m.total_allowance, 0) - (COALESCE(m.potongan_absen, 0) + COALESCE(m.pengiriman_fasilitas_kantor, 0) + COALESCE(m.kriling, 0) + COALESCE(m.lain_lain, 0) + COALESCE(m.total_perusahaan, 0) + COALESCE(m.premi_perusahaan, 0)) + (COALESCE(m.potongan_absen, 0) + COALESCE(m.pengiriman_fasilitas_kantor, 0) + COALESCE(m.kriling, 0) + COALESCE(m.lain_lain, 0) + COALESCE(m.total_perusahaan, 0) + COALESCE(m.premi_perusahaan, 0)) + COALESCE(m.total_perusahaan, 0) + COALESCE(m.premi_perusahaan, 0) + COALESCE(m.pajak, 0))
                ELSE SUM(COALESCE(m.total_allowance, 0) - (COALESCE(m.potongan_absen, 0) + COALESCE(m.pengiriman_fasilitas_kantor, 0) + COALESCE(m.kriling, 0) + COALESCE(m.lain_lain, 0) + COALESCE(m.total_perusahaan, 0) + COALESCE(m.premi_perusahaan, 0)) + (COALESCE(m.potongan_absen, 0) + COALESCE(m.pengiriman_fasilitas_kantor, 0) + COALESCE(m.kriling, 0) + COALESCE(m.lain_lain, 0) + COALESCE(m.total_perusahaan, 0) + COALESCE(m.premi_perusahaan, 0)) + COALESCE(m.total_perusahaan, 0) + COALESCE(m.premi_perusahaan, 0) + COALESCE(m.pajak, 0))
            END AS total_biaya
        FROM
            m_d_merge_all_ta m
        ${whereClause}
        GROUP BY
            m.tahun,
            m.bulan,
            m.jenis_client,
            m.client,
            m.skema
        ORDER BY
            m.tahun DESC,
            m.jenis_client ASC,
            m.client ASC,
            m.skema ASC,
            FIELD(m.bulan, 'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December')
        LIMIT ${size} OFFSET ${offset};
        `);

    const totalData = await prismaClient.$queryRawUnsafe(`
        SELECT COUNT(*) AS total_item
        FROM m_d_merge_all_ta m
        ${whereClause};
      `);

    const totalItems = parseInt(totalData[0]?.total_item) || 0;
    const totalPages = Math.ceil(totalItems / size);
    const hasNextPage = page < totalPages;
    const hasPreviousPage = page > 1;

    const formattedData = data.map((item) => ({
      ...item,
      contract: parseFloat(item.contract),
      intern: parseFloat(item.intern),
      freelance: parseFloat(item.freelance),
      total_sdm: parseFloat(item.total_sdm),
      gaji_pokok: parseFloat(item.gaji_pokok),
      tunjangan_posisi: parseFloat(item.tunjangan_posisi),
      kompensasi_akhir_kontrak: parseFloat(item.kompensasi_akhir_kontrak),
      thr: parseFloat(item.thr),
      overtime: parseFloat(item.overtime),
      rapel_gaji: parseFloat(item.rapel_gaji),
      performance_bonus: parseFloat(item.performance_bonus),
      lain_lain: parseFloat(item.lain_lain),
      keterangan_lain_lain: parseFloat(item.keterangan_lain_lain),
      total_allowance: parseFloat(item.total_allowance),
      potongan_absen: parseFloat(item.potongan_absen),
      pengiriman_fasilitas_kantor: parseFloat(item.pengiriman_fasilitas_kantor),
      kriling: parseFloat(item.kriling),
      jht_karyawan: parseFloat(item.jht_karyawan),
      jp_karyawan: parseFloat(item.jp_karyawan),
      total_iuran_bpstk_karyawan: parseFloat(item.total_iuran_bpstk_karyawan),
      premi_bpjskes_karyawan: parseFloat(item.premi_bpjskes_karyawan),
      total_deduction: parseFloat(item.total_deduction),
      jkk_perusahaan: parseFloat(item.jkk_perusahaan),
      jkm_perusahaan: parseFloat(item.jkm_perusahaan),
      jht_perusahaan: parseFloat(item.jht_perusahaan),
      jp_perusahaan: parseFloat(item.jp_perusahaan),
      total_iuran_bpstk_perusahaan: parseFloat(
        item.total_iuran_bpstk_perusahaan
      ),
      premi_bpjskes_perusahaan: parseFloat(item.premi_bpjskes_perusahaan),
      pajak: parseFloat(item.pajak),
      tanggungan_perusahaan: parseFloat(item.tanggungan_perusahaan),
      nett_salary: parseFloat(item.nett_salary),
      total_biaya: parseFloat(item.total_biaya),
    }));

    return {
      data: formattedData,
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

export const serviceGetListSheet6Batch = async (request) => {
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

export const exportDataSheet6 = async (request, res) => {
  try {
    const totalData = await prismaClient.$queryRawUnsafe(`
        SELECT COUNT(*) AS total_item
        FROM m_d_merge_all_ta m
      `);
    const totalItems = parseInt(totalData[0]?.total_item) || 0;
    request.page = 1;
    request.size = totalItems;
    const data = await serviceGetListSheet(request);

    console.log("Data length", data.data.length);
    console.log("Data example 1", data.data[0]);

    const combinedData = data.data.map((item, index) => ({
      tahun: item.tahun || "",
      bulan: item.bulan || "",
      jenis_client: item.jenis_client || "",
      client: item.client || "",
      product_digital: item.product_digital || "",
      skema: item.skema || "",
      contract: item.contract,
      intern: item.intern,
      freelance: item.freelance,
      total_sdm: item.total_sdm,
      gaji_pokok: item.gaji_pokok,
      tunjangan_posisi: item.tunjangan_posisi,
      kompensasi_akhir_kontrak: item.kompensasi_akhir_kontrak,
      thr: item.thr,
      overtime: item.overtime,
      rapel_gaji: item.rapel_gaji,
      performance_bonus: item.performance_bonus,
      lain_lain: item.lain_lain,
      keterangan_lain_lain: item.keterangan_lain_lain,
      total_allowance: item.total_allowance,
      potongan_absen: item.potongan_absen,
      pengiriman_fasilitas_kantor: item.pengiriman_fasilitas_kantor,
      kriling: item.kriling,
      jht_karyawan: item.jht_karyawan,
      jp_karyawan: item.jp_karyawan,
      total_iuran_bpstk_karyawan: item.total_iuran_bpstk_karyawan,
      premi_bpjskes_karyawan: item.premi_bpjskes_karyawan,
      total_deduction: item.total_deduction,
      jkk_perusahaan: item.jkk_perusahaan,
      jkm_perusahaan: item.jkm_perusahaan,
      jht_perusahaan: item.jht_perusahaan,
      jp_perusahaan: item.jp_perusahaan,
      total_iuran_bpstk_perusahaan: item.total_iuran_bpstk_perusahaan,
      premi_bpjskes_perusahaan: item.premi_bpjskes_perusahaan,
      pajak: item.pajak,
      tanggungan_perusahaan: item.tanggungan_perusahaan,
      nett_salary: item.nett_salary,
      total_biaya: item.total_biaya,
    }));

    const sheetsData = {
      sheetname: "MD MERGE PRODUCT",
      header: [
        "No",
        "Tahun",
        "Bulan",
        "Jenis Client",
        "Client",
        "Produk Digital",
        "Skema",
        "Contract",
        "Intern",
        "Freelance",
        "Total SDM",
        "KAK",
        "THR",
        "Overtime",
        "Rapel Gaji",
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
        "Total Iuran BPSTK",
        "Premi BPJSKES",
        "Total Deduction",
        "BPJSTK Iuran JKK (0,24%)",
        "BPJSTK Iuran JKM (0,30%)",
        "BPJSTK Iuran JHT (3,70%)",
        "BPJSTK Iuran JP (2,00%)",
        "Total Iuran BPSTK",
        "Premi BPJSKES",
        "Pajak",
        "Tanggungan Perusahaan",
        "Nett Salary",
        "Total Biaya",
      ],
      header_width: [
        50, // A
        60, // B
        100, // C
        100, // D
        140, // E
        140, // F
        100, // G
        160, // H
        110, // I
        170, // J
        140, // K
        90, // L
        140, // M
        90, // N
        90, // O
        215, // P
        90, // Q
        90, // R
        90, // S
        170, // T
        130, // U
        135, // V
        220, // W
        90, // X
        90, // Y
        170, // Z
        210, // AA
        200, // AB
        200, // AC
        140, // AD
        130, // AE
        215, // AF
        215, // AG
        215, // AH
        215, // AI
        215, // AJ
        140, // AK
        90, // AL
        200, // AM
        90, // AN
        90, // AO
      ],
      keys: Object.keys(combinedData[0]),
      data: combinedData,
    };

    const googleSheetResponse = await axios.post(
      // "https://script.google.com/macros/s/AKfycbwgQ0DCLjeWaWLevTA899crKAgmoC675V-NJIgMFNcH209sNxtoy_PeaIswlzv_-NZB/exec",
      UrlSpreadsheets,
      sheetsData,
      {
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    console.log("Google Sheets response:", googleSheetResponse.data);

    await prismaClient.$queryRawUnsafe(`TRUNCATE TABLE m_d_merge_product;`);
    await prismaClient.m_d_merge_product.createMany({
      data: combinedData,
    });

    if (googleSheetResponse.data.status === "success") {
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
