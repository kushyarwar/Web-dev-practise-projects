import Joi from 'joi';

// User registration validation
export const registerSchema = Joi.object({
  name: Joi.string().trim().min(2).max(50).required(),
  username: Joi.string().trim().lowercase().min(3).max(30)
    .pattern(/^[a-z0-9_]+$/)
    .required()
    .messages({
      'string.pattern.base': 'Username can only contain lowercase letters, numbers, and underscores'
    }),
  email: Joi.string().trim().lowercase().email().required(),
  password: Joi.string().min(6).max(100).required()
});

// User login validation
export const loginSchema = Joi.object({
  email: Joi.string().trim().lowercase().email().required(),
  password: Joi.string().required()
});

// Update profile validation
export const updateProfileSchema = Joi.object({
  name: Joi.string().trim().min(2).max(50),
  bio: Joi.string().trim().max(500).allow(''),
  skills: Joi.array().items(Joi.string().trim().max(50)).max(20)
});

// Create post validation
export const createPostSchema = Joi.object({
  text: Joi.string().trim().max(2000).when('image', {
    is: Joi.exist(),
    then: Joi.optional(),
    otherwise: Joi.required()
  }),
  tags: Joi.array().items(Joi.string().trim().lowercase().max(30)).max(10)
});

// Create comment validation
export const createCommentSchema = Joi.object({
  text: Joi.string().trim().min(1).max(1000).required()
});

// Pagination validation
export const paginationSchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(50).default(10)
});

// Middleware to validate request body
export const validate = (schema) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true
    });

    if (error) {
      const errors = error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message
      }));

      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors
      });
    }

    req.body = value;
    next();
  };
};

// Middleware to validate query params
export const validateQuery = (schema) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.query, {
      abortEarly: false,
      stripUnknown: true
    });

    if (error) {
      const errors = error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message
      }));

      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors
      });
    }

    req.query = value;
    next();
  };
};
