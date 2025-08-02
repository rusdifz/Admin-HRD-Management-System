import Joi from "joi";

export const updateHelpCenterValidation = Joi.object({
    id: Joi.string().optional()
        .messages({
            'number.base': 'ID harus berupa angka.',
            'number.integer': 'ID harus bilangan bulat.',
            'any.required': 'ID harus disertakan.'
        }),
    category: Joi.string().max(255).required()
        .messages({
            'string.base': 'Category harus berupa string.',
            'string.max': 'Category tidak boleh lebih dari 255 karakter.',
            'any.required': 'Category harus disertakan.'
        }),
    content: Joi.string().required()
        .messages({
            'string.base': 'Content harus berupa string.',
            'any.required': 'Content harus disertakan.'
        }),
    file: Joi.string().optional()
        .messages({
            'string.base': 'File harus berupa string.'
        })
});

export const createHelpCenterValidation = Joi.object({
    category: Joi.string().required().min(3).max(50).messages({
            'string.base': 'Category harus berupa string.',
            'string.empty': 'Category tidak boleh kosong.',
            'string.min': 'Category harus memiliki minimal {#limit} karakter.',
            'string.max': 'Category tidak boleh lebih dari {#limit} karakter.',
            'any.required': 'Category wajib diisi.'
        }),
        
    content: Joi.string().required().min(1).max(500)
        .messages({
            'string.base': 'Content harus berupa string.',
            'string.empty': 'Content tidak boleh kosong.',
            'string.min': 'Content harus memiliki minimal {#limit} karakter.',
            'string.max': 'Content tidak boleh lebih dari {#limit} karakter.',
            'any.required': 'Content wajib diisi.'
        }),

    file: Joi.string().optional()
        .messages({
            'string.base': 'File harus berupa string.'
        })
});