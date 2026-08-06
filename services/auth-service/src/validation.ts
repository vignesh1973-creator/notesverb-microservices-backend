import Joi from "joi";

export const registerSchema = Joi.object({
    email: Joi.string()
        .email({
            tlds: {
                allow: ['com', 'org', 'net', 'io', 'dev']
            },
        })
        .required()
        .messages({
            "string.email": "Please enter a valid email address",
            "string.empty": "Email is required",
            "any.required": "Email is required"
        }),

    password: Joi.string()
        .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d@$!%*?&]{5,}$/)
        .required()
        .messages({
            "string.min":"Password must be at least 5 characters long",
            "string.pattern.base": "Password must be  contain at least one uppercase letter, one lowercase letter, and one number",
            "string.empty": "Password is required",
            "any.required": "Password is required",
        }),
});


export const loginSchema = Joi.object({
    email: Joi.string().email().required().messages({
        "string.email":"Email must be a valid address",
        "string.empty": "Email is required",
        "any.required":"Email is required"
    }),

    password: Joi.string().required().messages({
        'any.required':"Password is required",
        "string.empty": "Password is required",
    }),
});


export const refreshTokenSchema = Joi.object({
    refreshToken: Joi.string().required().messages({
        'any.required':"Refresh token is required",
        'string.empty':"Refresh token is required"
    })
})