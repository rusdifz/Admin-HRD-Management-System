import { prismaClient } from "../../application/database/index.js";
import { v4 as uuidv4 } from "uuid";
import { ResponseError } from "../../helper/error/global/index.js";
import { message as message } from "../../helper/message/index.js";
import { logger } from "../../application/logging/index.js";
import { generatePassword, hashPassword } from "../../middleware/auth/index.js";
import { serviceSendEmailRegistrationMitra } from "../../helper/email/index.js";
import e, { request } from "express";
import { validate } from "../../validation/index.js";
import {
  validatePretestCreated,
  validatePretestUpdate,
  validateInputScore,
} from "../../validation/pretest/index.js";

export const servicePretestCreate = async (request) => {
  try {
    // validate
    await validate(validatePretestCreated, request?.body);

    const countDatas = await prismaClient.freetest_modul.findFirst({
      where: {
        job_specialist_id: Number(request?.queries?.job_specialist_id),
        deletedAt: null,
      },
      select: {
        id: true,
      },
    });

    const payloadSendModulParent = {
      id: uuidv4(),
      modul_name: request?.body?.modul_name,
      active: "Unactive",
      createdAt: request?.currentTime,
      updatedAt: request?.currentTime,
      created_by: "admin",
      job_specialist_id: Number(request?.queries?.job_specialist_id),
    };

    const payloadSendModulDetail = {
      id: uuidv4(),
      pretest_modul_id: countDatas
        ? countDatas?.id
        : payloadSendModulParent?.id,
      category_id: request.body.category_id,
      type: request.body.type,
      title_test: request.body.title_test,
      instructions: request.body.instructions,
      logo: request.body.logo,
      duration: request.body.duration,
      deadline: new Date(request.body.deadline).toISOString() || null,
      active: "Unactive",
      createdAt: request?.currentTime,
      updatedAt: request?.currentTime,
    };

    // save to modul parent
    if (!countDatas) {
      await prismaClient.freetest_modul.create({
        data: payloadSendModulParent,
      });
    }

    // save to modul detail
    await prismaClient.pretest_modul_detail.create({
      data: payloadSendModulDetail,
    });

    // maping pilihan essay dkk
    if (
      request.body.type !== "Modul Pilihan Ganda" &&
      request?.body?.question &&
      request?.body?.question?.length > 0
    ) {
      let arrQuestionEssay = [];
      for (let i = 0; i < request?.body?.question?.length; i++) {
        const questions = request.body.question[i];

        arrQuestionEssay.push({
          id: uuidv4(),
          pretest_modul_detail_id: payloadSendModulDetail.id,
          question: questions,
          createdAt: request?.currentTime,
          updatedAt: request?.currentTime,
        });
      }

      // save table question
      await prismaClient.freetest_question.createMany({
        data: arrQuestionEssay,
      });
    } else {
      if (
        request?.body?.multiple_choice &&
        request?.body?.multiple_choice?.length > 0
      ) {
        let arrQuestionMultiple = [];

        let arrOptionQuestion = [];

        for (let i = 0; i < request?.body?.multiple_choice.length; i++) {
          const payloadSendMultipleQuestion = {
            id: uuidv4(),
            pretest_modul_detail_id: payloadSendModulDetail.id,
            question: request?.body?.multiple_choice[i]?.question,
            createdAt: request?.currentTime,
            updatedAt: request?.currentTime,
          };

          for (const optionQueestion of request?.body?.multiple_choice?.[i]
            ?.options) {
            arrOptionQuestion.push({
              id: uuidv4(),
              freetest_question_id: payloadSendMultipleQuestion.id,
              alphabet: optionQueestion.alphabet,
              text: optionQueestion.text,
              is_correction: optionQueestion.is_correction,
              createdAt: request?.currentTime,
              updatedAt: request?.currentTime,
            });
          }

          arrQuestionMultiple.push(payloadSendMultipleQuestion);
        }

        // // save table question
        await prismaClient.freetest_question.createMany({
          data: arrQuestionMultiple,
        });

        // save table multiple choice option
        await prismaClient.freetest_multiple_choice_answer.createMany({
          data: arrOptionQuestion,
        });
      }
    }

    return { message: message.success };
  } catch (error) {
    throw new ResponseError(500, error);
  } finally {
    await prismaClient.$disconnect();
  }
};

export const servicePretestGet = async (request) => {
  try {
    // const getList = await prismaClient.freetest_modul.findMany({
    const getList = await prismaClient.freetest_modul.findFirst({
      where: {
        created_by: "admin",
        job_specialist_id: request?.queries?.job_specialist_id,
        deletedAt: null,
      },
      select: {
        id: true,
        modul_name: true,
      },
    });

    const getDetail = await prismaClient.pretest_modul_detail.findMany({
      where: {
        pretest_modul_id: getList?.id || null,
        deletedAt: null,
      },
      select: {
        id: true,
        title_test: true,
        logo: true,
        active: true,
        category_id: true,
      },
    });

    const getMasterCategory = await prismaClient.master_category.findMany({
      where: {
        type: "pretest",
      },
      select: {
        id: true,
        category_name: true,
      },
      orderBy: {
        createdAt: "asc",
      },
    });

    let arrData = [];
    for (const categoryLoop of getMasterCategory) {
      arrData.push({
        ...categoryLoop,
        module: getDetail.filter(
          (valDetail) => valDetail?.category_id === categoryLoop.id
        ),
      });
    }

    return {
      message: message.success,
      data: {
        job_specialist_id: request?.queries?.job_specialist_id,
        master_type: [
          {
            value: "Modul Live Recording",
            label: "Modul Live Recording",
          },
          {
            value: "Modul Gambar",
            label: "Modul Gambar",
          },
          {
            value: "Modul Essay",
            label: "Modul Essay",
          },
          {
            value: "Modul Pilihan Ganda",
            label: "Modul Pilihan Ganda",
          },
          {
            value: "Modul Upload Document",
            label: "Modul Upload Document",
          },
        ],
        modul_data: arrData,
      },
    };
  } catch (error) {
    throw new ResponseError(500, error);
  } finally {
    await prismaClient.$disconnect();
  }
};

export const servicepretestDetailGet = async (request) => {
  try {
    // get master category
    const getMasterCategory = await prismaClient.master_category.findMany({
      where: {
        type: "pretest",
      },
      select: {
        id: true,
        category_name: true,
      },
      orderBy: {
        category_name: "asc",
      },
    });

    // get master duration
    const masterDuration = [
      {
        value: "15",
        label: "15 Menit",
      },
      {
        value: "30",
        label: "30 Menit",
      },
      {
        value: "45",
        label: "45 Menit",
      },
      {
        value: "60",
        label: "60 Menit",
      },
      {
        value: "75",
        label: "75 Menit",
      },
      {
        value: "90",
        label: "90 Menit",
      },
      {
        value: "105",
        label: "105 Menit",
      },
      {
        value: "120",
        label: "120 Menit",
      },
    ];

    if (request?.queries?.pretest_modul_detail_id) {
      const checkData = await prismaClient.pretest_modul_detail.findUnique({
        where: {
          id: request?.queries?.pretest_modul_detail_id,
        },
        select: {
          id: true,
          category_id: true,
          type: true,
          title_test: true,
          instructions: true,
          logo: true,
          duration: true,
          deadline: true,
          freetest_question: {
            where: {
              deletedAt: null,
            },
            select: {
              id: true,
              question: true,
            },
            orderBy: {
              createdAt: "asc",
            },
          },
        },
      });

      if (!checkData) throw new ResponseError(400, "id invalid");

      const getMultipleChoice =
        await prismaClient.freetest_multiple_choice_answer.findMany({
          where: {
            deletedAt: null,
          },
          select: {
            id: true,
            freetest_question_id: true,
            alphabet: true,
            text: true,
            is_correction: true,
          },
          orderBy: {
            alphabet: "asc",
          },
        });

      const dataAll = {
        id: checkData.id,
        category_id: checkData.category_id,
        type: checkData.type,
        title_test: checkData.title_test,
        instructions: checkData.instructions,
        logo: checkData.logo,
        duration: checkData.duration,
        deadline: checkData.deadline,
      };
      const arrQuestion = [];

      if (checkData.type === "Modul Pilihan Ganda") {
        for (const questionList of checkData?.freetest_question) {
          const objData = {
            id: questionList?.id,
            question: questionList?.question,
            option: null,
          };

          objData.option = getMultipleChoice.filter(
            (valMultipleChoice) =>
              valMultipleChoice?.freetest_question_id === questionList?.id
          );
          arrQuestion.push(objData);
        }

        dataAll.multiple_choice = arrQuestion;
      } else {
        for (const questionList of checkData?.freetest_question) {
          const objData = {
            id: questionList?.id,
            question: questionList?.question,
          };
          arrQuestion.push(objData);
        }
        dataAll.question = arrQuestion;
      }

      return {
        message: message.success,
        data: {
          ...dataAll,
          master_data: {
            master_category: getMasterCategory,
            master_duration: masterDuration,
          },
        },
      };
    } else {
      return {
        message: message.success,
        data: {
          master_data: {
            master_category: getMasterCategory,
            master_duration: masterDuration,
          },
        },
      };
    }
  } catch (error) {
    throw new ResponseError(500, error);
  } finally {
    await prismaClient.$disconnect();
  }
};

export const servicePretestDelete = async (request) => {
  try {
    const checkData = await prismaClient.pretest_modul_detail.findFirst({
      where: {
        id: request?.queries?.pretest_modul_detail_id,
        deletedAt: null,
      },
    });

    if (!checkData) throw new ResponseError(400, "id invalid");

    await prismaClient.pretest_modul_detail.update({
      data: {
        deletedAt: request?.currentTime,
      },
      where: {
        id: checkData.id,
        deletedAt: null,
      },
    });

    return { message: message.success };
  } catch (error) {
    throw new ResponseError(500, error);
  } finally {
    await prismaClient.$disconnect();
  }
};

export const servicePretestUpdate = async (request) => {
  try {
    await validate(validatePretestUpdate, request?.body);

    const checkData = await prismaClient.pretest_modul_detail.findFirst({
      where: {
        id: request?.queries?.pretest_modul_detail_id,
        deletedAt: null,
      },
    });

    if (!checkData) throw new ResponseError(400, "id invalid");

    const payloadSendModulDetailUpdate = {
      title_test: request.body.title_test,
      category_id: request.body.category_id,
      instructions: request.body.instructions,
      logo: request.body.logo,
      duration: request.body.duration,
      deadline: null,
      updatedAt: request?.currentTime,
    };

    // maping pilihan essay dkk
    if (
      request.body.type !== "Modul Pilihan Ganda" &&
      request?.body?.question &&
      request?.body?.question?.length > 0
    ) {
      let arrQuestionEssay = [];
      for (let i = 0; i < request?.body?.question?.length; i++) {
        const questions = request.body.question[i];

        // check apakah data lama triger id tidak null, maka update
        if (questions?.id) {
          await prismaClient.freetest_question.update({
            data: {
              question: questions?.question,
              updatedAt: request?.currentTime,
            },
            where: {
              id: questions?.id,
            },
          });
        } else {
          // check apakah data baru triger id  null, maka create
          // save table question
          await prismaClient.freetest_question.create({
            data: {
              id: uuidv4(),
              pretest_modul_detail_id: checkData.id,
              question: questions?.question,
              createdAt: request?.currentTime,
              updatedAt: request?.currentTime,
            },
          });
        }
      }
    } else {
      // jika pilihan ganda
      if (
        request?.body?.multiple_choice &&
        request?.body?.multiple_choice?.length > 0
      ) {
        for (let i = 0; i < request?.body?.multiple_choice.length; i++) {
          // check apakah data lama triger id tidak null, maka update
          if (request?.body?.multiple_choice?.[i]?.id) {
            await prismaClient.freetest_question.update({
              data: {
                question: request?.body?.multiple_choice?.[i]?.question,
                updatedAt: request?.currentTime,
              },
              where: {
                id: request?.body?.multiple_choice?.[i]?.id,
              },
            });

            for (const optionQueestion of request?.body?.multiple_choice?.[i]
              ?.option) {
              // check apakah ada perbuhahan data options triget id tidak null
              if (optionQueestion?.id) {
                await prismaClient.freetest_multiple_choice_answer.update({
                  data: {
                    alphabet: optionQueestion.alphabet,
                    text: optionQueestion.text,
                    is_correction: optionQueestion.is_correction,
                    updatedAt: request?.currentTime,
                  },
                  where: {
                    id: optionQueestion.id,
                  },
                });
              } else {
                // check apakah ada penambahan data options triget id null

                await prismaClient.freetest_multiple_choice_answer.create({
                  data: {
                    id: uuidv4(),
                    freetest_question_id:
                      request?.body?.multiple_choice?.[i]?.id,
                    alphabet: optionQueestion.alphabet,
                    text: optionQueestion.text,
                    is_correction: optionQueestion.is_correction,
                    createdAt: request?.currentTime,
                    updatedAt: request?.currentTime,
                  },
                });
              }
            }
          } else {
            // check apakah data baru triger id null, maka update
            const payloadSendMultipleQuestion = {
              id: uuidv4(),
              pretest_modul_detail_id: checkData.id,
              question: request?.body?.multiple_choice[i]?.question,
              createdAt: request?.currentTime,
              updatedAt: request?.currentTime,
            };

            for (const optionQueestion of request?.body?.multiple_choice?.[i]
              ?.option) {
              await prismaClient.freetest_multiple_choice_answer.create({
                data: {
                  id: uuidv4(),
                  freetest_question_id: payloadSendMultipleQuestion.id,
                  alphabet: optionQueestion.alphabet,
                  text: optionQueestion.text,
                  is_correction: optionQueestion.is_correction,
                  createdAt: request?.currentTime,
                  updatedAt: request?.currentTime,
                },
              });
            }

            await prismaClient.freetest_question.create({
              data: payloadSendMultipleQuestion,
            });
          }
        }
      }
    }

    // update modul detail
    await prismaClient.pretest_modul_detail.update({
      data: payloadSendModulDetailUpdate,
      where: {
        id: checkData?.id,
      },
    });

    return { message: message.success };
  } catch (error) {
    throw new ResponseError(500, error);
  } finally {
    await prismaClient.$disconnect();
  }
};

export const servicepretestDetailPick = async (request) => {
  try {
    // check data duplicate
    const checkData = await prismaClient.pretest_modul_detail_used.findFirst({
      where: {
        job_specialist_id: request?.queries?.job_specialist_id,
        category_id: request.body.category_id,
      },
    });

    let msgResponse = false;

    // jika sudah ada category yang di pick maka upadate
    if (checkData) {
      console.log("ada");

      // Unactive modul detail old
      await prismaClient.pretest_modul_detail.update({
        data: {
          active: "Unactive",
          updatedAt: request?.currentTime,
        },
        where: {
          id: checkData.pretest_modul_detail,
        },
      });

      // update modul detail yang di pick
      await prismaClient.pretest_modul_detail_used.update({
        data: {
          pretest_modul_detail: request?.body.pretest_modul_detail_id,
          updatedAt: request?.currentTime,
        },
        where: {
          id: checkData?.id,
          job_specialist_id: request?.queries?.job_specialist_id,
          category_id: request.body.category_id,
        },
      });

      // Active modul detail new
      await prismaClient.pretest_modul_detail.update({
        data: {
          active: "Active",
          updatedAt: request?.currentTime,
        },
        where: {
          id: request?.body.pretest_modul_detail_id,
        },
      });

      msgResponse = true;
    } else {
      // crate modul detail yang di pick
      await prismaClient.pretest_modul_detail_used.create({
        data: {
          id: uuidv4(),
          category_id: request.body.category_id,
          pretest_modul_detail: request.body.pretest_modul_detail_id,
          job_specialist_id: request?.queries?.job_specialist_id,
          createdAt: request?.currentTime,
          updatedAt: request?.currentTime,
        },
      });

      // Active modul detail old
      await prismaClient.pretest_modul_detail.update({
        data: {
          active: "Active",
        },
        where: {
          id: request?.body.pretest_modul_detail_id,
        },
      });

      msgResponse = true;
    }

    if (msgResponse) {
      return { message: message.success };
    }
  } catch (error) {
    throw new ResponseError(500, error);
  } finally {
    await prismaClient.$disconnect();
  }
};

export const serviceScoringList = async (request) => {
  try {
    const page = Number(request.queries.paginate);
    const perPage = Number(request.queries.limit);

    const getMasterJobSpeciaist =
      await prismaClient.master_job_specialists.findMany({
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
      });

    const whereClausa = {
      apply_job_id: null,
      job_post_id: null,
      job_specialist_id: { not: null },
    };

    const whereClausaPretestParent = {
      job_provider_id: null,
      deletedAt: null,
      job_specialist_id: { not: null },
    };

    if (request?.queries?.job_specialist_id) {
      whereClausa.job_specialist_id = Number(
        request?.queries?.job_specialist_id
      );
      whereClausaPretestParent.job_specialist_id = Number(
        request?.queries?.job_specialist_id
      );
    }

    //   get apply job answer
    const [getApplyAnswer, countRecord] = await Promise.all([
      prismaClient.apply_job_answer.findMany({
        where: whereClausa,
        select: {
          id: true,
          job_seeker_id: true,
          pretest_modul_detail_id: true,
          pretest_question_id: true,
          createdAt: true,
          pretestModulDetail: {
            select: {
              id: true,
              type: true,
              title_test: true,
              category_id: true,
            },
          },
        },
        // take: perPage,
        // skip: (page - 1) * perPage,
        take: 1000,
        skip: (page - 1) * 1000,
        orderBy: {
          createdAt: "asc",
        },
      }),
      prismaClient.apply_job_answer.count({
        where: whereClausa,
      }),
    ]);

    // get pretest modul detail
    const getPretestModulDetail =
      await prismaClient.pretest_modul_detail.findMany({
        where: {
          deletedAt: null,
          active: "Active",
        },
      });

    // get user
    const getUsers = await prismaClient.users.findMany({
      where: {
        mitra_id: { not: null },
      },
      select: {
        id: true,
        name: true,
        photo: true,
      },
    });

    // get score
    const getScore = await prismaClient.apply_job_score.findMany({
      where: {
        job_post_id: null,
      },
    });

    // **Mengelompokkan data berdasarkan job_seeker_id**
    const groupedData = getApplyAnswer.reduce((acc, item) => {
      if (!acc[item.job_seeker_id]) {
        acc[item.job_seeker_id] = {
          job_seeker_id: item.job_seeker_id,
          answers: [], // Pastikan array answers menyimpan semua field
        };
      }

      // **Pastikan semua field tetap disertakan dalam objek**
      acc[item.job_seeker_id].answers.push({
        id: item.id,
        pretest_modul_detail_id: item.pretest_modul_detail_id,
        pretest_question_id: item.pretest_question_id,
        createdAt: item.createdAt,
        pretestModulDetail: item.pretestModulDetail,
      });

      return acc;
    }, {});

    // Ubah hasil ke dalam bentuk array
    const groupedArray = Object.values(groupedData);

    let arrData = [];
    groupedArray.forEach((valApplyAnwer) => {
      let objData = {
        job_seeker_id: valApplyAnwer?.job_seeker_id,
        name: null,
        photo: null,
        created_at: valApplyAnwer?.answers?.[0]?.createdAt,
        score: [],
      };

      // get user data
      const getUserDatas = getUsers.find(
        (valUsers) => valUsers?.id === valApplyAnwer?.job_seeker_id
      );

      if (getUserDatas) {
        objData.name = getUserDatas?.name;
        objData.photo = getUserDatas?.photo;
      }

      // deleted duplicate id
      const ModulDetailId = [
        ...new Set(
          valApplyAnwer?.answers?.map((answer) => answer.pretestModulDetail?.id)
        ),
      ];

      ModulDetailId.forEach((modulDetail) => {
        const modulDetailDatas = getPretestModulDetail.find(
          (detailDatas) => detailDatas?.id === modulDetail
        );

        const objScore = {
          id: modulDetailDatas?.id,
          type: modulDetailDatas?.type,
          title_test: modulDetailDatas?.title_test,
          score: 0,
          duration: null,
        };

        const scoreDatas = getScore.find(
          (scoreLoop) =>
            scoreLoop?.pretest_modul_detail_id === modulDetailDatas?.id &&
            scoreLoop?.job_seeker_id == valApplyAnwer?.job_seeker_id
        );

        if (scoreDatas) {
          objScore.score = Number(scoreDatas?.score || 0);
          objScore.duration = scoreDatas?.duration || null;
        }

        objData.score.push(objScore);
      });

      arrData.push(objData);
    });

    // const mapData = getApplyAnswer.map(doc =>{
    //   // get user data
    //   const getUserDatas = getUsers.find(
    //     (valUsers) => valUsers?.id === doc.job_seeker_id
    //   );

    //   let score = [];

    //   const modulDetailDatas = getPretestModulDetail.find(
    //     (detailDatas) => detailDatas?.id === doc.pretest_modul_detail_id
    //   );

    //   if (modulDetailDatas) {
    //     const objScore = {
    //       id: modulDetailDatas?.id,
    //       type: modulDetailDatas?.type,
    //       title_test: modulDetailDatas?.title_test,
    //       score: 0,
    //       duration: null,
    //     };

    //     const scoreDatas = getScore.find(
    //       (scoreLoop) =>
    //         scoreLoop?.pretest_modul_detail_id === modulDetailDatas?.id &&
    //         scoreLoop?.job_seeker_id == doc.job_seeker_id
    //     );

    //     if (scoreDatas) {
    //       objScore.score = Number(scoreDatas?.score || 0);
    //       objScore.duration = scoreDatas?.duration || null;
    //     }

    //     score.push(objScore);
    //   }

    //   return {
    //     job_seeker_id: doc.job_seeker_id,
    //     name: getUserDatas ? getUserDatas.name : null,
    //     photo: getUserDatas ? getUserDatas.photo : null,
    //     created_at: doc.createdAt,
    //     score: score,
    //   };
    // });

    // const count = Math.ceil(countRecord / perPage);

    // let paginate = [];
    // for (let i = 0; i < count; i++) {
    //   const element = i + 1;
    //   paginate.push(element);
    // }

    // // // Pastikan page tidak melebihi totalPages
    // const currentPage = page > count ? count : page < 1 ? 1 : page;

    // // Ambil data sesuai halaman
    // const paginatedData = arrData.slice(
    //   (currentPage - 1) * perPage,
    //   currentPage * perPage
    // );

    const totalData = arrData.length;
    const totalPages = Math.ceil(totalData / perPage);

    // Pastikan page tidak melebihi totalPages
    const currentPage = page > totalPages ? totalPages : page < 1 ? 1 : page;

    // Ambil data sesuai halaman
    const paginatedData = arrData.slice(
      (currentPage - 1) * perPage,
      currentPage * perPage
    );

    // Buat array paginate untuk navigasi halaman
    const paginate = [];
    for (let i = 1; i <= totalPages; i++) {
      paginate.push(i);
    }

    return {
      message: message.success,
      data: {
        paginate: paginate,
        pages: page,
        total_data: totalData,
        master_job_specialist: getMasterJobSpeciaist,
        job_seeker_id_selected:
          Number(request?.queries?.job_specialist_id) || null,
        submit_list: paginatedData,
      },
    };
  } catch (error) {
    throw new ResponseError(500, error);
  }
};

export const servicePretestDetailAnswer = async (request) => {
  try {
    // validate pretest modul detail
    const checkPretestModulDetail =
      await prismaClient.pretest_modul_detail.findFirst({
        where: {
          id: request?.queries?.pretest_modul_detail_id,
        },
      });

    if (!checkPretestModulDetail) throw new ResponseError(400, "id invalid");

    // get question
    const getQuestion = await prismaClient.freetest_question.findMany({
      where: {
        pretest_modul_detail_id: request?.queries?.pretest_modul_detail_id,
      },
    });

    // get multiple choice
    const getMultipleChoice =
      await prismaClient.freetest_multiple_choice_answer.findMany({
        select: {
          alphabet: true,
          text: true,
        },
      });
    // get answer users
    const getAnswerUser = await prismaClient.apply_job_answer.findMany({
      where: {
        pretest_modul_detail_id: request?.queries?.pretest_modul_detail_id,
        job_seeker_id: request?.queries?.job_seeker_id,
      },
    });

    const dataAll = [];
    if (checkPretestModulDetail?.title_test === "Modul Pilihan Ganda") {
      const objData = {
        score: getAnswerUser?.score,
        count_true: 0,
        count_false: 0,
        choise_question: [],
        answer_user: [],
      };

      let countTrue = 0;
      let countFalse = 0;
      getQuestion.forEach((questionDatas) => {
        // get option yang benar
        const getMultipleChoiceByQuestion = getMultipleChoice.filter(
          (multipleChoice) =>
            multipleChoice?.pretest_question_id === questionDatas?.id &&
            multipleChoice?.is_correction === "1"
        );

        getMultipleChoiceByQuestion.forEach((multipleDatas) => {
          objData.choise_question.push(multipleDatas);
        });

        // get option yang dipilih user
        const getMulipleAnswer = getAnswerUser.filter(
          (answerMultipleChoice) =>
            answerMultipleChoice?.pretest_question_id === questionDatas?.id
        );

        getMulipleAnswer.forEach((answerMultpleDatas) => {
          const compareAnswer = getMultipleChoice.filter(
            (multipleChoice) =>
              multipleChoice?.pretest_question_id === questionDatas?.id &&
              multipleChoice?.alphabet === answerMultpleDatas?.answer &&
              multipleChoice?.is_correction === "1"
          );

          countTrue = compareAnswer?.length;
        });
      });

      countFalse = Number(getQuestion?.length) - Number(countTrue);
      objData.count_true = `${countTrue} / ${getQuestion?.length}`;
      objData.count_false = `${countFalse} / ${getQuestion?.length}`;

      dataAll.push(objData);
    } else {
      getQuestion.forEach((questionDatas) => {
        const filterAnswer = getAnswerUser.filter(
          (AnswerDatas) =>
            AnswerDatas?.pretest_question_id === questionDatas?.id
        );

        filterAnswer.forEach((ValAnswerDatas) => {
          const objData = {
            apply_job_answer_id: ValAnswerDatas?.id,
            question: questionDatas.question,
            answer: ValAnswerDatas.answer
              ? ValAnswerDatas.answer
              : ValAnswerDatas.file,
            score: ValAnswerDatas.scoring ? ValAnswerDatas.scoring : null,
            is_file: ValAnswerDatas.file ? true : false,
          };
          dataAll.push(objData);
        });
      });
    }

    return {
      message: message.success,
      data: {
        job_seeker_id: request?.queries?.job_seeker_id,
        pretest_modul_detail_id: request?.queries?.pretest_modul_detail_id,
        detail: dataAll,
      },
    };
  } catch (error) {
    throw new ResponseError(500, error);
  } finally {
    await prismaClient.$disconnect();
  }
};

export const servicePretestScoring = async (request) => {
  try {
    await validate(validateInputScore, request?.body);

    const checkData = await prismaClient.apply_job_answer.findFirst({
      where: {
        id: request?.body?.apply_job_answer_id,
      },
    });

    if (!checkData) throw new ResponseError(400, "id invalid");

    if (Number(request?.body?.score) > 100)
      throw new ResponseError(400, "score max 100");

    await prismaClient.apply_job_answer.update({
      data: {
        scoring: Number(request?.body?.score),
      },
      where: {
        id: request?.body?.apply_job_answer_id,
      },
    });

    return { message: message.success };
  } catch (error) {
    throw new ResponseError(500, error);
  } finally {
    await prismaClient.$disconnect();
  }
};

export const servicePretestScoringFinish = async (request) => {
  try {
    const countQuestion = await prismaClient.freetest_question.count({
      where: {
        pretest_modul_detail_id: request?.body?.pretest_modul_detail_id,
      },
    });

    if (countQuestion < 1) throw new ResponseError(400, "question undefined");

    const getAnswer = await prismaClient.apply_job_answer.findMany({
      where: {
        job_seeker_id: request?.body?.job_seeker_id,
        pretest_modul_detail_id: request?.body?.pretest_modul_detail_id,
      },
      select: {
        scoring: true,
      },
    });

    if (getAnswer?.length < 1)
      throw new ResponseError(400, " users answer undefined");

    const sum = getAnswer.reduce(
      (accumulator, value) => accumulator + Number(value.scoring),
      0
    );
    const average = sum / countQuestion;

    const checkScoring = await prismaClient.apply_job_score.findFirst({
      where: {
        job_seeker_id: request?.body?.job_seeker_id,
        pretest_modul_detail_id: request?.body?.pretest_modul_detail_id,
      },
      select: {
        id: true,
        score: true,
      },
    });

    if (!checkScoring) throw new ResponseError(400, " users score undefined");

    const updateScoringFinalyByPretestModulDetail =
      await prismaClient.apply_job_score.update({
        data: {
          score: average.toString(),
        },
        where: {
          id: checkScoring?.id,
          job_seeker_id: request?.body?.job_seeker_id,
          pretest_modul_detail_id: request?.body?.pretest_modul_detail_id,
        },
      });

    if (!updateScoringFinalyByPretestModulDetail)
      throw new ResponseError(400, " users score undefined");

    return { message: message.success };
  } catch (error) {
    throw new ResponseError(500, error);
  } finally {
    await prismaClient.$disconnect();
  }
};
