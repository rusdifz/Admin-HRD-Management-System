import Joi from "joi";

export const updateApprovalJobRejectedValidation = Joi.object({
    reason: Joi.string().max(255).required()
        .messages({
            'string.base': 'reason harus berupa string',
            'string.max': 'reason tidak boleh lebih dari 255 karakter.',
            'any.required': 'reason harus disertakan.'
        }),
    jobPostId: Joi.string().required()
        .messages({
            'string.base': 'jobPostId harus berupa string.',
            'any.required': 'jobPostId harus disertakan.'
        })
});