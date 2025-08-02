import Joi from "joi";

export const registerAdminValidation = Joi.object({
    phone_number: Joi.string().max(100).required().messages({
        'any.required': 'No Telepon tidak boleh kosong',
        'string.max': 'No Telepon tidak boleh lebih dari {#limit} karakter.',
    }),
    address: Joi.string().max(100).required(),
    profile_photo: Joi.string().max(100).required(),
});


export const loginAdminValidation = Joi.object({
    username: Joi.string().email().max(100).messages({
        'string.email': 'Username berupa email'
    }),
    email: Joi.string().email().messages({
        'string.email': 'Email harus valid'
    }),
    password: Joi.string().max(100).required().messages({
        'string.max': 'Password harus memiliki minimal 6 karakter',
        'any.required': 'Password tidak boleh kosong'
    })
}).xor('email', 'username')
.messages({
    'object.missing': 'Salah satu antara email atau username harus diisi'
});

export const forgetAdminValidation = Joi.object({
    username: Joi.string().email().max(100).messages({
        'string.email': 'Username berupa email'
    }),
    email: Joi.string().email().messages({
        'string.email': 'Email harus valid'
    })
}).xor('email', 'username')
.messages({
    'object.missing': 'Salah satu antara email atau username harus diisi'
});

export const EditAdminAccount = Joi.object({
    email: Joi.string().email().required().messages({
        'string.email': 'Email harus valid',
        'any.required': 'Email tidak boleh kosong'
    }),
    // username: Joi.string().min(3).max(30).required().messages({
    //     'string.min': 'Username harus memiliki minimal {#limit} karakter',
    //     'string.max': 'Username tidak boleh lebih dari {#limit} karakter',
    //     'any.required': 'Username tidak boleh kosong'
    // }),
    password: Joi.string().min(6).messages({
        'string.min': 'Password harus memiliki minimal 6 karakter',
    }),
    // photo: Joi.any().meta({ swaggerType: 'file' }).optional().messages({
    //     'any.required': 'Photo tidak boleh kosong'
    // }),
    // phone_number: Joi.string().pattern(/^[0-9]+$/).min(10).max(15).required().messages({
    //     'string.pattern.base': 'Nomor telepon harus berupa angka',
    //     'string.min': 'Nomor telepon minimal 10 digit',
    //     'string.max': 'Nomor telepon maksimal 15 digit',
    //     'any.required': 'Nomor telepon tidak boleh kosong'
    // }),
    // address: Joi.string().max(255).required().messages({
    //     'string.max': 'Alamat tidak boleh lebih dari 255 karakter'
    // })
});