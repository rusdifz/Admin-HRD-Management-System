import Joi from "joi";

export const validatePretestCreated = Joi.object({
    modul_name: Joi.string().max(100).required().messages({
        'any.required': 'Modul Name is required',
    }),
    category_id: Joi.string().max(100).required().messages({
        'any.required': 'Category is required',
    }),
    type: Joi.string().max(100).required().messages({
        'any.required': 'Type is required',
    }),
    title_test: Joi.string().max(100).required().messages({
        'any.required': 'Title is required',
    }),
    instructions: Joi.string().max(100).required().messages({
        'any.required': 'Instructions is required',
    }),
    logo: Joi.string().max(100).required().messages({
        'any.required': 'Logo is required',
    }),
    duration: Joi.string().max(100).required().messages({
        'any.required': 'Duration is required',
    }),
    // deadline: Joi.string().max(100).required().messages({
    //     'any.required': 'Deadline is required',
    // }),

});

export const validatePretestUpdate = Joi.object({

    category_id: Joi.string().max(100).required().messages({
        'any.required': 'Category is required',
    }),
    title_test: Joi.string().max(100).required().messages({
        'any.required': 'Title is required',
    }),
    instructions: Joi.string().max(100).required().messages({
        'any.required': 'Instructions is required',
    }),
    logo: Joi.string().max(100).required().messages({
        'any.required': 'Logo is required',
    }),
    duration: Joi.string().max(100).required().messages({
        'any.required': 'Duration is required',
    }),

});

export const validateInputScore = Joi.object({

    apply_job_answer_id: Joi.string().max(100).required().messages({
        'any.required': 'Apply Job Answer_id is required',
    }),
    score: Joi.number().max(100).required().messages({
        'any.required': 'Score is required',
    }),


});