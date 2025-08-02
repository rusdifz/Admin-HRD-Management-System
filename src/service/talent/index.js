import { logger } from "../../application/logging/index.js";
import { BASE_URL } from "../../helper/file/index.js";
import { prismaClient } from "../../application/database/index.js";
import { ResponseError } from "../../helper/error/global/index.js";
import { message as message } from "../../helper/message/index.js";
import { loginAdminValidation } from "../../validation/admin/index.js";
import { validate } from "../../validation/index.js";
import { generateToken, isPasswordValid } from "../../middleware/auth/index.js";
import { request } from "express";
import moment from "moment-timezone";
import { TypeDocumentEnum } from "../../helper/enums/document.enum.js";

export const serviceLoginTalent = async (request) => {
  try {
    const loginRequest = validate(loginAdminValidation, request);
    logger.info("Request : ", request);
    const talent = await prismaClient.users.findFirst({
      where: {
        email: loginRequest.email,
        role: "jobseeker",
      },
      select: {
        id: true,
        password: true,
        role: true,
        email: true,
      },
    });
    if (!talent) {
      throw new ResponseError(401, message.userNotFound);
    }

    // if(talent.platform_access != 2){
    //     throw new ResponseError (403, message.accessDecline);
    // }

    if (!isPasswordValid(loginRequest.password, talent.password)) {
      throw new ResponseError(401, message.wrongPasssword);
    }
    const token = generateToken(talent);
    return { token };
  } catch (error) {
    throw new ResponseError(500, error);
  } finally {
    await prismaClient.$disconnect();
  }
};

export const serviceListTalent = async (query) => {
  try {
    const queryDb = {
      where: {},
      include: {
        users: {
          select: {
            id: true,
            name: true,
            email: true,
            photo: true,
          },
        },
        documentTracking: {
          select: {
            id: true,
            file: true,
            status: true,
            createdAt: true,
          },
          orderBy: {
            createdAt: "desc",
          },
          take: 1,
        },
        temporary_files: {
          select: {
            type: true,
          },
        },
      },
    };

    // Sorting
    const sortOrder = query.order === "desc" ? "desc" : "asc";
    const sorting = query.sort ? { [sort]: sortOrder } : {};
    console.log("query ", query);

    // Pagination
    let take;
    let skip;

    if (query.document_tracking || query.document) {
      take = 1000;
      skip = (1 - 1) * take;
    } else {
      take = query.limit;
      skip = (query.page - 1) * take;
    }

    Object.assign(queryDb, {
      take,
      skip,
      orderBy: sorting,
    });

    if (query.digital_product) {
      Object.assign(queryDb.where, {
        job_provider: { name: { contains: query.digital_product } },
      });
    }

    if (query.selection_type) {
      Object.assign(queryDb.where, {
        selection_type: query.selection_type,
      });
    }

    if (query.employee_type) {
      Object.assign(queryDb.where, {
        employee_type: query.employee_type,
      });
    }

    let [data, countData, dataWithoutPagination] = await Promise.all([
      prismaClient.employee.findMany(queryDb),
      prismaClient.employee.count({
        where: queryDb.where,
        // include: queryDb.include,
      }),
      prismaClient.employee.findMany({
        where: query.digital_product
          ? {
              job_provider: { name: { contains: query.digital_product } },
            }
          : undefined,
        include: queryDb.include,
      }),
    ]);

    let dataFromDB = data.map((item) => {
      return {
        employee_id: item.id,
        user_id: item?.users?.id ?? null,
        name: item?.users?.name ?? null,
        email: item?.users?.email ?? null,
        photo: item?.users?.photo ?? null,
        document: item?.temporary_files,
        tracking_document: item.documentTracking ?? [],
        selection_type: item?.selection_type ?? null,
        employee_type: item?.employee_type ?? null,
      };
    });

    let paginate = [];
    let dataNumberOf = {
      employee: dataWithoutPagination.length,
      document_status: {
        sent: 0,
        employee_signed: 0,
        full_signed: 0,
        none: 0,
      },
    };

    //if data from db exist adn filter by document or document tracking active

    if (query.document_tracking || query.document) {
      let dataFilter = [];

      if (dataFromDB.length > 0) {
        for (const dt of dataFromDB) {
          let statusInsertArr = true;

          if (query.document_tracking) {
            dt.tracking_document = dt.tracking_document.filter(
              (doc) => doc.status == query.document_tracking
            );
            if (dt.tracking_document.length == 0) statusInsertArr = false;
          }

          if (query.document) {
            let documentFilter = "";

            switch (query.document.toLowerCase()) {
              case "offering_letter" || "offering letter":
                documentFilter = TypeDocumentEnum.offeringLetter;
                break;

              case "pkwt":
                documentFilter = TypeDocumentEnum.pkwt;
                break;

              case "amandemen_pkwt" || "amandemen pkwt":
                documentFilter = TypeDocumentEnum.amandemenPkwt;
                break;

              case "kontrak_internship" || "kontrak internship":
                documentFilter = TypeDocumentEnum.kontrakInternship;
                break;

              case "contract_freelance" || "contract freelance":
                documentFilter = TypeDocumentEnum.kontrakFreelance;
                break;

              default:
                documentFilter = "semua";
                break;
            }

            dt.document = dt.document.filter(
              (doc) => doc.type == documentFilter
            );

            if (dt.document.length == 0) statusInsertArr = false;
          }

          if (statusInsertArr) {
            dataFilter.push(dt);
          }
        }

        const startIndex = (query.page - 1) * query.limit;
        const endIndex = startIndex + query.limit;

        dataFromDB = dataFilter.slice(startIndex, endIndex);

        const countDataFilter = dataFilter.length / query.limit;

        for (let i = 0; i < countDataFilter; i++) {
          const element = i + 1;
          paginate.push(element);
        }
      }

      //count amount document

      dataFilter.forEach((item) => {
        const doc = item?.tracking_document;

        if (doc.length > 0) {
          const lastIndex = doc.length - 1 ?? 0;

          if (doc[lastIndex].status == "sent") {
            dataNumberOf.document_status.sent += 1;
          } else if (doc[lastIndex].status.toLowerCase() == "employee signed") {
            dataNumberOf.document_status.employee_signed += 1;
          } else if (doc[lastIndex].status.toLowerCase() == "full signed") {
            dataNumberOf.document_status.full_signed += 1;
          }
        } else {
          dataNumberOf.document_status.none += 1;
        }
      });

      countData = dataFilter.length;
    } else {
      if (dataWithoutPagination.length > 0) {
        dataWithoutPagination.forEach((item) => {
          const doc = item?.documentTracking;

          if (doc.length > 0) {
            const lastIndex = doc.length - 1 ?? 0;

            if (doc[lastIndex].status == "sent") {
              dataNumberOf.document_status.sent += 1;
            } else if (
              doc[lastIndex].status.toLowerCase() == "employee signed"
            ) {
              dataNumberOf.document_status.employee_signed += 1;
            } else if (doc[lastIndex].status.toLowerCase() == "full signed") {
              dataNumberOf.document_status.full_signed += 1;
            }
          } else {
            dataNumberOf.document_status.none += 1;
          }
        });
      }

      const count = countData / take;
      for (let i = 0; i < count; i++) {
        const element = i + 1;
        paginate.push(element);
      }
    }

    return {
      list: dataFromDB,
      number_of: dataNumberOf,
      paginate: paginate,
      pages: query.page,
      tota_data: countData,
    };
  } catch (error) {
    console.log(error);
    throw new ResponseError(500, error);
  } finally {
    await prismaClient.$disconnect();
  }
};

export const serviceDetailTalent = async (request) => {
  try {
    const { employeeId } = request;

    console.log(request, "===");
    const dataUsers = await prismaClient.$queryRaw`
            select 
                -- u.username,
                u.photo,
                u.email,
                js.place_birth,
                js.linkedin,
                js.handphone,
                js.emergency_name, 
                js.emergency_number,
                js.emergency_status,
                js.gender,
                js.marital_status,
                js.address_on_identity_card,
                js.residential_address,
                js.identity_number,
                js.npwp_number,
                js.bpjskes,
                js.bpjstik,
                js.bank_account_name,
                js.bank_account_number,
                js.bank_name,
                e.ptkp_status,
                e.job_seeker_id,
                e.job_post_id,
                e.company_registration_number,
                e.employee_type,
                e.selection_type,
                e.new_hiring,
                e.is_active,
                e.salary,
                e.start_date,
                e.end_date,
                e.id as employee_id
            from employee e 
            left join job_seeker js on e.job_seeker_id = js.id
            -- left join users u on e.job_seeker_id = u.job_seeker_id
            left join users u on e.job_seeker_id = u.id
            WHERE e.id = ${employeeId};
        `;

    const startDate = new Date(dataUsers?.[0]?.start_date);
    const endDate = new Date(dataUsers?.[0]?.end_date);

    const durationInMs = endDate - startDate;

    const durationInDays = durationInMs / (1000 * 60 * 60 * 24);

    const dataMasterCategory = await prismaClient.$queryRaw`
            SELECT mc.category_name 
            FROM employee e 
            LEFT JOIN apply_job_score ajs ON e.job_seeker_id = ajs.job_seeker_id 
            AND e.job_post_id = ajs.job_post_id 
            LEFT JOIN pretest_modul_detail_used pmdu ON ajs.pretest_modul_detail_id = pmdu.id 
            LEFT JOIN master_category mc ON pmdu.category_id = mc.id 
            WHERE e.id = ${employeeId};
        `;

    const dataDocumentJobSeeker = await prismaClient.$queryRaw`
            select 
                djs.curriculum_vitae,
                djs.photo,
                djs.ktp,
                djs.kk,
                djs.npwp,
                djs.bpjs 
            from employee e left join document_job_seeker djs on e.job_seeker_id = djs.job_seeker_id 
            WHERE e.id = ${employeeId};
        `;

    const dataEducationJobSeeker = await prismaClient.$queryRaw`
            select 
                ejs.institute_name ,
                ejs.degree,
                ejs.education_program,
                ejs.start_study,
                ejs.end_study ,
                ejs.ipk
            from employee e left join education_job_seeker ejs on e.job_seeker_id = ejs.job_seeker_id 
            WHERE e.id = ${employeeId};
        `;

    const dataExperienceJobSeeker = await prismaClient.$queryRaw`
            select 
                ejs.department ,
                ejs.company_name,
                ejs.employment_contract,
                ejs.start_working,
                ejs.end_working,
                ejs.location
            from employee e left join experience_job_seeker ejs on e.job_seeker_id = ejs.job_seeker_id 
            WHERE e.id = ${employeeId};
        `;

    const dataCertificateJobSeeker = await prismaClient.$queryRaw`
            select 
                cjs.certificate_name,
                cjs.organizer,
                cjs.scores,
                cjs.certificate_year
            from employee e left join certificate_job_seeker cjs on e.job_seeker_id = cjs.job_seeker_id  
            WHERE e.id = ${employeeId};
        `;

    return {
      username: dataUsers?.[0]?.username,
      photo: dataUsers?.[0]?.photo,
      email: dataUsers?.[0]?.email,
      place_birth: dataUsers?.[0]?.place_birth,
      linkedin: dataUsers?.[0]?.linkedin,
      handphone: dataUsers?.[0]?.handphone,
      emergency_name: dataUsers?.[0]?.emergency_name,
      emergency_number: dataUsers?.[0]?.emergency_number,
      emergency_status: dataUsers?.[0]?.emergency_status,
      gender: dataUsers?.[0]?.gender,
      marital_status: dataUsers?.[0]?.marital_status,
      address_on_identity_card: dataUsers?.[0]?.address_on_identity_card,
      residential_address: dataUsers?.[0]?.residential_address,
      identity_number: dataUsers?.[0]?.identity_number,
      npwp_number: dataUsers?.[0]?.npwp_number,
      bpjskes: dataUsers?.[0]?.bpjskes,
      bpjstik: dataUsers?.[0]?.bpjstik,
      bank_account_name: dataUsers?.[0]?.bank_account_name,
      bank_account_number: dataUsers?.[0]?.bank_account_number,
      bank_name: dataUsers?.[0]?.bank_name,
      ptkp_status: dataUsers?.[0]?.ptkp_status,
      job_seeker_id: dataUsers?.[0]?.job_seeker_id,
      job_post_id: dataUsers?.[0]?.job_post_id,
      company_registration_number: dataUsers?.[0]?.company_registration_number,
      employee_type: dataUsers?.[0]?.employee_type,
      selection_type: dataUsers?.[0]?.selection_type,
      new_hiring: dataUsers?.[0]?.new_hiring,
      is_active: dataUsers?.[0]?.is_active,
      salary: dataUsers?.[0]?.salary,
      start_date: dataUsers?.[0]?.start_date,
      end_date: dataUsers?.[0]?.end_date,
      duration: durationInDays,
      employee_id: dataUsers?.[0]?.employee_id,
      resutl_test: dataMasterCategory,
      document_job_seeker: dataDocumentJobSeeker,
      education_job_seeker: dataEducationJobSeeker,
      experience_job_seeker: dataExperienceJobSeeker,
      certificate_job_seeker: dataCertificateJobSeeker,
    };
  } catch (error) {
    throw new ResponseError(500, error);
  } finally {
    await prismaClient.$disconnect();
  }
};

export const serviceHistoryTalent = async () => {
  try {
    const totalDigitalProduct = await prismaClient.employee
      .groupBy({
        by: ["job_provider_id"], // Kolom yang ingin dikelompokkan
      })
      .then((groups) => groups.length); // Hitung jumlah grup

    const totalEmployees = await prismaClient.employee.count();

    const data = await prismaClient.employee.groupBy({
      by: ["job_provider_id"], // Kolom yang ingin dikelompokkan
      _count: { _all: true }, // Hitung total jumlah karyawan dalam setiap grup
    });

    const enrichedData = await Promise.all(
      data.map(async (group) => {
        const productDigital = await prismaClient.job_provider.findUnique({
          where: { id: group.job_provider_id },
        });
        return {
          total_employee: group._count._all,
          job_provider_id: group.job_provider_id,
          product_digital_name: productDigital
            ? productDigital.product_digital_name
            : null,
        };
      })
    );
    return {
      data: enrichedData,
      totalDigitalProduct: totalDigitalProduct,
      totalEmployees: totalEmployees,
    };
  } catch (e) {
    throw new ResponseError(500, e);
  } finally {
    await prismaClient.$disconnect();
  }
};

export const serviceMitraTalentList = async (queries) => {
  try {
    const whereClauseUser = {
      mitra_id: queries.mitra_id ? queries.mitra_id : { not: null },
      role: "jobseeker",
      is_status: "active",
    };

    if (queries?.key_search) {
      whereClauseUser.name = {
        contains: queries?.key_search, //like
      };
    }

    let takeData = queries.limit;

    if (
      queries.education_id ||
      queries.experience_id ||
      queries.competence_test_id
    ) {
      takeData = 1000;
    }
    //get main data
    const [getUsers, usersCount, getMasterJobSpeciaist, getMasterEducation] =
      await Promise.all([
        prismaClient.users.findMany({
          where: whereClauseUser,
          select: {
            id: true,
            name: true,
            email: true,
            photo: true,
            created_at: true,
            mitra_id: true,
            mitra: {
              select: {
                id: true,
                name: true,
              },
            },
            job_seeker: {
              select: {
                id: true,
                place_birth: true,
                date_birth: true,
                linkedin: true,
                handphone: true,
                residential_address: true,
                address_on_identity_card: true,
                marital_status: true,
                identity_number: true,
                npwp_number: true,
                bpjskes: true,
                bpjstik: true,
                bank_account_number: true,
                work_position: true,
                salary_exspectation: true,
                bootcamp: true,
              },
            },
          },
          take: takeData,
          skip: (queries.page - 1) * takeData,
        }),
        prismaClient.users.count({
          where: whereClauseUser,
        }),
        prismaClient.master_job_specialists.findMany({
          where: {
            status: "Active",
          },
          select: {
            id: true,
            job_specialist_name: true,
          },
          orderBy: {
            job_specialist_name: "asc",
          },
        }),
        prismaClient.master_education.findMany({
          where: {
            status: "Active",
          },
          select: {
            id: true,
            education_name: true,
          },
          orderBy: {
            education_name: "asc",
          },
        }),
      ]);

    // master experience
    const getMasterExperience = [
      {
        id: "02",
        experience_name: "0 - 2 Tahun",
      },
      {
        id: "24",
        experience_name: "2 - 4 Tahun",
      },
      {
        id: "46",
        experience_name: "4 - 6 Tahun",
      },
      {
        id: "6",
        experience_name: "Lebih Dari 6 Tahun",
      },
    ];

    // master experience
    const getCompetenceTest = [
      {
        id: "060",
        experience_name: "0 - 60",
      },
      {
        id: "6675",
        experience_name: "66 - 75",
      },
      {
        id: "7685",
        experience_name: "76 - 85",
      },
      {
        id: "86100",
        experience_name: "86 - 100",
      },
    ];

    const summary = {
      total_active_talent: getUsers?.length, //talent mitra active
      total_registered_talent: 0,
      total_talent_in_hirring_process: 0,
      total_talent_hired: 0,
      total_talent_failed_process: 0,
    };

    const mapData = [];

    if (getUsers.length > 0) {
      //get data other for filter
      // get score, mater job precialist, master education, get tracking process
      const [
        dataEducationJobSeeker,
        dataExperienceJobSeeker,
        getScore,
        getPretestModulParent,
        getTrackingProses,
      ] = await Promise.all([
        prismaClient.$queryRaw`
      select
        job_seeker_id,
          institute_name ,
          degree,
          education_program,
          start_study,
          end_study ,
          ipk
      from education_job_seeker ;
      `,
        prismaClient.$queryRaw`
        select
          job_seeker_id,
          department ,
          company_name,
          employment_contract,
          start_working,
          end_working,
          location
        from experience_job_seeker order by start_working asc;
      `,
        prismaClient.apply_job_score.findMany({
          where: {
            job_post_id: null,
          },
        }),
        prismaClient.freetest_modul.findMany({
          where: {
            job_specialist_id: queries.job_specialist_id
              ? queries.job_specialist_id
              : { not: null },
          },
          select: {
            id: true,
            job_specialist_id: true,
            pretest_modul_detail: {
              select: {
                id: true,
                title_test: true,
                type: true,
              },
            },
          },
        }),
        prismaClient.apply_job.findMany({
          where: {
            selection_path: "selection",
          },
        }),
      ]);

      let educationFilter = null;
      if (queries?.education_id) {
        educationFilter = getMasterEducation.find(
          (educationFinds) =>
            educationFinds?.id == Number(queries?.education_id)
        );
        if (!educationFilter)
          throw new ResponseError(400, "edutation un regitered");
      }

      for (const user of getUsers) {
        //set data amount user experience
        let userExperience = 0;
        const userExperiencesData = dataExperienceJobSeeker.filter(
          (experienceDatas) => experienceDatas?.job_seeker_id == user.id
        );

        if (userExperiencesData?.length > 0) {
          // Sort descending berdasarkan start_working
          userExperiencesData.sort(
            (a, b) => new Date(a?.start_working) - new Date(b?.start_working)
          );

          const expStartWork = userExperiencesData[0].start_working;
          const expEndWork =
            userExperiencesData[userExperiencesData.length - 1]?.end_working;

          const yearStart = moment(expStartWork).format("YYYY");
          const yearEnd = expEndWork
            ? moment(expEndWork).format("YYYY")
            : moment().format("YYYY");

          userExperience = yearEnd - yearStart;
        }

        //set data user education
        const educationUsers = dataEducationJobSeeker.filter(
          (educationDatas) => educationDatas?.job_seeker_id == user?.id
        );

        //set data user score and
        let userSumScore = 0;
        let userScore = [];
        if (getPretestModulParent?.length > 0) {
          getPretestModulParent.forEach((pretestDatas) => {
            for (const detailPretesModul of pretestDatas?.pretest_modul_detail) {
              const filterScore = getScore.filter(
                (valScore) =>
                  valScore?.pretest_modul_detail_id === detailPretesModul?.id &&
                  valScore?.job_seeker_id == user.id
              );

              userSumScore += filterScore.reduce(
                (accumulator, value) => accumulator + Number(value?.score),
                0
              );

              if (filterScore?.length > 0) {
                filterScore.forEach((scoringDatas) => {
                  userScore.push({
                    id: detailPretesModul?.id,
                    type: detailPretesModul?.type,
                    title_test: detailPretesModul?.title_test,
                    score: scoringDatas?.score || 0,
                    duration: scoringDatas?.duration,
                  });
                });
              }
            }
          });
        }

        //map data tracking doc
        const applyJobUser = getTrackingProses.filter(
          (applyJobDatas) => applyJobDatas?.job_seeker_id === user.id
        );
        if (applyJobUser?.length > 0) {
          getTrackingProses.forEach((trackingDatas) => {
            if (
              trackingDatas?.status_step === "tahap 1" ||
              trackingDatas?.status_step === "tahap 2" ||
              trackingDatas?.status_step === "tahap 3" ||
              trackingDatas?.status_step === "tahap 4" ||
              trackingDatas?.status_step === "tahap 5"
            ) {
              summary.total_talent_in_hirring_process += 1;
            } else if (trackingDatas?.status_step === "done")
              summary.total_talent_hired += 1;
          });
        }

        const userNewData = {
          id: user?.id,
          name: user?.name,
          photo: user?.photo,
          salary_expectation: Number(
            user?.job_seeker?.salary_exspectation || 0
          ),
          mitra_data: user?.mitra,
          experience: userExperience !== 0 ? userExperience + " Tahun" : null,
          education:
            educationUsers.length > 0
              ? educationUsers[educationUsers.length - 1]?.degree
              : null,
          created_at:
            moment(user?.created_at).format("D MMM YYYY || HH:mm") + " WIB",
          score_average: Math.floor(
            userSumScore / getPretestModulParent?.length
          ),
          score: userScore,
        };

        if (
          educationFilter ||
          queries.experience_id ||
          queries.competence_test_id
        ) {
          let isEducationMatch = true;
          let isExperienceMatch = true;
          let isCompetenceMatch = true;

          if (
            educationFilter &&
            educationFilter.education_name !== userNewData.education
          ) {
            isEducationMatch = false;
          }

          if (queries.experience_id) {
            let startExperienceFilter = 0;
            let endExperienceFilter = 0;

            switch (queries.experience_id) {
              case "02":
                startExperienceFilter = 0;
                endExperienceFilter = 2;
                break;
              case "24":
                startExperienceFilter = 2;
                endExperienceFilter = 4;
                break;
              case "46":
                startExperienceFilter = 4;
                endExperienceFilter = 6;
                break;
              case "6":
                startExperienceFilter = 6;
                endExperienceFilter = 100;
                break;
              default:
                break;
            }

            if (
              userExperience >= startExperienceFilter &&
              userExperience <= endExperienceFilter
            ) {
              isExperienceMatch = true;
            } else {
              isExperienceMatch = false;
            }
          }

          if (queries.competence_test_id && userNewData.score_average) {
            let startExamFilter = 0;
            let endExamFilter = 0;

            switch (queries.competence_test_id) {
              case "060":
                startExamFilter = 0;
                endExamFilter = 60;
                break;
              case "6675":
                startExamFilter = 66;
                endExamFilter = 75;
                break;
              case "7685":
                startExamFilter = 76;
                endExamFilter = 80;
                break;
              case "86100":
                startExamFilter = 86;
                endExamFilter = 100;
                break;
              default:
                break;
            }

            if (
              userNewData.score_average >= startExamFilter &&
              userNewData.score_average <= endExamFilter
            ) {
              isCompetenceMatch = true;
            } else {
              isCompetenceMatch = false;
            }
          }

          if (isEducationMatch && isExperienceMatch && isCompetenceMatch) {
            mapData.push(userNewData);
          }
        } else {
          mapData.push(userNewData);
        }
      }
    }

    const count = usersCount / queries.limit;

    let paginate = [];
    for (let i = 0; i < count; i++) {
      const element = i + 1;
      paginate.push(element);
    }

    const totalData =
      queries.education_id ||
      queries.experience_id ||
      queries.competence_test_id
        ? mapData.length
        : usersCount;

    return {
      message: message.success,
      data: {
        pages: queries.page,
        paginate: paginate,
        total_data: totalData,
        experience_id_selected: queries?.experience_id || null,
        education_id_selected: queries?.education_id || null,
        competence_test_id_selected: queries?.competence_test_id || null,
        master_data: {
          job_specialist: getMasterJobSpeciaist,
          education: getMasterEducation,
          experience: getMasterExperience,
          competence: getCompetenceTest,
        },
        summary_data: summary,
        job_seeker_id_selected: Number(queries?.job_specialist_id) || null,
        mitra_list: mapData.slice(0, queries.limit),
      },
    };
  } catch (error) {
    throw new ResponseError(500, error);
  }
};

export const serviceDetailTalentMitra = async (request) => {
  try {
    const whereClauseUser = {
      id: request?.params?.employeeId,
      mitra_id: { not: null },
      role: "jobseeker",
      is_status: "active",
    };

    const getData = await prismaClient.users.findFirst({
      where: whereClauseUser,
      select: {
        id: true,
        name: true,
        email: true,
        photo: true,
        created_at: true,
        job_seeker: {
          select: {
            id: true,
            place_birth: true,
            date_birth: true,
            linkedin: true,
            handphone: true,
            residential_address: true,
            address_on_identity_card: true,
            marital_status: true,
            identity_number: true,
            npwp_number: true,
            bpjskes: true,
            bpjstik: true,
            bank_account_number: true,
            work_position: true,
            salary_exspectation: true,
            bootcamp: true,
          },
        },
      },
    });

    if (!getData) throw new ResponseError(500, "id un valid");

    const dataEducationJobSeeker = await prismaClient.$queryRaw`
    select 
       job_seeker_id,
        institute_name ,
        degree,
        education_program,
        start_study,
        end_study ,
        ipk
       from education_job_seeker where job_seeker_id=${request?.params?.employeeId} ;
`;

    const dataExperienceJobSeeker = await prismaClient.$queryRaw`
    select 
        job_seeker_id,
        department ,
        company_name,
        employment_contract,
        start_working,
        end_working,
        location
    from experience_job_seeker where job_seeker_id=${request?.params?.employeeId}  order by start_working asc;
    `;

    const dataDocumentJobSeeker = await prismaClient.$queryRaw`
    select 
         job_seeker_id,
        curriculum_vitae,
        photo,
        ktp,
        kk,
        npwp,
        bpjs 
    from document_job_seeker WHERE job_seeker_id = ${request?.params?.employeeId};
`;
    const dataCertificateJobSeeker = await prismaClient.$queryRaw`
      select 
        job_seeker_id
         certificate_name,
         organizer,
         scores,
         certificate_year
      from certificate_job_seeker WHERE job_seeker_id = ${request?.params?.employeeId};
      `;

    // mater job precialist
    const getMasterJobSpeciaist =
      await prismaClient.master_job_specialists.findFirst({
        where: {
          job_specialist_name: getData?.job_seeker?.work_position,
          status: "Active",
        },
        select: {
          id: true,
          job_specialist_name: true,
        },
        orderBy: {
          job_specialist_name: "asc",
        },
      });

    if (!getMasterJobSpeciaist)
      throw new ResponseError(400, "job specialist unregistered");

    const getPretestModulParent = await prismaClient.freetest_modul.findMany({
      where: {
        job_specialist_id: getMasterJobSpeciaist?.id,
      },
      select: {
        id: true,
        job_specialist_id: true,
        pretest_modul_detail: {
          select: {
            id: true,
            title_test: true,
            type: true,
          },
        },
      },
    });

    // get score

    let score = [];
    const getScore = await prismaClient.apply_job_score.findMany({
      where: {
        job_post_id: null,
      },
    });

    getPretestModulParent.forEach((pretestDatas) => {
      for (const detailPretesModul of pretestDatas?.pretest_modul_detail) {
        const filterScore = getScore.filter(
          (valScore) =>
            valScore?.pretest_modul_detail_id === detailPretesModul?.id &&
            valScore?.job_seeker_id == request?.params?.employeeId
        );

        if (filterScore?.length > 0) {
          filterScore.forEach((scoringDatas) => {
            score.push({
              id: detailPretesModul?.id,
              type: detailPretesModul?.type,
              title_test: detailPretesModul?.title_test,
              score: scoringDatas?.score || 0,
              duration: scoringDatas?.duration,
            });
          });
        }
      }
    });

    const allData = {
      ...getData,
      education_data: dataEducationJobSeeker,
      experience_data: dataExperienceJobSeeker,
      document_data: dataDocumentJobSeeker,
      certificate_data: dataCertificateJobSeeker,
      score: score,
    };

    return {
      message: message.success,
      data: allData,
    };
  } catch (error) {
    throw new ResponseError(500, error);
  } finally {
    await prismaClient.$disconnect();
  }
};
