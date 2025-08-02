import Joi from "joi";

export const validateJobSpecialistCreated = Joi.object({
    job_specialist_name: Joi.string().max(100).required().messages({
        'any.required': 'Job Speclialis Name tidak boleh kosong',
    }),

});

export const validateJobSpecialistUpdated = Joi.object({
    job_specialist_name: Joi.string().required().messages({
        'any.required': 'Job Speclialis Name tidak boleh kosong',
    }),
    status: Joi.string().valid("Active", "Deactive").required().messages({
        'any.required': 'Job Speclialis Name tidak boleh kosong',
        'any.only': 'Status hanya boleh "Active" atau "Deactive"',
    })

});