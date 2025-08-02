import { logger } from "../../application/logging/index.js";
import { prismaClient } from "../../application/database/index.js";
import { ResponseError } from "../../helper/error/global/index.js";
import { message as message } from "../../helper/message/index.js";
import { parse } from "date-fns";
import { remunerationDetailRepository } from "../../repositories/remuneration_detail/index.js";
import { REQUEST_TYPE } from "../../helper/constant/index.js";
import { jobPostRepository } from "../../repositories/job_post/index.js";

export const serviceListEmployeeTalentExpense = async (request) => {
  try {
    const { year, month, provider } = request;

    const currentYear = new Date().getFullYear();
    const startYear = 2015;
    const parsedYear = year ? parseInt(year, 10) : null;
    const parsedMonth = month ? parseInt(month, 10) : null;

    // // Buat filter tanggal dalam variabel terpisah
    // const dateFilter2 = parsedYear
    //   ? {
    //       // Jika year diberikan, filter hanya berdasarkan tahun & bulan tertentu
    //       createdAt: {
    //         gte: new Date(parsedYear, parsedMonth - 1, 1),
    //         lt: new Date(parsedYear, parsedMonth, 1),
    //       },
    //     }
    //   : parsedMonth
    //   ? {
    //       // Jika hanya month diberikan, filter berdasarkan bulan tersebut di semua tahun dari 2015-sekarang
    //       OR: Array.from({ length: currentYear - startYear + 1 }, (_, i) => {
    //         const year = startYear + i;
    //         return {
    //           createdAt: {
    //             gte: new Date(year, parsedMonth - 1, 1),
    //             lt: new Date(year, parsedMonth, 1),
    //           },
    //         };
    //       }),
    //     }
    //   : {
    //       // Jika tidak ada filter, ambil semua data dari 2015 - sekarang
    //       createdAt: {
    //         gte: new Date(startYear, 0, 1),
    //         lt: new Date(currentYear + 1, 0, 1),
    //       },
    //     };

    // Buat filter tanggal dalam variabel terpisah
    // Buat filter tanggal dalam variabel terpisah
    const dateFilter = parsedYear
      ? parsedMonth
        ? {
          // Jika year dan month diberikan, filter untuk bulan tersebut pada tahun yang diberikan
          createdAt: {
            gte: new Date(parsedYear, parsedMonth - 1, 1), // Mulai dari 1 Agustus 2024
            lt: new Date(parsedYear, parsedMonth, 1), // Sampai 1 September 2024
          },
        }
        : {
          // Jika hanya year diberikan, filter untuk seluruh bulan pada tahun tersebut
          createdAt: {
            gte: new Date(parsedYear, 0, 1), // Mulai dari Januari tahun tersebut
            lt: new Date(parsedYear + 1, 0, 1), // Sampai Desember tahun tersebut
          },
        }
      : parsedMonth
        ? {
          // Jika hanya month diberikan, filter untuk bulan tersebut di seluruh tahun dari 2015 hingga sekarang
          OR: Array.from({ length: currentYear - startYear + 1 }, (_, i) => {
            const year = startYear + i;
            return {
              createdAt: {
                gte: new Date(year, parsedMonth - 1, 1), // Mulai dari bulan yang diminta di setiap tahun
                lt: new Date(year, parsedMonth, 1), // Sampai bulan tersebut di tahun yang sama
              },
            };
          }),
        }
        : {
          // Jika tidak ada filter, ambil seluruh data dari 2015 hingga sekarang
          createdAt: {
            gte: new Date(startYear, 0, 1),
            lt: new Date(currentYear + 1, 0, 1),
          },
        };

    // Jumlah pkwt wmployee process true , req.type contract
    const jumlahPkwt = await prismaClient.remuneration_detail.count({
      where: {
        process: "true",
        remuneration_batch: {
          ...(provider && {
            job_provider: {
              name: {
                contains: provider,
              },
            },
          }),
        },
        ...dateFilter,
      },
    });

    const sentRecordsQuery = await prismaClient.document_tracking.findMany({
      select: {
        employee_id: true,
        createdAt: true,
      },
      where: {
        status: "sent",
        ...(provider && {
          job_provider: {
            name: {
              contains: provider,
            },
          },
        }),
        ...(parsedYear
          ? {
            createdAt: {
              gte: new Date(parsedYear, 0, 1),
              lt: new Date(parsedYear + 1, 0, 1),
            },
          }
          : {
            createdAt: {
              gte: new Date(startYear, 0, 1),
              lt: new Date(currentYear + 1, 0, 1),
            },
          }),
        ...(parsedMonth && {
          createdAt: {
            gte: new Date(parsedYear || startYear, parsedMonth - 1, 1),
            lt: new Date(parsedYear || currentYear, parsedMonth, 1),
          },
        }),
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    const fullSignedRecordsQuery =
      await prismaClient.document_tracking.findMany({
        select: {
          employee_id: true,
          createdAt: true,
        },
        where: {
          status: "full signed",
          ...(provider && {
            job_provider: {
              name: {
                contains: provider,
              },
            },
          }),
          ...dateFilter,
        },
        orderBy: {
          createdAt: "desc",
        },
      });

    let sentRecords = sentRecordsQuery.filter(
      (value, index, self) =>
        index === self.findIndex((t) => t.employee_id === value.employee_id)
    );

    let fullSignedRecords = fullSignedRecordsQuery.filter(
      (value, index, self) =>
        index === self.findIndex((t) => t.employee_id === value.employee_id)
    );

    let totalProcessingTime = 0;
    let count = 0;

    //** Calculate processing time for each matched record **//
    for (const sentRecord of sentRecords) {
      const matchedFullSignedRecord = fullSignedRecords.find(
        (fullSignedRecord) =>
          fullSignedRecord.employee_id === sentRecord.employee_id
      );

      if (matchedFullSignedRecord) {
        const sentDate = new Date(sentRecord.createdAt); // Use Date directly
        const fullSignedDate = new Date(matchedFullSignedRecord.createdAt); // Use Date directly
        const processingTimeInDays =
          (fullSignedDate - sentDate) / (1000 * 60 * 60 * 24);

        totalProcessingTime += processingTimeInDays;
        count++;
      }
    }

    //**  Calculate average processing time in days **//
    let averageProcessingTime = count > 0 ? totalProcessingTime / count : 0;
    averageProcessingTime = Math.ceil(Math.abs(averageProcessingTime));

    //**  Approval Job Post **//
    const totalJobPostQuery = async (provider) => {
      const query = prismaClient.job_post.count({
        where: {
          drafting: "false",
          ...(provider && {
            jobProvider: {
              name: {
                contains: provider,
              },
            },
          }),
          ...dateFilter,
        },
      });
      return query;
    };

    const getJobApproval = async (provider) => {
      const totalJobApproval = await totalJobPostQuery(provider);
      const JobStatusQuery = async (status) => {
        return await prismaClient.job_post.count({
          where: {
            status_approve: status,
            ...(provider && {
              jobProvider: {
                name: {
                  contains: provider,
                },
              },
            }),
            ...dateFilter,
          },
        });
      };

      const approveCount = await JobStatusQuery("Approved");
      const rejectCount = await JobStatusQuery("Rejected");
      const inreviewCount = await JobStatusQuery("Pending");

      return {
        approve: {
          count: approveCount,
          percent:
            totalJobApproval > 0
              ? ((approveCount / totalJobApproval) * 100).toFixed(2)
              : 0,
        },
        reject: {
          count: rejectCount,
          percent:
            totalJobApproval > 0
              ? ((rejectCount / totalJobApproval) * 100).toFixed(2)
              : 0,
        },
        inreview: {
          count: inreviewCount,
          percent:
            totalJobApproval > 0
              ? ((inreviewCount / totalJobApproval) * 100).toFixed(2)
              : 0,
        },
      };
    };

    const JobApprovalStatus = await getJobApproval(provider);

    //** Job Position **//
    const totalJobPositionQuery = await prismaClient.job_post.findMany({
      select: {
        number_of_candidates: true,
        masterJobSpecialist: {
          select: {
            job_specialist_name: true,
          },
        },
      },
      where: {
        ...(provider && {
          jobProvider: {
            name: {
              contains: provider,
            },
          },
        }),
        ...dateFilter,
      },
      take: 3,
    });

    const totalJobPosition = await prismaClient.job_post.count({
      where: {
        drafting: "false",
        ...(provider && {
          jobProvider: {
            name: {
              contains: provider,
            },
          },
        }),
        ...dateFilter,
      },
    });

    const availablePositionData = totalJobPositionQuery
      .map((jobPost) => {
        if (jobPost?.masterJobSpecialist?.job_specialist_name) {
          return {
            job_specialist_name:
              jobPost.masterJobSpecialist.job_specialist_name,
            number_of_candidates: jobPost.number_of_candidates ?? 0, // Pastikan nilai default jika undefined/null
          };
        }
        return null; // Pastikan mengembalikan null jika tidak memenuhi kondisi
      })
      .filter(Boolean); // Hapus null/undefined dari array

    const available_positionTotal1 =
      Number(availablePositionData?.[0]?.number_of_candidates) ?? 0;
    const available_positionTotal2 =
      Number(availablePositionData?.[1]?.number_of_candidates) ?? 0;
    const available_positionTotal3 =
      Number(availablePositionData?.[2]?.number_of_candidates) ?? 0;

    // Hindari error dengan memberikan nilai default jika undefined
    const available_positionName1 =
      availablePositionData?.[0]?.job_specialist_name ?? "";
    const available_positionName2 =
      availablePositionData?.[1]?.job_specialist_name ?? "";
    const available_positionName3 =
      availablePositionData?.[2]?.job_specialist_name ?? "";

    const available_positionpercentage1 =
      totalJobPosition > 0 && available_positionTotal1
        ? ((available_positionTotal1 / totalJobPosition) * 100).toFixed(2)
        : 0;
    const available_positionpercentage2 =
      totalJobPosition > 0 && available_positionTotal2
        ? ((available_positionTotal2 / totalJobPosition) * 100).toFixed(2)
        : 0;
    const available_positionpercentage3 =
      totalJobPosition > 0 && available_positionTotal3
        ? ((available_positionTotal3 / totalJobPosition) * 100).toFixed(2)
        : 0;

    //**  Tipe Karyawan **//
    const totalEmployeesQuery = async (provider) => {
      const query = prismaClient.employee.count({
        where: {
          is_active: "active", // Sesuaikan dengan field is_active di tabel kamu
          ...(provider && {
            job_provider: {
              name: {
                contains: provider,
              },
            },
          }),
          ...dateFilter,
        },
      });
      return query;
    };

    const totalEmployees = await totalEmployeesQuery(provider);
    const getEmployeeTypes = async (provider) => {
      const employeeTypeQuery = async (type) => {
        return await prismaClient.employee.count({
          where: {
            employee_type: type,
            is_active: "active",
            ...(provider && {
              job_provider: {
                name: {
                  contains: provider,
                },
              },
            }),
            ...dateFilter,
          },
        });
      };

      const contractCount = await employeeTypeQuery("kontrak");
      const freelanceCount = await employeeTypeQuery("freelance");
      const magangCount = await employeeTypeQuery("magang");
      const probationCount = await employeeTypeQuery("probation");

      return {
        total: totalEmployees,
        contract: {
          count: contractCount,
          percent:
            totalEmployees > 0
              ? ((contractCount / totalEmployees) * 100).toFixed(2)
              : 0,
        },
        freelance: {
          count: freelanceCount,
          percent:
            totalEmployees > 0
              ? ((freelanceCount / totalEmployees) * 100).toFixed(2)
              : 0,
        },
        magang: {
          count: magangCount,
          percent:
            totalEmployees > 0
              ? ((magangCount / totalEmployees) * 100).toFixed(2)
              : 0,
        },
        probation: {
          count: probationCount,
          percent:
            totalEmployees > 0
              ? ((probationCount / totalEmployees) * 100).toFixed(2)
              : 0,
        },
      };
    };

    const employeeTypes = await getEmployeeTypes(provider);

    //**   Jumlah Talent    **//
    const talentData = await generateTalentData(dateFilter);

    return {
      jumlahPkwt,
      averageProcessingTime,
      turnover: 0,
      newhiring: "",
      approval_job_post: [
        {
          label: "Approve",
          total: JobApprovalStatus.approve.count,
          percentage: JobApprovalStatus.approve.percent,
        },
        {
          label: "Reject",
          total: JobApprovalStatus.reject.count,
          percentage: JobApprovalStatus.reject.percent,
        },
        {
          label: "In Review",
          total: JobApprovalStatus.inreview.count,
          percentage: JobApprovalStatus.inreview.percent,
        },
      ],
      available_position: [
        {
          label: available_positionName1,
          total: available_positionTotal1,
          percentage: available_positionpercentage1,
        },
        {
          label: available_positionName2,
          total: available_positionTotal2,
          percentage: available_positionpercentage2,
        },
        {
          label: available_positionName3,
          total: available_positionTotal3,
          percentage: available_positionpercentage3,
        },
      ],
      employee_type: [
        {
          label: "Contract",
          total: employeeTypes.contract.count,
          percentage: employeeTypes.contract.percent,
        },
        {
          label: "Freelance",
          total: employeeTypes.freelance.count,
          percentage: employeeTypes.freelance.percent,
        },
        {
          label: "Intern",
          total: employeeTypes.magang.count,
          percentage: employeeTypes.magang.percent,
        },
        {
          label: "Probation",
          total: employeeTypes.probation.count,
          percentage: employeeTypes.probation.percent,
        },
      ],
      talent: talentData,
    };
  } catch (error) {
    console.log(error);
    throw new ResponseError(500, error.message);
  } finally {
    await prismaClient.$disconnect();
  }
};

export const serviceListFluktuatif = async (request) => {
  try {
    const { year } = request;
    const currentYear = new Date().getFullYear();
    const startYear = 2015;
    const parsedYear = year ? parseInt(year, 10) : null;

    // Date filters
    const dateFilter = parsedYear
      ? {
        createdAt: {
          gte: new Date(parsedYear, 0, 1),
          lt: new Date(parsedYear + 1, 0, 1),
        },
      }
      : {
        createdAt: {
          gte: new Date(startYear, 0, 1),
          lt: new Date(currentYear + 1, 0, 1),
        },
      };

    const dateFilter2 = parsedYear
      ? {
        created_at: {
          gte: new Date(parsedYear, 0, 1),
          lt: new Date(parsedYear + 1, 0, 1),
        },
      }
      : {
        created_at: {
          gte: new Date(startYear, 0, 1),
          lt: new Date(currentYear + 1, 0, 1),
        },
      };

    const months = [
      "jan",
      "feb",
      "mar",
      "apr",
      "may",
      "jun",
      "jul",
      "aug",
      "sep",
      "oct",
      "nov",
      "dec",
    ];
    const monthMapping = {
      january: "jan",
      february: "feb",
      march: "mar",
      april: "apr",
      may: "may",
      june: "jun",
      july: "jul",
      august: "aug",
      september: "sep",
      october: "oct",
      november: "nov",
      december: "dec",
    };

    // Helper functions
    const initializeMonthData = () =>
      months.reduce((acc, month) => ({ ...acc, [month]: 0 }), {});

    const mapTotalEmployeesByMonth = (data) => {
      const employeesByMonth = initializeMonthData();
      data.forEach((item) => {
        const monthName = months[new Date(item.createdAt).getMonth()];
        employeesByMonth[monthName] += item._count.id;
      });
      return employeesByMonth;
    };

    const getTotalEmployeesByMonth = async (type) => {
      return await prismaClient.remuneration_detail.groupBy({
        by: ["createdAt"],
        where: { request_type: type, ...dateFilter },
        _count: { id: true },
      });
    };

    const getTotalMergeByMonth = async (parsedYear) => {
      const sumFields = [
        "gaji_pokok",
        "kompensasi_akhir_kontrak",
        "overtime", // kolom N
        "rapel_gaji", // kolom O
        "thr", // kolom Q
        "performance_bonus", // kolom R
        "lain_lain", // kolom S
        "total_karyawan", // kolom AC // Total Iuran BPSTK
        "premi_karyawan", // kolom AD // Premi BPJSKES
        "total_perusahaan", // kolom AJ // Total Iuran BPSTK
        // AK Premi BPJSKES
        "premi_perusahaan",
        // AL Pajak
        "pajak",
        // V Potongan Absen
        "potongan_absen",
        // W Pengiriman Fasilitas Kantor
        "pengiriman_fasilitas_kantor",
        // X Kliring
        "kriling",
        // Y Lain-lain
        "other_1",
        // Nett Sallary
        "nett_salary",
        // Total Biaya
        "total_biaya",
      ];

      try {
        const dateFilterConditions = parsedYear
          ? `tahun = '${parsedYear}'`
          : `tahun >= '2015' AND tahun <= '${new Date().getFullYear()}'`;

        const rawQuery = `
          SELECT bulan, ${sumFields
            .map((field) => `SUM(${field}) AS ${field}`)
            .join(", ")}
          FROM m_d_merge_all_ta
          WHERE ${dateFilterConditions}
          GROUP BY bulan
        `;
        // console.log("Raw Query:", rawQuery);

        const result = await prismaClient.$queryRawUnsafe(rawQuery);
        // console.log("GroupBy Result:", result);
        return result;
      } catch (error) {
        console.error("Error in getTotalMergeByMonth:", error);
        throw error;
      }
    };

    const mapTotalMergeByMonth = (data) => {
      const employeesByMonth = initializeMonthData();
      data.forEach((item) => {
        const monthName = monthMapping[item.bulan.toLowerCase()];
        employeesByMonth[monthName] = {
          bulan: item.bulan,
          thp: parseFloat(item.gaji_pokok) || 0,
          kak: parseFloat(item.kompensasi_akhir_kontrak) || 0,
          overtime: parseFloat(item.overtime) || 0,
          rapel_gaji: parseFloat(item.rapel_gaji) || 0,
          thr: parseFloat(item.thr) || 0,
          bonus: parseFloat(item.performance_bonus) || 0,
          lain_lain: parseFloat(item.lain_lain) || 0,
          total_iuran_bpstk_karyawan: parseFloat(item.total_karyawan) || 0,
          premi_bpjskes_karyawan: parseFloat(item.premi_karyawan) || 0,
          total_iuran_bpstk_perusahaan: parseFloat(item.total_perusahaan) || 0,
          premi_bpjskes_perusahaan: parseFloat(item.premi_perusahaan) || 0,
          pajak: parseFloat(item.pajak) || 0,
          potongan_absen: parseFloat(item.potongan_absen) || 0,
          pengiriman_fasilitas_kantor:
            parseFloat(item.pengiriman_fasilitas_kantor) || 0,
          kliring: parseFloat(item.kriling) || 0,
          lain_lain_perusahaan: parseFloat(item.other_1) || 0,
          nett_salary: parseFloat(item.nett_salary) || 0,
          total_biaya: parseFloat(item.total_biaya) || 0,
          // variable other, total_biaya dikurangi thp, kak, dan pajak
          other:
            (parseFloat(item.total_biaya) || 0) -
            (parseFloat(item.gaji_pokok) || 0) -
            (parseFloat(item.kompensasi_akhir_kontrak) || 0) -
            (parseFloat(item.pajak) || 0),
        };
      });
      return employeesByMonth;
    };

    const getTotalUPAJobProviderByMonth = async () => {
      return await prismaClient.users.groupBy({
        by: ["created_at"],
        where: { role: "jobprovider", ...dateFilter2 },
        _count: { id: true },
      });
    };

    const getTotalUPATalentByMonth = async () => {
      return await prismaClient.users.groupBy({
        by: ["created_at"],
        where: { role: "jobseeker", ...dateFilter2 },
        _count: { id: true },
      });
    };

    const getTotalUPAClientsByMonth = async () => {
      return await prismaClient.users.groupBy({
        by: ["created_at"],
        where: { role: "client", ...dateFilter2 },
        _count: { id: true },
      });
    };

    const mapTotalUPAPDByMonth = (data) => {
      const PDByMonth = initializeMonthData();
      data.forEach((item) => {
        const monthName = months[new Date(item.created_at).getMonth()];
        PDByMonth[monthName] += item._count.id;
      });
      return PDByMonth;
    };

    const getTotalTalentActive = async () => {
      const dateFilterConditions = parsedYear
        ? `tahun = '${parsedYear}'`
        : `tahun >= '2015' AND tahun <= '${new Date().getFullYear()}'`;
      const rawQuery = `
        SELECT bulan, COUNT(nik_metranet) AS _count
        FROM m_d_merge_all_ta
        WHERE ${dateFilterConditions}
        GROUP BY bulan;
      `;

      return await prismaClient.$queryRawUnsafe(rawQuery);
    };

    const mapTotalTalentByMonth = (data) => {
      const talentByMonth = initializeMonthData();
      data.forEach((item) => {
        const monthName = monthMapping[item.bulan.toLowerCase()];
        talentByMonth[monthName] += Number(item._count);
      });
      return talentByMonth;
    };

    const getTotalDistinctClients = async () => {
      return await prismaClient.m_d_merge_all_ta.groupBy({
        by: ["client"],
        where: { ...dateFilter2 },
        _count: { client: true },
      });
    };

    const getTotalDistinctClientsByMonth = async () => {
      const dateFilterConditions = parsedYear
        ? `tahun = '${parsedYear}'`
        : `tahun >= '2015' AND tahun <= '${new Date().getFullYear()}'`;
      const rawQuery = `
        SELECT bulan, COUNT(DISTINCT client) AS _count
        FROM m_d_merge_all_ta
        WHERE ${dateFilterConditions}
        GROUP BY bulan;
      `;

      return await prismaClient.$queryRawUnsafe(rawQuery);
    };

    // const getTotalDistinctProductDigital = async () => {
    //   return await prismaClient.m_d_merge_all_ta.groupBy({
    //     by: ["job_provider_name"],
    //     where: { ...dateFilter2 },
    //     _count: { job_provider_name: true },
    //   });
    // };

    const getTotalDistinctProductDigitalByMonth = async () => {
      const dateFilterConditions = parsedYear
        ? `tahun = '${parsedYear}'`
        : `tahun >= '2015' AND tahun <= '${new Date().getFullYear()}'`;
      // const rawQuery = `
      //   SELECT bulan, COUNT(DISTINCT job_provider_name) AS _count
      //   FROM m_d_merge_all_ta
      //   WHERE ${dateFilterConditions}
      //   GROUP BY bulan;
      // `;
      const rawQuery = `
        SELECT bulan, COUNT(DISTINCT product_digital_id) AS _count
        FROM m_d_merge_all_ta
        WHERE ${dateFilterConditions}
        GROUP BY bulan;
      `;

      return await prismaClient.$queryRawUnsafe(rawQuery);
    };

    const mapTotalDistinctByMonth = (data, field) => {
      const distinctByMonth = initializeMonthData();
      data.forEach((item) => {
        const monthName = months[new Date(item.created_at).getMonth()];
        distinctByMonth[monthName] += item._count[field];
      });
      return distinctByMonth;
    };

    const divideTalentCostBy1000 = (talentCost) => {
      const result = {};
      for (const month in talentCost) {
        if (talentCost.hasOwnProperty(month)) {
          result[month] = {};
          for (const key in talentCost[month]) {
            if (talentCost[month].hasOwnProperty(key)) {
              result[month][key] = talentCost[month][key] / 1000;
            }
          }
        }
      }
      return result;
    };

    // Fetch data
    const totalNewJoiner = await getTotalEmployeesByMonth("New Hiring");
    const totalRenewal = await getTotalEmployeesByMonth("Duration");
    const totalResign = await getTotalEmployeesByMonth("Resign");
    const totalTHP = await getTotalMergeByMonth(parsedYear);
    const totalUPACByMonth = await getTotalUPAClientsByMonth();
    const totalUPAPDByMonth = await getTotalUPAJobProviderByMonth();
    const totalUPATByMonth = await getTotalUPATalentByMonth();
    const totalTalentActive = await getTotalTalentActive();
    const totalDistinctClients = await getTotalDistinctClientsByMonth();
    const totalDistinctProductDigital =
      await getTotalDistinctProductDigitalByMonth();

    // Map data
    const newJoiner = mapTotalEmployeesByMonth(totalNewJoiner);
    const renewal = mapTotalEmployeesByMonth(totalRenewal);
    const resign = mapTotalEmployeesByMonth(totalResign);
    const grandTotal = months.reduce((acc, month) => {
      acc[month] = newJoiner[month] + renewal[month] + resign[month];
      return acc;
    }, {});
    const pre_talent_cost = mapTotalMergeByMonth(totalTHP);
    const talent_cost = divideTalentCostBy1000(pre_talent_cost);
    const UPA_client = mapTotalUPAPDByMonth(totalUPACByMonth);
    const UPA_productDigital = mapTotalUPAPDByMonth(totalUPAPDByMonth);
    const UPA_talent = mapTotalUPAPDByMonth(totalUPATByMonth);
    const UPDP_talentActive = mapTotalTalentByMonth(totalTalentActive);
    const UPDP_client = mapTotalTalentByMonth(totalDistinctClients);
    const UPDP_productDigital = mapTotalTalentByMonth(
      totalDistinctProductDigital
    );

    return {
      newJoiner,
      renewal,
      resign,
      grandTotal,
      talent_cost,
      UPA_client,
      UPA_productDigital,
      UPA_talent,
      UPDP_talentActive,
      UPDP_client,
      UPDP_productDigital,
    };
  } catch (error) {
    throw new ResponseError(500, error);
  } finally {
    await prismaClient.$disconnect();
  }
};

export const serviceGetListAllAvailablePosition = async (request) => {
   const { year, month, provider_id } = request;
    const parsedYear = year ? parseInt(year, 10) : null;
    const parsedMonth = month ? parseInt(month, 10) : null;

    const result = await jobPostRepository.getAllByYearAndMonth({tahun: parsedYear, bulan: parsedMonth, provider_id })
    return result
      
}

const generateTalentData = async (dateFilter) => {

  const [
    count,
    activeTalentCount,
    newHiringTalentCount,
    salaryTalentCount,
    durationTalentCount,
    renewalTalentCount,
    hiringTalentCount,
  ] = await Promise.all([
    remunerationDetailRepository.countAll(dateFilter),
    remunerationDetailRepository.countByRequestType(REQUEST_TYPE.ACTIVE, dateFilter),
    remunerationDetailRepository.countByRequestType(REQUEST_TYPE.NEW_HIRING, dateFilter),
    remunerationDetailRepository.countByRequestType(REQUEST_TYPE.SALARY, dateFilter),
    remunerationDetailRepository.countByRequestType(REQUEST_TYPE.DURATION, dateFilter),
    remunerationDetailRepository.countByRequestType(REQUEST_TYPE.RENEWAL, dateFilter),
    remunerationDetailRepository.countByRequestType(REQUEST_TYPE.HIRING, dateFilter),
  ]);

  return [
    {
      label: "Active",
      total: activeTalentCount,
      percentage: activeTalentCount > 0 ? ((activeTalentCount / count) * 100).toFixed(2) : 0,
    },
    {
      label: "New Hiring",
      total: newHiringTalentCount,
      percentage: newHiringTalentCount > 0 ? ((newHiringTalentCount / count) * 100).toFixed(2) : 0,
    },
    {
      label: "Salary",
      total: salaryTalentCount,
      percentage: salaryTalentCount > 0 ? ((salaryTalentCount / count) * 100).toFixed(2) : 0,
    },
    {
      label: "Duration",
      total: durationTalentCount,
      percentage: durationTalentCount > 0 ? ((durationTalentCount / count) * 100).toFixed(2) : 0,
    },
    {
      label: "Renewal",
      total: renewalTalentCount,
      percentage: renewalTalentCount > 0 ? ((renewalTalentCount / count) * 100).toFixed(2) : 0,
    },
    {
      label: "Hiring",
      total: hiringTalentCount,
      percentage: hiringTalentCount > 0 ? ((hiringTalentCount / count) * 100).toFixed(2) : 0,
    },
  ]
}
