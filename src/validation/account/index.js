import Joi from "joi";

const userSchema = Joi.object({
    username: Joi.string().required().min(3).max(100)
        .messages({
            'string.base': 'Username harus berupa string.',
            'string.empty': 'Username tidak boleh kosong.',
            'string.min': 'Username harus memiliki minimal {#limit} karakter.',
            'string.max': 'Username tidak boleh lebih dari {#limit} karakter.',
            'any.required': 'Username wajib diisi.'
        }),
        
    email: Joi.string().required().email().max(100)
        .messages({
            'string.base': 'Email harus berupa string.',
            'string.empty': 'Email tidak boleh kosong.',
            'string.max': 'Email tidak boleh lebih dari {#limit} karakter.',
            'string.email': 'Email tidak valid.',
            'any.required': 'Email wajib diisi.'
        }),

    inbox: Joi.string().max(10).required().messages({
            'string.base': 'Inbox harus berupa string.',
            'any.required': 'Inbox wajib diisi.',
            'string.max': 'Inbox tidak boleh lebih dari {#limit} karakter.',
        }),

    remuneraion: Joi.string().max(15).required()
        .messages({
            'string.base': 'Remuneraion harus berupa string.',
            'string.empty': 'Remuneraion tidak boleh kosong.',
            'any.required': 'Remuneraion wajib diisi.',
            'string.max': 'Remuneratino tidak boleh lebih dari {#limit} karakter.',
        })
});

const productDigitalSchema = Joi.object({
    nama_pt: Joi.string().required().min(3).max(255)
        .messages({
            'string.base': 'Nama PT harus berupa string.',
            'string.empty': 'Nama PT tidak boleh kosong.',
            'string.min': 'Nama PT harus memiliki minimal {#limit} karakter.',
            'string.max': 'Nama PT tidak boleh lebih dari {#limit} karakter.',
            'any.required': 'Nama PT wajib diisi.'
        }),
    
    users: Joi.array().items(userSchema).min(1).required()
        .messages({
            'array.base': 'Users harus berupa array.',
            'array.min': 'Users harus memiliki minimal 1 user.',
            'any.required': 'Users wajib diisi.'
        })
});

export const mainValidationSchema = Joi.object({
    product_digital_1: productDigitalSchema.required()
    .messages({
        'any.required': 'Product Digital 1 wajib diisi.'
    }),
    product_digital_2: productDigitalSchema.optional()
});